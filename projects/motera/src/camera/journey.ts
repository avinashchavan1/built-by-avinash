import {ease,sample,standView} from './flight'
import type {Seat,Point} from '../booking/layout'
export const length=2480
export const overhead:Point=[0,360,0]
// Time in scroll pixels, eye in metres, unwrapped heading, elevation and vertical field of view.
const keys=[
 [520,0,193,311,0,-.58,53],
 [603,0,120,278,0,-.43,54],
 [693,0,31,234,0,-.065,56],
 [762,0,13.2,214,0,.095,58],
 [816,0,11.93,177,0,.018,60],
 [865,0,11.73,155,0,0,61],
 [937,0,11.7,126,0,-.008,62],
 [1008,0,11.94,95,0,-.014,61],
 [1060,0,15,89,0,-.1,58],
 [1125,0,26.74,106,0,-.18,58],
 [1190,0,26.74,116,0,-.197,45],
 [1260,0,26.74,110.3,0,-.227,35],
 [1305,0,29,98,0,-.22,56],
 [1400,-77,48,88,-.73,-.36,56],
 [1490,-47,25,40,-.94,-.31,52],
 [1560,-14,6,18,-1.53,-.24,46],
 [1640,-5.85,1.86,6.35,-2.14,-.101,40],
 [1710,-8.8,2.52,3,-1.51,-.143,43],
 [1765,-7.2,2.1,-2,-.93,-.127,39],
 [1810,-3.42,1.61,-5.48,-.77,-.12,40],
 [1830,-2.81,1.48,-6.74,-.92,-.122,39],
 [1868,-2.76,1.58,-9.28,-1.59,-.157,40],
 [1903,-5.16,2.56,-12.3,-2.05,-.215,53],
 [1945,-14,5.5,-12.8,-1.88,-.23,54],
 [2010,-37,14,26,-.96,-.23,54],
 [2110,...sample.position,sample.theta,-.09,54],
 [2200,-23,26,61,-.33,-.35,55],
 [2320,-13,112,33,-.21,-1.2,53],
 [length,...overhead,0,-Math.PI/2,53]
]
const mix=(x:number,y:number,t:number)=>x+(y-x)*t
// Shape-preserving cubic tangents keep the camera inside the walk and the suite doorway.
function slope(i:number,j:number){
 if(i===0||i===keys.length-1)return 0
 const a=keys[i-1],b=keys[i],c=keys[i+1]
 const l=(b[j]-a[j])/(b[0]-a[0]),r=(c[j]-b[j])/(c[0]-b[0])
 return l*r>0?2*l*r/(l+r):0
}
function raw(p:number,orbit:boolean){
 if(p<520){
 const u=p/520
 if(!orbit){
 // Oblique establishing shot, lift to reveal the pitch, then roll over
 // the south facade. Both velocities settle at the entrance spline.
 const a=-.62*(1-ease(u)),lift=Math.sin(Math.PI*u)**2
 const r=311+62*(1-ease(u))-59*lift
 return {eye:[r*Math.sin(a),193+71*lift-20*(1-ease(u)),r*Math.cos(a)] as Point,
 yaw:a,pitch:-.58+.16*(1-ease(u))-.25*lift,fov:53-6*(1-ease(u))}
 }
 const a=2*Math.PI*(u-1)
 return {eye:[311*Math.sin(a),193-49*Math.sin(Math.PI*u),311*Math.cos(a)] as Point,yaw:a,pitch:-.58+.115*Math.sin(Math.PI*u),fov:53}
 }
 const i=Math.min(keys.length-2,keys.filter(k=>p>=k[0]).length-1)
 const a=keys[i],b=keys[i+1],d=b[0]-a[0],t=(p-a[0])/d
 const value=(j:number)=>mix(a[j],b[j],ease(t))+d*t*(1-t)*((1-t)*slope(i,j)-t*slope(i+1,j))
 return {eye:[value(1),value(2),value(3)] as Point,yaw:value(4),pitch:value(5),fov:value(6)}
}
// Smooth position, unwrapped heading and focal length together. The narrower
// kernel at the seat and endpoints preserves those exact positions.
export function track(p:number,orbit=false){
 const radius=Math.min(25,p*.48,(length-p)*.48,Math.abs(p-2110)*.45)
 const result=raw(p,orbit)
 if(radius<=0)return result
 let total=1
 for(let j=1;j<=10;j++){
 const w=.5+.5*Math.cos(Math.PI*j/11)
 for(const sign of [-1,1]){
 const v=raw(p+radius*j*sign/10,orbit)
 for(let i=0;i<3;i++)result.eye[i]+=v.eye[i]*w
 result.pitch+=v.pitch*w;result.yaw+=v.yaw*w;result.fov+=v.fov*w;total+=w
 }
 }
 result.eye=result.eye.map(n=>n/total) as Point
 result.pitch/=total;result.yaw/=total;result.fov/=total
 return result
}
export function selection(k:number,seat:Seat|null,u:number){
 const view=standView(k,seat,u)
 if(u>=1)return view
 const {eye,target}=standView(k,null,1)
 const r=Math.hypot(eye[0],eye[2])
 const radius=r*u-25*Math.sin(Math.PI*u)
 return {eye:[eye[0]*radius/r,mix(eye[1],360,(1-u)**1.6),eye[2]*radius/r] as Point,target:target.map(n=>n*u) as Point}
}
