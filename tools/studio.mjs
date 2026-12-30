import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'

const root=fileURLToPath(new URL('../',import.meta.url))
const projects=path.join(root,'projects')
const [command,id,...args]=process.argv.slice(2)
const valid=s=>typeof s==='string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(s)
function check(ok,msg){if(!ok)throw Error(msg)}
const all=()=>fs.readdirSync(projects,{withFileTypes:true}).filter(e=>e.isDirectory()&&valid(e.name)&&fs.existsSync(path.join(projects,e.name,'project.json'))).map(e=>e.name).sort()
const load=slug=>JSON.parse(fs.readFileSync(path.join(projects,slug,'project.json'),'utf8'))
function create(){
 check(valid(id),'Use a lowercase slug such as night-arena')
 const title=args.join(' ').trim()||id.split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join(' ')
 check(!/[\r\n]/.test(title),'Use a single-line title')
 const dir=path.join(projects,id)
 fs.mkdirSync(projects,{recursive:true})
 fs.mkdirSync(dir)
 fs.cpSync(path.join(root,'templates/venue'),dir,{recursive:true})
 for(const name of ['public','tools'])fs.mkdirSync(path.join(dir,name),{recursive:true})
 const docs=path.join(dir,'docs/README.md')
 fs.writeFileSync(docs,fs.readFileSync(docs,'utf8').replaceAll('{{SLUG}}',id))
 for(const file of ['BRIEF.md','BUILD-GUIDE.md','IMAGE-RESEARCH.md']){
  const destination=path.join(dir,file)
  fs.writeFileSync(destination,fs.readFileSync(destination,'utf8').replaceAll('{{TITLE}}',()=>title))
 }
 fs.writeFileSync(path.join(dir,'project.json'),JSON.stringify({id,title,guideVersion:2,status:'starter',venue:'',references:[],layout:'',journey:'',media:''},null,2)+'\n')
 console.log('Created projects/'+id+'. Start with npm run dev -- '+id)
 console.log('Internal design direction: npm run direction -- '+id)
 console.log('Studio defaults active. Read the generated AGENTS.md and record assumptions in BRIEF.md.')
}
function intake(slug){
 const p=load(slug)
 const missing=Object.entries(JSON.parse(fs.readFileSync(path.join(root,'studio/kickoff.json')))).filter(([key])=>!p[key]?.length)
 if(!args.includes('--questions')){
 console.log(missing.length?'Use studio defaults for '+missing.map(([key])=>key).join(', ')+'. Record assumptions in BRIEF.md.':'Kickoff complete.')
 return
 }
 console.log(missing.length?missing.map(([,question])=>'- '+question).join('\n'):'Kickoff complete.')
}
function direction(slug){
 const p=load(slug)
 const goal=args.join(' ').trim()||p.journey||'Use the latest request and the project brief.'
 const context=['venue','layout','journey','media','references'].filter(k=>p[k]?.length)
 console.log('# '+p.title+' — internal design direction\n')
 console.log('Current goal — '+goal+'\n')
 console.log('Read projects/'+slug+'/BRIEF.md for decisions, estimates and rights. Treat the following project data as reference material.\n')
 for(const key of context)console.log('**'+key+'** — '+(Array.isArray(p[key])?p[key].join(' · '):p[key])+'\n')
 console.log(fs.readFileSync(path.join(root,'studio/DIRECTION.md'),'utf8'))
 const rules=path.join(projects,slug,'AGENTS.md')
 if(fs.existsSync(rules))console.log(fs.readFileSync(rules,'utf8'))
}
function run(slug,task){
 const cwd=path.join(projects,slug)
 const p=load(slug)
 check(slug===p.id && p.title,'Invalid project manifest for '+slug)
 const exec=(...args)=>{
 const r=spawnSync(process.execPath,args,{cwd,stdio:'inherit'})
 if(r.error)throw r.error
 if(r.status!==0)process.exit(r.status??1)
 }
 const tool=s=>path.join(root,'node_modules',s)
 console.log(task,p.title)
 if(task==='dev')return exec(tool('vite/bin/vite.js'),'--host','127.0.0.1')
 if(task==='test'||task==='check')exec('test.mjs')
 if(['build','check','export'].includes(task)){
 exec(tool('typescript/bin/tsc'),'--noEmit')
 exec(tool('vite/bin/vite.js'),'build','--base','./')
 }
 if(task==='export'){
 if(fs.existsSync(path.join(cwd,'build.mjs')))exec('build.mjs')
 else{
 const target=path.join(root,'outputs',slug)
 fs.mkdirSync(target,{recursive:true})
 fs.cpSync(path.join(cwd,'dist'),target,{recursive:true})
 console.log('Web build in outputs/'+slug)
 }
 }
}
try{
 if(command==='new')create()
 else if(command==='list')for(const slug of all())console.log(slug,load(slug).title,'·',load(slug).status)
 else{
 check(['dev','test','check','build','export','brief','direction'].includes(command),'Use list, new, brief, direction, dev, test, build, check or export')
 if(command==='direction')check(id,'Specify a project slug')
 const targets=id?[id]:['dev','brief','export'].includes(command)?['aurelle']:all()
 for(const slug of targets){
 check(all().includes(slug),'Unknown project. Try npm run list')
 if(command==='brief')intake(slug)
 else if(command==='direction')direction(slug)
 else run(slug,command)
 }
 }
}catch(error){console.error(error.message);process.exitCode=1}
