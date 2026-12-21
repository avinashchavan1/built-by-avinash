import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const server=await preview({build:{outDir:'launch-kit/build-static'},preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1400,height:940},permissions:['clipboard-read','clipboard-write']})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 // Local static test only. The production server gate is tested separately.
 await page.addInitScript(()=>localStorage.setItem('studio:until',String(Date.now()+60000)))
 const url=server.resolvedUrls.local[0]
 await page.goto(url+'releases/')
 await page.getByText('Release desk').waitFor()
 fs.mkdirSync('outputs',{recursive:true})
 await page.screenshot({path:'outputs/release-desk.jpg',fullPage:true})
 for(const width of [1400,390]){
  await page.setViewportSize({width,height:850})
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Check overflow '+width)
 }
 const projects=fs.readdirSync('launch-kit/build-static/project',{withFileTypes:true})
  .filter(entry=>entry.isDirectory()).map(entry=>entry.name)
 assert.ok(projects.length>0,'No project pages exported')
 for(const id of projects){
  await page.goto(url+'project/'+id+'/')
  await page.getByRole('heading',{level:1}).first().waitFor()
  const doc=page.getByRole('link',{name:'Google Doc',exact:true})
  assert.match(await doc.getAttribute('href'),/^https:\/\/docs\.google\.com\/document\/d\//)
  for(const width of [1400,390]){
   await page.setViewportSize({width,height:850})
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id+' overflow '+width)
  }
  const cover=page.locator('img[alt$=" reel cover"]')
  await cover.evaluate(img=>img.decode())
  assert.deepEqual(await cover.evaluate(img=>[img.naturalWidth,img.naturalHeight]),[1080,1920])
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Save to Photos'}).click()])
  assert.deepEqual(fs.readFileSync(await download.path()),fs.readFileSync('launch-kit/public/'+id+'-cover.jpg'))
  console.log('Verified project and cover download',id)
  const guide=fs.readFileSync('projects/'+id+'/BUILD-GUIDE.md','utf8')
  await page.goto(url+'project/'+id+'/guide/')
  await page.getByText('Copy Master Prompt').click()
  await page.getByText('Copied',{exact:true}).waitFor()
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),guide.split('## START PROMPT')[1].split('## END PROMPT')[0].trim())
  console.log('Verified copy',id)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();await server.close()}
