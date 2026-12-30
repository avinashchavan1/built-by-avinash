// A separate, full-size intra track serves long jumps without decoding the
// skipped frames. All timestamps remain indices into the original camera path.
export type SeekIndex={stride:number,offsets:number[],description:number[]}
type Part={received?:number,bytes?:Uint8Array,first:number,name:string,seek:SeekIndex,config:VideoDecoderConfig}
export function randomAccess(base:string,signal:AbortSignal,invalidate:()=>void){
 const parts:Part[]=[],ready=new Map<number,VideoFrame>(),pending=new Set<number>()
 let decoder:VideoDecoder|undefined,active='',failed=false,latest=-1
 let flush=0,previous=-1,velocity=0
 function dispose(){
 failed=true;clearTimeout(flush)
 if(decoder&&decoder.state!=='closed')decoder.close()
 for(const f of ready.values())f.close()
 ready.clear();pending.clear();parts.length=0
 }
 function add(first:number,name:string,seek:SeekIndex,config:VideoDecoderConfig){
 const part:Part={first,name,seek,config:{...config,description:new Uint8Array(seek.description)}}
 parts.push(part)
 // The local studio workstation can cache the compressed random-access
 // track. Keep remote visitors and mobile devices on demand-loaded ranges.
 if(['127.0.0.1','localhost'].includes(location.hostname)&&innerWidth>960&&
 ((navigator as Navigator&{deviceMemory?:number}).deviceMemory??4)>=8){
 void fetch(base+'seek'+name+'.mp4',{signal,priority:'low'}).then(async response=>{
 if(!response.ok||!response.body||failed)return
 // A single 300 MB arrayBuffer() conversion can interrupt the first swipe.
 // Consume bounded chunks so the first poses can decode while the rest stream.
 const bytes=new Uint8Array(seek.offsets.at(-1)!)
 const reader=response.body.getReader()
 part.bytes=bytes;part.received=0
 let warmed=false
 while(!failed){
 const {done,value}=await reader.read()
 if(done)break
 if(failed||part.received+value.length>bytes.length){await reader.cancel();return}
 bytes.set(value,part.received)
 part.received+=value.length
 const count=Math.min(12,seek.offsets.length-1)
 if(first===0&&!warmed&&!decoder&&previous<0&&part.received>=seek.offsets[count]){
 warmed=true
 for(let j=0;j<count;j++)void fetchFrame(part,j,j*seek.stride)
 }
 }
 }).catch(()=>{})
 }
 }
 async function fetchFrame(p:Part,n:number,key:number){
 pending.add(key)
 try{
 const a=p.seek.offsets[n],b=p.seek.offsets[n+1]
 let bytes:Uint8Array<ArrayBuffer>|ArrayBuffer
 if(p.bytes&&b<=(p.received??0))bytes=p.bytes.subarray(a,b) as Uint8Array<ArrayBuffer>
 else{
 const r=await fetch(base+'seek'+p.name+'.mp4',{signal,headers:{Range:'bytes='+a+'-'+(b-1)}})
 if(r.status!==206){await r.body?.cancel();dispose();return}
 bytes=await r.arrayBuffer()
 }
 if(failed||signal.aborted||bytes.byteLength!==b-a)return
 if(!decoder)decoder=new VideoDecoder({
  output(frame){
   if(failed){frame.close();return}
   const index=Math.round(frame.timestamp*120/1e6)
   ready.get(index)?.close()
   ready.set(index,frame)
   while(ready.size>8){
    const oldest=ready.keys().next().value!
    ready.get(oldest)?.close();ready.delete(oldest)
   }
   invalidate()
  },error:dispose
 })
 if(active!==p.name){decoder.configure(p.config);active=p.name}
 decoder.decode(new EncodedVideoChunk({type:'key',timestamp:Math.round(key*1e6/120),data:bytes}))
 clearTimeout(flush)
 flush=window.setTimeout(()=>{if(decoder?.state==='configured')void decoder.flush().catch(dispose)},24)
 }catch{dispose()}finally{pending.delete(key)}
 }
 function at(index:number,shown:number){
 if(failed||!parts.length)return
 let p=parts[0]
 for(const part of parts)if(part.first<=index)p=part
 const delta=previous<0?0:index-previous
 previous=index
 if(delta)velocity=delta*velocity<=0?delta:velocity*.45+delta*.55
 const n=Math.min(p.seek.offsets.length-2,Math.round((index-p.first)/p.seek.stride))
 const key=p.first+n*p.seek.stride
 if(latest!==key&&!ready.has(key)&&!pending.has(key)&&pending.size<5){
 latest=key;void fetchFrame(p,n,key)
 }
 let best=shown
 // Preserve neighbouring completed samples through small variations in
 // decode latency. Bound the queue so a reversal takes effect immediately.
 const direction=Math.sign(index-shown),limit=Math.max(8,Math.abs(velocity)*3.4)
 const candidates=[...ready.keys()].filter(i=>(i-shown)*direction>0&&(i-index)*direction<=0)
 candidates.sort((a,b)=>direction*(a-b))
 if(candidates.length)best=candidates.find(i=>Math.abs(i-index)<=limit)??candidates.at(-1)!
 if(best!==shown)return {frame:ready.get(best)!,index:best}
 }
 return {add,at,dispose,get enabled(){return parts.length>0&&!failed}}
}
