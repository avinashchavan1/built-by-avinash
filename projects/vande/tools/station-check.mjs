import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:!process.argv.includes('--headed')})
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(process.argv[2]||'http://127.0.0.1:4181')
 await p.waitForSelector('canvas[data-ready]',{timeout:90000})
 await p.waitForSelector('#load',{state:'detached'})
 const film=p.locator('#scroll-film')
 const seek=async v=>{
  await p.locator('input').evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('input'))},v)
  await film.waitFor({state:'visible'})
  await p.waitForTimeout(500)
 }
 const shot=async name=>p.screenshot({path:'/tmp/station-check-'+name+'.png'})
 await seek(5)
 for(const dir of [1,-1]){
  await p.evaluate(()=>{
   const layer=document.querySelector('#scroll-film')
   window.frames=[]
   function read(){
    frames.push([Number(layer.dataset.sample),layer.hidden])
    window.raf=requestAnimationFrame(read)
   }
   read()
  })
  for(let i=0;i<4;i++)await p.mouse.wheel(0,450*dir)
  await p.waitForFunction(d=>d*(+document.querySelector('input').value-6)>.94,dir)
  await p.waitForTimeout(1200)
  const rows=await p.evaluate(()=>{cancelAnimationFrame(raf);return frames})
  assert.ok(rows.length>100&&rows.every(([i,hidden],j)=>!hidden&&(!j||dir*(i-rows[j-1][0])>=0)))
  console.log(dir,rows.length,'concourse frames',rows[0][0],rows.at(-1)[0])
 }
 for(const [v,name] of [[5.6,'hall'],[8,'side'],[10.55,'door'],[32,'arrival'],[40,'desk']]){
  await seek(v)
  console.log(v,await p.locator('aside').innerText())
  if(v===32)assert.match(await p.locator('aside').innerText(),/Mumbai arrival/i)
  await shot(name)
 }
 await p.setViewportSize({width:390,height:844})
 await p.locator('input').evaluate(el=>{el.value='5.6';el.dispatchEvent(new Event('input'))})
 await p.waitForTimeout(500)
 await shot('portrait')
 assert.deepEqual(errors,[])
}finally{await b.close()}
