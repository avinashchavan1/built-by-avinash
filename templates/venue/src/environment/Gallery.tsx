import {RoundedBox} from '@react-three/drei'
import {finishes} from '../../../../shared/craft'

export function Gallery(){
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
