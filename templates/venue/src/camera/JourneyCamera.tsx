import {trackLayer} from '../../../../shared/track-layer'
import {useLayoutEffect,useRef} from 'react'
import {useThree} from '@react-three/fiber'
import {PerspectiveCamera} from 'three'
import {advanceJourney,motionDefaults} from '../../../../shared/motion'
import {stops,end,placeCamera} from './layout'
import {animateHall} from '../environment/Gallery'

export function JourneyCamera({command,onStep}:{command:{step:number},onStep:(n:number)=>void}){
 const {camera,invalidate,gl,scene,size}=useThree()
 const select=useRef<(n:number)=>void>(()=>{})
 const resize=useRef<()=>void>(()=>{})
 useLayoutEffect(()=>{
 const samples=motionDefaults.fps*2,max=end*samples
 const surface=gl.domElement
 let current=0,target=0,speed=0,raf=0,last=0,touch=0,step=-1
 const track=import.meta.env.VITE_STUDIO_TRACK&&!new URLSearchParams(location.search).has('live')
 ?trackLayer(surface,import.meta.env.BASE_URL+'journey120/',()=>{if(!raf)place(current/samples)}):undefined
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function place(t:number){
  const u=Math.max(0,Math.min(t,end))
  placeCamera(camera as PerspectiveCamera,u)
  const index=Math.min(end,Math.floor(u+1e-6))
  if(index!==step){step=index;onStep(step)}
  surface.dataset.position=u.toFixed(6)
  if((camera as PerspectiveCamera).aspect>=1 && track?.draw(u))return
  if(track && (camera as PerspectiveCamera).aspect<1){
   const overlay=surface.nextElementSibling
   if(overlay instanceof HTMLCanvasElement)overlay.hidden=true
  }
  animateHall(scene,u)
  invalidate()
 }
 function frame(now:number){
  raf=0
  const delta=last?Math.min(34,now-last):1000/motionDefaults.fps
  const next=advanceJourney(current,target,speed,delta/1000)
  current=reduced.matches?target:next.cursor
  speed=reduced.matches?0:next.speed
  place(current/samples)
  last=current===target?0:now
  if(current!==target)raf=requestAnimationFrame(frame)
 }
 function go(value:number){
  target=Math.max(0,Math.min(max,value))
  if(!raf)raf=requestAnimationFrame(frame)
 }
 function scrub(amount:number){
  if(!amount)return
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
 function key(e:KeyboardEvent){
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();scrub((e.key==='ArrowDown'?1:-1)*samples*.22)}
  if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:max)}
 }
 function jump(n:number){
  cancelAnimationFrame(raf);raf=last=speed=0
  current=target=n*samples;place(n)
 }
 function link(){
  const n=stops.findIndex(s=>'#'+s.id===location.hash)
  if(n>=0)jump(n)
  else jump(0)
 }
 select.current=n=>{
  if(n!==0)return go(n*samples)
  if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)
  jump(0)
 }
 resize.current=()=>place(current/samples)
 link()
 if(import.meta.env.MODE==='master')Object.assign(window,{capturePose:(t:number)=>{jump(t);gl.render(scene,camera)}})
 window.addEventListener('hashchange',link)
 window.addEventListener('wheel',wheel,{passive:true})
 window.addEventListener('keydown',key)
 surface.addEventListener('touchstart',down,{passive:true})
 surface.addEventListener('touchmove',move,{passive:true})
 return ()=>{
  track?.dispose();cancelAnimationFrame(raf);Reflect.deleteProperty(window,'capturePose')
  window.removeEventListener('hashchange',link)
  window.removeEventListener('wheel',wheel);window.removeEventListener('keydown',key)
  surface.removeEventListener('touchstart',down);surface.removeEventListener('touchmove',move)
 }
 },[camera,gl,scene,invalidate,onStep])
 useLayoutEffect(()=>{resize.current()},[size.width,size.height])
 useLayoutEffect(()=>{if(command.step>=0)select.current(command.step)},[command])
 return null
}
