// Run separately from playback.mjs. Captures intentionally stall GPU readback.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome'})
try {
 const page=await browser.newPage({viewport:{width:1120,height:700}})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.on('requestfailed',r=>errors.push(r.url()))
 await page.goto(process.argv[2]||'http://127.0.0.1:5173')
 await page.waitForSelector('canvas[data-ready]',{timeout:90000})
 await page.waitForSelector('#load',{state:'detached'})
 const output=process.argv[3]
 if(output)await mkdir(output,{recursive:true})
 const capture=async name=>{
  if(output)await page.screenshot({path:output+'/'+name+'.png'})
 }
 const at=async v=>page.waitForFunction(v=>+document.querySelector('input').value===v,v,{timeout:65000})
 const button=text=>page.getByText(text,{exact:true}).click()
 await capture('facade')
 await page.click('#options')
 await button('Sound off');await button('Mute')
 for(const mode of ['4K','Auto','Eco'])await button(mode)
 await page.keyboard.press('Escape')
 await page.evaluate(()=>{
  const slider=document.querySelector('input')
  window.route=[]
  function sample(){
   window.route.push(+slider.value)
   requestAnimationFrame(sample)
  }
  sample()
 })
 // Exercise actual wheel events and reverse at the console.
 for(let i=0;i<80;i++)await page.mouse.wheel(0,600)
 for(const stop of [2,5,7,9,11.8,12.33,13.5,15.45,16,17.66,19,20.8,24,26,28,30,32,34.5,36.6,38.6]){
  await page.waitForFunction(v=>+document.querySelector('input').value>=v,stop)
  await capture('forward-'+stop)
 }
 await at(40);await capture('console')
 for(let i=0;i<80;i++)await page.mouse.wheel(0,-600)
 for(const stop of [38.5,35.1,32.8,27,24,18,17.5,15.4,12.24,8.5,7,4,2]){
  await page.waitForFunction(v=>+document.querySelector('input').value<=v,stop)
  await capture('reverse-'+stop)
 }
 await at(0)
 const travel=await page.evaluate(()=>window.route)
 const turn=travel.indexOf(40)
 assert.ok(turn>0)
 const steps=travel.slice(1).map((v,i)=>v-travel[i])
 assert.ok(steps.slice(0,turn).every(v=>v>=0)&&steps.slice(turn).every(v=>v<=0))
 const peak=Math.max(...steps.map(Math.abs))
 console.log('Round trip samples',travel.length,'peak step',peak)
 assert.ok(peak<=.072)
 const seek=async v=>{
  await page.locator('input').evaluate((o,v)=>{o.value=v;o.dispatchEvent(new Event('input'))},v)
  await page.waitForTimeout(600)
 }
 await seek(16);await page.click('.tierChoice');await button('View 3-tier')
 await seek(18);await button('Lamp on');await button('Lower blind')
 await page.waitForTimeout(1500);await capture('blind')
 await button('Raise blind');await button('Lamp off')
 await seek(32);await button('Walk to cab');await at(40)
 await page.setViewportSize({width:390,height:844})
 for(const stop of [0,7,12,16,18,32,40]){
  await seek(stop);await capture('portrait-'+stop)
  assert.ok(await page.evaluate(()=>document.querySelector('nav').getBoundingClientRect().right<=innerWidth))
 }
 assert.deepEqual(errors,[])
 console.log('Wheel, reverse, ambience, quality, berth controls, cab and portrait passed')
}finally{await browser.close()}
