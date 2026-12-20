import {build} from 'esbuild'
import fs from 'node:fs'
const {outputFiles}=await build({entryPoints:['launch-kit/app/projects.ts'],bundle:true,format:'esm',write:false})
const {PROJECTS}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const ids=process.argv[2]?[process.argv[2]]:fs.readdirSync('projects').filter(id=>fs.existsSync('projects/'+id+'/project.json'))
for(const id of ids){
 const p=PROJECTS.find(p=>p.id===id)
 const fail=msg=>{console.error(id+' · '+msg);process.exitCode=1}
 if(!p){fail('Add a Launch Kit entry');continue}
 if(!p.caption.trim()||p.dialogue.length!==2||!p.dialogue.every(Boolean)||!p.dm||p.replies.length!==4||!p.opening)fail('Incomplete social copy')
 if(!fs.existsSync('launch-kit/public'+p.cover))fail('Missing cover')
 const file='projects/'+id+'/BUILD-GUIDE.md'
 if(!fs.existsSync(file)||fs.readFileSync(file,'utf8').length<800)fail('Complete the build guide')
 else {
  const guide=fs.readFileSync(file,'utf8')
  if(!/## START PROMPT\s+[\s\S]{600,}## END PROMPT/.test(guide))fail('A standalone master prompt is required')
  if(/github\.com|\bgit\s+clone|\brepo(?:sitory)?\b|\/Users\/|file:\/\//i.test(guide))fail('Remove private source references')
 }
 for(const [kind,link] of [['site',p.live],['Google Doc',p.doc]]){
  if(!/^https:\/\//.test(link)||link===p.preview||kind==='Google Doc'&&!/^https:\/\/docs.google.com\/document\/d\/[\w-]+/.test(link)){
   fail('Missing public '+kind);continue
  }
  try{
   const response=await fetch(link,{signal:AbortSignal.timeout(15000)})
   if(!response.ok||new URL(response.url).hostname==='accounts.google.com')fail(kind+' unavailable without login')
   else console.log(id,kind,response.status,response.url)
  }catch{fail('Unable to verify '+kind)}
 }
}
