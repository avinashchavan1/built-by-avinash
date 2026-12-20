// Optional, local-only replay of the original tracking experiment.
import fs from 'node:fs'
export default ({mode})=>({
 plugins:mode==='private-replay'?[{
  name:'local-tracking',enforce:'pre',
  load(id){
   if(id.endsWith('/captured.ts'))return fs.readFileSync('private/captured-original.txt','utf8')
  }
 }]:[]
})
