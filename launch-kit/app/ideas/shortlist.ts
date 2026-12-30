'use client'
import {useEffect,useRef,useState} from 'react'

const legacy='avinash25'
const cache='studio:shortlist'
const prefix='studio:change:'
const hosted=process.env.NEXT_PUBLIC_STATIC_KIT==='1'
type Change=[number,boolean]

export function useShortlist(){
 const [picked,setPicked]=useState<number[]>([])
 const [status,setStatus]=useState('Syncing…')
 const change=useRef<(id:number)=>void>(()=>{})
 useEffect(()=>{
  let stopped=false,busy=false,again=false,remote:number[]=[],seed:number[]=[]
  const pending=new Map<number,boolean>()
  function selected(){
   const ids=new Set([...remote,...seed])
   for(const [id,on] of pending)if(on)ids.add(id);else ids.delete(id)
   return ids
  }
  function render(){setPicked([...selected()])}
  function load(){
   try{
    const value=localStorage.getItem(cache)
    const list=JSON.parse(value??localStorage.getItem(legacy)??'[]')
    if(!Array.isArray(list))throw Error()
    const ids=list.filter(id=>Number.isSafeInteger(id)&&id>0&&id<=10000)
    remote=value?ids:[]
    seed=value?[]:ids
    for(const key of Object.keys(localStorage))if(key.startsWith(prefix)){
     const id=Number(key.slice(prefix.length))
     if(Number.isSafeInteger(id)&&id>0&&id<=10000)pending.set(id,localStorage.getItem(key)==='1')
    }
   }catch{setStatus('Browser storage unavailable')}
   render()
  }
  async function sync(){
   if(stopped)return
   if(busy){again=true;return}
   if(!hosted){setStatus('Local preview');return}
   busy=true
   const changes:Change[]=[...pending]
   try{
    const r=await fetch('/api/gate',{method:'POST',cache:'no-store',keepalive:true,
     headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),
     body:JSON.stringify({action:'shortlist',seed,changes})})
    if(stopped)return
    if(r.status===401){setStatus('Unlock Studio again to sync');return}
    if(!r.ok)throw Error()
    const {picks}=await r.json()
    if(stopped)return
    if(!Array.isArray(picks)||!picks.every(Number.isSafeInteger))throw Error()
    remote=picks
    seed=[]
    let persisted=true
    try{
     if(localStorage.getItem(cache)!==JSON.stringify(remote))localStorage.setItem(cache,JSON.stringify(remote))
     for(const [id,on] of changes){
      const key=prefix+id
      if(localStorage.getItem(key)===(on?'1':'0'))localStorage.removeItem(key)
     }
    }catch{persisted=false}
    for(const [id,on] of changes)if(pending.get(id)===on)pending.delete(id)
    render()
    setStatus(pending.size?'Saving…':persisted?'Synced across devices':'Synced · offline storage unavailable')
   }catch{
    if(!stopped)setStatus(pending.size||seed.length?'Changes pending · retrying':'Sync unavailable · retrying')
   }finally{
    busy=false
    if(again&&!stopped){again=false;void sync()}
   }
  }
  change.current=id=>{
   const on=!selected().has(id)
   pending.set(id,on)
   try{localStorage.setItem(prefix+id,on?'1':'0')}catch{}
   render()
   setStatus('Saving…')
   void sync()
  }
  function refresh(){if(!document.hidden)void sync()}
  function storage(e:StorageEvent){
   if(e.key?.startsWith(prefix)&&e.newValue!==null){
    pending.set(Number(e.key.slice(prefix.length)),e.newValue==='1')
    render()
   }
   if(e.key===cache||e.key?.startsWith(prefix)&&e.newValue===null){
    if(e.key!==cache&&e.key)pending.delete(Number(e.key.slice(prefix.length)))
    load()
   }
  }
  load()
  void sync()
  const timer=setInterval(refresh,10000)
  window.addEventListener('focus',refresh)
  window.addEventListener('online',refresh)
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('storage',storage)
  return ()=>{
   stopped=true
   clearInterval(timer)
   window.removeEventListener('focus',refresh)
   window.removeEventListener('online',refresh)
   document.removeEventListener('visibilitychange',refresh)
   window.removeEventListener('storage',storage)
  }
 },[])
 return {picked,status,toggle:(id:number)=>change.current(id)}
}
