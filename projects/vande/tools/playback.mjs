// Run from the studio root with Vande's local development server active.
// Separate playback measurement from screenshot capture to avoid readback stalls.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const headed=process.argv.includes('--headed')
const browser=await chromium.launch({channel:'chrome',headless:!headed})
try{
 const page=await browser.newPage({viewport:headed?{width:1440,height:900}:{width:1120,height:700}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push(m.text().slice(0,240))})
 console.log('Chrome',browser.version(),'blank page rAF Hz',await page.evaluate(async()=>{
 const tick=()=>new Promise(requestAnimationFrame)
 const start=await tick()
 for(let i=0;i<60;i++)await tick()
 return Math.round(60000/(await tick()-start)*61/60)
 }))
 const start=Date.now()
 await page.goto(process.argv.slice(2).find(s=>s.startsWith('http'))||'http://127.0.0.1:5173')
 await page.waitForSelector('canvas[data-ready]',{timeout:90000})
 console.log('Ready ms',Date.now()-start)
 await page.waitForTimeout(1200)
 const wall=Date.now()
 await page.evaluate(()=>{
  window.framesTaken=[]
  let previous=0
  const slider=document.querySelector('input')
  function sample(now){
   const t=Number(slider.value)
   if(t>0&&previous)window.framesTaken.push([t,now-previous,document.querySelector("canvas").width])
   previous=now
   if(t<40)requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
 })
 await page.click('#options')
 await page.locator('#play').press('Enter')
 for(let stop=1;stop<=40;stop++){
  await page.waitForFunction(goal=>Number(document.querySelector('input').value)>=goal,stop,{timeout:60000})
  const values=await page.evaluate(goal=>window.framesTaken.filter(([t])=>t>=goal-1&&t<goal).map(a=>a[1]),stop)
  const sorted=values.sort((a,b)=>a-b)
  const fps=1000*sorted.length/sorted.reduce((s,v)=>s+v,0)
  console.log(stop,'fps',fps.toFixed(1),'p95 ms',Math.round(sorted[Math.floor(.95*sorted.length)]),'peak ms',Math.round(sorted.at(-1)))
 }
 const frames=await page.evaluate(()=>window.framesTaken)
 console.log('Wall seconds',(Date.now()-wall)/1000)
 console.log('Canvas widths',Array.from(new Set(frames.map(f=>f[2]))))
 for(const [a,b] of [[0,7],[7,11],[11,13],[13,18],[18,23],[23,32],[32,36],[36,40],[0,40]]){
  const v=frames.filter(f=>f[0]>a&&f[0]<=b).map(f=>f[1]).sort((a,b)=>a-b)
  const mean=v.reduce((s,x)=>s+x,0)/v.length
  console.log(a+'-'+b,'FPS, mean, p95, max ms',...[1000/mean,mean,v[Math.floor(.95*v.length)],v.at(-1)].map(x=>x.toFixed(1)))
 }
 assert.ok(frames.length>200)
 assert.ok(frames.every(([t],i)=>!i||t>=frames[i-1][0]))
 console.log('Overall fps',Math.round(1000*frames.length/frames.reduce((s,f)=>s+f[1],0)))
 console.log('Frames over 55 ms',frames.filter(f=>f[1]>55).length,'of',frames.length)
 console.log('Slowest frames by slider position and ms',frames.sort((a,b)=>b[1]-a[1]).slice(0,8))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
