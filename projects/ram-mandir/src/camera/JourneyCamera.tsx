import {entranceVisibility} from "./visibility"
import {prepareWalk} from './prepare'
import {atTime,timeAt,duration,playbackInterval} from './tour'
import {useLayoutEffect,useRef} from 'react'
import {useThree} from '@react-three/fiber'
import {DirectionalLight,Group,PerspectiveCamera} from 'three'
import {advanceJourney,motionDefaults} from '../../../../shared/motion'
import {stops,end,placeCamera} from './layout'
import {animateHall} from '../environment/Gallery'

export type Destination=number|'play'|'pause'
export function JourneyCamera({command,onStep,onPlaying}:{command:{step:Destination},onStep:(n:number)=>void,onPlaying:(value:boolean)=>void}){
 const {camera,invalidate,gl,scene,size}=useThree()
 const select=useRef<(n:Destination)=>void>(()=>{})
 const resize=useRef<()=>void>(()=>{})
 useLayoutEffect(()=>{
 const samples=motionDefaults.fps*2
 // Give a full revolution eight scroll lengths, preserving later stop indices.
 const cursor=(n:number)=>samples*(n<=16?n:16+8*(n-16))
 const position=(v:number)=>v<=16*samples?v/samples:16+(v/samples-16)/8
 const max=cursor(end)
 const surface=gl.domElement
 const trim=entranceVisibility(scene.getObjectByName("Temple") as Group)
 const sun=scene.getObjectByName("sun") as DirectionalLight
 let current=0,target=0,speed=0,raf=0,last=0,touch=0,step=-1
 let playing=false,elapsed=0,yaw=0,tilt=0,dragging=false,startX=0,startY=0
 let travelDelta=0
 function restore(){travelDelta=0}
 function pause(){
  restore()
  delete surface.dataset.moving
  playing=false
  target=current
  speed=0
  onPlaying(false)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function place(t:number){
  const u=Math.max(0,Math.min(t,end))
  placeCamera(camera as PerspectiveCamera,u)
  const index=Math.min(end,Math.floor(u+1e-6))
  if(index!==step){step=index;onStep(step)}
  surface.dataset.position=u.toFixed(6)
  camera.rotation.y+=yaw
  camera.rotation.x+=tilt

  animateHall(scene,u)
  if(!sun.shadow.needsUpdate)trim(camera)
  invalidate()
 }
 function frame(now:number){
  raf=0
  const delta=last?Math.min(34,now-last):1000/motionDefaults.fps
  if(playing){
   // Keep the same filter through the entrance, the turn after aarti
   // and the closing circuit. Pausing clears its history in restore().
   travelDelta=playbackInterval(travelDelta,last?now-last:delta)
   elapsed=Math.min(duration,elapsed+travelDelta/1000)
   current=target=cursor(atTime(elapsed))
   if(elapsed>=duration)pause()
  }else{
   const next=advanceJourney(current,target,speed,delta/1000)
   current=reduced.matches?target:next.cursor
   speed=reduced.matches?0:next.speed
  }
  if(!dragging){
   const decay=Math.exp(-delta/320)
   yaw*=decay
   tilt*=decay
   if(Math.abs(yaw)+Math.abs(tilt)<.0005)yaw=tilt=0
  }
  place(position(current))
  const moving=playing||current!==target||(!dragging&&(yaw!==0||tilt!==0))
  if(moving)surface.dataset.moving='1'
  else delete surface.dataset.moving
  last=moving?now:0
  if(moving)raf=requestAnimationFrame(frame)
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(frame)}
 function toggle(){
  if(playing)return pause()
  if(current>=max)jump(0)
  elapsed=timeAt(position(current))
  playing=true
  onPlaying(true)
  schedule()
 }
 function go(value:number){
  if(playing)pause()
  target=Math.max(0,Math.min(max,value))
  if(!raf)raf=requestAnimationFrame(frame)
 }
 function scrub(amount:number){
  if(!amount)return
  if(playing)pause()
  go(((target-current)*amount<0?current:target)+amount)
 }
 function wheel(e:WheelEvent){
  if(!e.ctrlKey)scrub(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)*samples/620)
 }
 function down(e:TouchEvent){if(e.touches.length===1)touch=e.touches[0].clientY}
 function move(e:TouchEvent){
  if(e.touches.length!==1)return
  const y=e.touches[0].clientY
  scrub((touch-y)*samples/355);touch=y
 }
 function startLook(e:PointerEvent){
  if(e.pointerType==='touch'||e.button!==0)return
  surface.setPointerCapture(e.pointerId)
  dragging=true
  startX=e.clientX-yaw*480
  startY=e.clientY-tilt*480
 }
 function look(e:PointerEvent){
  if(!dragging)return
  yaw=Math.max(-1.15,Math.min(1.15,(e.clientX-startX)/480))
  tilt=Math.max(-.58,Math.min(.58,(e.clientY-startY)/480))
  place(position(current))
 }
 function release(){dragging=false;schedule()}
 function key(e:KeyboardEvent){
  if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();toggle()}
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();scrub((e.key==='ArrowDown'?1:-1)*samples*.22)}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:max)}
 }
 function jump(n:number){
  pause()
  yaw=tilt=0
  cancelAnimationFrame(raf);raf=last=speed=0
  current=target=cursor(n);place(n)
 }
 function link(){
  const n=stops.findIndex(s=>'#'+s.id===location.hash)
  if(n>=0)jump(n)
  else jump(0)
 }
 select.current=n=>{
  if(n==='play')return toggle()
  if(n==='pause')return pause()
  if(reduced.matches)return jump(n)
  if(n!==0)return go(cursor(n))
  if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)
  go(0)
 }
 resize.current=()=>place(position(current))
 animateHall(scene,0)
 prepareWalk(gl,scene,camera)
 link()
 if(import.meta.env.MODE==='master')Object.assign(window,{capturePose:(t:number,seconds=timeAt(t))=>{
  jump(t)
  const crowd=scene.getObjectByName('visitors')!.userData
  crowd.animate(seconds)
  crowd.trim(camera)
  gl.render(scene,camera)
 }})
 window.addEventListener('hashchange',link)
 window.addEventListener('wheel',wheel,{passive:true})
 window.addEventListener('keydown',key)
 surface.addEventListener('pointerdown',startLook)
 surface.addEventListener('pointermove',look)
 surface.addEventListener('lostpointercapture',release)
 surface.addEventListener('touchstart',down,{passive:true})
 surface.addEventListener('touchmove',move,{passive:true})
 return ()=>{
  surface.removeEventListener('pointerdown',startLook)
  surface.removeEventListener('pointermove',look)
  surface.removeEventListener('lostpointercapture',release)
  restore()
  delete surface.dataset.moving
  cancelAnimationFrame(raf);Reflect.deleteProperty(window,'capturePose')
  window.removeEventListener('hashchange',link)
  window.removeEventListener('wheel',wheel);window.removeEventListener('keydown',key)
  surface.removeEventListener('touchstart',down);surface.removeEventListener('touchmove',move)
 }
 },[camera,gl,scene,invalidate,onStep,onPlaying])
 useLayoutEffect(()=>{resize.current()},[size.width,size.height])
 useLayoutEffect(()=>{if(command.step!==-1)select.current(command.step)},[command])
 return null
}
