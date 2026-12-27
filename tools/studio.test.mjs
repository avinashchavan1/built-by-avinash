import {guideIssues} from './guide.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {spawnSync} from 'node:child_process'
test('create, discover, ask only missing questions and refuse overwrites',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'avinash-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 for(const name of ['tools','templates','studio','shared'])fs.cpSync(name,path.join(dir,name),{recursive:true})
 fs.mkdirSync(path.join(dir,'projects'))
 fs.symlinkSync(path.resolve('node_modules'),path.join(dir,'node_modules'),'dir')
 const run=(...args)=>spawnSync(process.execPath,['tools/studio.mjs',...args],{cwd:dir,encoding:'utf8'})
 const created=run('new','night-arena','Night Arena')
 assert.equal(created.status,0,created.stderr)
 assert.equal(created.stdout.split('\n- ').length,5)
 assert.match(run('list').stdout,/night-arena Night Arena/)
 const app=path.join(dir,'projects/night-arena')
 for(const file of ['src/main.tsx','src/core/App.tsx','src/camera/layout.ts','src/camera/JourneyCamera.tsx','src/environment/Gallery.tsx','src/ui/Controls.tsx','src/ui/style.css','tests/journey.mjs','test.mjs','docs/README.md','public','tools']){
  assert.ok(fs.existsSync(path.join(app,file)),file)
 }
 assert.match(fs.readFileSync(path.join(app,'docs/README.md'),'utf8'),/npm run check -- night-arena/)
 assert.match(fs.readFileSync(path.join(app,'index.html'),'utf8'),/src="\/src\/main.tsx"/)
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
 const direction=run('direction','night-arena','Make the balcony tactile')
 assert.equal(direction.status,0,direction.stderr)
 for(const fragment of ['Night Arena','Make the balcony tactile','entrance.jpg','closest pass'])assert.ok(direction.stdout.includes(fragment))
 assert.doesNotMatch(direction.stdout,/Motera|Aurelle|wide entrance/)
 data.journey='Walk backstage'
 fs.writeFileSync(manifest,JSON.stringify(data))
 assert.match(run('direction','night-arena').stdout,/Current goal — Walk backstage/)
 assert.equal(fs.readFileSync(brief,'utf8'),original)
 for(const args of [[],['../outside'],['missing']])assert.notEqual(run('direction',...args).status,0)
 const questions=run('brief','night-arena').stdout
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
