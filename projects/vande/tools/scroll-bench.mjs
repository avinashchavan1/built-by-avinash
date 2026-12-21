import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:!process.argv.includes('--headed')})
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.on('console',m=>{if(!m.text().includes('SVGLoader'))console.log(m.text().slice(0,180))})
 p.on('pageerror',e=>console.log(e.message))
 const start=Date.now()
 await p.goto(process.argv[2])
 await p.waitForSelector('canvas[data-ready]',{timeout:90000})
 await p.waitForSelector('#load',{state:'detached'})
 console.log('ready',Date.now()-start,await p.evaluate(()=>Array.from(document.querySelectorAll('canvas')).map(c=>[c.id,c.width,c.height])))
 assert.equal(await p.locator('#scroll-film').count(),1)
 await p.evaluate(()=>{
  const el=document.querySelector('#scroll-film'),slider=document.querySelector('input')
  window.rows=[]
  for(const type of ['wheel','pointerdown','keydown','input'])window.addEventListener(type,e=>{
   if(type!=='wheel'||Math.abs(e.deltaY)!==450)console.log('input',type,e.target.tagName,e.key||e.deltaY||'',slider.value)
  },true)
  function monitor(now){
   window.rows.push([now, +el.dataset.sample,+slider.value,el.hidden,performance.now(),+(el.dataset.misses||0)])
   requestAnimationFrame(monitor)
  }
  requestAnimationFrame(monitor)
 })
 const all=process.argv.includes('--all')
 for(const sign of [1,-1]){
  await p.evaluate(()=>window.rows=[])
  for(let j=0;j<(all?76:12);j++)await p.mouse.wheel(0,sign*450)
  await p.waitForFunction(to=>Math.abs(+document.querySelector('input').value-to)<.001,sign<0?0:all?40:6.6,{timeout:130000})
  const rows=await p.evaluate(()=>window.rows)
  for(const k of [0,4]){
   const intervals=rows.slice(1).map((a,i)=>a[k]-rows[i][k]).sort((a,b)=>a-b)
   console.log(k?'callback':'raf','p99',intervals[Math.floor(.99*intervals.length)],'worst',intervals.at(-1),'misses',rows.at(-1)[5]-rows[0][5])
  }
  const visible=rows.filter(a=>!a[3])
  assert.ok(visible.length>300)
  assert.ok(rows.every(r=>!r[3]||r[2]<=.001),'Unexpected live frame')
  const unique=visible.filter((a,i)=>!i||a[1]!==visible[i-1][1])
  const times=unique.slice(1).map((a,i)=>[a[0]-unique[i][0],a[2]]).sort((a,b)=>a[0]-b[0])
  const duration=unique.at(-1)[0]-unique[0][0]
  console.log(sign,'samples',unique.length,'fps',(unique.length-1)*1000/duration,'rAF',(visible.length-1)*1000/duration,'p95',times[Math.floor(.95*times.length)],'peaks',times.slice(-5),'hidden',rows.filter(r=>r[3]&&r[2]>.001).length)
  const unexpected=unique.findIndex((r,i)=>i&&sign*(r[1]-unique[i-1][1])<0)
  if(unexpected>=0)console.log('Direction change',unique.slice(unexpected-2,unexpected+3))
  assert.ok(unique.every((r,i)=>!i||sign*(r[1]-unique[i-1][1])>0))
 }
}finally{await b.close()}
