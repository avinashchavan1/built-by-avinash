import {PerspectiveCamera,MathUtils} from 'three'
import {stops,end} from '../location'
export {stops,end} from '../location'

// Vande and Flight both preserve monotone motion through narrow openings.
// Smooth each channel separately so a lens change never stops the walk.
function channel(values:number[],spatial=false){
 const slopes=values.map((v,i)=>{
  if(i===1||i===16)return 0
  const a=v-values[i-1],b=values[i+1]-v
  return a*b>0?2*a*b/(a+b):0
 })
 return (i:number,u:number)=>{
  // Vande's approach ramps avoid accelerating through the middle of a long aisle.
  if(spatial && [0,1,13,15].includes(i)){
   const ramp=.18
   const a=slopes[i],b=slopes[i+1]
   const speed=(values[i+1]-values[i]-.5*ramp*(a+b))/(1-ramp)
   if(u<ramp)return values[i]+a*u+(speed-a)*u*u/(2*ramp)
   if(u>1-ramp)return values[i+1]-b*(1-u)-(speed-b)*(1-u)**2/(2*ramp)
   return values[i]+.5*ramp*(a-speed)+speed*u
  }
  return values[i]+(values[i+1]-values[i])*u*u*(3-2*u)
  +u*(1-u)*((1-u)*slopes[i]-u*slopes[i+1])
 }
}
const coords=[0,1,2].map(k=>channel(stops.map(s=>s.position[k]),true))
const heading=channel(stops.map(s=>s.heading)),pitch=channel(stops.map(s=>s.pitch)),lens=channel(stops.map(s=>s.lens))
function inclineOrbit(u:number){
 const ramp=.14
 if(u<ramp)return u*u/(2*ramp*(1-ramp))
 if(u>1-ramp)return 1-(1-u)**2/(2*ramp*(1-ramp))
 return (u-ramp*.5)/(1-ramp)
}
export function sample(t:number,aspect:number){
 // Keep the altar framed during the offering, then ease into the exit.
 const offering=t>=12&&t<13
 const pan=MathUtils.smoothstep(t,12,12.21)
 // Move on a circular rail inside the doorway. The optic axis intersects
 // the same point just below the tilak from both three-quarter views.
 if(t>=11 && t<=11.65){
  const ease=(a:number,b:number)=>{
   const q=MathUtils.clamp((t-a)/(b-a),0,1)
   return q*q*q*(10+q*(-15+6*q))
  }
  const right=ease(11.05,11.18),left=ease(11.24,11.56)
  const yaw=.174+.119*right-.508*left
  const lift=.083*right+.076*left
  const radius=.70688/Math.sin(.174)
  const narrow=MathUtils.clamp((1.25-aspect)*24,0,22)
  return {x:radius*Math.sin(yaw),z:-35.04184+radius*(Math.cos(yaw)-Math.cos(.174)),
   y:7.926352+lift,heading:-yaw,pitch:Math.atan(Math.tan(.197)-lift/radius),
   fov:21.2+.07*narrow+right*(.94+.08*narrow)+left*.35}
 }
 const pull=MathUtils.clamp((t-11.65)/.35,0,1)
 const p=offering?12+Math.max(0,t-12.34)/.66:MathUtils.clamp(t,0,end),i=Math.min(end-1,Math.floor(p)),u=p-i
 const x=coords[0](i,u),z=coords[2](i,u)
 let y=coords[1](i,u)
 // Ease over the two landings so vertical speed enters and leaves each stair smoothly.
 const incline=(u:number)=>{
  const edge=.084
  if(u<=0)return 0
  if(u>=1)return 1
  if(u<edge)return u*u/(2*edge*(1-edge))
  if(u>1-edge)return 1-(1-u)**2/(2*edge*(1-edge))
  return (u-.5*edge)/(1-edge)
 }
 if(p>=2&&p<=5)y=1.58+5.12*incline((11.2-z)/11.2)
 if(p>=13&&p<=15)y=1.65+5.05*incline((x+38.24)/10.24)
 const portrait=MathUtils.clamp((.95-aspect)/.49,0,1)
 const reveal=1-MathUtils.smoothstep(p,0,2)
 // Fit the extreme corners of the plinth on narrow phones.
 const distance=portrait*reveal*Math.max(1,.46/aspect)
 const retreat=portrait*MathUtils.smoothstep(p,15,16)
 const viewX=x*(1+.73*distance+.42*retreat)
 const viewZ=z+45*distance+24*retreat
 // The first approach stays on the forecourt side. At the end of
 // the walk rise from the last overlook and return there at dusk.
 const narrowFov=MathUtils.clamp((1.25-aspect)*24,0,22)
 if(p>=16){
  const phase=p-16
  const turn=inclineOrbit(phase)
  const rise=MathUtils.smoothstep(phase,0,.21)*(1-MathUtils.smoothstep(phase,.79,1))
  const start=Math.atan2(-viewX,viewZ+26)
  const angle=start-2*Math.PI*turn
  const radius=MathUtils.lerp(Math.hypot(viewX,viewZ+26),94+72*portrait+7*Math.cos(2*angle),rise)
  const height=MathUtils.lerp(y,31+5*Math.cos(2*angle)+portrait*17,rise)
  const offset=heading(i,u)+2*Math.PI-start
  return {x:-radius*Math.sin(angle),z:radius*Math.cos(angle)-26,y:height,
   heading:angle-2*Math.PI+offset*(1-rise),
   pitch:MathUtils.lerp(pitch(i,u),Math.atan2(15-height,radius),rise),
   fov:MathUtils.lerp(lens(i,u),38,rise)+narrowFov}
 }
 if(p<1){
  // Interpolate the bearing instead of cutting across the courtyard.
  const q=u*u*(3-2*u)
  const angle=Math.atan2(67*(1+.73*distance),80+45*distance)*(1-q)
  const r=MathUtils.lerp(Math.hypot(67*(1+.73*distance),80+45*distance),87+45*distance,q)
  // Clear the roofs on narrow phones while retaining the same aim point.
  const lift=21*portrait*(1-q)
  return {x:-r*Math.sin(angle),z:r*Math.cos(angle)-26,y:y+2*portrait*reveal+lift,
   heading:heading(i,u)+.021*portrait*(1-q),pitch:pitch(i,u)-Math.atan2(lift,r),fov:lens(i,u)+narrowFov}
 }
 // Include the officiant's left shoulder on narrow phones. Pull back
 // through the open doorway while retaining the same altar centre.
 if(t>11.65 && t<12){
  const q=pull*pull*pull*(10+pull*(-15+6*pull))
  const radius=.70688/Math.sin(.174)
  const narrow=MathUtils.clamp((1.25-aspect)*24,0,22)
  const yaw=-.215*(1-q)
  const lift=.159*(1-q)
  const centreZ=stops[11].position[2]-radius*Math.cos(.174)
  const back=(stops[12].position[2]+1.12*portrait-centreZ-radius)*q
  return {x:(radius+back)*Math.sin(yaw),
   y:7.926352-1.096352*q+lift,
   z:centreZ+(radius+back)*Math.cos(yaw),
   heading:-yaw-.046*portrait*q,
   pitch:MathUtils.lerp(Math.atan(Math.tan(.197)-.159/radius),.126,q),
   fov:MathUtils.lerp(22.49+.15*narrow,50+narrow,q)}
 }
 const space=portrait*(1-MathUtils.smoothstep(Math.abs(p-12),0,.87))
 const drift=offering?(.48-.31*portrait)*pan*(1-MathUtils.smoothstep(u,0,.9)):0
 const still=offering?MathUtils.smoothstep(t,12.21,12.34)*(1-MathUtils.smoothstep(u,0,.47)):0
 // Keep the stair axis in view on narrow screens until the guardian
 // comes into range. Join the original end angle at zero angular speed.
 const focus=i===1?MathUtils.smoothstep(u,.32,1):0
 const aim=i===1?MathUtils.lerp(heading(i,u),stops[2].heading*focus,portrait*MathUtils.smoothstep(u,0,.19)):heading(i,u)-.186*drift
 // Ease out of the wide mobile framing for the portrait.
 const closeup=1-MathUtils.smoothstep(Math.abs(p-11),0,1)
 return {x:viewX+drift,y:y+portrait*reveal*2,z:viewZ+space*1.12,
  heading:aim+.021*portrait*(1-MathUtils.smoothstep(p,0,1))-.046*space,
  pitch:pitch(i,u)+.062*Math.sin(Math.PI*u)**2*(i===15?1:0),fov:lens(i,u)-4.6*still+MathUtils.clamp((1.25-aspect)*24,0,22)*(1-.93*closeup)}
}
// A 35 mm near plane resolves the doorway and the close portrait, but at
// 100 metres two surfaces 17 mm apart can share a 24-bit depth value.
// Move the plane out only in the open court and on the high orbital rail.
export function nearPlane(t:number){
 const approach=1-MathUtils.smoothstep(t,1.55,1.96)
 const orbit=MathUtils.smoothstep(t,15.24,15.88)
 return MathUtils.lerp(.035,1,Math.max(approach,orbit))
}
export function placeCamera(camera:PerspectiveCamera,t:number){
 const p=sample(t,camera.aspect)
 camera.position.set(p.x,p.y,p.z)
 camera.rotation.set(p.pitch,-p.heading,0,'YXZ')
 camera.near=nearPlane(t)
 camera.fov=p.fov
 camera.updateProjectionMatrix()
}
export function entranceCamera(aspect:number){
 const camera=new PerspectiveCamera(58,aspect,.035,510)
 placeCamera(camera,0)
 return camera
}
