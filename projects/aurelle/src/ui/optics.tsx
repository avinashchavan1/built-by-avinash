import * as T from 'three'
import {useEffect,useMemo} from 'react'
import {screenY,screenZ} from '../booking/layout'
import {useThree,useFrame} from '@react-three/fiber'

// Keep projection pixels intact. The seat meshes carry baked occlusion.
export function Optics({pair}:{pair?:{x:number,y:number,z:number}[]}){
 const invalidate=useThree(state=>state.invalidate)
 useEffect(()=>invalidate(),[pair,invalidate])
 const portrait=useMemo(()=>window.matchMedia('(max-aspect-ratio:1/1)'),[])
 const cams=useMemo(()=>[new T.PerspectiveCamera(),new T.PerspectiveCamera()],[])
 useFrame(({gl,scene,camera})=>{
 if(!pair){gl.render(scene,camera);return}
 const canvas=gl.getSize(new T.Vector2()),stack=portrait.matches
 const w=stack?canvas.x:canvas.x/2,h=stack?canvas.y/2:canvas.y
 gl.setScissorTest(true)
 pair.forEach((chair,i)=>{
 const eye=cams[i]
 eye.position.set(chair.x,chair.y+1.28,chair.z-.09)
 eye.lookAt(0,screenY,screenZ);eye.aspect=w/h;eye.near=.035;eye.far=60
 eye.fov=Math.min(130,Math.max(59,Math.atan(.91/eye.aspect)*360/Math.PI))
 eye.updateProjectionMatrix()
 const x=stack?0:i*w,y=stack?(1-i)*h:0
 gl.setViewport(x,y,w,h);gl.setScissor(x,y,w,h)
 gl.render(scene,eye)
 })
 gl.setScissorTest(false);gl.setViewport(0,0,canvas.x,canvas.y)
 },1)
 return null
}
