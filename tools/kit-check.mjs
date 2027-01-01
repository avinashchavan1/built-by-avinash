import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
const {outputFiles}=await build({entryPoints:['launch-kit/app/projects.ts'],bundle:true,format:'esm',write:false})
const {PROJECTS}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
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
 for(const {id} of PROJECTS)await page.locator('a[href="/project/'+id+'/"]').waitFor({timeout:5000})
 fs.mkdirSync('outputs',{recursive:true})
 await page.screenshot({path:'outputs/release-desk.jpg',fullPage:true})
 for(const width of [1400,390]){
  await page.setViewportSize({width,height:850})
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Check overflow '+width)
 }
 const total=fs.readFileSync('studio/reel-ideas.html','utf8').split('<article').length-1
 assert.ok(total>0)
 const vault=page.getByRole('link',{name:/Idea Vault/})
 assert.equal(await vault.locator('small').textContent(),String(total))
 await vault.click()
 await page.getByLabel('Search ideas').waitFor()
 const cards=page.locator('article')
 await cards.first().waitFor()
 assert.equal(await cards.count(),total)
 const search=page.getByLabel('Search ideas')
 const filter=page.getByLabel('Filter ideas')
 const shortlist=page.getByRole('button',{name:/Shortlist/})
 for(const width of [1400,390]){
  await page.setViewportSize({width,height:850})
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Vault overflow '+width)
  await filter.selectOption({label:'Viral top 10'})
  assert.equal(await cards.count(),10)
  await page.getByRole('button',{name:'Show all'}).click()
  await search.fill('Vande Bharat Sleeper')
  await page.getByRole('button',{name:'Pick Vande Bharat Sleeper',exact:true}).click()
  await page.reload()
  await page.getByRole('button',{name:'Shortlist (1)'}).waitFor({timeout:5000})
  await shortlist.click()
  assert.equal(await cards.count(),1)
  await page.getByRole('button',{name:'Unpick Vande Bharat Sleeper',exact:true}).click()
  assert.equal(await cards.count(),0)
  await shortlist.click()
  assert.equal(await cards.count(),total)
 }
 console.log('Verified Idea Vault',total,'ideas, filters and shortlist persistence')
 const projects=fs.readdirSync('launch-kit/build-static/project',{withFileTypes:true})
  .filter(entry=>entry.isDirectory()).map(entry=>entry.name)
 assert.deepEqual([...projects].sort(),PROJECTS.map(p=>p.id).sort(),'Export the current catalog before deployment')
 for(const listing of ['designs','covers']){
  await page.goto(url+listing+'/')
  await page.getByRole('heading',{level:1}).waitFor()
  const cards=page.locator('a[href^="/project/"]:has(img)')
  const ids=await cards.evaluateAll(nodes=>nodes.map(a=>a.pathname.split('/')[2]).sort())
  assert.deepEqual(ids,[...projects].sort(),listing+' must include each exported project')
  await cards.locator('img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())))
  console.log('Verified '+listing+' cards:',ids.join(', '))
 }
 for(const id of projects){
  await page.goto(url+'project/'+id+'/')
  await page.getByRole('heading',{level:1}).first().waitFor()
  const doc=page.getByRole('link',{name:'Google Doc',exact:true})
  const project=PROJECTS.find(p=>p.id===id)
  if(project.draft && !project.doc && !project.live){
   assert.equal(await doc.count(),0)
   assert.equal(await page.getByRole('link',{name:'Live Site',exact:true}).count(),0)
   assert.ok(await page.getByRole('button',{name:'Plain Full DM'}).isDisabled())
   console.log('Verified unpublished draft',id)
  }else{
   assert.match(await doc.getAttribute('href'),/^https:\/\/docs\.google\.com\/document\/d\//)
   assert.equal(await doc.getAttribute('href'),project.doc)
   const site=page.getByRole('link',{name:'Live Site',exact:true})
   if(project.live){
    assert.equal(await site.getAttribute('href'),project.live)
    await page.getByRole('button',{name:'Plain Full DM'}).click()
    const message=await page.evaluate(()=>navigator.clipboard.readText())
    assert.deepEqual(message.match(/https:\/\/\S+/g),[project.live,project.doc],id+' DM links')
    console.log('Verified Live Site, Google Doc and both DM links',id)
   }else{
    assert.equal(await site.count(),0)
    await page.getByRole('button',{name:'Plain Full DM'}).click()
    const message=await page.evaluate(()=>navigator.clipboard.readText())
    assert.equal(message.split('https://').length,2,'A guide-only DM should contain one link')
    assert.ok(message.endsWith(await doc.getAttribute('href')))
    assert.doesNotMatch(message,/both links|live website/i)
   }
  }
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
  const published='studio/guides/'+id+'.md'
  const guide=fs.readFileSync(fs.existsSync(published)?published:'projects/'+id+'/BUILD-GUIDE.md','utf8')
  await page.goto(url+'project/'+id+'/guide/')
  await page.getByText('Copy Master Prompt').click()
  await page.getByText('Copied',{exact:true}).waitFor()
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),guide.split('## START PROMPT')[1].split('## END PROMPT')[0].trim())
  console.log('Verified copy',id)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();await server.close()}

await import('./shortlist-check.mjs')
