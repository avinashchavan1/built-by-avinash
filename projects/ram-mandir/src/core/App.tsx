import {Visitors} from "../people/Visitors"
import {useMemo,useState} from 'react'
import {Canvas} from '@react-three/fiber'
import {entranceCamera} from '../camera/layout'
import {JourneyCamera,type Destination} from '../camera/JourneyCamera'
import {Gallery} from '../environment/Gallery'
import {Controls} from '../ui/Controls'

export function App({title}:{title:string}){
 const [step,setStep]=useState(0)
 const [playing,setPlaying]=useState(false)
 const [command,setCommand]=useState<{step:Destination}>({step:-1})
 const camera=useMemo(()=>entranceCamera(window.innerWidth/Math.max(1,window.innerHeight)),[])
 return <main aria-label={title}>
  <Canvas dpr={import.meta.env.MODE==="master"?2:Math.min(1.65,devicePixelRatio,Math.sqrt(2320000/(innerWidth*innerHeight)))} shadows frameloop="demand" camera={camera} gl={{antialias:true,powerPreference:"high-performance"}}>
   <JourneyCamera command={command} onStep={setStep} onPlaying={setPlaying}/>
   <Gallery/>
   <Visitors/>
  </Canvas>
  <Controls playing={playing} step={step} onSelect={step=>setCommand({step})}/>
 </main>
}
