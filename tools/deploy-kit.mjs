import fs from 'node:fs'
import path from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
const base='launch-kit/build-static'
const name='builtbyavinash-launch-kit'
const files=[]
function collect(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const item=path.join(dir,entry.name)
  if(entry.name.startsWith('.')||entry.isSymbolicLink())throw Error('Unexpected file '+item)
  if(entry.isDirectory()){collect(item);continue}
  if(!/\.(html|txt|css|js|woff2?|jpg|webp|png|svg|ico|json)$/.test(item))throw Error('Unexpected file '+item)
  const data=fs.readFileSync(item)
  if(/caringhornbill128|\/Users\/avinashchavan|github\.com\/avinashchavan1|VERCEL_TOKEN=/.test(data.toString()))throw Error('Private reference in '+item)
  files.push({file:path.relative(base,item),data:data.toString('base64'),encoding:'base64'})
 }
}
collect(base)
for(const file of ['index.html','project/aurelle/index.html','project/aurelle/guide/index.html']){
 if(!files.some(f=>f.file===file))throw Error('Missing '+file)
}
console.log('Checked',files.length,'static files for',name)
if(process.argv.includes('--check'))process.exit(0)
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
const url='https://'+name+'.vercel.app'
const packed=gzipSync(JSON.stringify(Object.fromEntries(files.map(f=>[f.file,f.data])))).toString('base64')
import {build} from 'esbuild'
const gate=await build({entryPoints:['tools/studio-gate.cjs'],bundle:true,platform:'node',format:'cjs',target:'node22',write:false})
const code=gate.outputFiles[0].text+
 "\nmodule.exports=module.exports(JSON.parse(require('node:zlib').gunzipSync(Buffer.from('"+packed+"','base64')).toString()),process.env)"
const config={rewrites:[{source:'/(.*)',destination:'/api/gate?asset=$1'}]}

if(process.argv.includes('--cli')){
 assert(process.argv.includes('--reuse-access'),'CLI releases require existing access settings')
 const stage=fs.mkdtempSync(path.join(tmpdir(),'studio-gate-'))
 const cli=(...args)=>execFileSync('vercel',[...args,'--scope','avi-539d'],{cwd:stage,stdio:'inherit'})
 try{
  cli('link','--yes','--project',name)
  const linked=JSON.parse(fs.readFileSync(path.join(stage,'.vercel/project.json'),'utf8'))
  assert.equal(linked.projectName,name)
  assert.equal(linked.projectId,'prj_JyuoqhLRCcynfEkabrYKFqHLbYDG')
  assert.equal((await fetch(url+'/designs/')).status,401,'Check existing studio gate')
  fs.mkdirSync(path.join(stage,'api'))
  fs.writeFileSync(path.join(stage,'api/gate.js'),code)
  fs.writeFileSync(path.join(stage,'vercel.json'),JSON.stringify(config))
  cli('deploy','--prod','--yes')
  for(const route of ['/ideas/','/designs/','/project/flight/','/project/flight/guide/','/flight.jpg','/flight-cover.jpg']){
   const r=await fetch(url+route)
   assert.equal(r.status,401,route)
   if(route.endsWith('/'))assert((await r.text()).includes('Unlock Studio'),route)
  }
  const privateCheck=await fetch(url+'/api/gate',{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({action:'shortlist'})})
  assert.equal(privateCheck.status,401)
  console.log('Gate verified. Check the signed-in Designs page and project before handoff.')
 }finally{fs.rmSync(stage,{recursive:true,force:true})}
 process.exit(0)
}
const token=process.env.VERCEL_TOKEN?.trim()
if(!token)throw Error('A Vercel token is required.')
async function request(endpoint,body){
 const response=await fetch('https://api.vercel.com/'+endpoint+(endpoint.includes('?')?'&':'?')+'slug=avi-539d',{
  method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
  body:body?JSON.stringify(body):undefined,redirect:'error',signal:AbortSignal.timeout(120000)
 })
 const data=await response.json()
 if(!response.ok)throw Error('Vercel '+response.status+' '+data.error?.code)
 return data
}
import {randomInt,randomBytes} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const project=await request('v9/projects/'+name)
assert.equal(project.name,name)
assert(project.targets.production.alias.includes(name+'.vercel.app'))
const privateDir=process.env.STUDIO_PRIVATE||'private'
const reuse=process.argv.includes('--reuse-access')
if(!reuse)fs.mkdirSync(privateDir,{recursive:true,mode:0o700})
function secret(file,generate){
 const dest=path.join(privateDir,file)
 if(!fs.existsSync(dest))fs.writeFileSync(dest,generate()+'\n',{mode:0o600,flag:'wx'})
 return fs.readFileSync(dest,'utf8').trim()
}
if(!fs.existsSync(path.join(privateDir,'studio-pin.txt'))||(!reuse&&!fs.existsSync(path.join(privateDir,'session.key')))){
 if(reuse)throw Error('Existing studio credentials required')
 const existing=await request('v10/projects/'+name+'/env')
 if(existing.envs.some(e=>['KIT_PIN','KIT_SECRET'].includes(e.key)))throw Error('Recover the studio credentials before deploying')
}
const pin=secret('studio-pin.txt',()=>String(randomInt(10000)).padStart(4,'0'))
const key=reuse?null:secret('session.key',()=>randomBytes(32).toString('hex'))
assert(/^\d{4}$/.test(pin)&&(reuse||key.length===64))
const post=(action)=>fetch(url+'/api/gate',{method:'POST',headers:{Origin:url,'Content-Type':'application/json'},body:JSON.stringify({action,pin:action==='unlock'?pin:undefined}),redirect:'error'})
async function verify(){
 const pages=files.filter(f=>/^project\/[a-z0-9-]+\/(guide\/)?index\.html$/.test(f.file))
 const paths=['/','/designs/','/releases/',...pages.map(f=>'/'+f.file.slice(0,-'index.html'.length)),'/'+files.find(f=>f.file.endsWith('.js')).file,'/'+files.find(f=>f.file.endsWith('.webp')).file,'/project/aurelle/index.txt']
 await Promise.all(paths.map(async p=>{
  const r=await fetch(url+p)
  assert.equal(r.status,401,p+' signed out '+r.status)
  if(p==='/')assert((await r.text()).includes('Unlock Studio'))
 }))
 const login=await post('unlock')
 assert.equal(login.status,204)
 const cookie=login.headers.get('set-cookie').split(';')[0]
 await Promise.all(paths.map(async p=>{
  const r=await fetch(url+p,{headers:{cookie}})
  assert.equal(r.status,200,p+' authenticated '+r.status)
  const f=files.find(f=>f.file===p.slice(1)+(p.endsWith('/')?'index.html':''))
  assert(f&&Buffer.from(await r.arrayBuffer()).toString('base64')===f.data,'Asset mismatch '+p)
 }))
 const logout=await post('logout')
 assert(logout.headers.get('set-cookie')?.includes('Max-Age=0'))
 console.log('Verified protected routes, signed-in assets and logout on',url)
}
if(process.argv.includes('--verify')){await verify();process.exit(0)}
if(reuse){
 // A content-only release must not replace the deployed PIN or session secret.
 const login=await post('unlock')
 assert.equal(login.status,204,'Check the current studio PIN before deploying')
}else await request('v10/projects/'+name+'/env?upsert=true',Object.entries({KIT_PIN:pin,KIT_SECRET:key}).map(([key,value])=>({key,value,type:'sensitive',target:['production']})))
const deploy=await request('v13/deployments',{name,target:'production',files:[{file:'api/gate.js',data:code},{file:'vercel.json',data:JSON.stringify(config)}],projectSettings:{framework:null}})
console.log('Deployment',deploy.id)
for(let i=0;i<90;i++){
 const d=await request('v13/deployments/'+deploy.id)
 if(d.readyState==='READY'&&d.alias?.includes(name+'.vercel.app')){
  await verify()
  process.exit(0)
 }
 if(['ERROR','CANCELED'].includes(d.readyState))throw Error('Deployment '+d.readyState)
 await wait(3000)
}
throw Error('Check deployment status in Vercel before retrying.')
