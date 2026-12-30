'use client'
import {useState} from 'react'
import {Bookmark,Check,Search} from 'lucide-react'
import type {Idea} from './backlog'

import {useShortlist} from './shortlist'
const golden=[1,4,5,26,2]
const filters:Record<string,(idea:Idea)=>boolean>={
 'All ideas':()=>true,
 'Viral top 10':i=>i.rank>0,
 'Golden five':i=>golden.includes(i.id),
 'Close':i=>i.group==='Close',
 'Adjacent':i=>i.group==='Adjacent',
 'Experiment':i=>i.group==='Experiment',
 'Low effort':i=>i.effort.startsWith('Low'),
 'Original 01–25':i=>i.id<=25,
 'Batch 26–45':i=>i.id>=26&&i.id<=45,
 'Brainstorm 46–55':i=>i.id>=46&&i.id<=55,
 'Research 56–63':i=>i.id>=56&&i.id<=63
}

export default function Vault({ideas}:{ideas:Idea[]}){
 const {picked,status,toggle}=useShortlist()
 const [filter,choose]=useState('All ideas')
 const [query,search]=useState('')
 const [shortlist,showPicked]=useState(false)
 const count=ideas.filter(i=>picked.includes(i.id)).length
 const matches=ideas.filter(i=>(!shortlist||picked.includes(i.id))&&filters[filter](i)&&
  ['#'+String(i.id).padStart(2,'0'),i.title,i.hook,...i.notes].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 if(filter==='Viral top 10')matches.sort((a,b)=>a.rank-b.rank)
 if(filter==='Golden five')matches.sort((a,b)=>golden.indexOf(a.id)-golden.indexOf(b.id))
 function reset(){choose('All ideas');search('');showPicked(false)}
 return <>
  <p className="text-zinc-400">{ideas.length} reel ideas · <span aria-live="polite">{status}</span></p>
  <div className="sticky top-[65px] lg:top-0 bg-black/95 backdrop-blur py-4 mb-1 z-10">
   <div className="flex gap-2 flex-wrap">
    <label className="flex items-center gap-2 bg-zinc-950 rounded-xl border border-zinc-800 px-3 flex-auto min-w-0 max-sm:w-full">
     <Search size={16} className="text-zinc-500"/>
     <input style={{margin:0,border:0,background:'transparent',padding:'9px 0'}} type="search" aria-label="Search ideas" placeholder="Search ideas and hooks" value={query} onChange={e=>search(e.target.value)}/>
    </label>
    <select className="px-3 rounded-xl bg-zinc-950 border border-zinc-800 max-sm:flex-1 min-w-0" aria-label="Filter ideas" value={filter} onChange={e=>choose(e.target.value)}>
     {Object.keys(filters).map(k=><option key={k}>{k}</option>)}
    </select>
    <button aria-pressed={shortlist} style={shortlist?{color:'#ffe0b5',borderColor:'#996d40'}:{}} onClick={()=>{choose('All ideas');search('');showPicked(!shortlist)}}><Bookmark/> Shortlist ({count})</button>
   </div>
   <div className="flex items-center justify-between mt-2 text-xs text-zinc-400" role="status">
    {matches.length} {matches.length===1?'idea':'ideas'}{shortlist?' shortlisted':''}
    {(shortlist||query||filter!=='All ideas')&&<button style={{minHeight:26}} onClick={reset}>Show all</button>}
   </div>
  </div>
  {!matches.length&&<p className="panel">{shortlist&&!count?'Your shortlist is empty. Choose Pick on any idea to save it here.':'No matching ideas. Try another search or filter.'}</p>}
  <div className="grid md:grid-cols-2 gap-4">
   {matches.map(i=>{
    const saved=picked.includes(i.id)
    return <article key={i.id} className="panel flex flex-col gap-3" style={saved?{borderColor:'#996d40'}:{}}>
     <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-zinc-400">#{String(i.id).padStart(2,'0')} · {i.group} · {i.effort} effort</span>
      <button aria-pressed={saved} aria-label={(saved?'Unpick ':'Pick ')+i.title} style={saved?{color:'#ffe0b5'}:{}} onClick={()=>toggle(i.id)}>{saved?<Check/>:<Bookmark/>}{saved?'Picked':'Pick'}</button>
     </div>
     <h2 style={{fontSize:20,textTransform:'none',letterSpacing:'-.02em',color:'white'}}>{i.title}</h2>
     <p className="text-[#ffe0b5] text-base">{i.hook}</p>
     {i.notes.map(note=><p key={note} className="text-zinc-400">{note}</p>)}
     {filter==='Viral top 10'&&<p className="well">Rank {i.rank} · {i.reason}</p>}
     <div className="flex flex-wrap gap-3 mt-auto">{i.links.map((a,n)=><a key={n} className="underline underline-offset-4 text-xs text-zinc-300 hover:text-white" href={a.href} target="_blank" rel="noreferrer">{a.label}</a>)}</div>
    </article>
   })}
  </div>
 </>
}
