import {track,length} from './journey'

// Measure progress in seconds of comfortable flight, not metres. A metre of
// travel near a face or doorway fills much more of the frame than one at altitude.
const clock=[0]
function span(p:number){
 const a=track(p-1),b=track(p)
 const distance=Math.hypot(...b.eye.map((v,i)=>v-a.eye[i]))
 const speed=p<=520?540:p<765?118:p<1010?38:p<1080?20:p<1305?13:
 p<1500?88:p<1560?47:p<1640?15:p<1760?10:p<1940?7.4:p<2010?47:p<2070?68:p<2190?28:168
 const turn=Math.hypot(b.yaw-a.yaw,b.pitch-a.pitch)
 const cap=p<=520?1.88:p<1500?1.07:p<2020?.99:1.19
 return Math.max(1/345,distance/speed,turn/cap,Math.abs(b.fov-a.fov)/15)
}
const weights=Array.from({length},(_,i)=>span(i+1))
for(let i=0;i<length;i++){
 let sum=0,n=0
 for(let j=-16;j<=16;j++){
 const w=17-Math.abs(j)
 sum+=w*weights[Math.max(0,Math.min(length-1,i+j))];n+=w
 }
 clock.push(clock[i]+sum/n)
}
function seconds(p:number){
 const i=Math.floor(p)
 return clock[i]+(clock[Math.min(i+1,length)]-clock[i])*(p-i)
}
function pixels(s:number){
 let l=0,r=length
 while(r-l>1){const m=(l+r)>>1;if(clock[m]<s)l=m;else r=m}
 return l+(s-clock[l])/(clock[r]-clock[l])
}
export class Glide{
 private position:number
 private velocity=0
 goal:number
 active=false
 constructor(p=0){this.goal=p;this.position=seconds(p)}
 aim(p:number,gesture=false){
 this.goal=Math.min(length,Math.max(0,p))
 // Limit residual travel after a trackpad fling. Explicit destinations
 // (Home, End and navigation) still traverse the entire path.
 if(gesture){
 const gap=seconds(this.goal)-this.position
 if(Math.abs(gap)>1.15)this.goal=pixels(this.position+Math.sign(gap)*1.15)
 }
 this.active=true
 }
 advance(delta:number){
 const dest=seconds(this.goal)
 // Integrate a damped, speed-limited response with small substeps. Bound
 // delayed frames so returning from a background tab never skips a doorway.
 let remaining=Math.min(.05,delta)
 while(remaining>0){
 const dt=Math.min(remaining,1/180)
 const gap=dest-this.position
 const target=Math.tanh(gap*6)*(1+.32*Math.tanh(Math.abs(gap)))
 this.velocity+=(target-this.velocity)*(1-Math.exp(-dt*23))
 this.position=Math.min(clock[length],Math.max(0,this.position+this.velocity*dt))
 remaining-=dt
 }
 if(Math.abs(dest-this.position)<.0009&&Math.abs(this.velocity)<.009){
 this.active=false;this.position=dest;this.velocity=0
 return this.goal
 }
 return pixels(this.position)
 }
}
