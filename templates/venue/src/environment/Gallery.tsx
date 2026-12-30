import {RoundedBox} from '@react-three/drei'
import {useLayoutEffect,useMemo,useRef} from 'react'
import {CanvasTexture,Color,DirectionalLight,HemisphereLight,InstancedMesh,Matrix4,MeshStandardMaterial,RepeatWrapping,Scene,SRGBColorSpace} from 'three'
import {finishes} from '../../../../shared/craft'
import {locationDesign as site,sceneAt} from '../location'

// A small, traversable observation hall for testing the route before art direction.
function surface(kind:'lettering'|'wood'|'stone'){
 const canvas=document.createElement('canvas')
 const label=kind==='lettering'
 canvas.width=label?1536:512;canvas.height=label?192:512
 const ctx=canvas.getContext('2d')!
 if(label){
  ctx.fillStyle='#213736';ctx.fillRect(0,0,1536,192)
  ctx.font='92px Georgia, serif';ctx.textAlign='center';ctx.fillStyle='#ffe4b3'
  ctx.fillText(site.name,768,124,1440)
 }else{
  let seed=89
  const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
  ctx.fillStyle='#e7e5de';ctx.fillRect(0,0,512,512)
  const wood=kind==='wood'
  for(let i=0;i<16000;i++){
   ctx.fillStyle=random()>.5?'#46261816':'#ffffff2b'
   ctx.fillRect(random()*512,random()*512,wood?1:2,wood?random()*64:2)
  }
  if(!wood){ctx.strokeStyle='#948c81';ctx.lineWidth=2;ctx.strokeRect(0,0,512,512)}
 }
 const map=new CanvasTexture(canvas)
 map.colorSpace=SRGBColorSpace;map.anisotropy=8
 if(!label){map.wrapS=map.wrapT=RepeatWrapping;if(kind==='stone')map.repeat.set(10,16)}
 return map
}
const sky=new Color('#c2def0'),dusk=new Color('#fac197'),dark=new Color('#19283e')
export function animateHall(scene:Scene,t:number){
 const {open,sunset,night}=sceneAt(t)
 const doors=scene.getObjectByName('doors')
 if(doors)doors.children.forEach((panel,i)=>panel.position.x=(i?1:-1)*(.68+1.41*open))
 const light=scene.getObjectByName('daylight') as HemisphereLight
 if(light){
  light.intensity=1.95-1.57*night
  light.color.copy(sky).lerp(dusk,sunset).lerp(dark,night)
 }
 const sun=scene.getObjectByName('sun') as DirectionalLight
 if(sun){sun.intensity=2.35*(1-night);sun.color.set('#fff2da').lerp(dusk,sunset)}
 if(scene.background instanceof Color){
  scene.background.copy(sky).lerp(dusk,sunset).lerp(dark,night)
  scene.fog?.color.copy(scene.background)
 }
 const skyline=scene.getObjectByName('city') as InstancedMesh
 if(skyline)(skyline.material as MeshStandardMaterial).emissiveIntensity=.025+2.4*night
}
function District(){
 const ref=useRef<InstancedMesh>(null!)
 const [facade,windows]=useMemo(()=>[false,true].map(mask=>{
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=512
  const c=canvas.getContext('2d')!
  c.fillStyle=mask?'black':'#dddbd5';c.fillRect(0,0,256,512)
  for(let row=0;row<6;row++){
   c.fillStyle=mask?'black':'#87857b';c.fillRect(0,row*85,256,6)
   for(let col=0;col<4;col++){
    c.fillStyle=mask?((row*5+col*7)%9<3?'white':'black'):['#3d505d','#82939d','#6a7e86'][(row+col*2)%3]
    c.fillRect(col*64+11,row*85+18,42,53)
    c.fillStyle=mask?'black':'#b8a68a';c.fillRect(col*64+30,row*85+18,3,53)
   }
  }
  const map=new CanvasTexture(canvas);map.colorSpace=SRGBColorSpace;map.anisotropy=8
  return map
 }),[])
 useLayoutEffect(()=>()=>{facade.dispose();windows.dispose()},[facade,windows])
 useLayoutEffect(()=>{
  const m=ref.current,mat=new Matrix4(),color=new Color()
  for(let i=0;i<m.count;i++){
   const row=Math.floor(i/26),x=(i%26-13)*12,h=10+(i*137%31)*.34+row*1.9
   mat.makeScale(8+i%4,h,8).setPosition(x,h/2-6,-50-row*12-(i%5))
   m.setMatrixAt(i,mat);m.setColorAt(i,color.set(['#9a8270','#827e7a','#bbad96','#536472'][i%4]))
  }
  m.instanceMatrix.needsUpdate=true
  if(m.instanceColor)m.instanceColor.needsUpdate=true
  m.computeBoundingSphere()
 },[])
 return <instancedMesh ref={ref} name="city" args={[undefined,undefined,156]}>
  <boxGeometry/><meshStandardMaterial map={facade} emissiveMap={windows} roughness={.8} emissive="#b68c63" emissiveIntensity={.025}/>
 </instancedMesh>
}
export function Gallery(){
 const [sign,wood,stone]=useMemo(()=>[surface('lettering'),surface('wood'),surface('stone')],[])
 useLayoutEffect(()=>()=>{sign.dispose();wood.dispose();stone.dispose()},[sign,wood,stone])
 const g=site.gateZ
 return <>
  <color attach="background" args={['#c2def0']}/><fog attach="fog" args={['#c2def0',12,125]}/>
  <hemisphereLight name="daylight" intensity={1.95} color="#c2def0" groundColor="#a18068"/>
  <directionalLight name="sun" castShadow position={[6,7,-4]} intensity={2.35} color="#fff2da"
   shadow-mapSize={[2048,2048]} shadow-camera-left={-17} shadow-camera-right={17}
   shadow-camera-top={17} shadow-camera-bottom={-17} shadow-normalBias={.018}/>
  <pointLight position={[0,2.63,10]} color="#ffdaa0" intensity={16} distance={8}/>
  <pointLight position={[-1,2.94,2]} color="#ffcb8c" intensity={10} distance={9}/>
  <mesh receiveShadow rotation-x={-Math.PI/2} position={[0,0,6]}><planeGeometry args={[12,19.2]}/><meshStandardMaterial color={site.stone} map={stone} roughness={.53}/></mesh>
  <mesh position={[0,3.95,4]} castShadow><boxGeometry args={[10,.28,13]}/><meshStandardMaterial color="#6d4d32"/></mesh>
  {[-1,1].map(s=><group key={s}>
   {[g+2.7,g,4.5,1.5,-2].map(z=><group key={z} position={[s*3.7,1.92,z]}>
    <RoundedBox castShadow args={[.42,3.84,.52]} radius={.04}><meshPhysicalMaterial {...finishes.walnut} color={site.timber} map={wood}/></RoundedBox>
    <mesh position={[-s*.215,0,0]}><boxGeometry args={[.018,3.5,.04]}/><meshBasicMaterial color="#ffe0a3"/></mesh>
   </group>)}
   <mesh position={[s*3.22,1.6,g]} castShadow><boxGeometry args={[3.72,3.2,.16]}/><meshStandardMaterial color={site.timber} map={wood}/></mesh>
   <mesh position={[s*2.2,3.79,3]}><boxGeometry args={[.045,.02,10]}/><meshBasicMaterial color="#ffdfad"/></mesh>
  </group>)}
  <mesh position={[0,3.4,g]} castShadow><boxGeometry args={[10,.94,.28]}/><meshStandardMaterial color="#203534"/></mesh>
  <mesh position={[0,3.34,g+.15]}><planeGeometry args={[5.7,.7125]}/><meshBasicMaterial map={sign} toneMapped={false}/></mesh>
  <group name="doors" position={[0,0,g-.16]}>
   {[-1,1].map(s=><group key={s} position={[s*.68,1.48,0]}>
    <mesh><boxGeometry args={[1.36,2.96,.035]}/><meshPhysicalMaterial color="#80b1af" transparent opacity={.32} depthWrite={false}/></mesh>
    {[-1,1].map(k=><mesh key={k} position={[k*.661,0,0]}><boxGeometry args={[.038,2.96,.065]}/><meshStandardMaterial color="#503e2b"/></mesh>)}
    <mesh><boxGeometry args={[1.33,.032,.046]}/><meshBasicMaterial color="#edd1a2"/></mesh>
   </group>)}
  </group>
  {[-1,1].map(s=><group key={s} position={[-s*site.seatX,0,site.seatZ]}>
   <RoundedBox castShadow args={[1.3,.37,1.04]} position={[0,.19,0]} radius={.05}><meshPhysicalMaterial {...finishes.walnut} map={wood}/></RoundedBox>
   <RoundedBox castShadow receiveShadow args={[1.35,.21,1.09]} position={[0,.46,0]} radius={.1}><meshPhysicalMaterial {...finishes.leather} color={site.upholstery}/></RoundedBox>
   <RoundedBox castShadow args={[1.34,.91,.2]} position={[0,.89,.5]} rotation-x={.12} radius={.085}><meshPhysicalMaterial {...finishes.leather} color={site.upholstery}/></RoundedBox>
  </group>)}
  <mesh position={[0,.95,-3.25]}><boxGeometry args={[12,.055,.075]}/><meshStandardMaterial color="#715843"/></mesh>
  {[-5,-3,-1,1,3,5].map(x=><mesh key={x} position={[x,.47,-3.25]}><boxGeometry args={[.035,.94,.035]}/><meshStandardMaterial color="#554634"/></mesh>)}
  <mesh rotation-x={-Math.PI/2} position={[0,-5.9,-25]}><planeGeometry args={[360,150]}/><meshStandardMaterial color="#48777c" roughness={.33}/></mesh>
  <mesh position={[0,-5.3,-48]}><boxGeometry args={[322,1.6,10]}/><meshStandardMaterial color="#6c6057"/></mesh>
  <District/>
 </>
}
