import fs from 'node:fs'
import path from 'node:path'
import {build} from 'vite'
import {audit} from './rights.mjs'
const id=process.argv[2]
if(!/^[a-z][a-z0-9-]*$/.test(id))throw Error('Specify a project slug')
if(id==='aurelle'){await import('./public-cinema.mjs');process.exit(0)}
const root=path.resolve('projects',id)
const records=audit(root)
const outDir=path.resolve('outputs',id+'-public')
const approved=file=>records[file]?.status==='approved'
await build({root,mode:'public-live',base:'./',publicDir:false,build:{outDir,emptyOutDir:true},plugins:[{
 name:'approved-assets',enforce:'pre',
 load(key){
  const file=path.relative(root,key.split('?')[0])
  if(file.startsWith('..')||file.startsWith('\0'))return
  if(/^(private|backups|raw|captures)\//.test(file)||records[file]?.status==='local')throw Error('Local asset imported '+file)
  if(!/\.(tsx?|jsx?|css|html|mjs)$/.test(file)&&!approved(file)&&file!=='project.json')throw Error('Unreviewed dependency '+file)
 }
}]})
for(const file of Object.keys(records)){
 if(!approved(file)||(!file.startsWith('public/')&&file!=='motera-map.json'))continue
 const dest=path.join(outDir,file.replace(/^public\//,''))
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.copyFileSync(path.join(root,file),dest)
}
for(const f of fs.readdirSync(outDir,{recursive:true})){
 if(/\.(html|js|css)$/.test(f)&&/\/Users\/|\/var\/folders|VERCEL_TOKEN=|reference-motion\.json|\.caringhornbill128\./.test(fs.readFileSync(path.join(outDir,f),'utf8')))throw Error('Private string in '+f)
}
console.log('Checked public output',outDir)
