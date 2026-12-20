import {audit} from './rights.mjs'
import {build} from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../projects/aurelle/',import.meta.url))
const rights=audit(root)
const outDir=path.resolve(root,'../../outputs/aurelle-public')
await build({root,base:'./',publicDir:false,build:{outDir,emptyOutDir:true},plugins:[{
 name:'solar-edition',enforce:'pre',
 transform(source,id){
 if(!id.startsWith(root)||!id.endsWith('.tsx')&&!id.endsWith('.ts'))return
 return source.replaceAll('M A R V E L    S T U D I O S','A U R E L L E   F I L M S').replaceAll('Avengers','Solar').replaceAll('Doomsday','Drift').replaceAll('AVENGERS','SOLAR').replaceAll('DOOMSDAY','DRIFT').replaceAll('95.15','2.25').replaceAll('aurelle.tickets.v1','solar.tickets.v1').replaceAll('D E C E M B E R   1 8','O R I G I N A L   F I L M')
 }
}]})
for(const file of ['6.jpg','94.jpg','trailer.mp4']){
 if(rights['solar/'+file]?.status!=='approved')throw Error('Review Solar Drift replacement '+file)
 const original=fs.readFileSync(path.join(root,'public',file))
 const replacement=fs.readFileSync(path.join(root,'solar',file))
 if(!replacement.length||original.equals(replacement))throw Error('Private asset or empty file '+file)
 fs.writeFileSync(path.join(outDir,file),replacement)
}
for(const file of fs.readdirSync(path.join(outDir,'assets'))){
 const source=fs.readFileSync(path.join(outDir,'assets',file),'utf8')
 if(/avengers|doomsday|m a r v e l/i.test(source))throw Error('Private title present')
}
console.log('Solar Drift public build ready',outDir)
