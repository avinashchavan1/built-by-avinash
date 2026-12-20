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
 for(const id of ['motera','vande','aurelle']){
  const guide=fs.readFileSync('projects/'+id+'/BUILD-GUIDE.md','utf8')
  await page.goto(url+'project/'+id+'/guide/')
  await page.getByText('Copy Master Prompt').click()
  await page.getByText('Copied',{exact:true}).waitFor()
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),guide.split('## START PROMPT')[1].split('## END PROMPT')[0].trim())
  console.log('Verified copy',id)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();await server.close()}
