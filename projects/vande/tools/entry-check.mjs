// Verify the studio entry pattern in a new session and after a warm reload.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const at=value=>p.waitForFunction(v=>Number(document.querySelector('input').value)===v,value)
 const menu=p.locator('#journey-options')
 const open=()=>p.click('#options')
 await p.goto(process.argv[2]||'http://127.0.0.1:4181/?live')
 for(const width of [1280,390]){
  if(width===390){
   await p.setViewportSize({width,height:844})
   await p.reload()
  }
  await p.waitForSelector('canvas[data-ready]',{timeout:90000})
  await p.waitForSelector('#load',{state:'detached'})
  await at(0)
  assert.deepEqual(await p.locator('nav button:visible').allTextContents(),['Enter ↓'])
  await open()
  await menu.waitFor({state:'visible'})
  assert.ok(await menu.getByRole('button',{name:'Play journey'}).isVisible())
  const sound=menu.getByRole('button',{name:'Toggle ambience'})
  await sound.click();assert.equal(await sound.getAttribute('aria-pressed'),'true')
  await sound.click()
  const quality=menu.getByRole('button',{name:/Quality/})
  const initial=await quality.textContent()
  const modes=new Set()
  for(let i=0;i<3;i++){await quality.click();modes.add(await quality.textContent())}
  assert.equal(modes.size,3);assert.equal(await quality.textContent(),initial)
  await p.keyboard.press('Escape')
  await menu.waitFor({state:'hidden'})
  if(width===390)await p.tap('#next')
  else await p.click('#next')
  await at(2)
  await open()
  await p.keyboard.press('Escape')
  await menu.waitFor({state:'hidden'})
  await at(2)
  await open();await p.click('.skip');await at(16)
  await p.keyboard.press('Escape');await at(0)
  assert.ok(await p.getByRole('button',{name:'Enter ↓'}).isVisible())
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  console.log('Entry, options, shortcut and return passed at',width)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
