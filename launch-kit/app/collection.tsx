import Link from 'next/link'
import {PROJECTS} from './projects'
export function Collection({title}:{title:string}){
return <>{title!=='Project ideas'&&<h1 className="text-3xl font-semibold mb-6">{title}</h1>}<div className="grid sm:grid-cols-2 gap-5">{PROJECTS.map(p=><Link className="panel hover:border-zinc-600" href={'/project/'+p.id} key={p.id}>
{title!=='Project ideas'&&<img className={'rounded-xl mb-4 w-full object-cover '+(title==='Designs'?'aspect-video':'aspect-[9/16]')} src={title==='Designs'?p.hero:p.cover} alt={p.title}/>}
<h2>#{p.number} · {p.title}</h2>{title==='Project ideas'&&p.ideas.map(i=><p key={i} className="border-t border-zinc-800 mt-4 pt-4">{i}</p>)}</Link>)}</div></>
}
