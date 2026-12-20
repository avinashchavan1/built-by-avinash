// Regression test for stopping outside B1 and loss of drawing-buffer quality.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try {
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,240))})
 await page.goto(process.argv[2]||'http://127.0.0.1:5173')
 await page.waitForSelector('canvas[data-ready]',{timeout:90000})
 await page.waitForSelector('#load',{state:'detached'})
 const seek=async v=>{
  await page.locator('input').evaluate((input,v)=>{
   input.value=v
   input.dispatchEvent(new Event('input'))
  },v)
  await page.waitForTimeout(400)
 }
 const arrived=async position=>{
  await page.waitForFunction(v=>+document.querySelector('input').value===v,position,{timeout:15000})
 }
 await seek(8)
 await page.evaluate(()=>{
  window.widths=new Set()
  const canvas=document.querySelector('canvas')
  const sample=()=>{widths.add(canvas.width);requestAnimationFrame(sample)}
  sample()
 })
 await page.getByRole('button',{name:/Board train/}).click()
 await arrived(13)
 const widths=await page.evaluate(()=>[...window.widths])
 console.log('Board train reached aisle, drawing widths',widths)
 assert.ok(Math.min(...widths)>=1120)
 await seek(11)
 await page.mouse.click(720,450)
 await arrived(13)
 console.log('Door click passed')
 await seek(10.5)
 await page.mouse.wheel(0,287)
 await arrived(13)
 console.log('Threshold wheel passed')
 await seek(11)
 await page.mouse.wheel(0,-270)
 await page.waitForFunction(()=>+document.querySelector('input').value<10.9)
 await page.waitForTimeout(700)
 assert.ok(+await page.inputValue('input')<10.9)
 console.log('Reverse at threshold passed')
 await page.setViewportSize({width:390,height:844})
 await seek(11)
 await page.touchscreen.tap(190,420)
 await arrived(13)
 console.log('Door tap passed')
 await seek(10.75)
 const client=await page.context().newCDPSession(page)
 for(let i=0;i<=10;i++)await client.send('Input.dispatchTouchEvent',{
  type:i===0?'touchStart':'touchMove',touchPoints:[{x:190,y:580-i*18}]})
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await arrived(13)
 console.log('Swipe passed')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
