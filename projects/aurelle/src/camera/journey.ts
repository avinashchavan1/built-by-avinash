import * as T from 'three'
import {overviewFov,overhead,overviewPitch} from '../booking/layout'
import gsap from 'gsap'
export const journey={progress:0,target:0,playing:false,run:(to:number,auto=false)=>{}}
export const auditorium=(t:number)=>T.MathUtils.clamp((15*t-4)/11,0,1)
// Use the same lens and transform for Canvas creation and the first tour frame.
export function entranceCamera(aspect:number){
 const camera=new T.PerspectiveCamera(48,aspect,.035,60)
 makeFlight(aspect)(camera,[],0)
 return camera
}
export function makeFlight(aspect:number){
 const start=Math.min(11,Math.max(8.5,4.1/aspect))
 // Walk through the threshold before climbing clear of the recliners.
 const path=new T.CatmullRomCurve3([
 [-.86,1.52,start+5.95],[-.35,1.57,start+4.37],[.19,1.48,start+2.34],[-1.65,1.49,start+1.07],
 [-1.98,1.4,start],[.03,1.55,4.35],[.18,1.52,2.14],[0,1.61,.04],
 [-.08,2.08,-2.3],[-2.9,3.35,-7.9],[-6.14,4.28,-14.8],
 [-3.12,5.65,-17.9],[2.95,6.96,-14.8],[6.12,7.86,-8.62],
 [3.3,8.64,-3.3],[0,overhead.y,overhead.z]
 ].map(a=>new T.Vector3(...a)))
 const angles=new T.CatmullRomCurve3([
 [.006,-.068,0],[.022,-.315,.006],[.015,-.08,.009],[.025,.90,-.007],
 [.042,1.065,0],[.01,0,0],[0,.035,-.012],[.012,0,0],[.022,-.025,0],
 [-.095,-.14,-.032],[-.14,-1.13,-.044],[-.23,-2.45,-.025],
 [-.28,-3.57,.027],[-.36,-4.86,.048],[-.46,-5.75,.027],[overviewPitch,-2*Math.PI,0]
 ].map(a=>new T.Vector3(...a)),false,'catmullrom',.3)
 const end=overviewFov(aspect)
 return (cam:T.PerspectiveCamera,doors:T.Group[],p:number)=>{
 const a=angles.getPoint(p)
 cam.position.copy(path.getPoint(p));cam.rotation.set(a.x,a.y,a.z,'YXZ')
 const wideLobby=1-T.MathUtils.smoothstep(p,0,4/15)
 p=auditorium(p)
 cam.fov=48+wideLobby*(4+16*T.MathUtils.smoothstep(1/aspect,.8,1.95))+24*T.MathUtils.smoothstep(p,.06,.41)+(end-72)*T.MathUtils.smoothstep(p,.78,1)
 cam.updateProjectionMatrix()
 doors.forEach((door,i)=>door.rotation.y=(i?-1:1)*1.565*T.MathUtils.smoothstep(p,.018,.244))
 }
}
export function drive(finish:(p:number)=>void,render:()=>void){
 journey.run=(to,auto=false)=>{
 journey.playing=auto
 journey.target=T.MathUtils.clamp(to,0,1)
 gsap.to(journey,{overwrite:true,progress:journey.target,duration:auto?Math.max(.65,16*Math.abs(journey.target-journey.progress)):.53,ease:auto?'power1.inOut':'power2.out',onUpdate:render,onComplete:()=>{journey.playing=false;finish(journey.progress)}})
 }
}

// Portrait tracking shot. The final point is the seated eye position in F9.
export function portraitFlight(){
 const curve=(v:number[][])=>new T.CatmullRomCurve3(v.map(a=>new T.Vector3(...a)),false,'catmullrom',.36)
 const path=curve([
 [0,1.44,6.8],[0,1.52,4.3],[.08,1.58,2.17],[0,1.6,0],
 [-.18,2.1,-1.91],[-1.52,3.15,-4.2],[-2.82,3.61,-7.5],
 [-2.12,2.85,-9.22],[-.96,1.55,-9.74],[-.56,.04,-9.87]])
 const look=curve([
 [0,1.67,0],[0,1.62,-1],[0,1.66,-3],[0,1.35,-9],
 [0,.32,-10],[.4,-.3,-9],[.7,-.63,-9],
 [.2,-.28,-10],[0,1.1,-20],[0,3.1,-26]])
 return (cam:T.PerspectiveCamera,t:number)=>{
 const p=Math.min(t,1)
 cam.position.copy(path.getPoint(p));cam.lookAt(look.getPoint(p))
 cam.fov=55+28*T.MathUtils.smoothstep(p,0,.45)+18*T.MathUtils.smoothstep(p,.75,1)
 cam.updateProjectionMatrix()
 }
}
