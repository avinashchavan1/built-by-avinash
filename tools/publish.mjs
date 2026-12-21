// Explicit production command. No deployment on build, push or page load.
import fs from 'node:fs'
import {spawnSync} from 'node:child_process'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
const id=process.argv[2]
assert.ok(['motera','vande'].includes(id),'Expected motera or vande')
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
 assert.ok(stat.isFile()&&/^(index\.html|assets\/[\w.-]+\.(js|css)|motera-map\.json|people\/[\w.-]+\.(json|webp|txt))$/.test(file),'Unexpected output '+file)
 files.push({file,data:fs.readFileSync(path).toString('base64'),encoding:'base64'})
}
const teamProject=await api('v9/projects/builtbyavinash-aurelle')
assert.equal(teamProject.name,'builtbyavinash-aurelle','Verify the studio team before deploying')
const deployed=await api('v13/deployments',{name,target:'production',files,projectSettings:{framework:null}})
for(let i=0;i<90;i++){
 const state=await api('v13/deployments/'+deployed.id)
 if(['ERROR','CANCELED'].includes(state.readyState))throw Error(state.readyState)
 if(state.readyState==='READY'&&state.alias?.includes(name+'.vercel.app')){
  const page=await fetch(live,{redirect:'error'})
  assert.equal(await page.text(),fs.readFileSync(dir+'/index.html','utf8'))
  run('tools/review.mjs',id,live)
  const entry='launch-kit/app/projects.ts'
  const src=fs.readFileSync(entry,'utf8')
  const pattern=new RegExp("(\\{id:'"+id+"',[^}]*?live:')([^']*)'")
  const found=src.match(pattern)
  assert.ok(found&&(!found[2]||found[2]===live),'Review existing link')
  fs.writeFileSync(entry,src.replace(pattern,'$1'+live+"'"))
  run('tools/release.mjs',id)
  console.log('Verified',live)
  process.exit(0)
 }
 await wait(3000)
}
throw Error('Verify production alias before retrying')
