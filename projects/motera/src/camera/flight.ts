import {seats,type Seat,type Point} from '../booking/layout'
export const sample=seats[4]
export const ease=(v:number)=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
export function air(s:Seat,progress:number):Point{
 const [x,y,z]=s.position
 const r=Math.hypot(x,z),d=1-progress
 const radius=49+(r-49)*progress-23*Math.sin(Math.PI*progress)
 const angle=sample.theta+Math.atan2(Math.sin(s.theta-sample.theta),Math.cos(s.theta-sample.theta))*ease(progress*1.5)
 return [Math.sin(angle)*radius,y+(176-y)*d*d,Math.cos(angle)*radius]
}
export function flight(t:number):Point{
 const a=.074+Math.PI*2*ease(t/18)
 if(t<=18)return [Math.sin(a)*307,190-72*Math.sin(t*Math.PI/18),Math.cos(a)*307]
 if(t<22){
 const u=ease((t-18)/4),b=air(sample,0)
 return [Math.sin(a)*307*(1-u)+b[0]*u,190-14*u+22*Math.sin(Math.PI*u),Math.cos(a)*307*(1-u)+b[2]*u]
 }
 return air(sample,t<30?ease((t-22)/5):1-ease((t-30)/4))
}

// The aerial view, section close-up and seated view share one reversible path.
export function standView(block:number,s:Seat|null,step:number){
 const center=seats[block*24+11],right=seats[block*24+12]
 const [x,y,z]=center.position,theta=(center.theta+right.theta)/2
 const radius=Math.hypot(x,z),dx=Math.sin(theta),dz=Math.cos(theta)
 const near:Point=[dx*(radius-4.9),y+2.4,dz*(radius-4.9)]
 const focus:Point=[dx*radius,y-.74,dz*radius]
 const mix=(a:Point,b:Point,u:number):Point=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]
 if(step<=1||!s){
 const eye=mix(air(sample,0),near,step)
 // Bring the camera through the opening before it approaches an upper-tier section.
 eye[0]-=dx*34*Math.sin(Math.PI*step)
 eye[2]-=dz*34*Math.sin(Math.PI*step)
 return {eye,target:mix([0,1,0],focus,step)}
 }
 const t=step-1,eye=mix(near,s.position,t)
 eye[1]+=Math.sin(t*Math.PI)*1.3
 // Turn continuously at a fixed focus distance, including the seat's
 // lateral offset. Mixing near and far targets would whip the lens around.
 const a=theta+(Math.PI+Math.atan2(Math.sin(s.theta-theta),Math.cos(s.theta-theta)))*t
 const tilt=Math.atan2(3.14,4.9)*(1-t)+Math.atan2(s.position[1]-1,Math.hypot(s.position[0],s.position[2]))*t
 const target:Point=[eye[0]+Math.sin(a)*5,eye[1]-5*Math.tan(tilt),eye[2]+Math.cos(a)*5]
 return {eye,target}
}
