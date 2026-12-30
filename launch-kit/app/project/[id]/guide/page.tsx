import {guidePath} from '../../../guide-source'
import {CopyButton} from '../../../kit'
import {readFile} from 'node:fs/promises'
import {PROJECTS} from '../../../projects'
import Link from 'next/link'
import {notFound} from 'next/navigation'
export const generateStaticParams=()=>PROJECTS.map(({id})=>({id}))
export default async function Guide({params}:{params:Promise<{id:string}>}){
 const {id}=await params
 const p=PROJECTS.find(p=>p.id===id)
 if(!p)notFound()
 const text=await readFile(guidePath(p.id),'utf8').catch(()=> 'Guide in progress.')
 const master=text.split('## START PROMPT')[1]?.split('## END PROMPT')[0].trim()
 return <article className="max-w-3xl mx-auto"><Link className="pill w-fit mb-6" href={'/project/'+p.id}>← {p.title}</Link><section className="panel"><div className="mb-5 actions">{master&&<CopyButton primary value={master} label="Copy Master Prompt"/>}<CopyButton value={text} label="Copy full guide"/></div>{text.split('\n\n').map((v,i)=>v.startsWith('## ')?<h2 key={i} className="mt-8 mb-3">{v.slice(3)}</h2>:v.startsWith('# ')?<h1 key={i} className="text-3xl font-semibold mb-5">{v.slice(2)}</h1>:<p key={i} className="whitespace-pre-wrap break-words leading-7 mb-4 text-zinc-300">{v}</p>)}</section></article>
}
