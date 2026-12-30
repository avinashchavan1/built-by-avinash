import {createHash} from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
export function audit(root,release={}){
 root=fs.realpathSync(root)
 const records=JSON.parse(fs.readFileSync(path.join(root,'rights.json')))
 for(const [file,row] of Object.entries(release)){
  if(records[file]?.status!=='local'||records[file].sha256!==row.sha256||row.status!=='approved')throw Error('Review release asset '+file)
  records[file]=row
 }
 const files=fs.readdirSync(root,{recursive:false}).filter(f=>/\.(mp3|ogg|jpg|webp|png|glb|gltf|json|mp4|woff2?|wav|svg)$/i.test(f)&&!['project.json','rights.json','tsconfig.json','shots.json'].includes(f))
 if(fs.existsSync(path.join(root,'public')))for(const f of fs.readdirSync(path.join(root,'public'),{recursive:true})){
  const file='public/'+f
  if(!fs.statSync(path.join(root,file)).isDirectory()&&!f.endsWith('.DS_Store'))files.push(file)
 }
 for(const file of new Set([...files,...Object.keys(records)])){
  const row=records[file]
  if(!row)throw Error('Review new asset '+file)
  if(row.status==='local')continue
  if(row.status!=='approved'||!row.terms?.trim()||!row.credit?.trim())throw Error('Missing terms or credit for '+file)
  const name=path.resolve(root,file)
  if(!name.startsWith(path.resolve(root)+'/')||fs.realpathSync(name)!==name)throw Error('Unexpected asset path '+file)
  const digest=createHash('sha256').update(fs.readFileSync(name)).digest('hex')
  if(digest!==row.sha256)throw Error('Review changed asset '+file)
 }
 return records
}
