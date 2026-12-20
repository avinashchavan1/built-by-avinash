import {cameraPresets,finishes} from '../../shared/craft'
import {useLayoutEffect,useMemo,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas,useThree} from '@react-three/fiber'
import {RoundedBox} from '@react-three/drei'
import gsap from 'gsap'
import {Vector3} from 'three'
import {entranceCamera,stops} from './layout'
import project from './project.json'
import './style.css'

document.title=project.title
function Gallery({step}:{step:number}){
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
 return <>
  <color attach="background" args={['#100f11']}/>
  <hemisphereLight intensity={.75} color="#fff0df" groundColor="#655044"/>
  <spotLight castShadow position={[1,5,3]} color="#ffe2b2" intensity={220} penumbra={.75}/>
  <mesh receiveShadow rotation-x={-Math.PI/2}><planeGeometry args={[30,40]}/><meshStandardMaterial color="#554945" roughness={.34}/></mesh>
  {Array.from({length:8},(_,i)=><group key={i} position={[0,0,11-i*2.2]}>
   {[-1,1].map(s=><group key={s} position={[s*3.6,2.65,0]}>
    <RoundedBox castShadow args={[.4,5.3,.5]} radius={.06}><meshPhysicalMaterial {...finishes.walnut}/></RoundedBox>
    <mesh position={[-s*.21,0,0]}><boxGeometry args={[.02,4.9,.06]}/><meshBasicMaterial color="#ffe0a3"/></mesh>
   </group>)}
   <mesh position={[0,5.3,0]}><boxGeometry args={[7.6,.3,.5]}/><meshStandardMaterial color="#7c5432"/></mesh>
  </group>)}
  <mesh position={[0,1.7,-6]}><torusGeometry args={[1.27,.022,16,128]}/><meshBasicMaterial color="#ffda92"/></mesh>
  <pointLight position={[0,2,-5]} color="#ffbf79" intensity={25}/>
 </>
}
function App(){
 const [step,set]=useState(0)
 const camera=useMemo(()=>entranceCamera(window.innerWidth/Math.max(1,window.innerHeight)),[])
 return <main aria-label={project.title}>
  <Canvas shadows frameloop="demand" camera={camera} gl={{antialias:true}}><Gallery step={step}/></Canvas>
  <footer>{step===0?<button onClick={()=>set(1)}>Enter ↓</button>:
   <nav aria-label="Viewpoints">{stops.map(({name},i)=><button key={name} aria-pressed={step===i} onClick={()=>set(i)}>{name}</button>)}</nav>}</footer>
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
