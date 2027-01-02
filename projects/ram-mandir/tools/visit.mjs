import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const server=await preview({preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const url=server.resolvedUrls.local[0]
try{
 const failed=await browser.newPage()
 await failed.route('**/assets/*.js',r=>r.abort())
 await failed.goto(url)
 await failed.getByText('Try again').waitFor({timeout:5000})
 await failed.close()
 console.log('Download failure shows retry')
 for(const [width,height] of [[1280,720],[390,844]]){
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  let release
  const gate=new Promise(resolve=>{release=resolve})
  await page.route('**/assets/*.js',async r=>{await gate;await r.continue()})
  await page.goto(url,{waitUntil:'commit'})
  await page.getByText('Loading the walkthrough…').waitFor()
  assert.ok(await page.locator('#root[inert]').count())
  release()
  await page.locator('#arrival').waitFor({state:'detached',timeout:60000})
  await page.waitForSelector('canvas[data-position="0.000000"]')
  console.log(width,'first frame ready')
  const begin=page.getByRole('button',{name:'Begin journey'})
  const buffer=await page.locator('canvas').evaluate(c=>[c.width,c.height])
  console.log('Render buffer',buffer)
  assert.equal(Math.max(...buffer),3840)
  if(width===1280){
   assert.deepEqual(buffer,[3840,2160])
   await page.keyboard.press('Space')
   await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.position)>.1)
   await page.keyboard.press('Space')
   await page.waitForFunction(()=>!document.querySelector('canvas').dataset.moving)
   await page.goto(url+'#temple')
   await page.waitForSelector('canvas[data-position="0.000000"]')
   const ms=await page.evaluate(async()=>{
    const button=document.querySelector('.next')
    const start=performance.now()
    button.click()
    while(document.querySelector('.next').textContent!=='Replay'){
     if(performance.now()-start>42000)throw Error('Tour exceeded time limit')
     await new Promise(requestAnimationFrame)
    }
    return performance.now()-start
   })
   console.log('Full visit',ms,'ms')
   assert.ok(ms>=38900&&ms<=40000)
   await page.waitForSelector('canvas[data-position="17.000000"]')
  }else{
   await begin.click()
   await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.position)>.1)
   await page.getByRole('button',{name:'Pause'}).click()
   await page.goto(url+'#darshan')
   await page.waitForSelector('canvas[data-position="10.000000"]')
   console.log('Mobile play, pause and darshan passed')
  }
  assert.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser.close();server.httpServer.close()}
