import {randomAccess,type SeekIndex} from './seek'
import {advanceJourney} from './motion'
import {nearest} from './media-index'

type Section={seek?:SeekIndex,name:string,poses:number[],keys:number[],offsets:number[],description:number[]}
type Group={name:string,begin:number,end:number,first:number,sizes:number[],config:VideoDecoderConfig}


// Same short, forward-decoded HEVC groups in both directions. Keep only a
// moving window of GPU surfaces. Byte ranges avoid a 1 GB initial download.
export function playback(invalidate:()=>void,base:string){
 const poses:number[]=[],groups:Group[]=[],lookup:number[]=[]
 const frames=new Map<number,VideoFrame>(),loaded=new Set<number>()
 const abort=new AbortController()
 const fast=randomAccess(base,abort.signal,invalidate)
 let requests:number[]=[],decoder:VideoDecoder|undefined,current='',busy=false
 let dead=false,available=false,target=-1
 let requested=-1,settle=0,lastSeek=0
 // Avoid a synchronous batch of video-surface releases during presentation.
 const retired:VideoFrame[]=[]
 let timer=0
 function drain(){
  timer=0
  for(let j=0;j<5&&retired.length;j++)retired.pop()!.close()
  if(retired.length)timer=window.setTimeout(drain,4)
 }
 function release(n:number){
 const group=groups[n]
 for(let j=0;j<group.sizes.length;j++){
 const key=group.first+j
 const surface=frames.get(key)
 if(surface)retired.push(surface)
 frames.delete(key)
 }
 loaded.delete(n)
 if(!timer)timer=window.setTimeout(drain,0)
 }
 function dispose(){
 dead=true;abort.abort();fast.dispose()
 clearTimeout(timer);clearTimeout(settle)
 retired.forEach(frame=>frame.close());retired.length=0
 queue.clear()
 if(decoder&&decoder.state!=='closed')decoder.close()
 frames.forEach(f=>f.close());frames.clear()
 }
 function failed(error:unknown){
 if(!dead)console.warn('Using full-resolution frame sequence',error)
 dispose()
 }
 async function init(){
 if(!window.VideoDecoder||new URLSearchParams(location.search).has('stills'))return
 const response=await fetch(base+'poses.json',{signal:abort.signal})
 if(!response.ok)return
 const manifest:Section[]=await response.json()
 for(const part of manifest){
 const config:VideoDecoderConfig={codec:'hvc1.1.6.L183.B0',codedWidth:2880,codedHeight:1800,
 description:new Uint8Array(part.description),hardwareAcceleration:'prefer-hardware',optimizeForLatency:true}
 if(!(await VideoDecoder.isConfigSupported(config)).supported)return
 const start=poses.length
 if(part.seek)fast.add(start,part.name,part.seek,config)
 poses.push(...part.poses)
 for(let j=0;j<part.keys.length-1;j++){
 const first=part.keys[j],limit=part.keys[j+1]
 const sizes=part.offsets.slice(first,limit).map((off,i)=>part.offsets[first+i+1]-off)
 for(let i=first;i<limit;i++)lookup.push(groups.length)
 groups.push({config,name:part.name,first:first+start,begin:part.offsets[first],end:part.offsets[limit],sizes})
 }
 }
 if(dead)return
 decoder=new VideoDecoder({output(frame){
 const i=Math.round(frame.timestamp*120/1e6)
 if(dead){frame.close();return}
 frames.get(i)?.close();frames.set(i,frame)
 if(i===target)invalidate()
 },error:failed})
 available=true;invalidate()
 }
 void init().catch(failed)
 const queue=new Map<number,Promise<Uint8Array>>()
 function preload(n:number){
 const group=groups[n]
 async function readRange(retry=false):Promise<Uint8Array>{
 const response=await fetch(base+group.name+'.mp4',{
 headers:{Range:'bytes='+group.begin+'-'+(group.end-1)},signal:abort.signal,
 cache:retry?'no-store':'default'
 })
 if(response.status!==206){await response.body?.cancel();throw Error('Range unavailable')}
 const bytes=new Uint8Array(await response.arrayBuffer())
 if(bytes.length!==group.end-group.begin){
 if(!retry&&!dead)return readRange(true)
 throw Error('Incomplete sample group')
 }
 return bytes
 }
 const promise=readRange().catch(error=>{failed(error);return new Uint8Array()})
 queue.set(n,promise)
 return promise
 }
 async function pump(){
 if(busy||dead||!decoder)return
 busy=true
 try{
 while(!dead){
 for(const g of loaded)if(!requests.includes(g))release(g)
 const n=requests.find(k=>!loaded.has(k))
 if(n===undefined)break
 const group=groups[n]
 const bytes=await (queue.get(n)??preload(n))
 if(dead)return
 if(!requests.includes(n))continue
 if(current!==group.name){decoder.configure(group.config);current=group.name}
 let offset=0
 for(let j=0;j<group.sizes.length;j++){
 const end=offset+group.sizes[j]
 decoder.decode(new EncodedVideoChunk({type:j?'delta':'key',timestamp:Math.round((group.first+j)*1e6/120),data:bytes.subarray(offset,end)}))
 offset=end
 }
 await decoder.flush()
 loaded.add(n)
 }
 }catch(e){failed(e)}finally{busy=false}
 }
 let cursor=-1,speed=0,previous=-1
 function step(t:number,goal:number,ms:number){
 if(dead||!available||Math.max(t,goal)>poses.at(-1)!)return
 const start=nearest(poses,t),dest=nearest(poses,goal)
 if(previous!==start){cursor=start;speed=0}
 const next=advanceJourney(cursor,dest,speed,ms/1000)
 cursor=next.cursor;speed=next.speed
 previous=Math.round(cursor)
 return previous===dest?goal:poses[previous]
 }
 return {dispose,step,at(t:number,shown=-1){
 if(!available||dead||t>poses[poses.length-1])return
 const i=nearest(poses,t)
 const now=performance.now()
 // A direct scrub beyond decoder throughput uses full-res independent
 // frames. Do not start six new range requests per event during a fling.
 if(requested>=0&&Math.abs(i-requested)>4){
 lastSeek=now;clearTimeout(settle);settle=window.setTimeout(invalidate,90)
 }
 requested=i
 if(lastSeek&&now-lastSeek<78){
 if(frames.has(i)&&fast.enabled&&shown>=0&&i!==shown){
 fast.at(i,shown)
 return {frame:frames.get(i)!,index:i,pose:poses[i]}
 }
 if(!frames.has(i)){
 if(fast.enabled&&shown>=0){
 const result=fast.at(i,shown)
 if(result)return {...result,pose:poses[result.index],seek:true}
 // Keep the camera moving on the first ticks of a fling while the
 // independent decoder starts. Use only real poses along the requested arc.
 const dir=Math.sign(i-shown)
 const ahead=Math.min(8,Math.abs(i-shown))
 for(let step=ahead;step>0;step--){
 const index=shown+dir*step
 const frame=frames.get(index)
 if(frame)return {frame,index,pose:poses[index],seek:true}
 }
 return {waiting:true}
 }
 return
 }
 }
 if(i!==target){
 const group=lookup[i],dir=i<target?-1:1
 const desired=[group,group+dir,group-dir,group+2*dir,group+3*dir,group-2*dir].filter(g=>g>=0&&g<groups.length)
 if(desired.some((g,j)=>requests[j]!==g)||desired.length!==requests.length){
 requests=desired
 for(const key of queue.keys())if(!desired.includes(key))queue.delete(key)
 for(const key of desired)if(!loaded.has(key)&&!queue.has(key))preload(key)
 void pump()
 }
 target=i
 }
 const frame=frames.get(i)
 if(frame)return {frame,index:i,pose:poses[i]}
 }}
}
