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
const token=process.env.VERCEL_TOKEN?.trim()
if(!token)throw Error('A Vercel token is required.')
async function request(endpoint,body){
 const response=await fetch('https://api.vercel.com/'+endpoint+'?slug=avi-539d',{
  method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
  body:body?JSON.stringify(body):undefined,redirect:'error',signal:AbortSignal.timeout(120000)
 })
 const data=await response.json()
 if(!response.ok)throw Error('Vercel '+response.status+' '+(data.error?.message||'Request failed').replaceAll(token,'[hidden]'))
 return data
}
const deploy=await request('v13/deployments',{name,target:'production',files,projectSettings:{framework:null}})
console.log('Deployment',deploy.id)
for(let i=0;i<90;i++){
 const d=await request('v13/deployments/'+deploy.id)
 if(d.readyState==='READY'){
  const url='https://'+(d.alias?.find(a=>a===name+'.vercel.app')||d.alias?.[0]||d.url)
  console.log(url)
  const check=await fetch(url+'/project/aurelle/',{signal:AbortSignal.timeout(20000)})
  if(!check.ok||!(await check.text()).includes('Creator Launch Kit'))throw Error('Deployed, but the project page could not be verified.')
  console.log('Verified',url+'/project/aurelle/')
  process.exit(0)
 }
 if(['ERROR','CANCELED'].includes(d.readyState))throw Error('Deployment '+d.readyState)
 await wait(3000)
}
throw Error('Check deployment status in Vercel before retrying.')
