import training from '../../training.json'
import {effort,watch} from '../../performance.json'
// 24 fps Face Landmarker scores in thousandths. Blend the ends of
// the idle performances over twelve frames without reversing the motion.
function sample(frames:number[][],frame:number){
 const i=Math.floor(frame),u=frame-i
 return frames[i].map((a,k)=>MathUtils.lerp(a,frames[Math.min(i+1,frames.length-1)][k],u)/1000)
}
function loop(frames:number[][],frame:number){
 const n=frames.length-12,x=frame%n,a=sample(frames,x)
 if(x>=12)return a
 const b=sample(frames,x+n)
 return a.map((v,k)=>MathUtils.lerp(b[k],v,MathUtils.smoothstep(x,0,12)))
}
import {MathUtils} from 'three'
import {impact,release,ballLength} from '../practice/delivery'
const smooth=MathUtils.smoothstep
export function expression(clock:number,id:number,batting:boolean){
 const t=clock%ballLength
 const pulse=(start:number,peak:number,end:number)=>smooth(t,start,peak)*(1-smooth(t,peak,end))
 const focus=batting?pulse(.6,release,impact+.42):id===93?pulse(.12,release-.34,impact+.78):pulse(1.5,impact,5.4)
 const load=id===93?pulse(release-.56,release,release+.63):batting?pulse(impact-.25,impact+.04,impact+.62):id===1?pulse(impact-.25,impact+.18,4.85):.15*focus
 const follow=pulse(impact+.02,impact+.57,impact+2)
 const peak=id===93?release:impact
 const phase=clock/90*(21+id%7)+id*13/84
 const idle=loop(effort,phase*(effort.length-12)),watching=loop(watch,phase*(watch.length-12))
 const frame=MathUtils.clamp(62+24*(t-peak),0,95)
 const action=sample(effort,frame)
 const blend=smooth(frame,0,22)*(1-smooth(frame,77,95))*(batting||id===93?1:.38)
 // Keep the tracked practice player’s head turn out of the rig. Only
 // transfer expression scores where the detector maintained a lock.
 const cue=peak+(id===93?-.86:batting?-.67:-.68+(id%5)*.04)
 const practice=(clip:number[][],centre:number)=>{
 const f=MathUtils.clamp((t-centre)*24+clip.length/2,0,clip.length-1)
 return {pose:sample(clip,f),weight:smooth(f,0,6)*(1-smooth(f,clip.length-7,clip.length-1))}
 }
 const ready=practice(training.focus,cue),react=practice(training.response,impact+.82+(id%4)*.05)
 const [left,right,bL,bR,sL,sR,mL,mR,open,pucker]=idle.map((v,k)=>
 MathUtils.lerp(MathUtils.lerp(
 MathUtils.lerp(MathUtils.lerp(v,watching[k],.34+.46*focus),action[k],blend),
 ready.pose[k],ready.weight),react.pose[k],react.weight))
 const alert=1-smooth(t,2.3,3.08)*(1-smooth(t,4.1,4.7))
 const lid=(x:number)=>smooth(x,.16,.48)*alert
 const breath=.5+.5*Math.sin(clock*Math.PI*2*37/90+id)
 const clamp=(x:number)=>MathUtils.clamp(x,0,1)
 return {blink:lid(left),rightBlink:lid(right),jaw:clamp(open*(id===93?4:2.8)+.18*load+.06*breath),
 focus,load,follow,breath,browL:clamp(1.6*bL+.42*focus),browR:clamp(1.6*bR+.42*focus),
 tight:clamp((sL+sR)*.72-.28+.34*load),press:clamp(mL+mR+.59*load),pucker:clamp(2*pucker)}
}
