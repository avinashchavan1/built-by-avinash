// Vande Bharat's camera integrator. All speed limits are in source
// samples per second, independent of screen size and callback frequency.
export const motionDefaults=Object.freeze({fps:120,fast:192,acceleration:1600,rate:1.35,maxStep:.022})
export function advanceJourney(cursor:number,target:number,speed:number,seconds:number,rate=motionDefaults.rate){
 const {fps,fast,acceleration,maxStep}=motionDefaults
 const distance=target-cursor,dir=Math.sign(distance)
 const t=Math.min(1,Math.max(0,(Math.abs(distance)-120)/390))
 const limit=fps+(fast-fps)*t*t*(3-2*t)
 const prior=dir*speed>0?Math.abs(speed):fps
 const change=seconds*rate*acceleration
 const nextSpeed=dir*Math.max(prior-change,Math.min(limit,prior+change))
 const delta=Math.max(1,Math.abs(nextSpeed)*Math.min(seconds,maxStep)*rate)
 const next=delta>=Math.abs(distance)?target:cursor+dir*delta
 return {cursor:next,speed:next===target?0:nextSpeed,direction:dir}
}
