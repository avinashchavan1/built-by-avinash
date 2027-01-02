// Measure advancing display callbacks during real playback, independently
// from offline rendering. Run after the production build with Chrome installed.
import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:5194,strictPort:true,open:false}})
let browser
try{
 browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:1080,height:680},reducedMotion:'no-preference'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(server.resolvedUrls.local[0]+'#singh')
 await page.waitForSelector('canvas[data-position="4.000000"]',{state:'attached',timeout:180000})
 for(const [id,u] of [['singh',4],['aarti',12],['orbit',16]]){
  await page.evaluate(id=>location.hash=id,id)
  await page.waitForFunction(u=>+document.querySelector('canvas')?.dataset.position===u,u)
  const stats=await page.evaluate(async()=>{
   const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   const read=()=>Number(document.querySelector('canvas').dataset.position)
   const toggle=()=>document.querySelector('.next').click()
   toggle()
   const samples=[]
   for(let i=0;i<126;i++){
    const time=await frame()
    if(i>=6)samples.push([time,read()])
   }
   toggle()
   await frame()
   await frame()
   const paused=read()
   await new Promise(resolve=>setTimeout(resolve,200))
   const held=read()===paused
   toggle()
   for(let i=0;i<6;i++)await frame()
   const resumed=read()>paused
   toggle()
   const gaps=samples.slice(1).map(([t],i)=>t-samples[i][0]).sort((a,b)=>a-b)
   return {held,resumed,forward:samples.every((s,i)=>!i||s[1]>samples[i-1][1]),
    callbacksPerSecond:1000*gaps.length/(samples.at(-1)[0]-samples[0][0]),p95ms:gaps[Math.ceil(.95*gaps.length)-1]}
  })
  console.log(id,stats)
  assert.ok(stats.held&&stats.resumed&&stats.forward)
 }
 assert.deepEqual(errors,[])
}finally{await browser?.close();server.httpServer.close()}
