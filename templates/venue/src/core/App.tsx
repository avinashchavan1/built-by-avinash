import {useMemo,useState} from 'react'
import {Canvas} from '@react-three/fiber'
import {entranceCamera} from '../camera/layout'
import {JourneyCamera} from '../camera/JourneyCamera'
import {Gallery} from '../environment/Gallery'
import {Controls} from '../ui/Controls'

export function App({title}:{title:string}){
 const [step,setStep]=useState(0)
 const [command,setCommand]=useState({step:-1})
 const camera=useMemo(()=>entranceCamera(window.innerWidth/Math.max(1,window.innerHeight)),[])
 return <main aria-label={title}>
  <Canvas dpr={import.meta.env.MODE==="master"?2:Math.min(2.5,devicePixelRatio)} shadows frameloop="demand" camera={camera} gl={{antialias:true}}>
   <JourneyCamera command={command} onStep={setStep}/>
   <Gallery/>
  </Canvas>
  <Controls step={step} onSelect={step=>setCommand({step})}/>
 </main>
}
