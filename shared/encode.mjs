// Serve a Vite --mode master build on localhost:5199. Encode consecutive
// frames straight from the WebGL canvas without screenshot or PNG readback.
import { chromium } from 'playwright-core'
import {openSync,closeSync,writeSync,writeFileSync} from 'node:fs'
export async function encodeJourney({segment,path,url,ready='canvas[data-position]'}){
const fps=120
writeFileSync(path+'.json',JSON.stringify(segment.map(n=>+n.toFixed(5))))
const fd=openSync(path+'.hevc','w')
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2})
 page.on('console',msg=>{if(msg.type()!=='warning')console.log(msg.text().slice(0,400))})
 page.on('pageerror',e=>console.log(e.message))
 await page.exposeFunction('appendChunk',s=>writeSync(fd,Buffer.from(s,'base64')))
 await page.goto(url)
 await page.waitForSelector(ready,{timeout:90000})
 await page.waitForTimeout(800)
 await page.evaluate(async({fps,poses})=>{
  const c=document.querySelector('canvas')
  console.log(c.width,c.height,poses.length,window.capturePose?.name)
  if(c.width!==2880||c.height!==1800)throw Error('Retina frame required')
  let count=0,error,write=Promise.resolve(),bytes=0
  const enc=new VideoEncoder({
   output(chunk){
    const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data)
    let str=''
    for(let j=0;j<data.length;j+=32768)str+=String.fromCharCode(...data.subarray(j,j+32768))
    write=write.then(()=>window.appendChunk(btoa(str)))
    count++;bytes+=data.length
   },error:e=>{error=e;console.error(e.message)}
  })
  enc.configure({codec:'hvc1.1.6.L156.B0',hevc:{format:'annexb'},width:2880,height:1800,framerate:fps,bitrate:100000000,latencyMode:'realtime',hardwareAcceleration:'prefer-hardware'})
  const start=performance.now()
  for(let i=0;i<poses.length;i++){
   while(!error&&enc.encodeQueueSize>5)await new Promise(r=>setTimeout(r,2))
   if(error)throw error
   const time=i/fps
   window.capturePose(poses[i],time)
   const frame=new VideoFrame(c,{timestamp:Math.round(time*1e6),duration:Math.round(1e6/fps)})
   enc.encode(frame,{keyFrame:i%20===0});frame.close()
   if(i===24||i%240===239){
    await enc.flush();await write
    console.log('frames',count,i+1,'MB',(bytes/1e6).toFixed(1),'fps',(1000*count/(performance.now()-start)).toFixed(1))
    if(count!==i+1)throw Error('Encoder dropped frames')
   }
  }
  await enc.flush();await write;enc.close()
  if(count!==poses.length)throw Error('Missing frames')
  console.log('Finished',count)
 },{fps,poses:segment})
}finally{closeSync(fd);await browser.close()}
}
