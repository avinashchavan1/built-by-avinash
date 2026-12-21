import {useMemo,useState} from 'react'
import {Canvas} from '@react-three/fiber'
import {entranceCamera} from '../camera/layout'
import {JourneyCamera} from '../camera/JourneyCamera'
import {Gallery} from '../environment/Gallery'
import {Controls} from '../ui/Controls'

export function App({title}:{title:string}){
 const [step,setStep]=useState(0)
 const camera=useMemo(()=>entranceCamera(window.innerWidth/Math.max(1,window.innerHeight)),[])
 return <main aria-label={title}>
  <Canvas shadows frameloop="demand" camera={camera} gl={{antialias:true}}>
   <JourneyCamera step={step}/>
   <Gallery/>
  </Canvas>
  <Controls step={step} onSelect={setStep}/>
 </main>
}
