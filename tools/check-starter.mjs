// Exercise the actual generator without creating fixtures in the user's projects.
import {realpathSync,mkdtempSync,cpSync,mkdirSync,symlinkSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(realpathSync(tmpdir()),'studio-start-'))
let browser,server
try{
 for(const path of ['templates','studio','tools','shared'])cpSync(path,join(dir,path),{recursive:true})
 mkdirSync(join(dir,'projects'))
 symlinkSync(resolve('node_modules'),join(dir,'node_modules'),'dir')
 cpSync('package.json',join(dir,'package.json'))
 execFileSync('npm',['run','--silent','new','--','motion-room','Harbour Lookout'],{cwd:dir})
 const root=join(dir,'projects/motion-room')
 const measure=process.argv.includes('--measure')
 const prepared=measure||process.argv.includes('--prepare')
 if(prepared)execFileSync(process.execPath,['tools/prepare.mjs'],{cwd:root,stdio:'inherit'})
 server=await createServer({root,cacheDir:join(dir,'cache'),server:{port:0,host:'127.0.0.1',fs:{allow:[dir,resolve('node_modules')]}}})
 await server.listen()
 browser=await chromium.launch({channel:'chrome',headless:!measure})
 const page=await browser.newPage({viewport:measure?{width:1440,height:900}:{width:960,height:600},deviceScaleFactor:measure?2:1,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(server.resolvedUrls.local[0])
 const capture=async label=>{
  if(!process.argv.includes('--review'))return
  mkdirSync('outputs/starter-review',{recursive:true})
  await page.waitForTimeout(350)
  await page.screenshot({path:'outputs/starter-review/'+label+'.jpg',quality:90})
 }
 const at=()=>Number(document.querySelector('canvas')?.dataset.position)
 await page.waitForFunction(()=>document.querySelector('canvas')?.dataset.position==='0.000000')
 if(prepared)await page.waitForSelector('canvas[data-source-frame]')
 if(measure){
  await page.bringToFront()
  for(const direction of [1,-1]){
   await page.evaluate(()=>{
    const canvas=document.querySelector('canvas[data-source-frame]')
    const rows=[]
    window.readJourney=()=>{observer.disconnect();return rows}
    const observer=new MutationObserver(()=>{
     const index=Number(canvas.dataset.sourceFrame)
     if(index!==rows.at(-1)?.[1])rows.push([performance.now(),index])
    })
    window.addEventListener('wheel',()=>{
     rows.push([performance.now(),Number(canvas.dataset.sourceFrame)])
     observer.observe(canvas,{attributes:true,attributeFilter:['data-source-frame']})
    },{passive:true,once:true})
   })
   await page.mouse.wheel(0,3100*direction)
   await page.waitForTimeout(1150)
   const rows=await page.evaluate(()=>window.readJourney())
   assert.ok(rows.length>2,'No decoded movement')
   const holds=rows.slice(1).map(([t],i)=>t-rows[i][0])
   const wrong=rows.slice(1).filter(([,n],i)=>(n-rows[i][1])*direction<0).length
   console.log('Source submissions',JSON.stringify({direction,hz:+((rows.length-1)*1000/(rows.at(-1)[0]-rows[0][0])).toFixed(1),firstMs:+holds[0].toFixed(1),maxHoldMs:+Math.max(...holds).toFixed(1),wrong}))
  }
  await page.keyboard.press('Home')
  await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.position)===0)
 }
 await capture('approach')
 await page.mouse.wheel(0,620)
 await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.position)>.35)
 await page.mouse.wheel(0,-620)
 await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.position)===0)
 const cdp=await page.context().newCDPSession(page)
 for(const [type,y] of [['touchStart',470],['touchMove',110],['touchEnd',0]]){
 await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:270,y}]:[]})
 }
 await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.position)>.92)
 await page.reload({waitUntil:'networkidle'})
 assert.equal(await page.evaluate(at),0)
 await page.mouse.wheel(0,800)
 await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.position)>.5)
 await page.keyboard.press('Home')
 await page.waitForFunction(()=>Number(document.querySelector('canvas').dataset.position)===0)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.getByRole('button',{name:/Enter/}).click()
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.position==='1.000000')
 await page.getByRole('button',{name:/Continue/}).click()
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.position==='2.000000')
 await capture('door')
 await page.keyboard.press('End')
 await page.getByRole('button',{name:'Start again'}).click()
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.position==='0.000000')
 await page.keyboard.press('h')
 await page.locator('footer').waitFor({state:'hidden'})
 await page.keyboard.press('h')
 await page.goto(server.resolvedUrls.local[0]+'#seat')
 await page.waitForFunction(()=>document.querySelector('canvas').dataset.position==='4.000000')
 await capture('seat')
 await page.setViewportSize({width:390,height:844})
 for(const [hash,t] of [['outlook',6],['evening',7],['arrival',10]]){
  await page.goto(server.resolvedUrls.local[0]+'#'+hash)
  await page.waitForFunction(t=>Number(document.querySelector('canvas').dataset.position)===t,t)
  await capture(hash)
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
 }
 await page.reload({waitUntil:'networkidle'})
 assert.equal(await page.evaluate(at),0)
 assert.equal(new URL(page.url()).hash,'')
 await capture('portrait')
 assert.deepEqual(errors,[])
 console.log('Generated a fresh project. Opening, wheel, reversal, touch, refresh, Home, End, links, portrait, controls and replay passed in Chrome.')
}finally{
 await browser?.close()
 await server?.close()
 rmSync(dir,{recursive:true,force:true})
}
