import {end} from '../location'

// Preserve the same chapter coordinates for links, manual scrubbing and playback.
export const offeringSeconds=36,quietSeconds=12,rounds=5
const seconds=[10,12,8,7,8,7.5,7.5,9,8,8,15,26,offeringSeconds+quietSeconds+8,10,7,15,35]
export const times=[0]
for(const duration of seconds)times.push(times[times.length-1]+duration)
export const duration=times[end]

// Slow, continuous pushes at the full figure and the face. Allow five
// circles of the lamp before starting the turn towards the portico.
const knots=times.map((time,p)=>({time,p}))
knots.push(

 {time:times[10]+7,p:10.065},
 // The camera pauses at each angle while the chapter clock continues.
 {time:times[11]+3.5,p:11.05},
 {time:times[11]+6.5,p:11.18},
 {time:times[11]+10,p:11.24},
 {time:times[11]+14.5,p:11.56},
 {time:times[11]+18,p:11.65},
 {time:times[12]+offeringSeconds,p:12.21},
 {time:times[12]+offeringSeconds+quietSeconds,p:12.34}
)
knots.sort((a,b)=>a.time-b.time)
const slope=knots.slice(1).map((k,i)=>(k.p-knots[i].p)/(k.time-knots[i].time))
const rates=knots.map((_,i)=>i===0?slope[0]:i===knots.length-1?0:2/(1/slope[i-1]+1/slope[i]))
export function atTime(t:number){
 if(t>=duration)return end
 const i=Math.max(0,knots.findIndex(k=>k.time>t)-1)
 const a=knots[i],b=knots[i+1],dt=b.time-a.time,u=(t-a.time)/dt
 return a.p+(b.p-a.p)*u*u*(3-2*u)+u*(1-u)*dt*((1-u)*rates[i]-u*rates[i+1])
}
export function timeAt(position:number){
 let lo=0,hi=duration
 for(let i=0;i<32;i++){
  const mid=(lo+hi)/2
  if(atTime(mid)<position)lo=mid
  else hi=mid
 }
 return (lo+hi)/2
}

// One clock for the lamp and both arms. Ease in and out of the ritual,
// without accelerating through the upper part of each circle.
export function offeringPhase(sec:number){
 const t=Math.max(0,Math.min(1,sec/offeringSeconds))
 const edge=.055
 const q=Math.min(t,1-t)
 const eased=(q<edge?q*q/(2*edge):q-edge/2)/(1-edge)
 const cycle=rounds*(t<.5?eased:1-eased)
 return cycle
}

// Smooth display intervals, never route coordinates. The same time value
// must continue to drive the lens, the lamp, the arms and the sky.
// Bound the input first so hidden-tab time never builds a catch-up queue.
export function playbackInterval(previous:number,measured:number){
 const ms=Math.min(42,Math.max(0,measured))
 return previous===0?ms:previous+.21*(ms-previous)
}
