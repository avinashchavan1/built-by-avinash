import {existsSync} from 'node:fs'
import {resolve} from 'node:path'

// A public checkout can have an older example or no source folder at all.
export function guidePath(id:string){
 const published=resolve(process.cwd(),'../studio/guides',id+'.md')
 return existsSync(published)?published:resolve(process.cwd(),'../projects',id,'BUILD-GUIDE.md')
}
