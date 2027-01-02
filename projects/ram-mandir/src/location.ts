export const locationDesign={gateZ:-34}
function stop(id:string,name:string,x:number,y:number,z:number,heading:number,pitch:number,lens:number){
 const position=[x,y,z] as const
 const target=[x+Math.sin(heading),y+Math.tan(pitch),z-Math.cos(heading)] as const
 return {id,name,position,target,heading,pitch,lens}
}
export const stops=[
 stop('temple','Ram Mandir',-67,17,54,.739,-.012,34),
 stop('approach','Janmabhoomi',0,11.2,61,0,.043,35),
 stop('jagati','Jagati',-1.8,1.58,15,-.54,.257,58),
 stop('ascent','The 32 steps',0,4.12,5.6,0,.26,68),
 stop('singh','Singh Dwar',0,6.7,.05,0,.46,69),
 stop('nritya','Nritya Mandap',0,6.7,-7,0,.38,74),
 stop('lotus','Lotus ceiling',0,6.7,-10,0,1.57,73),
 stop('rang','Rang Mandap',-.39,6.7,-15.6,.076,-.19,67),
 stop('gudh','Gudh Mandap',1.53,6.7,-23.33,.39,.038,58),
 stop('swarna','Swarna Dwar',0,6.7,-30,0,.15,65),
 stop('darshan','Ram Lalla',.993,6.934,-33.55,-.179,.146,45.8),
 stop('tilak','Surya Tilak',0.70688,7.926352,-35.04184,-.174,.197,21.2),
 stop('aarti','Sandhya Aarti',0,6.83,-33.63,0,.126,50),
 stop('south','Southern portico',-1,6.7,-30,-1.57,.01,60),
 stop('parkota','Parikrama',-27.8,6.7,-30,-1.95,-.31,63),
 stop('diyas','Deepotsav',-40,1.65,-30,-4.04,.12,61),
 stop('orbit','Temple 360°',-52,11,32,-5.54,.076,42),
 stop('twilight','Ayodhya at dusk',-52,11,32,-5.54,.076,42)
]
export const end=stops.length-1
function fade(t:number,a:number,b:number){
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
export function sceneAt(position:number){
 const t=position-1
 return {open:fade(t,8,8.48),night:fade(position,16,17),tilak:fade(t,9,10)*(1-fade(t,10,11)),bell:Math.sin(t*19)*fade(t,2.7,3)*(1-fade(t,3,3.6))}
}

// The floor can still occupy the bottom of the frame while stepping
// through a doorway. Change its contribution before retiring the pass.
export function floorWeight(position:number){
 const enter=fade(position,3.55,3.91)
 const retreat=1-fade(position,9.62,9.84)
 const exit=fade(position,12.39,12.60)*(1-fade(position,13.24,13.51))
 return enter*retreat+exit
}
