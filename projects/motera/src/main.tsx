import credits from '../scan-credits.json'
import {crossing} from './practice/boundary'
import {followCamera,replaySpeed,seatLens} from './camera/follow'
import rocketLicense from '../Rocketbox-LICENSE.txt?raw'
import {score,runs} from './practice/captured'
import * as T from 'three'
import gsap from 'gsap'
import {createRoot} from 'react-dom/client'
import {useLayoutEffect,useState} from 'react'
import {ChevronLeft,ArrowRight,ArrowDown,MoreHorizontal,X,Check,Download} from 'lucide-react'
import {stadium} from './stadium/stadium'
import {compositor} from './core/render'
import {track,selection,length} from './camera/journey'
import {Glide} from './camera/glide'
import {ease} from './camera/flight'
import {sight,inventory,seats,sections,total,type Seat} from './booking/layout'
import {bowler,impact,release,period,ballLength,step} from './practice/delivery'
import {key,label,read,save,money} from './booking/Booking'
import {Stands,Rows} from './booking/Map'
import './ui/style.css'
import {ambience} from './environment/atmosphere'
const sound=ambience()
document.addEventListener('visibilitychange',sound.mute)

document.title='Narendra Modi Stadium · Ahmedabad'
const renderer=new T.WebGLRenderer({antialias:true})
const canvas=renderer.domElement
document.body.prepend(canvas)
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
gsap.ticker.lagSmoothing(0)
const scene=stadium(),render=compositor(renderer,scene)
const cam=new T.PerspectiveCamera(55,1,.04,2100)
const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const spectator={mix:0,active:false}
const following={mix:location.hash==='#follow'?1:0}
const followWeight=()=>following.mix*(1-step(Math.abs(flight.p-1830),0,110))
const broadcast={mix:location.hash==='#broadcast'?1:0}
const flight={p:following.mix||location.hash==='#match'?1830:location.hash==='#bowler'||broadcast.mix?1640:0,depth:0,yaw:0,pitch:0,zoom:1}
const glide=new Glide(flight.p)
let finishTravel=()=>{}
let goal=flight.p,block=0,seat:Seat|null=null,split=false,playing=true,slow=false,time=0
let dirty=true
type Mode='travel'|'map'|'stand'|'seat'|'moving'
const diameter=()=>Math.min(innerWidth*.94,innerHeight*.82)
let listSeats=(s:Seat[])=>{}
let lastSeats='',compareSeat:Seat|null=null
function draw(){
 const {p,depth,yaw,pitch,zoom}=flight
 const frame=track(p,location.hash==='#orbit')
 let heading=frame.yaw,tilt=frame.pitch
 cam.position.set(...frame.eye)
 const aspect=innerWidth/innerHeight

 const top=ease((p-2300)/180)*(1-ease(depth))
 const scale=diameter()
 const overheadFov=2*Math.atan(.54*innerHeight/scale)*180/Math.PI
 let fov=frame.fov+Math.max(0,1.55-aspect)*lerp(51,23,ease((p-510)/245))
 // The drone stays on the user-controlled rail. Pan the lens across
 // the crease during a run, easing out before each batter grounds the bat.
 const t=time%ballLength
 if(p>1560&&p<1710){
 const focus=step(p,1560,1640)*(1-step(p,1640,1710))*step(t,.15,1.52)*(1-step(t,4.65,6.52))
 const target=bowler(t).chest
 heading=lerp(heading,Math.atan2(cam.position.x-target.x,cam.position.z-target.z),focus)
 tilt=lerp(tilt,Math.atan2(1.16-cam.position.y,Math.hypot(cam.position.x-target.x,cam.position.z-target.z)),focus)
 fov-=focus*6
 }
 const local=t-4.15
 if(p>1710&&p<1945&&local>0&&local<4*runs[Math.floor(time/ballLength)]){
 const phase=local%4
 const turn=Math.sin(Math.PI*phase/4)**2*step(p,1710,1810)*(1-step(p,1903,1945))
 heading=lerp(heading,Math.atan2(cam.position.x-1,cam.position.z-.64),turn)
 tilt=lerp(tilt,-Math.atan2(cam.position.y-1,Math.hypot(cam.position.x-1,cam.position.z-.64)),turn)
 fov+=turn*6
 }
 if(depth>0){
 const {eye,target}=selection(block,seat,depth)
 cam.position.set(...eye)
 const [x,y,z]=eye.map((v,i)=>v-target[i])
 heading=Math.atan2(x,z)*ease(depth)
 tilt=-Math.atan2(y,Math.hypot(x,z))
 const close=2*Math.atan(.5*innerHeight/Math.min(innerWidth*(sections[block][2]===2?.94:1.06),innerHeight*1.56))*180/Math.PI
 fov=lerp(close,57+Math.max(0,1.5-aspect)*22,ease(depth-1))
 }
 cam.near=lerp(.045,1.45,ease((cam.position.y-55)/65))
 ;(scene.fog as T.FogExp2).density=lerp(.00104,.00072,top)
 cam.userData.uncover=ease((p-2300)/160)*(1-ease((depth-.85)/.12))
 cam.rotation.set(tilt+pitch,heading+yaw,0,'YXZ')
 cam.zoom=zoom;cam.fov=lerp(fov,overheadFov,top)
 const tight=broadcast.mix*(1-step(Math.abs(p-1640),0,88))
 cam.userData.tight=tight
 if(tight>0){
 const angle=Math.PI+.245+yaw,dist=3.2
 const centre=bowler(t).chest.clone()
 const wide=step(t,4.25,5.68)*(1-step(t,13,14.86))
 centre.y+=.126-.36*wide
 cam.position.lerp(centre.add(new T.Vector3(dist*Math.sin(angle),.035,dist*Math.cos(angle))),tight)
 const q=new T.Quaternion().setFromEuler(new T.Euler(pitch-.011,angle,0,'YXZ'))
 cam.quaternion.slerp(q,tight)
 cam.fov=lerp(cam.fov,(9.3+21.5*wide)*Math.max(1,.84/aspect),tight)
 }
 const follow=followWeight()
 if(follow>0)followCamera(cam,time,follow,aspect)
 if(spectator.mix>0&&!split&&depth>1)seatLens(cam,time,spectator.mix*ease(depth-1),aspect)
 cam.aspect=aspect;cam.updateProjectionMatrix()
 const strip=document.querySelector<HTMLElement>('.score')
 if(strip){
 strip.hidden=p<1000||p>2230
 const {value,over,shot}=score(time)
 const line='IND  '+value+'/2   ·   '+over+' ov   |   '+(follow>.95&&Math.abs(t-impact)<.13?'Slow motion':shot)
 if(strip.textContent!==line)strip.textContent=line
 }
 sound.update(time,p,cam.position.length(),Math.sin(heading+yaw-Math.atan2(cam.position.x,cam.position.z)),playing)
 if(split){
 const stacked=aspect<.95
 renderer.setScissorTest(true)
 cam.aspect=stacked?aspect*2:aspect/2;cam.updateProjectionMatrix()
 for(let i=1;i>=0;i--){
 const viewport=new T.Vector4(...(stacked?[0,(1-i)*innerHeight/2,innerWidth,innerHeight/2]:[innerWidth*i/2,0,innerWidth/2,innerHeight]))
 renderer.setViewport(viewport);renderer.setScissor(viewport)
 if(!i){
 if(compareSeat){
 cam.position.set(...compareSeat.position)
 cam.rotation.set(-Math.atan2(cam.position.y-1,Math.hypot(cam.position.x,cam.position.z))+pitch,compareSeat.theta+yaw,0,'YXZ')
 }else{cam.position.set(0,26.65,110.38);cam.rotation.set(-.225+pitch,yaw,0,'YXZ')}
 }
 render(cam,time,true)
 }
 renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
 }else render(cam,time,false)
 if(dirty){
 const v=new T.Vector3()
 if(cam.userData.picking){
 const visible=(scene.userData.nearby as Seat[]).filter(s=>{
 v.set(...s.position);v.y-=.56;v.addScaledVector(new T.Vector3(Math.sin(s.theta),0,Math.cos(s.theta)),.165);v.project(cam)
 return Math.abs(v.x)<1.085&&Math.abs(v.y)<1.1&&v.z<1
 }).sort((a,b)=>a.row.length-b.row.length||a.row.localeCompare(b.row)||a.number-b.number)
 const ids=visible.map(s=>s.id).join(',')
 if(ids!==lastSeats){lastSeats=ids;listSeats(visible)}
 }
 document.querySelectorAll<HTMLButtonElement>('[data-seat]').forEach(el=>{
 const s=inventory.get(el.dataset.seat!)!
 v.set(...s.position);v.y-=.6;v.addScaledVector(new T.Vector3(Math.sin(s.theta),0,Math.cos(s.theta)),.14)
 const width=innerHeight*cam.zoom/(2*Math.tan(cam.fov*Math.PI/360)*v.distanceTo(cam.position))
 el.style.width=width*.51+'px';el.style.height=width*.68+'px'
 v.project(cam)
 el.style.left=(v.x+1)*innerWidth/2+'px';el.style.top=(1-v.y)*innerHeight/2+'px'
 })
 dirty=false
 }
}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.55))
 renderer.setSize(innerWidth,innerHeight)
 dirty=true
}
window.onresize=resize;resize()
let last=0,previous=0
function animate(now:number){
 requestAnimationFrame(animate)
 if(!previous){previous=now;last=now}
 const elapsed=Math.max(0,now-previous)*.001
 previous=now
 if(document.hidden)return
 if(glide.active){
 flight.p=glide.advance(elapsed)
 const blend=1-Math.exp(-elapsed*8)
 flight.yaw=lerp(flight.yaw,0,blend);flight.pitch=lerp(flight.pitch,0,blend);flight.zoom=lerp(flight.zoom,1,blend)
 if(!glide.active)finishTravel()
 dirty=true
 }
 const dt=Math.max(0,now-last)*.001
 if(!dirty&&!playing)return
 last=now
 if(playing){
 const local=time%ballLength
 const detail=step(flight.p,1490,1620)*(1-step(flight.p,1930,2010))
 const delivery=step(local,release-.75,release)*(1-step(local,impact+.2,impact+.87))
 const speed=lerp(slow?.25:1-.68*detail*delivery,(slow?.25:1)*replaySpeed(local),Math.max(followWeight(),spectator.mix))
 time=(time+Math.min(.12,dt)*speed)%period
 }
 draw()
}
if(import.meta.env.MODE==='master'){
 Object.assign(window,{capturePose:(position:number,seconds:number)=>{
  flight.p=position;time=seconds%period;dirty=true;draw()
 }})
}else requestAnimationFrame(animate)
const invalidate=()=>{dirty=true}
window.addEventListener('chair-focus',e=>{
 cam.userData.highlight=(e as CustomEvent).detail
 invalidate()
})
function App(){
 const [golden,setGolden]=useState(false)
 const [audible,setAudible]=useState(false)
 const [mode,set]=useState<Mode>('travel'),[info,show]=useState(false),[opening,cover]=useState(goal===0)
 const [items,select]=useState<Seat[]>([]),[booked,store]=useState<string[]>(read)
 const [panel,open]=useState<'review'|'pass'|null>(null)
 const [,refresh]=useState(0)
 const [section,change]=useState(0)
 const [current,focus]=useState<Seat|null>(null)
 const [clean,hide]=useState(false)
 const saved=booked.map(id=>inventory.get(id)).filter((s):s is Seat=>!!s)
 const [visible,updateSeats]=useState<Seat[]>([])
 listSeats=updateSeats
 const other=items.filter(s=>s!==current).at(-1)
 useLayoutEffect(()=>{
 cam.userData.picking=mode==='stand'
 cam.userData.section=section
 cam.userData.booked=booked
 cam.userData.chosen=items.map(s=>s.id)
 cam.userData.ticketKey=[section,...booked,'/',...cam.userData.chosen].join(',')
 invalidate()
 })
 function trackFromSeat(active:boolean){
 if(active===spectator.active)return
 spectator.active=active
 gsap.to(spectator,{mix:active?1:0,duration:reduced?0:active?1.45:1.05,
 overwrite:true,ease:'sine.inOut',onUpdate:invalidate})
 manual()
 }
 function fly(to:number,k=block,s:Seat|null=seat){
 trackFromSeat(false)
 gsap.killTweensOf(flight);split=false;show(false);hide(false)
 cam.userData.highlight='';compareSeat=null;block=k;change(k);seat=s;focus(s)
 set('moving')
 gsap.to(flight,{depth:to,yaw:0,pitch:0,zoom:1,duration:reduced?0:to===2||flight.depth===2?2.25:2.05,ease:'sine.inOut',onUpdate:invalidate,onComplete:()=>{
 if(to===0){seat=null;focus(null)}
 set(to===0?'map':to===1?'stand':'seat');invalidate()
 }})
 }
 function move(next:number,gesture=false){
 if(mode==='moving'||panel)return
 if(mode==='seat'||mode==='stand')return
 const value=clamp(next,0,length)
 if(value===goal)return
 if(glide.active && (value-goal)*(goal-flight.p)<0 && next!==0 && next!==length){
 // A reversal brakes immediately instead of replaying queued wheel input.
 goal=clamp(flight.p+(value-goal),0,length)
 }else goal=value
 if(!reduced){glide.aim(goal,gesture);goal=glide.goal}
 split=false;show(false);set('travel');cover(goal<50)
 finishTravel=()=>{
 flight.yaw=flight.pitch=0;flight.zoom=1
 set(goal===length?'map':'travel');invalidate()
 }
 if(reduced){flight.p=goal;finishTravel()}

 }
 function back(){
 if(panel){open(null);return}
 if(mode==='seat')fly(1)
 else if(mode==='stand')fly(0)
 else if(mode==='map')move(2110)
 }
 function choose(s:Seat){
 if(s.taken||booked.includes(s.id))return
 if(!items.includes(s))select([...items,s])
 fly(2,block,s)
 }
 function issue(){
 if(!items.length)return
 const ids=[...new Set([...booked,...items.map(s=>s.id)])]
 try{localStorage.setItem(key,JSON.stringify(ids))}catch{}
 store(ids);select([]);open('pass')
 }
 function manual(){refresh(x=>x+1);invalidate()}
 function seek(t:number){time=time-time%ballLength+t;playing=false;manual()}
 function zoom(amount:number){
 trackFromSeat(false)
 flight.zoom=clamp(flight.zoom*Math.exp(amount),.85,14);invalidate()
 }
 window.onwheel=e=>{
 if(panel||info)return
 const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1)
 if(mode==='seat'||(e.ctrlKey&&mode==='travel'))zoom(-delta*.002)
 else if(mode==='stand'){flight.zoom=clamp(flight.zoom*Math.exp(-delta*.0015),1,3);invalidate()}
 else move(goal+delta,true)
 }
 window.onkeydown=e=>{
 if(e.key==='Escape'){if(info||clean){show(false);hide(false)}else back();return}
 if(panel||info||mode==='moving')return
 if(e.key==='ArrowDown'||e.key==='ArrowRight')move(goal+135,true)
 if(e.key==='ArrowUp'||e.key==='ArrowLeft')move(goal-135,true)
 if(e.key==='End')move(length)
 if(e.key==='Home')move(0)
 }
 // A drag on the printed chair or the surrounding concrete reframes the
 // stand. Suppress the synthetic click only once the pointer really moved.
 window.onpointerdown=e=>{
 if(mode!=='stand'||panel||info||!(e.target===canvas||(e.target as HTMLElement).closest('.seat')))return
 const x=e.clientX,y=e.clientY,yaw=flight.yaw,pitch=flight.pitch
 let moved=false
 const slide=(m:PointerEvent)=>{
 const dx=m.clientX-x,dy=m.clientY-y
 if(!moved&&Math.hypot(dx,dy)<6)return
 moved=true
 flight.yaw=clamp(yaw+dx*.0017/flight.zoom,-.58,.58)
 flight.pitch=clamp(pitch+dy*.0017/flight.zoom,-.43,.4)
 invalidate()
 }
 const up=()=>{
 window.removeEventListener('pointermove',slide)
 window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up)
 if(moved){
 const stop=(c:MouseEvent)=>{c.stopImmediatePropagation();c.preventDefault()}
 window.addEventListener('click',stop,{capture:true,once:true})
 setTimeout(()=>window.removeEventListener('click',stop,true),100)
 }
 }
 window.addEventListener('pointermove',slide)
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up)
 }
 canvas.onpointerdown=e=>{
 if(info){show(false);return}
 if(mode==='moving'||panel)return
 let x=e.clientX,y=e.clientY
 canvas.setPointerCapture(e.pointerId)
 canvas.onpointermove=m=>{
 if(!canvas.hasPointerCapture(m.pointerId))return
 const dx=m.clientX-x,dy=m.clientY-y;x=m.clientX;y=m.clientY
 if(mode==='seat'||(mode==='travel'&&Math.abs(dx)>Math.abs(dy))){
 if(mode==='seat')trackFromSeat(false)
 if(mode==='travel'&&flight.p>1500&&flight.p<1940)flight.yaw+=dx*.002
 flight.yaw+=dx*.004;flight.pitch=clamp(flight.pitch+dy*.003,-1,1);invalidate()
 }else if(mode!=='stand')move(goal-dy*1.7,true)
 }
 }
 const viewed=panel==='pass'?saved:items
 const reviewing=panel==='review'
 return <>
 {!clean&&!panel&&<>
 <header>
 {mode==='stand'||mode==='seat'?<button onClick={back}><ChevronLeft/>{mode==='stand'?'All stands':'Back to stand'}</button>:<strong><i/> MOTERA</strong>}
 <aside>
 {items.length>0&&mode!=='moving'&&mode!=='seat'&&<button onClick={()=>open('review')}>Review · {items.length}</button>}
 {mode==='seat'&&!split&&<button aria-pressed={spectator.active} onClick={()=>trackFromSeat(!spectator.active)}>{spectator.active?'Stop following':'Follow ball'}</button>}
 <button aria-label="Options" onClick={()=>show(!info)}><MoreHorizontal/></button>
 </aside></header>
 {mode==='travel'&&<div className="score" hidden/>}
 {info&&<div className="menu">
 <button onClick={()=>setAudible(sound.toggle())}>{audible?'Mute stadium':'Enable stadium sound'}</button>
 <button onClick={()=>{cam.userData.golden=!golden;setGolden(!golden);dirty=true}}>{golden?'Sunny afternoon':'Golden hour'}</button>
 {mode==='travel'&&<button onClick={()=>{
 const exit=followWeight()>.5
 show(false)
 const enter=()=>{
 if(!exit){time=0;playing=true;slow=false;flight.zoom=1}
 gsap.to(following,{mix:exit?0:1,duration:reduced?0:1.05,overwrite:true,ease:'power2.inOut',onUpdate:manual})
 manual()
 }
 if(exit||flight.p===1830&&!glide.active)enter()
 else{
 following.mix=0
 move(1830)
 if(glide.active){
 const arrive=finishTravel
 finishTravel=()=>{arrive();enter()}
 }else enter()
 }
 }}>{followWeight()>.5?'Leave ball camera':'Follow ball'}</button>}
 {mode==='travel'&&<button onClick={()=>{
 gsap.to(following,{mix:0,duration:reduced?0:1,overwrite:true,onUpdate:invalidate})
 const exit=broadcast.mix>.5&&Math.abs(flight.p-1640)<1
 gsap.to(broadcast,{mix:exit?0:1,duration:reduced?0:1.15,overwrite:true,ease:'power2.inOut',onUpdate:invalidate})
 if(!exit)move(1640)
 show(false)
 }}>{broadcast.mix>.5&&Math.abs(flight.p-1640)<1?'Wide shot':'Bowler close-up'}</button>}
 <button onClick={()=>{playing=!playing;manual()}}>{playing?'Pause play':'Resume play'}</button>
 <button onClick={()=>{playing=true;time-=time%ballLength;show(false);manual()}}>Replay delivery</button>
 <button onClick={()=>{time=(time-time%ballLength+ballLength)%period;playing=true;show(false);manual()}}>Next delivery</button>
 <button onClick={()=>{cam.userData.leather=cam.userData.leather==='White'?'Red':cam.userData.leather==='Pink'?'White':'Pink';manual()}}>Ball colour · {cam.userData.leather||'Red'}</button>
 <button onClick={()=>{cam.userData.assist=cam.userData.assist===false;manual()}}>Ball tracking · {cam.userData.assist===false?'Off':'On'}</button>
 <button onClick={()=>{slow=!slow;manual()}}>{slow?'Normal speed':'Quarter speed'}</button>
 <button onClick={()=>seek(release)}>Freeze at release</button><button onClick={()=>seek(impact)}>Freeze at contact</button><button onClick={()=>seek(6.15)}>Freeze at mid-pitch</button>
 {mode==='travel'&&followWeight()>.5&&<button onClick={()=>{time=crossing;playing=false;show(false);manual()}}>Freeze at boundary</button>}
 {mode==='seat'&&<button onClick={()=>{trackFromSeat(false);compareSeat=null;split=!split;manual();show(false)}}>{split?'Single view':'Compare with balcony'}</button>}
 {mode==='travel'&&<button onClick={()=>move(length)}>Go to stands</button>}
 {!!saved.length&&<button onClick={()=>{show(false);open('pass')}}>My ticket</button>}
 <button onClick={()=>{show(false);hide(true)}}>Hide controls</button>
 <details><summary>Motion, scans &amp; audio</summary>
 <a href="https://mocap.cs.cmu.edu/" target="_blank" rel="noreferrer">CMU Motion Capture Database · NSF EIA-0196217</a>
 <a href="https://commons.wikimedia.org/wiki/File:High_Beach_CC_v_Woodford_Wells_CC_at_High_Beach,_Essex,_England_off_drive_square_drive_and_cut_shots_1.webm" target="_blank" rel="noreferrer">Acabashi · High Beach CC v Woodford Wells CC</a>
 <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">Adapted joint tracks and edited field recording · CC BY-SA 4.0</a>
 <a href="https://commons.wikimedia.org/wiki/File:PCAPH_vs_CERN_CC_-_20140911_-_Bowling_training_1.webm" target="_blank" rel="noreferrer">Cricket training facial tracks · Clément Bucco-Lechat · Wikimedia CH</a>
 <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">Adapted performance · CC BY-SA 3.0</a>
 <a href="https://mango.blender.org/about/" target="_blank" rel="noreferrer">Facial movement adapted from Tears of Steel – (CC) Blender Foundation | mango.blender.org</a>
 <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">Facial performance · CC BY 3.0</a>
 <a href="https://github.com/microsoft/Microsoft-Rocketbox" target="_blank" rel="noreferrer">Microsoft Rocketbox · adapted animation cage</a>
 <details><summary>13 player scans</summary>
 <p>Scans retopologised, recoloured and fitted to the expression rig. Some skin maps blend multiple sources.</p>
 {credits.map(c=><a key={c.key} href={c.url} target="_blank" rel="noreferrer">{c.name} · {c.author}</a>)}
 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">Creative Commons Attribution 4.0</a>
 </details>
 <details><summary>MIT licence</summary><p>{rocketLicense}</p></details>
 <a href="https://github.com/keijiro/InfiniteScan" target="_blank" rel="noreferrer">Infinite · Lee Perry-Smith / Infinite-Realities · modified head scan</a>
 <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">Scan licence · CC BY 3.0</a>
 <a href="https://commons.wikimedia.org/wiki/File:Ohhh_ahhh.ogg" target="_blank" rel="noreferrer">Ohhh ahhh · starlite · public domain</a>
 </details>
 <a className="credit" target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/copyright">Street data © OpenStreetMap contributors</a>
 {import.meta.env.MODE==='public-live'&&<a href="./motera-map.json" download>Adapted street dataset · ODbL 1.0</a>}
 </div>}
 {mode==='travel'&&opening&&<footer className="title"><small>AHMEDABAD   /   INDIA</small><h1>Narendra Modi Stadium</h1><p><ArrowDown/> Scroll or swipe to explore</p></footer>}

 {mode==='map'&&<Stands pick={i=>fly(1,i,null)}/>}
 {mode==='stand'&&<><Rows golden={golden} row={visible} block={section} items={items} booked={booked} choose={choose}/>
</>}
 {split&&mode==='seat'&&current&&<div className="comparison"><span>{compareSeat?label(compareSeat)+' · '+sight(compareSeat,golden):'Club balcony'}</span><span>{label(current)}</span></div>}
 {mode==='seat'&&current&&<footer className="preview">
 <div><small>{current.section}</small><h2>Row {current.row} · Seat {current.number}</h2><p>{sight(current,golden)}</p></div>
 <aside>{other&&<button onClick={()=>{trackFromSeat(false);compareSeat=split?null:other;split=!split;manual()}}>{split?'Single view':'Compare seats'}</button>}{items.includes(current)&&<button onClick={()=>{select(items.filter(s=>s!==current));fly(1)}}>Try another</button>}<button onClick={()=>{trackFromSeat(false);flight.zoom=flight.zoom>2?1:8;manual()}}>{flight.zoom>2?'Reset':'Zoom'}</button>
 {items.length>0?<button className="next" onClick={()=>open('review')}>Checkout · {money(total(items))}<ArrowRight/></button>:<button onClick={()=>open('pass')}>My ticket</button>}</aside>
 </footer>}
 </>}
 {clean&&<button className="restore" onClick={()=>hide(false)}>Show controls</button>}
 {panel&&<div className="veil"><article>
 <button aria-label="Close" className="close" onClick={()=>open(null)}><X/></button>
 <small>TEAM INDIA   /   AHMEDABAD</small>
 <h2>{reviewing?'Checkout':'Your demo ticket'}</h2>
 <p>Narendra Modi Stadium · Afternoon practice</p>
 <div className="list">{viewed.map(s=><div key={s.id}>{label(s)} <b>{money(s.price)}</b>
 {reviewing&&<button aria-label={'Remove '+label(s)} onClick={()=>{const rest=items.filter(t=>t!==s);select(rest);if(!rest.length){open(null);if(mode==='seat')fly(1)}}}><X/></button>}</div>)}</div>
 <h3>Demo total · {money(total(viewed))}</h3>
 <p>Simulated booking. No charge. Not valid for entry.</p>
 {reviewing?<button className="next" onClick={issue}><Check/>Confirm demo booking</button>:<button className="next" onClick={()=>save(viewed)}><Download/>Download ticket</button>}
 </article></div>}
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
