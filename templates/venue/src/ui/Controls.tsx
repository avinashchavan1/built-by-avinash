import {useEffect,useState} from 'react'
import {stops,end} from '../camera/layout'

export function Controls({step,onSelect}:{step:number,onSelect:(index:number)=>void}){
 const [hidden,hide]=useState(false)
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(!e.repeat&&!e.metaKey&&!e.altKey&&!e.ctrlKey&&e.key.toLowerCase()==='h')hide(h=>!h)
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 },[])
 return <footer hidden={hidden}>
  {step>0&&<span aria-live="polite">{stops[step].name}</span>}
  <button onClick={()=>onSelect(step===end?0:step+1)}>
   {step===end?'Start again':step===0?'Enter ↓':'Continue ↓'}
  </button>
 </footer>
}
