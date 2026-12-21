import {useLayoutEffect,useRef} from 'react'
import {useThree} from '@react-three/fiber'
import gsap from 'gsap'
import {Vector3} from 'three'
import {cameraPresets} from '../../../../shared/craft'
import {stops} from './layout'

export function JourneyCamera({step}:{step:number}){
 const {camera,invalidate,gl,scene}=useThree()
 useLayoutEffect(()=>{
  if(import.meta.env.MODE!=='master')return
  const capturePose=(t:number)=>{
   const u=Math.max(0,Math.min(t,stops.length-1)),i=Math.min(Math.floor(u),stops.length-2)
   const a=stops[i],b=stops[i+1]
   camera.position.fromArray(a.position).lerp(new Vector3(...b.position),u-i)
   camera.lookAt(new Vector3(...a.target).lerp(new Vector3(...b.target),u-i))
   gl.render(scene,camera)
  }
  Object.assign(window,{capturePose})
  return ()=>{Reflect.deleteProperty(window,'capturePose')}
 },[camera,gl,scene])
 const initial=useRef(true)
 useLayoutEffect(()=>{
  if(initial.current){
   initial.current=false
   camera.position.copy(new Vector3(...stops[step].position))
   camera.lookAt(new Vector3(...stops[step].target))
   invalidate()
   return
  }
  const stop=stops[step]
  const eye=new Vector3(...stop.position)
  const at=new Vector3(...stop.target)
  const from=camera.position.clone()
  const look=camera.getWorldDirection(new Vector3()).multiplyScalar(10).add(from)
  const progress={t:0}
  const motion=gsap.to(progress,{t:1,duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:cameraPresets.walk.seconds,
   ease:'power2.inOut',onUpdate(){
    camera.position.lerpVectors(from,eye,progress.t)
    camera.lookAt(new Vector3().lerpVectors(look,at,progress.t))
    invalidate()
   }})
  return ()=>{motion.kill()}
 },[camera,step,invalidate])
 return null
}
