import {useState,useRef,useLayoutEffect} from 'react'
import {Check,Plus,ArrowRight,ChevronLeft,ArrowLeftRight,Grid2X2,Maximize2,Minimize2} from 'lucide-react'
import {rows,columns,seats,sightline,changeView,type Seat} from './layout'
import './comparison.css'

interface Props {
 pair:Seat[]
 chosen:Seat[]
 total:number
 folded:boolean
 fold:(value:boolean)=>void
 update:(pair:Seat[])=>void
 toggle:(seat:Seat)=>void
 preview:(seat:Seat)=>void
 leave:()=>void
 checkout:()=>void
}
const price=(n:number)=>'₹'+n.toLocaleString('en-IN')
const letter=(index:number)=>index===0?'A':'B'
export function Comparison({pair,chosen,total,folded,fold,update,toggle,preview,leave,checkout}:Props){
 const [active,activate]=useState(0)
 const grid=useRef<HTMLDivElement>(null)
 function focusSlot(index:number){
 activate(index)
 fold(false)
 }
 useLayoutEffect(()=>{
 const node=grid.current
 const current=node?.querySelector<HTMLElement>('[data-slot="'+letter(active)+'"]')
 if(!node||!current)return
 node.scrollLeft=current.offsetLeft+current.offsetWidth/2-node.clientWidth/2
 node.scrollTop=current.offsetTop+current.offsetHeight/2-node.clientHeight/2
 },[folded,active])
 function choose(seat:Seat){
 const existing=pair.indexOf(seat)
 if(existing>=0){activate(existing);return}
 if(seat.taken)return
 update(changeView(pair,active,seat))
 activate(1-active)
 }
 return <>
 <div className="compareNav">
 <button onClick={leave}><ChevronLeft/>Seat map</button>
 <button onClick={()=>fold(!folded)} aria-expanded={!folded}>{folded?<Grid2X2/>:<Minimize2/>}{folded?'Show map':'Hide map'}</button>
 </div>
 <div className="compareShots">
 {pair.map((seat,i)=>{
 const {distance,angle}=sightline(seat),added=chosen.includes(seat)
 return <div className="shot" key={i} data-slot={letter(i)}>
 <div className="shotBar">
 <button className="viewTarget" onClick={()=>focusSlot(i)} aria-pressed={active===i} aria-label={'Change view '+letter(i)+', seat '+seat.id}>
 <b>{letter(i)}</b><strong>{seat.id}</strong></button>
 <div className="measure"><strong>{price(seat.price)}</strong><span>{distance} m · {angle?angle+'° off centre':'Centre'}</span></div>
 <button className="viewSolo" onClick={()=>preview(seat)} aria-label={'View '+seat.id} title={'View '+seat.id}><Maximize2/></button>
 <button className="chooseShot" aria-pressed={added} onClick={()=>toggle(seat)} aria-label={(added?'Remove ':'Add ')+seat.id}>{added?<Check/>:<Plus/>}{added?'Added':'Add seat'}</button>
 </div>
 </div>
 })}
 </div>
 {!folded&&<div className="comparePanel">
 <div className="pickerIntro">
 <small>COMPARE VIEWS</small>
 <h2>Pick a seat</h2>
 <p>Choose a view, then tap a seat to change it.</p>
 <div className="viewSwitch">
 {pair.map((s,i)=><button key={i} data-slot={letter(i)} aria-label={'Edit view '+letter(i)} aria-pressed={active===i} onClick={()=>focusSlot(i)}>{letter(i)} · {s.id}</button>)}
 <button title="Swap views" aria-label="Swap views" onClick={()=>{update([pair[1],pair[0]]);activate(1-active)}}><ArrowLeftRight/></button>
 </div>
 </div>
 <div className="pickerMap">
 <div className="screenArc">SCREEN 01</div>
 <div className="compareGrid" ref={grid} role="group" aria-label={'Pick a seat for view '+letter(active)}>
 {[...rows].map((row,r)=><div className="compareRow" key={row}>
 <span>{row}</span>
 {seats.slice(r*columns,(r+1)*columns).map(s=>{
 const mark=pair.indexOf(s),slot=mark<0?undefined:letter(mark)
 return <button key={s.id} disabled={s.taken} data-slot={slot} aria-label={s.id} aria-pressed={mark>=0}
 title={s.id+' · '+(s.taken?'Taken':price(s.price))+(slot?' · View '+slot:'')}
 className={chosen.includes(s)?'inOrder':''} onClick={()=>choose(s)}>{s.col+1}</button>
 })}
 <span>{row}</span></div>)}
 </div>
 </div>
 <div className="compareOrder">
 <div className="compareKey"><i/>Available<i/>Taken<i/>Added</div>
 <p aria-live="polite">{chosen.length?chosen.length+' seat'+(chosen.length===1?'':'s')+' · '+price(total):'Add a seat to book it.'}</p>
 <button className="primary" disabled={!chosen.length} onClick={checkout}>Continue <ArrowRight/></button>
 </div>
 </div>}
 </>
}
