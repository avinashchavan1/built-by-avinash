import {guidePath} from '../guide-source'
import Link from 'next/link'
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {PROJECTS} from '../projects'
import history from '../../../studio/history.json'
export default function Releases(){
 const root=process.cwd()+'/../projects/'
 const ids=[...new Set([...PROJECTS.map(p=>p.id),...readdirSync(root).filter(id=>existsSync(root+id+'/project.json'))])]
 return <>
  <div className="mb-8"><h1 className="text-3xl font-semibold">Release desk</h1>
  <p className="mt-2 text-zinc-400">Saved project links and files at build time. Run the release check to verify public access.</p></div>
  <div className="grid gap-4 xl:grid-cols-3">{ids.map(id=>{
   const p=PROJECTS.find(x=>x.id===id)
   const project=p??JSON.parse(readFileSync(root+id+'/project.json','utf8'))
   const file=guidePath(id)
   const guide=existsSync(file)&&!readFileSync(file,'utf8').includes('{{')
   const visuals=id==='flight'?process.cwd()+'/../studio/visual/flight':root+id+'/visual'
   const tasks:[string,boolean][]=[['Launch copy',!!p?.caption],['Cover and hero',!!p&&[p.cover,p.hero].every(f=>existsSync('public'+f))],['Master prompt',guide],['Public guide',!!p?.doc],['Live site',!!p?.live],['Visual baselines',[390,1080].every(size=>['opening','inside'].every(shot=>existsSync(visuals+'/'+size+'-'+shot+'.jpg')))]]
   const remaining=tasks.filter(([,ok])=>!ok).length
   return <section key={id} className="panel">
    {p&&<img className="w-full aspect-video rounded-lg object-cover mb-5" src={p.hero} alt=""/>}
    <div className="row"><h3>{p?.title||project.title}</h3><span className={remaining?'text-amber-300':'text-emerald-300'}>{remaining?remaining+' pending':'Files linked'}</span></div>
    <ul className="my-5">{tasks.map(([label,ok])=><li key={label} className="row border-t border-zinc-800 py-2">{label}<span className={ok?'text-emerald-300':'text-amber-300'}>{ok?'✓':'Missing'}</span></li>)}</ul>
    <div className="actions">{p&&<Link className="pill" href={'/project/'+id}>Open kit</Link>}{p?.doc&&<a className="pill" href={p.doc}>Guide ↗</a>}{p?.live&&<a className="pill" href={p.live}>Visit ↗</a>}</div>
   </section>
  })}</div>
  <h2 className="mt-10 mb-4">Studio lessons</h2>
  {history.slice().reverse().map(row=><article key={row.lesson} className="border-t border-zinc-800 py-4 grid gap-2 md:grid-cols-[150px_1fr]"><h3>{row.project}</h3><div><strong>{row.lesson}</strong><p className="mt-1 text-zinc-400">{row.detail}</p></div></article>)}
 </>
}
