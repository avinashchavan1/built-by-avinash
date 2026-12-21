import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:false})
try {
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 p.on('pageerror',e=>console.error(e))
 p.on('console',m=>{if(m.type()==='warning'&&!m.text().includes('SVGLoader'))console.log(m.text().slice(0,100))})
 await p.goto(process.argv[2]||'http://127.0.0.1:4181')
 await p.waitForSelector('canvas[data-ready]',{timeout:90000})
 await p.waitForSelector('#load',{state:'detached'})
 console.log(await p.evaluate(()=>{
  const el=document.querySelector('#scroll-film'),slider=document.querySelector('input')
  // Count actual fullscreen head-turn submissions separately from RAF.
  const surface=document.querySelector('canvas[data-ready]')
  const gl=surface.getContext('webgl2'),draw=gl.drawElements
  let turns=0
  gl.drawElements=function(mode,count,type,offset){
   draw.call(this,mode,count,type,offset)
   if(count===6&&el.hidden&&surface.dataset.turn==='ready')turns++
  }
  window.rows=[]
  function monitor(now){
   rows.push([now,performance.now(),el.hidden?-1:+el.dataset.sample,+slider.value,+(el.dataset.misses||0),turns])
   requestAnimationFrame(monitor)
  }
  requestAnimationFrame(monitor)
  return [...document.querySelectorAll('canvas')].map(c=>[c.width,c.height])
 }))
 const wait=n=>p.waitForTimeout(n)
 const report=async name=>{
  const rows=await p.evaluate(()=>window.rows.splice(0))
  const stats=(items,k)=>{
   const d=items.slice(1).map((a,i)=>a[k]-items[i][k]).sort((a,b)=>a-b)
   return [1000*d.length/(items.at(-1)[k]-items[0][k]),d[Math.floor(d.length*.99)],d.at(-1)].map(x=>x.toFixed(1)).join('/')
  }
  const changes=rows.filter((r,i)=>r[2]>=0&&r[2]!==rows[i-1]?.[2])
  const rendered=rows.filter((r,i)=>i&&r[5]!==rows[i-1][5])
  if(rendered.length>2)console.log(name,'turn draws',rendered.length,stats(rendered,0))
  const flip=rows.findIndex((r,i)=>i>0&&(r[2]<0)!==(rows[i-1][2]<0))
  const flipMs=flip>0?(rows[flip][0]-rows[flip-1][0]).toFixed(1):'-'
  console.log(name,'switch',flipMs,'RAF',stats(rows,0),'callback',stats(rows,1),'changed',changes.length>2?stats(changes,0):'-','misses',rows.at(-1)[4]-rows[0][4],'poses',rows[0][3],rows.at(-1)[3])
  if(name.startsWith('wheel'))assert.ok((rows.at(-1)[3]-rows[0][3])*Number(name.split(' ')[1])>0)

 }
 const seek=async v=>{
  await p.locator('input').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},v)
  await p.waitForFunction(v=>{
   const el=document.querySelector('#scroll-film')
   return !el.hidden&&+document.querySelector('input').value===v&&el.dataset.sample!=null
  },v,{timeout:10000})
  await wait(1400)
  console.log("staged",v,await p.evaluate(()=>document.querySelector("canvas").dataset.turn??"direct"))
  await p.evaluate(()=>window.rows=[])
 }
 const burst=async sign=>{for(let i=0;i<10;i++)await p.mouse.wheel(0,sign*450)}
 await seek(9)
 for(const dir of [1,-1,1,-1]){await burst(dir);await wait(1800);await report('wheel '+dir)}
 for(const pose of [11,14,18]){
  await seek(pose)
  await p.mouse.move(640,400);await p.mouse.down()
  await p.mouse.move(732,430,{steps:24});await p.mouse.up()
  await wait(210)
  assert.ok(await p.locator('#scroll-film').isHidden())
  await report('drag '+pose)
  await burst(1);await wait(990)
  assert.ok(await p.locator('#scroll-film').isVisible())
  await report('return '+pose)
 }
}finally{await browser.close()}
