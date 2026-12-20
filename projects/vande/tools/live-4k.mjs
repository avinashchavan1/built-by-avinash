// Short interactive performance check. Do not run while encoding or filming.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:false})
try {
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const url=new URL(process.argv[2]||'http://127.0.0.1:4181/')
 url.searchParams.set('live','1')
 await p.goto(url.toString())
 await p.waitForSelector('canvas[data-ready]',{timeout:120000})
 await p.waitForSelector('#load',{state:'detached'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 for(const [from,to] of [[7,10],[10,14],[14,18],[22,26],[33,36]]){
  await p.locator('input').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},from)
  await p.waitForTimeout(450)
  await p.evaluate(()=>{
   window.samples=[]
   let last=0
   const input=document.querySelector('input'),canvas=document.querySelector('canvas')
   function read(now){
    if(last)window.samples.push([now-last,canvas.width,+input.value])
    last=now
    window.raf=requestAnimationFrame(read)
   }
   window.raf=requestAnimationFrame(read)
  })
  for(let n=from;n<to;n++)await p.keyboard.press('ArrowDown')
  await p.waitForFunction(goal=>Number(document.querySelector('input').value)===goal,to)
  const rows=await p.evaluate(()=>{cancelAnimationFrame(window.raf);return window.samples})
  const values=rows.filter(([,w,t])=>w===3840&&t>from&&t<=to).map(a=>a[0]).sort((a,b)=>a-b)
  assert.ok(values.length>0&&rows.every(a=>a[1]===3840))
  const mean=values.reduce((a,b)=>a+b,0)/values.length
  console.log(from+'–'+to,'FPS / mean / p95 / peak ms',...[1000/mean,mean,values[Math.floor(values.length*.95)],values.at(-1)].map(x=>x.toFixed(1)))
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
