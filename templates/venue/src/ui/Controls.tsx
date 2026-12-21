import {stops} from '../camera/layout'

export function Controls({step,onSelect}:{step:number,onSelect:(index:number)=>void}){
 return <footer>
  {step===0?<button onClick={()=>onSelect(1)}>Enter ↓</button>:
   <nav aria-label="Viewpoints">
    {stops.map(({name},i)=><button key={name} aria-pressed={step===i} onClick={()=>onSelect(i)}>{name}</button>)}
   </nav>}
 </footer>
}
