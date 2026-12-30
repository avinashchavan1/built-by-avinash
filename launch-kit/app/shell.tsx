'use client'
import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {Grid2X2,Image as Picture,Layers,LockKeyhole,ArrowRight,Clapperboard} from 'lucide-react'
import {PROJECTS} from './projects'

const hosted=process.env.NEXT_PUBLIC_STATIC_KIT==='1'
const duration=30*86400000, expiry='studio:until', pinKey='studio:pin'
async function digest(pin:string){
 const data=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(pin))
 return Array.from(new Uint8Array(data)).join('.')
}
function PinGate({unlock}:{unlock:()=>void}){
 const [pin,set]=useState(''),[error,fail]=useState(''),[first,confirm]=useState('')
 const input=useRef<HTMLInputElement>(null)
 const setup=!localStorage.getItem(pinKey)
 async function submit(e:React.FormEvent){
  e.preventDefault()
  if(pin.length!==4)return
  const hash=await digest(pin)
  set('');input.current?.focus()
  if(setup&&!first){confirm(hash);return}
  if(hash!==(first||localStorage.getItem(pinKey))){fail(setup?'PINs differ. Start again.':'Incorrect PIN. Try again.');confirm('');return}
  if(setup)localStorage.setItem(pinKey,hash)
  localStorage.setItem(expiry,String(Date.now()+duration))
  unlock()
 }
 return <section className="gate"><form onSubmit={submit} className="panel text-center">
  <div className="mx-auto w-fit rounded-2xl bg-zinc-800 p-3"><LockKeyhole size={22}/></div>
  <h1 className="mt-5 text-2xl font-semibold">{first?'Confirm your PIN':setup?'Create a studio PIN':'Unlock Studio'}</h1>
  <p className="mt-2 text-sm text-zinc-400">{setup?'Choose four digits for this browser.':'Enter your four-digit PIN.'}</p>
  <input ref={input} autoFocus autoComplete="off" type="password" aria-label="Studio PIN" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={pin} onChange={e=>{set(e.target.value.replace(/\D/g,''));fail('')}}/>
  {error&&<p role="alert" className="mb-3 text-red-300">{error}</p>}
  <button disabled={pin.length!==4} className="primary w-full">{setup&&!first?'Continue':'Unlock Studio'} <ArrowRight/></button>
  <p className="mt-5 text-xs text-zinc-500">Remembers this browser for 30 days</p>
 </form></section>
}
const navigation=(ideaCount:number)=>[{name:'Releases',url:'/releases',icon:Layers,count:PROJECTS.length},{name:'Designs',url:'/designs',icon:Grid2X2,count:PROJECTS.length},{name:'Reel Covers',url:'/covers',icon:Picture,count:PROJECTS.length},{name:'Idea Vault',url:'/ideas',icon:Layers,count:ideaCount}]
export function StudioShell({children,ideaCount}:{children:React.ReactNode,ideaCount:number}){
 const nav=navigation(ideaCount)
 const [open,set]=useState<boolean|null>(null),path=usePathname()
 useEffect(()=>{
  function check(){
   if(hosted){if(Number(localStorage.getItem(expiry))>Date.now())set(true);else void lock();return}
   const rest=Number(localStorage.getItem(expiry))-Date.now();set(rest>0&&rest<=duration)}
  function sync(e:StorageEvent){if(hosted&&e.key===expiry&&!e.newValue)location.reload();else check()}
  check();window.addEventListener('storage',sync);window.addEventListener('focus',check)
  const timer=setInterval(check,1000)
  return ()=>{clearInterval(timer);window.removeEventListener('storage',sync);window.removeEventListener('focus',check)}
 },[])
 async function lock(){
  if(hosted){
   set(null)
   try{
    const res=await fetch('/api/gate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'logout'})})
    if(!res.ok)throw Error()
   }catch{alert('Could not lock the studio. Check your connection and retry.');set(true);return}
   localStorage.removeItem(expiry)
   location.reload()
   return
  }
  localStorage.removeItem(expiry);set(false)
 }
 if(open===null)return null
 if(!open)return <PinGate unlock={()=>set(true)}/>
 return <><aside className="bg-[#070709] border-zinc-900 sticky top-0 z-20 flex items-center justify-between border-b px-5 py-3 lg:fixed lg:inset-y-0 lg:w-[240px] lg:flex-col lg:items-stretch lg:justify-start lg:border-r lg:py-7 lg:px-4">
 <Link href="/designs" className="flex items-center gap-3 lg:px-2"><span className="avatar"><Clapperboard size={19}/></span><span className="font-semibold">@builtbyavinash<small className="block font-normal text-zinc-500">Launch Studio</small></span></Link>
 <h2 className="max-lg:!hidden lg:block mt-9 mb-3 px-2 text-zinc-500">Workspace</h2>
 <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 flex rounded-2xl border border-zinc-800 bg-black/80 backdrop-blur-xl p-1.5 lg:static lg:translate-x-0 lg:flex-col lg:border-0 lg:p-0 lg:bg-transparent gap-1">{nav.map(n=><Link key={n.url} href={n.url} aria-current={path.replace(/\/$/,'')===n.url||n.url==='/designs'&&(path==='/'||path.startsWith('/project/'))?'page':undefined}><n.icon size={17}/>{n.name}<small>{n.count}</small></Link>)}</nav>
 <button className="lock lg:mt-auto" onClick={lock}><LockKeyhole/> Lock Studio</button>
 </aside><main className="lg:ml-[240px]"><div className="max-w-[1270px] mx-auto px-4 sm:px-8 xl:px-14 pt-6 lg:pt-10 pb-28">{children}</div></main></>
}
