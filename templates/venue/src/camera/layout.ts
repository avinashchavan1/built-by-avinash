import {PerspectiveCamera,MathUtils} from 'three'
import {stops,end} from '../location'
export {stops,end} from '../location'

// Vande and Flight both preserve monotone motion through narrow openings.
// Smooth each channel separately so a lens change never stops the walk.
function channel(values:number[]){
 const slopes=values.map((v,i)=>{
  const a=v-values[i-1],b=values[i+1]-v
  return a*b>0?2*a*b/(a+b):0
 })
 return (i:number,u:number)=>values[i]+(values[i+1]-values[i])*u*u*(3-2*u)
  +u*(1-u)*((1-u)*slopes[i]-u*slopes[i+1])
}
const coords=[0,1,2].map(k=>channel(stops.map(s=>s.position[k])))
const heading=channel(stops.map(s=>s.heading)),pitch=channel(stops.map(s=>s.pitch)),lens=channel(stops.map(s=>s.lens))
export function sample(t:number,aspect:number){
 const p=MathUtils.clamp(t,0,end),i=Math.min(end-1,Math.floor(p)),u=p-i
 return {x:coords[0](i,u),y:coords[1](i,u),z:coords[2](i,u),
  heading:heading(i,u),pitch:pitch(i,u),fov:lens(i,u)+MathUtils.clamp((1.25-aspect)*24,0,22)}
}
export function placeCamera(camera:PerspectiveCamera,t:number){
 const p=sample(t,camera.aspect)
 camera.position.set(p.x,p.y,p.z)
 camera.rotation.set(p.pitch,-p.heading,0,'YXZ')
 camera.fov=p.fov
 camera.updateProjectionMatrix()
}
export function entranceCamera(aspect:number){
 const camera=new PerspectiveCamera(58,aspect,.035,240)
 placeCamera(camera,0)
 return camera
}
