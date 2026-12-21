// Optional, local-only replay of the original tracking experiment.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'

export default ({mode})=>({
 plugins:mode==='private-replay'?[{
  name:'local-tracking',enforce:'pre',
  resolveId(source,importer){
   // The archived replay imports motion data relative to the app root.
   if(importer?.endsWith('/src/practice/captured.ts') &&
      (source==='./motion.json'||source==='./reference-motion.json'))
    return fileURLToPath(new URL(source,import.meta.url))
  },
  load(id){
   if(id.endsWith('/src/practice/captured.ts'))
    return fs.readFileSync(new URL('./private/captured-original.txt',import.meta.url),'utf8')
  }
 }]:[]
})
