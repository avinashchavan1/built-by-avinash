import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
import * as blob from '@vercel/blob'
import createGate from './studio-gate.cjs'

const live=process.argv.includes('--private-store-test')
const path='tests/'+randomUUID()+'.json'
const records=new Map()
class Conflict extends Error {}
const memory={
 BlobPreconditionFailedError:Conflict,
 async get(key){const r=records.get(key); return r?{statusCode:200,blob:{etag:String(r.version)},stream:r.value}:null},
 async put(key,next,options){
  const version=records.get(key)?.version||0
  assert.equal(options.access,'private')
  if(version&&options.ifMatch!==String(version))throw new Conflict()
  records.set(key,{version:version+1,value:next})
 }
}
const gate=createGate({'project/aurelle/index.html':true},{KIT_PIN:'1256',KIT_SECRET:randomUUID()},live?blob:memory,path)
async function request(body,cookie=''){
 const headers={host:'studio.test',origin:'https://studio.test','content-type':'application/json',cookie}
 const res={setHeader(k,v){this[k]=v},end(data){this.data=data}}
 await gate({url:'/api/gate',method:'POST',headers,body,socket:{remoteAddress:'local'}},res)
 return res
}
assert.equal((await request({action:'shortlist'})).statusCode,401)
assert.equal((await request({action:'project',project:'aurelle'})).statusCode,401)
const server=await preview({build:{outDir:'launch-kit/build-static'},preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch({channel:'chrome'})
const url=server.resolvedUrls.local[0]+'ideas/'
const synced=p=>p.getByText('Synced across devices').waitFor({timeout:15000})
async function device(width,seed){
 const page=await browser.newPage({viewport:{width,height:850}})
 const cookie=(await request({action:'unlock',pin:'1256'}))['Set-Cookie'].split(';')[0]
 assert.equal((await request({action:'shortlist',changes:[[1,'bad']]},cookie)).statusCode,400)
 await page.route('**/api/gate',async route=>{
  const r=await request(route.request().postDataJSON(),cookie)
  await route.fulfill({status:r.statusCode,body:r.data||'',contentType:'application/json'})
 })
 await page.addInitScript(ids=>{
  localStorage.setItem('studio:until',String(Date.now()+120000))
  localStorage.setItem('avinash25',JSON.stringify(ids))
 },seed)
 await page.goto(url)
 await synced(page)
 return page
}
const toggle=(p,n)=>p.locator('article button').nth(n-1).click()
const count=async(p,n)=>p.getByRole('button',{name:'Shortlist ('+n+')'}).waitFor({timeout:15000})
try{
 const phone=await device(390,[1])
 const laptop=await device(1400,[2])
 await count(laptop,2)
 await phone.bringToFront()
 await count(phone,2)
 await Promise.all([toggle(phone,3),toggle(laptop,4)])
 await Promise.all([synced(phone),synced(laptop)])
 await laptop.bringToFront()
 await count(laptop,4)
 await toggle(laptop,1)
 await synced(laptop)
 const old=await device(390,[1])
 await count(old,3)
 assert.equal(await old.locator('article button').first().getAttribute('aria-pressed'),'false')
 await phone.bringToFront()
 await count(phone,3)
 const offline=route=>route.abort()
 await phone.route('**/api/gate',offline)
 await toggle(phone,5)
 await phone.getByText(/Changes pending/).waitFor()
 await phone.unroute('**/api/gate',offline)
 await phone.reload()
 await synced(phone)
 await laptop.bringToFront()
 await count(laptop,4)
 const projectURL=server.resolvedUrls.local[0]+'project/aurelle/'
 await phone.evaluate(()=>localStorage.setItem('kit:v1:aurelle',JSON.stringify({caption:'Existing phone caption'})))
 await phone.goto(projectURL)
 await synced(phone)
 await laptop.goto(projectURL)
 await synced(laptop)
 const caption=p=>p.getByLabel('Reel caption',{exact:true})
 assert.equal(await caption(laptop).inputValue(),'Existing phone caption')
 await Promise.all([caption(phone).fill('From phone'),laptop.getByRole('button',{name:'Posted',exact:true}).click()])
 await Promise.all([synced(phone),synced(laptop)])
 await Promise.all([phone.reload(),laptop.reload()])
 await Promise.all([synced(phone),synced(laptop)])
 assert.equal(await caption(laptop).inputValue(),'From phone')
 assert.equal(await phone.getByRole('button',{name:'Posted',exact:true}).getAttribute('aria-pressed'),'true')
 await laptop.route('**/api/gate',offline)
 await caption(laptop).fill('')
 await laptop.getByText(/Sync pending/).waitFor({timeout:5000})
 await laptop.unroute('**/api/gate',offline)
 await laptop.reload()
 await synced(laptop)
 await phone.reload()
 await synced(phone)
 assert.equal(await caption(phone).inputValue(),'')
 console.log('Verified project migration, concurrent status and caption edits, offline clearing and reload')
 console.log('Verified migration, simultaneous edits, removal, offline retry and cross-device sync',live?'with private storage':'in memory')
}finally{
 await browser.close()
 await server.close()
 if(live)await blob.del([path,path+'.aurelle.json'])
}
