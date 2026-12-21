import {PerspectiveCamera,Vector3,MathUtils} from 'three'
export const berths=['Lower','Middle','Upper','Lower','Middle','Upper','Side lower','Side upper']
function pose(name:string,x:number,y:number,z:number,heading:number,tilt:number,lens:number){
 const position=[x,y,z] as const
 const target=[x+Math.sin(heading),y+Math.tan(tilt),z-Math.cos(heading)] as const
 return {name,position,target,heading,tilt,lens}
}
export const approach=8
// Use the same camera coordinates for live movement and the 4K pose table.
// Fade back to normal before boarding, turning into the bay and entering the cab.
export function walkPace(t:number){
 const station=1-MathUtils.smoothstep(t,.85,1.55)
 const aisle=MathUtils.smoothstep(t,3.65,4.25)*(1-MathUtils.smoothstep(t,5.95,6.65))
 const corridor=MathUtils.smoothstep(t,24,24.75)*(1-MathUtils.smoothstep(t,26.25,27))
 return 1+.35*(station+aisle+corridor)
}

export const stops=[
 pose('KSR Bengaluru',-17.8,1.46,45.39,.5002,.301,66),
 pose('Forecourt',-15.136,1.453,39.624,.376,.345,74),
 pose('Fountain',-12.899,1.594,35.216,0,.047,71),
 pose('Entrance',-8.037,1.475,33.47,.413,.126,78),
 pose('Portico',-5.689,1.41,28.466,0,.015,72),
 pose('Concourse',-5.66,1.386,22.937,0,.018,72),
 pose('Platform access',-5.66,1.465,17.09,0,-.03,69),
 pose('Platform approach',-5.85,1.48,10.64,.035,-.042,70),
 pose('Platform 5',-11.76,1.452,7.21,.27,-.016,78),
 pose('Platform',-19.27,1.235,6.75,1.005,.006,62),
 pose('Train',-15.48,1.4,6.46,.854,-.065,66),
 pose('Door',-8.42,1.43,5.04,0,-.14,73),
 pose('Board',-8.4,1.59,2.824,1.197,-.066,78),
 pose('Aisle',-7.354,1.57,2.29,1.57,-.053,76),
 pose('Walk',-4.5,1.53,2.29,1.57,-.061,77),
 pose('Berths',-1.44,1.48,2.29,1.36,-.135,79),
 pose('Bay',0,1.364,2.61,0,-.035,85),
 pose('Window',0,1.08,1.14,0,.006,75),
 pose('Side berths',-.04,1.14,2.08,3.1,-.08,88),
 pose('Settle in',.29,1.045,2.51,3.427,-.16,77),
 pose('Departure',.19,1.135,2.739,3.39,.012,73),
 pose('City',.098,1.158,2.849,3.16,.019,71),
 pose('City outskirts',-.054,1.146,2.884,2.967,.014,68),
 pose('Fields',-.108,1.126,2.832,2.977,.027,73),
 pose('Countryside',.046,1.135,2.881,3.229,.054,68),
 pose('Golden hour',.117,1.116,2.865,3.383,.058,71),
 pose('Dusk',.108,1.124,2.789,3.28,.039,73),
 pose('Reading light',.022,1.065,2.594,2.512,-.19,76),
 pose('Night',-.18,.966,2.627,2.97,.047,77),
 pose('Before dawn',-.136,1.048,2.71,3.056,.055,73),
 pose('Morning',.063,1.135,2.862,3.246,.039,68),
 pose('Approach',.159,1.141,2.841,3.415,.013,72),
 pose('Mumbai arrival',.135,1.12,2.678,3.374,-.022,76),
 pose('Back to the aisle',.036,1.254,2.298,4.13,-.065,79),
 pose('Return corridor',-1.91,1.53,2.283,4.712,-.043,76),
 pose('Coach B1',-5.125,1.535,2.28,4.712,-.038,74),
 pose('Vestibule',-8.147,1.512,2.246,4.565,-.063,75),
 pose('Cab passage',-10.469,1.528,2.042,4.634,-.063,75),
 pose('Driving cab',-13.271,1.594,1.634,4.712,-.033,76),
 pose('Driver’s console',-15.039,1.847,1.61,4.712,-.189,84),
 pose('Instruments',-15.268,1.9,1.604,4.712,-.323,78)
]
// Hermite interpolation with monotone slopes preserves the narrow door and
// sill clearances without bringing every component to rest at every stop.
function track(values:number[],spatial=false){
 const slopes=values.map((v,i)=>{
  const a=v-values[i-1],b=values[i+1]-v
  return a*b>0?2*a*b/(a+b):0
 })
 return (i:number,u:number)=>{
  // On the long approaches, limit peak speed by holding a steady walking
  // velocity between short ramps to the adjacent segment velocities.
  if(spatial&&[0,7,8,10].includes(i)){
   const ramp=i===8?.04:.16
   const a=slopes[i],b=slopes[i+1]
   const speed=(values[i+1]-values[i]-.5*ramp*(a+b))/(1-ramp)
   if(u<ramp)return values[i]+a*u+(speed-a)*u*u/(2*ramp)
   if(u>1-ramp)return values[i+1]-b*(1-u)-(speed-b)*(1-u)**2/(2*ramp)
   return values[i]+.5*ramp*(a-speed)+speed*u
  }
  const v=1-u
  return values[i]+(values[i+1]-values[i])*u*u*(3-2*u)+u*v*(v*slopes[i]-u*slopes[i+1])
 }
}
const coordinates=[0,1,2].map(axis=>track(stops.map(p=>p.position[axis]),true))
const heading=track(stops.map(p=>p.heading)),tilt=track(stops.map(p=>p.tilt)),lens=track(stops.map(p=>p.lens))
const portrait=track(stops.map((_,i)=>25+9*Math.min(1,Math.max(0,approach+2-i))))
export function sample(t:number,aspect:number){
 t=MathUtils.clamp(t,0,stops.length-1)
 const i=Math.min(Math.floor(t),stops.length-2),u=t-i
 const position=new Vector3(coordinates[0](i,u),coordinates[1](i,u),coordinates[2](i,u))
 const boost=1-MathUtils.smoothstep(Math.abs(t-approach),0,1)
 const fov=lens(i,u)+MathUtils.clamp((.91-aspect)*2.34,0,1)*10*boost+MathUtils.clamp((1.3-aspect)*1.5,0,1)*portrait(i,u)
 return {position,heading:heading(i,u),tilt:tilt(i,u),fov}
}
// Travel in the cab's reference frame. The station moves past both windows.
export const end=stops.length-1-9
export const routeLength=420
// Half-cosine ramps integrate to the station-to-station distance. The camera
// remains attached to the sleeper and both platforms are at rest on arrival.
export function departure(t:number){
 const u=MathUtils.clamp(t-10.12,0,12.88),r=3.18
 const v=routeLength/(12.88-r)
 const ramp=(x:number)=>v*.5*(x-r/Math.PI*Math.sin(Math.PI*x/r))
 return u<r?ramp(u):u>12.88-r?routeLength-ramp(12.88-u):v*(u-r*.5)
}
export function entranceCamera(aspect:number){
 const first=stops[0],camera=new PerspectiveCamera(sample(0,aspect).fov,aspect,.018,130)
 camera.position.set(...first.position);camera.lookAt(...first.target)
 return camera
}
