// Render directly from the project camera so output timing is independent of GPU speed.
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,renameSync} from 'node:fs'
import assert from 'node:assert/strict'
const id=process.argv[2],still=process.argv.includes('--still')
assert.match(id,/^[a-z][a-z0-9-]*$/)
const {readFileSync,existsSync}=await import('node:fs')
const custom='projects/'+id+'/shots.json'
const profile=existsSync(custom)?JSON.parse(readFileSync(custom,'utf8')):JSON.parse(readFileSync('studio/shots.json','utf8'))[id]
assert.ok(profile?.shots?.length,'Register camera poses in studio/shots.json')
const server=await createServer({root:'projects/'+id,mode:'master',server:{host:'127.0.0.1',port:0},logLevel:'error'})
await server.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
mkdirSync('outputs',{recursive:true})
let ff
try{
 const p=await browser.newPage({viewport:still?{width:1440,height:810}:{width:1080,height:1920}})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(server.resolvedUrls.local[0])
 await p.waitForFunction(()=>typeof window.capturePose==='function',null,{timeout:120000})
 const frame=async (v,t)=>Buffer.from(await p.evaluate(([v,t])=>{
  window.capturePose(v,t)
  const c=document.querySelector('canvas[data-ready]')||document.querySelector('canvas')
  const out=document.createElement('canvas')
  out.width=innerWidth;out.height=innerHeight
  out.getContext('2d').drawImage(c,0,0,innerWidth,innerHeight)
  return out.toDataURL('image/jpeg',.94).split(',')[1]
 },[v,t]),'base64')
 if(still){
  writeFileSync('outputs/'+id+'-hero.jpg',await frame(profile.hero,0))
  await p.setViewportSize({width:1080,height:1920})
  await p.waitForTimeout(400)
  writeFileSync('outputs/'+id+'-portrait.jpg',await frame(profile.cover,0))
 }else{
  const target='outputs/'+id+'-reel',fps=24
  ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','-','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-movflags','+faststart',target+'.tmp.mp4'],{stdio:['pipe','inherit','inherit']})
  const finished=once(ff,'close')
  let tick=0
  for(const [start,end,duration] of profile.shots){
   for(let i=0;i<duration*fps;i++){
    const f=i/(duration*fps-1)
    const data=await frame(start+(end-start)*f*f*(3-2*f),tick++/fps)
    if(!ff.stdin.write(data))await once(ff.stdin,'drain')
   }
   console.log(id,tick,'frames')
  }
  ff.stdin.end()
  assert.equal((await finished)[0],0)
  renameSync(target+'.tmp.mp4',target+'.mp4')
 }
}finally{ff?.kill();await browser.close();await server.close()}
