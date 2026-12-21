// Serve a Vite --mode master build on localhost:4195. Encode consecutive
// frames straight from the WebGL canvas without screenshot or PNG readback.
import { chromium } from 'playwright-core'
import {openSync,closeSync,writeSync,writeFileSync} from 'node:fs'
const fps=120, path=process.argv[2]||'/tmp/vande'
const poses=[]
let v=0,p=-9
const smooth=(a,b,x)=>{const u=Math.min(1,Math.max(0,(x-a)/(b-a)));return u*u*(3-2*u)}
while(p<31){
 poses.push(p)
 const turn=Math.max(1-smooth(.05,.9,Math.abs(p-2.48)),smooth(7.87,8.54,p)*(1-smooth(9,9.65,p)))
 v+=(Math.min((31-p)*6,.395*(1-.31*turn))-v)*(1-Math.exp(-9/fps))
 p+=v/fps
 if(31-p<.0015&&Math.abs(v)<.023)break
}
poses.push(31)
writeFileSync(path+'.json',JSON.stringify(poses.map(n=>+n.toFixed(5))))
const fd=openSync(path+'.hevc','w')
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}})
 page.on('console',msg=>{if(msg.type()!=='warning')console.log(msg.text().slice(0,400))})
 page.on('pageerror',e=>console.log(e.message))
 await page.exposeFunction('appendChunk',s=>writeSync(fd,Buffer.from(s,'base64')))
 await page.goto(process.argv[3]||'http://127.0.0.1:4195/')
 await page.waitForSelector('canvas[data-ready]',{timeout:90000})
 await page.evaluate(async({fps,poses})=>{
  const c=document.querySelector('canvas')
  console.log(c.width,c.height,poses.length,window.capturePose?.name)
  if(c.width!==3840||c.height!==2160)throw Error('4K frame required')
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
  enc.configure({codec:'hvc1.1.6.L156.B0',hevc:{format:'annexb'},width:3840,height:2160,framerate:fps,bitrate:48000000,latencyMode:'realtime',hardwareAcceleration:'prefer-hardware'})
  const start=performance.now()
  for(let i=0;i<poses.length;i++){
   while(!error&&enc.encodeQueueSize>5)await new Promise(r=>setTimeout(r,2))
   if(error)throw error
   const time=i/fps
   window.capturePose(poses[i],time)
   const frame=new VideoFrame(c,{timestamp:Math.round(time*1e6),duration:Math.round(1e6/fps)})
   enc.encode(frame,{keyFrame:i%120===0});frame.close()
   if(i===24||i%240===239){
    await enc.flush();await write
    console.log('frames',count,i+1,'MB',(bytes/1e6).toFixed(1),'fps',(1000*count/(performance.now()-start)).toFixed(1))
    if(count!==i+1)throw Error('Encoder dropped frames')
   }
  }
  await enc.flush();await write;enc.close()
  if(count!==poses.length)throw Error('Missing frames')
  console.log('Finished',count)
 },{fps,poses})
}finally{closeSync(fd);await browser.close()}
