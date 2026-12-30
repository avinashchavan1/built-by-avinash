import {audit} from './rights.mjs'
import sharp from './image.mjs'
import {guideIssues} from './guide.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
const {outputFiles}=await build({entryPoints:['launch-kit/app/projects.ts'],bundle:true,format:'esm',write:false})
const {PROJECTS}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
const local=fs.readdirSync('projects').filter(id=>fs.existsSync('projects/'+id+'/project.json'))
const ids=process.argv[2]?[process.argv[2]]:[...new Set([...local,...PROJECTS.map(p=>p.id)])]
for(const id of ids){
 const p=PROJECTS.find(p=>p.id===id)
 const fail=msg=>{console.error(id+' · '+msg);process.exitCode=1}
 if(!p){fail('Add a Launch Kit entry');continue}
 if(!p.caption.trim()||p.dialogue.length!==2||!p.dialogue.every(Boolean)||!p.dm||p.replies.length!==4||!p.opening)fail('Incomplete social copy')
 if(!fs.existsSync('launch-kit/public'+p.cover))fail('Missing cover')
 if(!p.keyword.trim()||!p.replies.every(r=>r.trim()))fail('Missing keyword or reply')
 if(!fs.existsSync('launch-kit/public'+p.hero))fail('Missing landscape hero')
 try{
  const {width,height}=await sharp('launch-kit/public'+p.cover).metadata()
  if(width!==1080||height!==1920)fail('Expected 1080 × 1920 cover')
  const hero=await sharp('launch-kit/public'+p.hero).metadata()
  if(hero.width<=hero.height)fail('Hero must be landscape')
  if(local.includes(id))audit('projects/'+id,id==='flight'?JSON.parse(fs.readFileSync('studio/flight-public.json')):{})
  else if(id==='flight'&&!process.argv[2])console.log(id,'catalog check only. Source asset audit requires the private checkout.')
  else fail('Project source is required for a release')
 }catch(e){fail(e.message)}
 for(const size of [390,1080])for(const shot of ['opening','inside']){
  if(!fs.existsSync((id==='flight'?'studio/visual/flight/':'projects/'+id+'/visual/')+size+'-'+shot+'.jpg'))fail('Missing '+size+' '+shot+' baseline')
 }
 const published='studio/guides/'+id+'.md'
 const file=fs.existsSync(published)?published:'projects/'+id+'/BUILD-GUIDE.md'
 if(!fs.existsSync(file)||fs.readFileSync(file,'utf8').length<800)fail('Complete the build guide')
 else {
  const guide=fs.readFileSync(file,'utf8')
  guideIssues(guide,file===published?{guideVersion:2}:JSON.parse(fs.readFileSync('projects/'+id+'/project.json','utf8'))).forEach(fail)
 }
 for(const [kind,link] of [['site',p.live],['Google Doc',p.doc]]){
  if(!/^https:\/\//.test(link)||link===p.preview||kind==='Google Doc'&&!/^https:\/\/docs.google.com\/document\/d\/[\w-]+/.test(link)){
   fail('Missing public '+kind);continue
  }
  try{
   const response=await fetch(link,{signal:AbortSignal.timeout(15000)})
   if(!response.ok||new URL(response.url).hostname==='accounts.google.com')fail(kind+' unavailable without login')
   else if(kind==='Google Doc'){
    const src=link.split('/edit')[0]+'/export?format=txt'
    const text=await fetch(src,{signal:AbortSignal.timeout(20000)})
    const clean=t=>t.replace(/^#+ /gm,'').replace(/\s+/g,' ').trim()
    if(!text.ok||clean(await text.text())!==clean(fs.readFileSync(file,'utf8')))fail('Guide content differs from the public Doc')
    else console.log(id,'public guide text verified')
   }else console.log(id,kind,response.status,response.url)
  }catch{fail('Unable to verify '+kind)}
 }
}
