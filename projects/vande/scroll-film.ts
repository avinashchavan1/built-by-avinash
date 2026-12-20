// Read the offline master's single video track straight from the already
// downloaded blob. No network seeks, second encode or reversed movie.
export function readIndex(bytes:Uint8Array, length:number, count:number){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const u=(offset:number)=>view.getUint32(offset)
 function find(name:string,start:number,end:number){
  for(let i=start;i+8<=end;){
   const size=u(i)
   if(size<8)break
   if(String.fromCharCode(...bytes.subarray(i+4,i+8))===name)return [i+8,i+size] as const
   i+=size
  }
  throw Error('Missing MP4 box '+name)
 }
 const moov=find('moov',0,bytes.length)
 const trak=find('trak',...moov),mdia=find('mdia',...trak)
 const stbl=find('stbl',...find('minf',...mdia))
 const stsd=find('stsd',...stbl)
 const entry=find('hvc1',stsd[0]+8,stsd[1])
 const config=find('hvcC',entry[0]+78,entry[1])
 const description=bytes.slice(...config)
 const [sizes]=find('stsz',...stbl),[sync]=find('stss',...stbl)
 // package-master produces one contiguous, non-interleaved mdat with
 // decode order equal to presentation order (no audio or B frames).
 const [base,limit]=find('mdat',0,bytes.length)
 if(u(sizes+8)!==count||u(sizes+4)!==0||limit!==length)throw Error('Unknown master layout')
 const offsets=[base]
 for(let i=0;i<count;i++)offsets.push(offsets[i]+u(sizes+12+4*i))
 const keys=Array.from({length:u(sync+4)},(_,i)=>u(sync+8+4*i)-1)
 keys.push(count)
 if(keys[0]!==0||keys.some((k,i)=>i&&(k<=keys[i-1]||k-keys[i-1]>120))||offsets[count]!==limit)
  throw Error('Invalid sample table')
 return {offsets,keys,description}
}

export function nearest(values:number[],time:number){
 let a=0,b=values.length-1
 while(a<b){const m=(a+b)>>1;if(values[m]<time)a=m+1;else b=m}
 return a&&time-values[a-1]<values[a]-time?a-1:a
}

export async function openScrollFilm(blob:Blob,poses:number[],canvas:HTMLCanvasElement){
 if(typeof VideoDecoder==='undefined')return
 const {offsets,keys,description}=readIndex(new Uint8Array(await blob.slice(0,262144).arrayBuffer()),blob.size,poses.length)
 const config:VideoDecoderConfig={codec:'hvc1.1.6.L156.B0',codedWidth:3840,codedHeight:2160,
  description,hardwareAcceleration:'prefer-hardware',optimizeForLatency:true}
 if(!(await VideoDecoder.isConfigSupported(config)).supported)return
 const layer=document.createElement('canvas')
 layer.width=3840;layer.height=2160;layer.id='scroll-film'
 layer.hidden=true;layer.setAttribute('aria-hidden','true')
 const context=layer.getContext('2d',{alpha:false,desynchronized:true})
 if(!context)return
 const ctx=context
 canvas.after(layer)
 const groups=new Uint16Array(poses.length)
 for(let i=0;i<keys.length-1;i++)groups.fill(i,keys[i],keys[i+1])
 const frames=new Map<number,VideoFrame>()
 const loaded=new Set<number>()
 let wanted:number[]=[],busy=false,failed=false,last=-1
 // Retire surfaces a few at a time, outside the input / presentation task.
 const retired:VideoFrame[]=[]
 let draining=false
 function drain(){
  for(let n=0;n<6&&retired.length;n++)retired.pop()!.close()
  draining=retired.length>0
  if(draining)setTimeout(drain,5)
 }
 function release(group:number){
  for(let i=keys[group];i<keys[group+1];i++){
   const f=frames.get(i)
   if(f)retired.push(f)
   frames.delete(i)
  }
  loaded.delete(group)
  if(!draining){draining=true;setTimeout(drain,0)}
 }
 function fail(e:unknown){
  if(failed)return
  failed=true
  console.warn('Switching to live 3D',e)
  if(decoder.state!=='closed')decoder.close()
  for(const frame of frames.values())frame.close()
  frames.clear()
 }
 const decoder=new VideoDecoder({
  output(frame){
   const i=Math.round(frame.timestamp*120/1e6)
   frames.set(i,frame)
  },error:fail
 })
 decoder.configure(config)
 async function pump(){
  if(busy||failed)return
  busy=true
  try{
   while(!failed){
    for(const group of loaded)if(!wanted.includes(group))release(group)
    const group=wanted.find(g=>!loaded.has(g))
    if(group===undefined)break
    const start=keys[group],end=keys[group+1]
    const data=new Uint8Array(await blob.slice(offsets[start],offsets[end]).arrayBuffer())
    // HEVC references run forwards. Decode each group in bitstream order,
    // then present the same full resolution frames in either direction.
    for(let i=start;i<end;i++){
     if(decoder.decodeQueueSize>=12)await new Promise<void>(resolve=>{
      decoder.addEventListener('dequeue',()=>resolve(),{once:true})
     })
     decoder.decode(new EncodedVideoChunk({type:i===start?'key':'delta',timestamp:Math.round(i*1e6/120),
      data:data.subarray(offsets[i]-offsets[start],offsets[i+1]-offsets[start])}))
    }
    await decoder.flush()
    loaded.add(group)
   }
  }catch(e){fail(e)}
  finally{busy=false}
 }
 function request(i:number,dir:number){
  // Retain both neighbours for immediate reversals, prioritising travel.
  const group=groups[i],step=dir<0?-1:1
  if(wanted[0]===group&&(wanted[1]===group+step||wanted.length<3||group===0))return
  const next=[group,group+step,group-step].filter(g=>g>=0&&g+1<keys.length)
  if(next.length!==wanted.length||next.some((g,j)=>g!==wanted[j])){
   wanted=next
   void pump()
  }
 }
 let misses=0
 function present(i:number,dir:number){
  request(i,dir)
  if(last===i&&!layer.hidden)return true
  const f=frames.get(i)
  if(!f){layer.dataset.misses=String(++misses);return false}
  try{ctx.drawImage(f,0,0)}catch(e){fail(e);return false}
  layer.hidden=false
  last=i;layer.dataset.sample=String(i)
  return true
 }
 // Pay for the first full allocation before the user can start scrolling.
 wanted=[0,1,2].filter(g=>g+1<keys.length)
 await pump()
 if(failed||!frames.has(0)){layer.remove();return}
 // Allocate and initialise the 4K surface while still behind the loader.
 ctx.drawImage(frames.get(0)!,0,0)
 return {layer,present,request,poses,get failed(){return failed}}
}
export type ScrollFilm=NonNullable<Awaited<ReturnType<typeof openScrollFilm>>>
