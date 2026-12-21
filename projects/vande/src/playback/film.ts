import {openScrollFilm,type ScrollFilm} from './scroll-film'
// All movie samples are native renders of the same scene. The pose table
// keeps manual navigation and the encoded timeline on a common coordinate.
export interface Film {
 scroll?:ScrollFilm
 video:HTMLVideoElement
 position:()=>number
 seek:(position:number)=>void
}

export async function preloadFilm(loader:HTMLElement,progress:(n:number,label:string)=>void):Promise<Film|undefined>{
 const video=document.createElement('video')
 if(!video.canPlayType('video/mp4; codecs="hvc1.1.6.L156.B0"'))return
 const controller=new AbortController(),{signal}=controller
 const skip=document.createElement('button')
 skip.textContent='Continue in live 3D'
 skip.onclick=()=>controller.abort()
 loader.append(skip)
 const base=import.meta.env.BASE_URL+'ride/'
 let url=''
 try{
  progress(64,'Preparing 4K playback…')
  const poses=await (await fetch(base+'frames.json',{signal})).json() as number[]
  const response=await fetch(base+'journey.mp4',{signal})
  if(!response.ok||!response.body)throw Error('Movie unavailable')
  const total=Number(response.headers.get('content-length'))
  let read=0,last=-1
  const stream=response.body.pipeThrough(new TransformStream<Uint8Array,Uint8Array>({
   transform(chunk,out){
    read+=chunk.length
    const mb=Math.floor(read/1e6)
    if(mb!==last){
     last=mb
     progress(total?64+34*read/total:70,'Loading 4K journey · '+mb+(total?' / '+Math.ceil(total/1e6):'')+' MB')
    }
    out.enqueue(chunk)
   }
  }))
  // Let the browser back a large blob with disk. Keep only a decoder queue
  // of full-resolution frames in RAM.
  const blob=await new Response(stream,{headers:{'Content-Type':'video/mp4'}}).blob()
  if(signal.aborted)return
  url=URL.createObjectURL(blob)
  video.muted=true;video.playsInline=true;video.preload='auto'
  video.id='film';video.hidden=true;video.setAttribute('aria-hidden','true')
  await new Promise<void>((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('Decoder timeout')),15000)
   signal.onabort=()=>{clearTimeout(timer);reject(Error('Skipped'))}
   video.onloadeddata=()=>{clearTimeout(timer);resolve()}
   video.onerror=()=>{clearTimeout(timer);reject(Error('Cannot decode HEVC'))}
   video.src=url
  })
  if(video.videoWidth!==3840||video.videoHeight!==2160||Math.abs(video.duration*120-poses.length)>1)throw Error('Movie and pose table differ')
  loader.after(video)
  const position=()=>poses[Math.min(poses.length-1,Math.round(video.currentTime*120))]
  function seek(t:number){
   let a=0,b=poses.length-1
   while(a<b){const m=(a+b)>>1;if(poses[m]<t)a=m+1;else b=m}
   if(Math.abs(video.currentTime-a/120)>.008)video.currentTime=a/120
  }
  progress(99,'Preparing bidirectional 4K frames…')
  const scroll=await openScrollFilm(blob,poses,document.querySelector('canvas')!).catch(e=>{
   console.warn('Live 3D scrolling active',e)
   return undefined
  })
  return {video,position,seek,scroll}
 }catch(e){
  if(url)URL.revokeObjectURL(url)
  if(!signal.aborted)console.warn('Playing in live 3D.',e)
 }finally{skip.remove()}
}
