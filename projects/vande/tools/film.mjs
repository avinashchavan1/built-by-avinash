import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:!process.argv.includes('--headed')})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('live 3D'))console.log(m.text().slice(0,300))})
 const started=Date.now()
 await page.goto(process.argv[2]||'http://127.0.0.1:4181')
 await page.waitForSelector('canvas[data-ready]',{timeout:180000})
 const state=()=>page.evaluate(()=>{
  const c=document.querySelector('canvas'),v=document.querySelector('video')
  return {buffer:[c.width,c.height],source:c.dataset.playback,pose:document.querySelector('input').value,
   movie:v&&[v.videoWidth,v.videoHeight,v.duration,v.currentTime,!v.hidden,v.currentSrc.startsWith('blob:')]}
 })
 const initial=await state()
 console.log('Ready ms',Date.now()-started,initial)
 assert.equal(initial.source,'preloaded')
 assert.deepEqual(initial.buffer,[3840,2400])
 assert.ok(initial.movie[5])
 await page.waitForSelector('#load',{state:'detached'})
 if(process.argv.includes('--full'))await page.evaluate(()=>{
  const movie=document.querySelector('video')
  let last=0
  window.samples=[]
  function observe(now,meta){
   const elapsed=meta.expectedDisplayTime
   if(last&&elapsed>last)window.samples.push(elapsed-last)
   last=elapsed
   if(!movie.ended)movie.requestVideoFrameCallback(observe)
  }
  movie.requestVideoFrameCallback(observe)
 })
 await page.click('#options')
 await page.click('#play')
 await page.waitForFunction(()=>document.querySelector('video').currentTime>.7)
 assert.equal((await state()).movie[4],true)
 if(process.argv.includes('--full')){
  await page.waitForFunction(()=>document.querySelector('video').ended,null,{timeout:150000})
  const metrics=await page.evaluate(()=>{
   const v=document.querySelector('video'),q=v.getVideoPlaybackQuality()
   const times=window.samples.sort((a,b)=>a-b)
   return {intervalCount:times.length,p95:times[Math.floor(times.length*.95)],worst:times.at(-1),seconds:v.duration,frames:q.totalVideoFrames,dropped:q.droppedVideoFrames,displayedPerSecond:(q.totalVideoFrames-q.droppedVideoFrames)/v.duration}
  })
  console.log(metrics)
  await page.waitForFunction(()=>document.querySelector('input').value==='40')
 }else{
  await page.screenshot({path:'/tmp/4ksample.png'})
  await page.click('#play')
  const paused=await state()
  console.log('Paused',paused)
  assert.ok(!paused.movie[4]&&+paused.pose>0)
  await page.click('#play')
  await page.waitForFunction(()=>!document.querySelector('video').hidden)
  await page.mouse.wheel(0,300)
  await page.waitForTimeout(1100)
  const manual=await state()
  console.log('Scrolled',manual)
  assert.ok(!manual.movie[4]&&+manual.pose>+paused.pose)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
