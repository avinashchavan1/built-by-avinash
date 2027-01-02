import {Visitors} from "../people/Visitors"
import {useMemo,useState,useRef,useEffect} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import {entranceCamera} from '../camera/layout'
import {JourneyCamera,type Destination} from '../camera/JourneyCamera'
import {Gallery} from '../environment/Gallery'
import {Controls} from '../ui/Controls'

// useFrame runs before drawing. Reveal the controls on the following paint,
// after the full scene has rendered, including the initial deep link.
function FirstFrame(){
 const pending=useRef(0)
 useFrame(()=>{
  if(pending.current)return
  pending.current=requestAnimationFrame(()=>{
   window.dispatchEvent(new Event('mandir-ready'))
   document.getElementById('arrival')?.remove()
   document.getElementById('root')?.removeAttribute('inert')
  })
 })
 useEffect(()=>()=>cancelAnimationFrame(pending.current),[])
 return null
}

// Render the scene at UHD on a 16:9 display, fitting the long edge on
// other screens. Offline captures set their own viewport at 2x.
function sceneDpr(){
 return import.meta.env.MODE==='master'?2:3840/Math.max(innerWidth,innerHeight,1)
}

export function App({title}:{title:string}){
 const [dpr,setDpr]=useState(sceneDpr)
 useEffect(()=>{
  const resize=()=>setDpr(sceneDpr())
  window.addEventListener('resize',resize)
  return ()=>window.removeEventListener('resize',resize)
 },[])
 const [step,setStep]=useState(0)
 const [playing,setPlaying]=useState(false)
 const [command,setCommand]=useState<{step:Destination}>({step:-1})
 const camera=useMemo(()=>entranceCamera(window.innerWidth/Math.max(1,window.innerHeight)),[])
 return <main aria-label={title}>
  <Canvas dpr={dpr} shadows frameloop="demand" camera={camera} gl={{antialias:true,powerPreference:"high-performance"}}>
   <JourneyCamera command={command} onStep={setStep} onPlaying={setPlaying}/>
   <Gallery/>
   <Visitors/>
   <FirstFrame/>
  </Canvas>
  <Controls playing={playing} step={step} onSelect={step=>setCommand({step})}/>
 </main>
}
