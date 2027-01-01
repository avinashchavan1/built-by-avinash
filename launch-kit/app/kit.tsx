'use client'
import {useState,useRef,useEffect} from 'react'
import Link from 'next/link'
import {useProjectRecord} from './project-record'
import {ArrowLeft,ArrowUpRight,ChevronLeft,ChevronRight,Check,Copy,Download,ExternalLink,FileText,Film,Image as Photo,MessageCircle,Settings2,Sparkles,Video,Camera} from 'lucide-react'
import {PROJECTS,profile} from './projects'

export function CopyButton({value,label='Copy',primary=false}:{value:string,label?:string,primary?:boolean}){
 const [result,set]=useState(''),timer=useRef<number>(0)
 useEffect(()=>()=>clearTimeout(timer.current),[])
 async function copy(){
  let ok=true
  try{await navigator.clipboard.writeText(value)}catch{
   const t=document.createElement('textarea');t.value=value;t.style.cssText='position:fixed;top:0;left:-9999px'
   const prev=document.activeElement as HTMLElement
   document.body.append(t);t.select()
   try{ok=document.execCommand('copy')}catch{ok=false}finally{t.remove();prev?.focus()}
  }
  set(ok?'Copied':'Retry');clearTimeout(timer.current);timer.current=window.setTimeout(()=>set(''),1800)
 }
 return <button disabled={!value} onClick={copy} aria-live="polite" className={result==='Copied'?'copied':primary?'primary':''}>{result==='Copied'?<>Copied <Check/></>:<><Copy/>{result||label}</>}</button>
}
function Save({url}:{url:string}){
 const [problem,set]=useState(false)
 async function save(){
  set(false)
  try{
   const response=await fetch(url)
   if(!response.ok)throw Error()
   const file=new File([await response.blob()],url.slice(1),{type:'image/jpeg'})
   if(navigator.canShare?.({files:[file]})&&navigator.maxTouchPoints>0){await navigator.share({files:[file]});return}
  }catch(e){if(e instanceof Error&&e.name==='AbortError')return}
  try{const a=document.createElement('a');a.href=url;a.download=url.slice(1);a.click()}catch{set(true)}
 }
 return <button onClick={save} className="primary w-full mt-4 min-h-12"><Download/>{problem?'Retry download':'Save to Photos'}</button>
}
function isWeb(s:string,doc=false){
 try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&(!doc||u.hostname==='docs.google.com'&&/^\/document\/d\/[\w-]+/.test(u.pathname))}catch{return false}
}
export function Kit({index}:{index:number}){
 const p=PROJECTS[index]
 const defaults={status:'In Progress',dialogue:p.dialogue.join('\n'),caption:p.caption,dm:p.dm,live:p.live,doc:p.doc}
 const [edit,configure]=useState(false)
 const {d,change,syncStatus}=useProjectRecord(p.id,defaults)
 const live=isWeb(d.live)?d.live:'',doc=isWeb(d.doc,true)?d.doc:''
 const guideOnly=!!doc&&!live
 const draft=p.draft&&!doc&&!live
 const openingLabel=draft?'Show me the progress ':guideOnly?'Send me the guide ':'Send me the links '
 const links=[['🌐 Live Website',live],['📄 Full Prompt Doc',doc]].filter((_,i)=>!guideOnly||i===1)
 const dm=d.dm.replace(/https?:\/\/\S+/gi,'').trim()
 const full=doc&&dm?dm+'\n\n'+links.map(([name,url])=>name+'\n'+url).join('\n\n'):''
 const lines=d.dialogue.split('\n')
 function field(name:'caption'|'dm'|'dialogue',rows:number,label:string){
 return <textarea aria-label={label} rows={rows} value={d[name]} onChange={e=>change(name,name==='dialogue'?e.target.value.split('\n').slice(0,2).join('\n'):e.target.value)} onBlur={()=>{if(name==='dm')change('dm',dm)}}/>
 }
 const follow=draft?'Follow @builtbyavinash for updates on this build.':guideOnly?'Follow @builtbyavinash and tap “I’m following ✅” to get the guide.':'Follow @builtbyavinash for more builds, then tap “I’m following ✅” to get both links.'
 function pill(url:string,name:string){return url?<a className={'pill '+(name==='Live Site'?'primary':'')} href={url} target="_blank" rel="noreferrer">{name==='Live Site'?<ExternalLink/>:<FileText/>}{name}</a>:<button onClick={()=>configure(true)}>+ {name}</button>}
 return <>
 <div className="row mb-6"><Link className="pill" href="/designs"><ArrowLeft/>Designs</Link><div className="actions font-mono">{[index-1,index+1].map(i=>PROJECTS[i]&&<Link key={i} className="pill" href={'/project/'+PROJECTS[i].id}>{i<index&&<ChevronLeft/>}#{PROJECTS[i].number}{i>index&&<ChevronRight/>}</Link>)}</div></div>
 <section className="panel overflow-hidden !p-0">
 <div className="relative aspect-video sm:aspect-[21/9] max-h-[300px] w-full">
 <img className="absolute inset-0 object-cover w-full h-full" src={p.hero} alt=""/>
 <div className="hero absolute inset-0 flex flex-col justify-end p-5 sm:p-7"><div className="font-mono text-xs text-zinc-200 tracking-wider">#{p.number} · {p.emoji} {p.keyword}</div><h1 className="font-semibold text-3xl sm:text-4xl tracking-tight mt-2">{p.title}</h1><p className="text-zinc-300 mt-1.5 text-sm">{p.tagline}</p></div></div>
 <div className="row p-4 sm:px-6 sm:py-5 border-t border-zinc-900"><div className="seg">{['Ready to Post','Posted','In Progress'].map(s=><button key={s} aria-pressed={s===d.status} onClick={()=>change('status',s)}>{s}</button>)}</div>
 <div className="actions">{pill(live,'Live Site')}{live&&<CopyButton value={live} label="Live Link"/>}{pill(doc,'Google Doc')}{doc&&<CopyButton value={doc} label="Copy Doc Link"/>}<Link className="pill" href={'/project/'+p.id+'/guide'}><Sparkles/>/guide</Link><button aria-label="Edit release links" onClick={()=>configure(!edit)}><Settings2/></button></div></div>
 <p className="px-5 pb-3 text-xs text-zinc-400" aria-live="polite">{syncStatus}</p>
 {edit&&<div className="p-5 border-t border-zinc-800 grid gap-3 sm:grid-cols-2">{(['live','doc'] as const).map(k=><label key={k}>{k==='live'?'Public website':'Google Doc'}<input type="url" placeholder={k==='live'?'https://…':'https://docs.google.com/document/d/…'} value={d[k]} onChange={e=>change(k,e.target.value.trim())}/>{d[k]&&!isWeb(d[k],k==='doc')&&<small>Enter a valid HTTPS link</small>}</label>)}<span className="text-zinc-400">{p.preview&&<a className="underline" href={p.preview} target="_blank" rel="noreferrer">Open private preview ↗</a>}</span><button onClick={()=>configure(false)}>Done</button></div>}
 </section>
 <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 my-6">
 <section className="panel lg:col-span-5 flex flex-col"><div className="row mb-4"><h2><Photo/>9:16 Reel Cover</h2><a className="flex items-center gap-1 text-zinc-400 hover:text-white" href={p.cover} target="_blank" rel="noreferrer">Full Res <ArrowUpRight size={15}/></a></div><div className="well flex-1 grid place-items-center !p-3"><img src={p.cover} alt={p.title+' reel cover'} className="w-full max-w-[390px] rounded-lg"/></div><Save url={p.cover}/></section>
 <div className="lg:col-span-7 min-w-0 flex flex-col gap-6">
 <section className="panel"><div className="row"><h2><Film/>On-screen reel dialogue · 2-line POV</h2><div className="actions">{[0,1].map(i=><CopyButton key={i} label={'Line '+(i+1)} value={lines[i]||''}/>)}<CopyButton primary label="Copy Dialogue" value={d.dialogue}/></div></div>{field('dialogue',2,'Reel dialogue')}</section>
 <section className="panel"><div className="row"><h2><Camera/>Reel caption · {p.emoji}</h2><div className="actions"><CopyButton label="Copy Emoji" value={p.emoji}/><CopyButton primary label="Copy Caption" value={d.caption}/></div></div>{field('caption',9,'Reel caption')}</section>
 <section className="panel"><div className="row"><h2><MessageCircle/>Send a DM · {draft?'Draft':guideOnly?'1 link':'2 links'}</h2><div className="actions"><CopyButton label="Plain Full DM" value={full}/><CopyButton primary label="Copy DM Message" value={dm}/></div></div>{field('dm',4,'Direct message without URLs')}
 <h3 className="my-4">Link buttons · Zorcha / ManyChat</h3>
 <div className="well">{links.map(([name,url],i)=><div key={name} className="space-y-2 first:border-b first:border-zinc-800 first:pb-4 last:pt-4"><div className="row"><span>Button {i+1} · <b>{name}</b></span><CopyButton label="Copy Title" value={name}/></div><div className="row"><code className="flex-1 truncate">{url||'Link pending'}</code>{url?<CopyButton label="Copy URL" value={url}/>:<button onClick={()=>{configure(true);window.scrollTo(0,0)}}>Add URL</button>}</div></div>)}</div></section>
 </div></div>
 <section className="panel"><div className="row mb-5"><h2><Sparkles/>Advanced automations</h2><code>Trigger · Any keyword or {p.emoji} / {p.keyword}</code></div>
 <div className="grid gap-4 xl:grid-cols-3">
 <div className="well"><h3>Public comment replies</h3>{p.replies.map(r=><div key={r} className="row mt-3"><span className="flex-1">{r}</span><CopyButton value={r}/></div>)}</div>
 <div className="well"><div className="row"><h3>Opening message · Turn ON</h3><CopyButton label="Copy Text" value={p.opening}/></div><p className="my-4">{p.opening}</p><div className="row"><b>{openingLabel}{p.emoji}</b><CopyButton label="Copy Btn" value={openingLabel+p.emoji}/></div></div>
 <div className="well"><div className="row"><h3>Ask to follow · Turn ON</h3><CopyButton label="Copy Text" value={follow}/></div><p className="my-4">{follow}</p>{['Visit Profile',profile,'I’m following ✅'].map((s,i)=><div key={s} className="row mt-2"><span className="truncate flex-1" title={s}>{s}</span><CopyButton value={s} label={i===1?'Copy URL':'Copy Title'}/></div>)}</div>
 </div></section>
 <section className="panel mt-6"><h2><Video/>Video masters</h2>{p.masters.length?p.masters.map(m=><div key={m.path} className="row mt-4 well"><span><code>{m.file}</code><p className="mt-1">{m.role}</p></span><code>{m.spec}</code><CopyButton label="Copy Path" value={m.path}/></div>):<p className="text-zinc-400 mt-4">No video masters added yet.</p>}</section>
 </>
}
