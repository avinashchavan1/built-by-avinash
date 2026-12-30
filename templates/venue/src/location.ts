// Design-specific decisions belong here. The studio supplies input, pose sampling and replay.
// Coordinates are metres, y up, heading zero faces -Z. Unwrap heading through turns.
import project from '../project.json'
export const locationDesign={
 name:project.title,
 timber:'#795038', upholstery:'#245654', stone:'#aa9984',
 gateZ:7.5, seatX:-1.72, seatZ:1.9,
}
function stop(id:string,name:string,x:number,y:number,z:number,heading:number,pitch:number,lens:number){
 const position=[x,y,z] as const
 const target=[x+Math.sin(heading),y+Math.tan(pitch),z-Math.cos(heading)] as const
 return {id,name,position,target,heading,pitch,lens}
}
const {seatX:x,seatZ:z,gateZ:g}=locationDesign
export const stops=[
 stop('approach',project.title,-.5,1.54,g+5.5,.09,.105,58),
 stop('entrance','Entrance',0,1.6,g+2.65,0,.035,62),
 stop('door','Through the doors',0,1.6,g-.42,-.12,-.03,63),
 stop('hall','Window hall',-.34,1.58,z+2.35,-.82,-.16,64),
 stop('seat','Window seat',x+.92,1.46,z-.76,-2.23,-.61,64),
 stop('detail','Settle in',x,1.16,z-.2,-1.02,-.21,59),
 stop('outlook','Golden hour',x,1.17,z-.35,.02,.017,49),
 stop('evening','City lights',x+.12,1.17,z-.44,.54,.025,54),
 stop('morning','First light',x+.35,1.28,z-.83,1.02,-.075,61),
 stop('return','Return to the aisle',.21,1.56,.37,1.17,-.06,62),
 stop('arrival','Observation deck',2.18,1.55,-.54,.12,-.02,55)
]
export const end=stops.length-1
// Reversible state, evaluated identically for live, capture, forward and backward travel.
function fade(t:number,a:number,b:number){
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
export function sceneAt(t:number){
 return {
  open:fade(t,.65,1.52)*(1-fade(t,2.35,3.15)),
  sunset:fade(t,5,6)*(1-fade(t,6,7)),
  night:fade(t,6,7)*(1-fade(t,7,8.6))
 }
}
