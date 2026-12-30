import {guideIssues} from './guide.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
test('create, discover, inherit defaults without a questionnaire and refuse overwrites',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'avinash-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 for(const name of ['tools','templates','studio','shared'])fs.cpSync(name,path.join(dir,name),{recursive:true})
 fs.mkdirSync(path.join(dir,'projects'))
 fs.symlinkSync(path.resolve('node_modules'),path.join(dir,'node_modules'),'dir')
 const run=(...args)=>spawnSync(process.execPath,['tools/studio.mjs',...args],{cwd:dir,encoding:'utf8'})
 const created=run('new','night-arena','Night Arena')
 assert.equal(created.status,0,created.stderr)
 assert.doesNotMatch(created.stdout,/\?/)
 assert.match(created.stdout,/Studio defaults active/)
 assert.doesNotMatch(run('brief','night-arena').stdout,/\?/)
 const inherited=run('direction','night-arena').stdout
 for(const text of ['Skip the kickoff questionnaire','native Google Doc','3D Studio','Vande Bharat Sleeper','Avinash Airlines','Design from one location','Two-link release','Live Site and Google Doc','builtbyavinash-launch-kit.vercel.app/designs/','cold first swipe','contact shadows','14-section','Refresh starts'])assert.ok(inherited.includes(text),text)
 assert.match(run('list').stdout,/night-arena Night Arena/)
 const app=path.join(dir,'projects/night-arena')
 assert.match(inherited,/must sync across devices automatically/)
 assert.match(fs.readFileSync(path.join(app,'AGENTS.md'),'utf8'),/must sync across devices automatically/)
 for(const file of ['src/main.tsx','src/core/App.tsx','src/camera/layout.ts','src/camera/JourneyCamera.tsx','src/environment/Gallery.tsx','src/ui/Controls.tsx','src/ui/style.css','tests/journey.mjs','test.mjs','docs/README.md','public','tools']){
  assert.ok(fs.existsSync(path.join(app,file)),file)
 }
 assert.match(fs.readFileSync(path.join(app,'docs/README.md'),'utf8'),/npm run check -- night-arena/)
 assert.match(fs.readFileSync(path.join(app,'index.html'),'utf8'),/src="\/src\/main.tsx"/)
 assert.match(fs.readFileSync(path.join(app,'src/main.tsx'),'utf8'),/shared\/start/)
 assert.match(fs.readFileSync(path.join(app,'src/camera/JourneyCamera.tsx'),'utf8'),/shared\/motion/)
 assert.match(run('direction','night-arena').stdout,/120 distinct camera frames/)
 assert.match(run('direction','night-arena').stdout,/Refresh always starts/)
 assert.deepEqual(audit(app),{})
 const draft=fs.readFileSync(path.join(dir,'projects/night-arena/BUILD-GUIDE.md'),'utf8')
 assert.match(draft,/Build Night Arena from scratch/)
 assert.match(draft,/START PROMPT[\s\S]+END PROMPT[\s\S]+Optional follow-up/)
 assert.ok(guideIssues(draft).some(e=>e.includes('placeholders')))
 const manifest=path.join(dir,'projects/night-arena/project.json')
 const data=JSON.parse(fs.readFileSync(manifest))
 assert.equal(data.guideVersion,2)
 const filled=draft.replace(/\{\{([^}]+)\}\}/g,(_,hint)=>hint+' '+hint+' '+hint)
 assert.deepEqual(guideIssues(filled,data),[])
 assert.ok(guideIssues(filled.replace('## 04','## 03'),data).some(e=>e.includes('04')))
 assert.ok(guideIssues(filled.replace(/## 08[^\n]*[\s\S]*?## 09/,'## 08 • Controls\nScroll.\n## 09'),data).some(e=>e.includes('08')))
 assert.ok(guideIssues(filled.split('## Optional')[0],data).some(e=>e.includes('troubleshooting')))
 data.references=['entrance.jpg']
 fs.writeFileSync(manifest,JSON.stringify(data))
 assert.notEqual(run('new','night-arena').status,0)
 assert.notEqual(run('new','../outside').status,0)
 const brief=path.join(dir,'projects/night-arena/BRIEF.md')
 const original=fs.readFileSync(brief,'utf8')
 assert.match(original,/Night Arena journey brief/)
 assert.match(original,/Full journey photo coverage/)
 const research=fs.readFileSync(path.join(app,'IMAGE-RESEARCH.md'),'utf8')
 assert.match(research,/Night Arena/)
 assert.match(research,/final reveal/)
 assert.match(inherited,/Before the first photo request, map the complete journey/)
 assert.match(inherited,/one ready-to-paste Gemini prompt at kickoff/)
 assert.doesNotMatch(inherited,/Creator Launch Studio|sync both|scroll-cinema/i)
 assert.match(inherited,/only this 3D Studio’s Launch Kit/)
 assert.ok(fs.existsSync(path.join(app,'src/location.ts')))
 const direction=run('direction','night-arena','Make the balcony tactile')
 assert.equal(direction.status,0,direction.stderr)
 for(const fragment of ['Night Arena','Make the balcony tactile','entrance.jpg','closest pass'])assert.ok(direction.stdout.includes(fragment))
 assert.doesNotMatch(direction.stdout,/Motera|Aurelle|wide entrance/)
 data.journey='Walk backstage'
 fs.writeFileSync(manifest,JSON.stringify(data))
 assert.match(run('direction','night-arena').stdout,/Current goal — Walk backstage/)
 assert.equal(fs.readFileSync(brief,'utf8'),original)
 for(const args of [[],['../outside'],['missing']])assert.notEqual(run('direction',...args).status,0)
 const questions=run('brief','night-arena','--questions').stdout
 assert.doesNotMatch(questions,/wide entrance/)
 assert.match(questions,/scale/)
 for(const task of ['check','export']){
 const result=run(task,'night-arena')
 assert.equal(result.status,0,result.stdout+result.stderr)
 }
 assert.ok(fs.existsSync(path.join(dir,'outputs/night-arena/index.html')))
 // A second design gets its own files and leaves existing edits alone.
 const camera=path.join(app,'src/camera/layout.ts')
 fs.appendFileSync(camera,'\n// custom stop\n')
 assert.equal(run('new','second-room').status,0)
 assert.equal(fs.readFileSync(path.join(dir,'projects/second-room/AGENTS.md'),'utf8'),fs.readFileSync(path.join(dir,'templates/venue/AGENTS.md'),'utf8'))
 assert.match(fs.readFileSync(camera,'utf8'),/custom stop/)
 assert.doesNotMatch(fs.readFileSync(path.join(dir,'projects/second-room/src/camera/layout.ts'),'utf8'),/custom stop/)
 assert.equal(run('new','night-arena').status,1)
 assert.match(fs.readFileSync(camera,'utf8'),/custom stop/)
})
test('reader guides work independently and reject private setup',()=>{
 const guide=fs.readFileSync('projects/aurelle/BUILD-GUIDE.md','utf8')
 const existing=JSON.parse(fs.readFileSync('projects/aurelle/project.json','utf8'))
 assert.deepEqual(guideIssues(guide,existing),[])
 assert.ok(guideIssues(guide,{guideVersion:2}).length)
 for(const bad of ['git clone example','https://github.com/example','/Users/example','file:///private','localhost:3000','## START PROMPT','{{unfinished}}']){
  assert.ok(guideIssues(guide+'\n'+bad).length,bad)
 }
 assert.ok(guideIssues(guide.replace('## END PROMPT','')).length)
})

import {audit} from './rights.mjs'
import {createHash} from 'node:crypto'
test('public assets require reviewed content and credits',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'studio-rights-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 const write=(file,text)=>fs.writeFileSync(path.join(root,file),text)
 write('rights.json','{}')
 write('wood.jpg','wood')
 assert.throws(()=>audit(root),/Review new/)
 const row={status:'approved',terms:'Original',credit:'Studio',sha256:createHash('sha256').update('wood').digest('hex')}
 write('rights.json',JSON.stringify({'wood.jpg':row}))
 assert.deepEqual(audit(root)['wood.jpg'],row)
 write('rights.json',JSON.stringify({'wood.jpg':{...row,status:'local'}}))
 assert.equal(audit(root)['wood.jpg'].status,'local')
 assert.deepEqual(audit(root,{'wood.jpg':row})['wood.jpg'],row)
 assert.throws(()=>audit(root,{'wood.jpg':{...row,sha256:'wrong'}}),/Review release asset/)
 write('rights.json',JSON.stringify({'wood.jpg':row}))
 write('wood.jpg','changed')
 assert.throws(()=>audit(root),/changed/)
 write('rights.json',JSON.stringify({'wood.jpg':{...row,credit:''}}))
 assert.throws(()=>audit(root),/terms or credit/)
})
test('published project fixtures have current rights records and two viewport baselines',()=>{
 for(const id of ['aurelle','motera','vande']){
  const root='projects/'+id
  assert.ok(Object.keys(audit(root)).length)
  assert.deepEqual(guideIssues(fs.readFileSync(root+'/BUILD-GUIDE.md','utf8')),[])
  for(const size of [390,1080])for(const shot of ['inside','opening'])assert.ok(fs.existsSync(root+'/visual/'+size+'-'+shot+'.jpg'))
 }
})

test('published guides work without access to private project sources',()=>{
 for(const id of ['vande','flight']){
  const text=fs.readFileSync('studio/guides/'+id+'.md','utf8')
  assert.deepEqual(guideIssues(text,{guideVersion:2}),[],id)
 }
})
