// Explicit production command. No deployment on build, push or page load.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
const id=process.argv[2]
assert.ok(['motera','vande','flight'].includes(id),'Expected motera, vande or flight')
const name='builtbyavinash-'+id
const dir='outputs/'+id+'-public'
const live='https://'+name+'.vercel.app'
function run(...args){
 const r=spawnSync(process.execPath,args,{stdio:'inherit'})
 if(r.status!==0)throw Error('Failed '+args[0])
}
run('tools/studio.mjs','test',id)
run('tools/public.mjs',id)
run('tools/review.mjs',id)
if(!process.argv.includes('--production')){
 console.log('Verified locally. Use --production only for an authorized release.')
 process.exit(0)
}
if(fs.existsSync('.env.local'))process.loadEnvFile('.env.local')
const token=process.env.VERCEL_TOKEN?.trim()
async function api(endpoint,body){
 // Delegate authentication to the CLI when a project token isn't configured.
 if(!token){
  const args=['api','/'+endpoint,'--scope','avi-539d','--raw']
  if(body)args.push('--method','POST','--input','-')
  const cli=spawnSync('vercel',args,{encoding:'utf8',input:body?JSON.stringify(body):'',timeout:120000,maxBuffer:8*1024*1024})
  if(cli.status!==0)throw Error('Vercel CLI request failed for '+endpoint+'. Check vercel whoami and team access. '+(cli.error?.message||''))
  return JSON.parse(cli.stdout)
 }
 const r=await fetch('https://api.vercel.com/'+endpoint+'?slug=avi-539d',{
  method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(120000),
  headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
  body:body?JSON.stringify(body):undefined
 })
 if(!r.ok)throw Error('Vercel '+r.status+' for '+endpoint)
 return r.json()
}
const files=[]
for(const file of fs.readdirSync(dir,{recursive:true})){
 const path=dir+'/'+file,stat=fs.lstatSync(path)
 if(stat.isDirectory())continue
 const flightAsset=id==='flight'&&/^(assets\/(sky|crew)-[\w-]+\.png|surfaces\/[a-z]+-(color|normal|rough)\.png)$/.test(file)
 assert.ok(stat.isFile()&&(flightAsset||/^(index\.html|assets\/[\w.-]+\.(js|css)|motera-map\.json|people\/[\w.-]+\.(json|webp|txt))$/.test(file)),'Unexpected output '+file)
 files.push(file)
}
const teamProject=await api('v9/projects/builtbyavinash-aurelle')
assert.equal(teamProject.name,'builtbyavinash-aurelle','Verify the studio team before deploying')
// The deployment API caps inline request bodies at 10 MB. Transfer assets
// separately and send only the file manifest, including for a single large JS bundle.
async function deploy(){
 if(token){
  const manifest=[]
  for(const file of files){
   const data=fs.readFileSync(path.join(dir,file))
   const sha=createHash('sha1').update(data).digest('hex')
   manifest.push({file,sha,size:data.length})
  }
  const payload={name,target:'production',files:manifest,projectSettings:{framework:null}}
  for(let i=0;i<manifest.length;i+=4){
   await Promise.all(manifest.slice(i,i+4).map(async ({file,sha})=>{
    const r=await fetch('https://api.vercel.com/v2/files?slug=avi-539d',{
     method:'POST',redirect:'error',signal:AbortSignal.timeout(120000),
     headers:{Authorization:'Bearer '+token,'Content-Type':'application/octet-stream','x-vercel-digest':sha},
     body:fs.readFileSync(path.join(dir,file))
    })
    if(!r.ok)throw Error('Vercel upload '+r.status+' for '+file)
   }))
  }
  return api('v13/deployments',payload)
 }
 const project=await api('v9/projects/'+name)
 assert.equal(project.name,name)
 assert.ok(project.accountId&&project.accountId===teamProject.accountId&&project.id)
 // Isolate the CLI from the studio repository and its environment files.
 const stage=fs.mkdtempSync(path.join(os.tmpdir(),'venue-'))
 try{
  for(const file of files){
   const dest=path.join(stage,file)
   fs.mkdirSync(path.dirname(dest),{recursive:true})
   fs.copyFileSync(path.join(dir,file),dest)
  }
  const cli=spawnSync('vercel',['deploy','--yes','--prod','--scope','avi-539d'],{
   cwd:stage,env:{...process.env,VERCEL_ORG_ID:project.accountId,VERCEL_PROJECT_ID:project.id},
   encoding:'utf8',stdio:['ignore','pipe','inherit'],timeout:300000
  })
  if(cli.status!==0)throw Error('Deployment failed for '+name)
  const output=cli.stdout.trim()
  // Agent mode returns JSON, while interactive CLI versions print a URL.
  const result=output.startsWith('{')?JSON.parse(output):null
  const address=result?(result.deployment?.url||result.url):output
  assert.ok(address,'Missing deployment URL')
  const host=new URL(address.startsWith('https://')?address:'https://'+address).hostname
  assert.ok(host.endsWith('.vercel.app'))
  return api('v13/deployments/'+host)
 }finally{fs.rmSync(stage,{recursive:true,force:true})}
}
const deployed=await deploy()
assert.equal(deployed.name,name)
for(let i=0;i<90;i++){
 const state=await api('v13/deployments/'+deployed.id)
 if(['ERROR','CANCELED'].includes(state.readyState))throw Error(state.readyState)
 if(state.readyState==='READY'&&state.alias?.includes(name+'.vercel.app')){
  const page=await fetch(live,{redirect:'error'})
  // The alias may briefly serve the prior build after Vercel reports READY.
  if(!page.ok||await page.text()!==fs.readFileSync(dir+'/index.html','utf8')){
   await wait(3000)
   continue
  }
  run('tools/review.mjs',id,live)
  const entry='launch-kit/app/projects.ts'
  const src=fs.readFileSync(entry,'utf8')
  const pattern=id==='flight'?/("id": "flight",[^}]*?"live": ")([^"]*)"/:new RegExp("(\\{id:'"+id+"',[^}]*?live:')([^']*)'")
  const found=src.match(pattern)
  assert.ok(found&&(!found[2]||found[2]===live),'Review existing link')
  fs.writeFileSync(entry,src.replace(pattern,(_,prefix)=>prefix+live+prefix.at(-1)))
  run('tools/release.mjs',id)
  console.log('Verified',live)
  process.exit(0)
 }
 await wait(3000)
}
throw Error('Verify production alias before retrying')
