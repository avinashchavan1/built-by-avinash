'use client'
import {useEffect,useRef,useState} from 'react'

type Fields=Record<'status'|'dialogue'|'caption'|'dm'|'live'|'doc',string>
type Patch=Partial<Fields>
const hosted=process.env.NEXT_PUBLIC_STATIC_KIT==='1'

export function useProjectRecord(project:string,defaults:Fields){
 const [d,set]=useState(defaults)
 const [syncStatus,status]=useState('Syncing…')
 const edit=useRef<(field:keyof Fields,value:string)=>void>(()=>{})
 useEffect(()=>{
  const key='studio:project:'+project
  const fields=Object.keys(defaults) as (keyof Fields)[]
  const prefix=key+':pending:'
  const pending:Patch={}
  let seed:Patch={},record:Patch={}
  let busy=false,closed=false,again=false,storage=true
  let delay:number|undefined
  function render(){set({...defaults,...seed,...record,...pending})}
  try{
   const cached=localStorage.getItem(key)
   if(cached)record=JSON.parse(cached)
   else{
    const old=JSON.parse(localStorage.getItem('kit:v1:'+project)||'{}')
    for(const field of fields){
     const value=old[field]
     if(typeof value!=='string'||value===defaults[field])continue
     if((field==='doc'||field==='live')&&!value)continue
     seed[field]=value
    }
   }
   for(const field of fields){
    const queued=localStorage.getItem(prefix+field)
    if(queued!==null)pending[field]=queued
   }
  }catch{storage=false}
  render()
  async function sync(){
   clearTimeout(delay)
   if(!hosted){status('Local preview');return}
   if(busy){again=true;return}
   busy=true
   const changes={...pending}
   try{
    const text=JSON.stringify({action:'project',project,seed,changes})
    const res=await fetch('/api/gate',{method:'POST',cache:'no-store',
     headers:{'Content-Type':'application/json'},body:text,signal:AbortSignal.timeout(12000),
     keepalive:new TextEncoder().encode(text).length<60000})
    if(res.status===401){if(!closed)status('Unlock Studio again to sync');return}
    if(!res.ok)throw Error()
    const data=await res.json()
    if(!data.record)return
    record=data.record
    seed={}
    try{
     localStorage.setItem(key,JSON.stringify(record))
     for(const field of fields){
      if(changes[field]!==undefined&&localStorage.getItem(prefix+field)===changes[field])
       localStorage.removeItem(prefix+field)
     }
     storage=true
    }catch{storage=false}
    for(const field of fields)if(pending[field]===changes[field])delete pending[field]
    if(closed)return
    render()
    status(Object.keys(pending).length?'Saving…':storage?'Synced across devices':'Synced · offline storage unavailable')
   }catch{
    if(!closed)status('Sync pending · retrying')
   }finally{
    busy=false
    if(again&&(!closed||Object.keys(pending).length)){again=false;void sync()}
   }
  }
  edit.current=(field,value)=>{
   pending[field]=value
   try{localStorage.setItem(prefix+field,value)}catch{storage=false}
   render()
   status(storage?'Saving…':'Saving · offline storage unavailable')
   clearTimeout(delay)
   delay=window.setTimeout(sync,350)
  }
  function refresh(){if(!document.hidden||Object.keys(pending).length)void sync()}
  function flush(){if(Object.keys(pending).length)void sync()}
  void sync()
  const poll=setInterval(refresh,10000)
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('focus',refresh)
  window.addEventListener('online',refresh)
  window.addEventListener('pagehide',flush)
  return ()=>{
   flush()
   closed=true
   clearTimeout(delay)
   clearInterval(poll)
   document.removeEventListener('visibilitychange',refresh)
   window.removeEventListener('focus',refresh)
   window.removeEventListener('online',refresh)
   window.removeEventListener('pagehide',flush)
  }
 },[project])
 return {d,change:(field:keyof Fields,value:string)=>edit.current(field,value),syncStatus}
}
