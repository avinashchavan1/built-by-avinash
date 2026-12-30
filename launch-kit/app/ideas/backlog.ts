import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'

// Read the studio's standalone backlog at export time. Never run its inline script.
const source=readFileSync(resolve(process.cwd(),'../studio/reel-ideas.html'),'utf8')
const ranks=[...source.matchAll(/^\s*\[(\d+), '(.+)'\],?$/gm)]
const seen=new Set<number>()
export const backlog=[...source.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)].map(([,attrs,body])=>{
 const id=Number(body.match(/<small>(\d+)/)?.[1])
 const group=attrs.match(/data-g="([^"]+)"/)?.[1]
 const effort=attrs.match(/data-e="([^"]+)"/)?.[1]
 const title=body.match(/<h2>(.*?)<\/h2>/)?.[1]
 const hook=body.match(/<strong>(.*?)<\/strong>/)?.[1]
 const notes=[...body.matchAll(/<p>(.*?)<\/p>/g)].map(m=>m[1])
 const links=[...body.matchAll(/<a [^>]*href="(https:\/\/[^"]+)"[^>]*>(.*?)<\/a>/g)].map(([,href,label])=>({href,label}))
 if(!id||seen.has(id)||!group||!effort||!title||!hook||!notes.length||links.length!==(body.match(/<a /g)||[]).length)
   throw Error('Check studio/reel-ideas.html near '+title)
 seen.add(id)
 const rank=ranks.findIndex(m=>Number(m[1])===id)
 return {id,group,effort,title,hook,notes,links,rank:rank+1,reason:ranks[rank]?.[2]}
})
if(!backlog.length||backlog.length!==source.split('<article').length-1)throw Error('Incomplete reel backlog')
export type Idea=typeof backlog[number]
