import {crossing} from './boundary'
import {Vector3 as V,MathUtils} from 'three'
import clips from '../../motion.json'

// CMU 09_01 and 07_01 are 120 Hz optical captures. The club footage is
// markerless, resampled at 30 Hz. All tracks are in metres after packing.
type Clip=keyof typeof clips
const clamp=MathUtils.clamp
function joint(name:Clip,index:number,frame:number,loop=false){
 const seq=clips[name],f=loop?(frame%seq.length+seq.length)%seq.length:clamp(frame,0,seq.length-1)
 const a=Math.floor(f),b=loop?(a+1)%seq.length:Math.min(a+1,seq.length-1)
 return new V(...seq[a][index]).lerp(new V(...seq[b][index]),f-a)
}
export function gait(root:V,yaw:number,cycles:number,walking=false){
 const clip=walking?'walk':'run',frame=cycles*clips[clip].length
 const orient=(p:V)=>p.applyAxisAngle(new V(0,1,0),yaw).add(new V(root.x,0,root.z))
 const points=Array.from({length:11},(_,i)=>orient(joint(clip,i,frame,true)))
 points[10].x=root.x;points[10].z=root.z
 const [a,b]=points
 const offset=.094-Math.min(a.y,b.y)
 for(const p of points)p.y+=offset
 const chest=points[6].clone().lerp(points[7],.5)
 return {feet:[b,a],hands:points.slice(2,4).reverse(),elbows:points.slice(4,6).reverse(),knees:points.slice(8,10).reverse(),chest,hip:points[10]}
}
export function tracked(name:'drive'|'cut'|'bowling',relative:number){
 // Release and contact are registered independently from visible footage.
 const f=({bowling:35,drive:46,cut:51})[name]+relative*30
 const blend=MathUtils.smoothstep(f,0,10)*(1-MathUtils.smoothstep(f,61,71))
 const read=(i:number)=>joint(name,i,f).multiply(new V(name==="bowling"?-1:1,1,1))
 const pose={blend,chest:read(6).lerp(read(7),.5),grip:read(2).lerp(read(3),.5),left:read(2),right:read(3),elbows:name==='bowling'?[read(4),read(5)]:[read(5),read(4)],knees:name==='bowling'?[read(8),read(9)]:[read(9),read(8)],feet:[read(0),read(1)],head:read(10)}
 return pose
}
// The public edition layers an authored gather on the licensed gait.
// Keep the club strokes and release timing on the same match clock.
export function approach(pose:ReturnType<typeof gait>,root:V,t:number){
 const amount=MathUtils.smoothstep(t,0,.25)*(1-MathUtils.smoothstep(t,1.67,2.09))
 for(let j=0;j<2;j++){
  const phase=2*Math.PI*t*1.8+j*Math.PI
  pose.hands[j].y+=amount*(.115+.07*Math.sin(phase))
  pose.elbows[j].y+=amount*.05
 }
 return pose
}
export function keeper(h:number){
 const weight=MathUtils.smoothstep(h,-1.52,-.77)*(1-MathUtils.smoothstep(h,.39,.96))
 const reach=MathUtils.smoothstep(h,-.38,.13)*(1-MathUtils.smoothstep(h,.18,.65))
 const pair=(x:number,y:number,z:number)=>[-1,1].map(side=>new V(side*x,y,z))
 return {weight,chest:new V(0,1.05+.14*reach,-.21),
  hands:pair(.16-.09*reach,.48+.37*reach,-.55-.16*reach),
  elbows:pair(.34,.78+.19*reach,-.37),knees:pair(.24,.45,-.29)}
}
export const runs=[0,1,2,0,1,0]
export const points=[4,...runs.slice(1)]
export const shotNames=['Cover drive','Square cut','Straight drive','Defended','Pull shot','Late cut']
export function score(clock:number){
 const index=Math.floor(clock/15)%6,local=clock%15
 const completed=index===0?(local>=crossing?4:0):local>=8.15?Math.min(runs[index],local>=12.15?2:1):0
 const value=112+points.slice(0,index).reduce((a,b)=>a+b,0)+completed
 return {value,index,over:local<(index===0?crossing:5.9)?'18.'+index:index===5?'19.0':'18.'+(index+1),shot:completed===4?'FOUR · Cover drive':local<3.845?'Bowling':shotNames[index],completed}
}
