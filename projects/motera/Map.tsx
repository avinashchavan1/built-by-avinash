import {sight} from './layout'
import {sections,seats,type Seat} from './layout'
import {useState} from 'react'
const tau=2*Math.PI
const circle=(r:number,a:number)=>[500+r*Math.sin(a),500+r*Math.cos(a)]
const names=['SW','SE','B','G','N','J','R','Box','A','C','D','E','F','H','K','L','M','P','Q','SC']
const zones=sections.map(([name,angle,tier,price],i)=>{
 const outer=tier===1
 const a=(angle+tau)%tau
 const list=sections.filter(s=>(s[2]===1)===outer).map(s=>(s[1]+tau)%tau).sort((x,y)=>x-y)
 const idx=list.indexOf(a)
 const start=(a+(list[idx-1]??list[list.length-1]-tau))/2+.008
 const end=(a+(list[idx+1]??list[0]+tau))/2-.008
 const r=outer?341:210,R=outer?476:323
 const d='M'+circle(R,start)+' A '+R+' '+R+' 0 0 0 '+circle(R,end)+' L '+circle(r,end)+' A '+r+' '+r+' 0 0 1 '+circle(r,start)+'Z'
 const [x,y]=circle((r+R)/2,(start+end)/2)
 return {d,x,y,name,price,i}
})
export function Stands({pick}:{pick:(i:number)=>void}){
 const [hover,set]=useState(-1)
 return <><svg className="map" viewBox="0 0 1000 1000" aria-label="Stadium stands" onMouseLeave={()=>set(-1)}>
 {zones.map(({d,x,y,name,i})=><g key={i} role="button" aria-label={name} tabIndex={0} onFocus={()=>set(i)} onMouseEnter={()=>set(i)} onClick={()=>pick(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')pick(i)}}>
 <path d={d}/><text x={x} y={y} dy=".34em">{names[i]}</text><title>{name}</title></g>)}
 </svg>
 <div className="hint">{hover<0?'Select a stand':zones[hover].name+'   ·   ₹'+zones[hover].price.toLocaleString('en-IN')}</div></>
}
export function Rows({golden,row,block,booked,items,choose}:{golden:boolean,row:Seat[],block:number,booked:string[],items:Seat[],choose:(s:Seat)=>void}){
 const [hover,point]=useState<Seat|null>(null)
 const highlight=(s:Seat|null)=>{
 point(s)
 window.dispatchEvent(new CustomEvent('chair-focus',{detail:s?.id??''}))
 }
 const unavailable=(s:Seat)=>s.taken||booked.includes(s.id)
 if(!row.length)return null
 return <>{row.map(s=><button key={s.id} className="seat" aria-label={s.row+s.number} data-seat={s.id} disabled={unavailable(s)} aria-pressed={items.includes(s)} onPointerEnter={()=>highlight(s)} onPointerLeave={()=>highlight(null)} onFocus={()=>highlight(s)} onBlur={()=>highlight(null)} onClick={()=>choose(s)}/>)}
 <div className="hint picker">{hover?.section??sections[block][0]} · ₹{(hover?.price??sections[block][3]).toLocaleString('en-IN')}
 <em>{hover?'Row '+hover.row+' · Seat '+hover.number+' · '+(unavailable(hover)?'Unavailable':items.includes(hover)?'Selected':'View from here'):items.length?items.length+' selected · Green marks your seats':'Tap a seat · Drag to look around'}</em>
 {hover&&<em>{sight(hover,golden)}</em>}
 </div></>
}
