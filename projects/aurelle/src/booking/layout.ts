import {sightlineToPlane} from '../../../../shared/view'
export const rows='ABCDEFGHIJ'
export const columns=18
export const screenZ=-26, screenY=3.1, screenWidth=20.8, screenHeight=8.71
export const overviewPitch=-.77
export const overhead={x:0,y:9.15,z:-.27}
export const overviewFov=(aspect:number)=>Math.min(160,Math.max(88,2*Math.atan(1.64/aspect)*180/Math.PI))
const occupied=new Set([2,3,10,11,16,17,21,27,28,38,39,41,42,55,56,65,66,76,77,85,86,91,92,103,104,113,114,133,134,147,148,157,158,163,164,173,174])
export const seats=Array.from({length:rows.length*columns},(_,i)=>{
 const row=Math.floor(i/columns),col=i%columns,section=col<4?-1:col<14?0:1
 return {row,col,section,id:rows[row]+(col+1),x:(col-8.5)*1.12+section*1.24,z:-18.38+row*1.72,y:(row-9)*.31,price:row<3?490:row<7?650:790,taken:occupied.has(i)}
})
export function pairs(){
 const score=(a:typeof seats[number])=>Math.abs(a.x+.56)+Math.abs(a.row-5)*1.72
 return seats.filter((a,i)=>{
 const next=seats[i+1]
 return next&&a.row===next.row&&a.section===next.section&&!a.taken&&!next.taken
 }).sort((a,b)=>score(a)-score(b))
}

export type Seat=typeof seats[number]
export function sightline(seat:Seat){
 const depth=seat.z-.09-screenZ
 const {distance,angle}=sightlineToPlane(seat.x,depth,screenWidth)
 return {distance:distance.toFixed(1),angle:Math.round(angle)}
}
export function changeView(pair:Seat[],index:number,seat:Seat){
 if(seat.taken||pair.includes(seat))return pair
 return pair.map((old,i)=>i===index?seat:old)
}
export function quality(a:Seat){
 const {angle,distance}=sightline(a),d=a.z-.09-screenZ
 const span=Math.round(sightlineToPlane(a.x,d,screenWidth).span)
 const balance=Math.max(0,100-Math.abs(a.x)*6-Math.abs(d-16)*3)
 const score=Math.round(Math.max(0,100-angle*.72-Math.abs(span-62)*.6-Math.abs(+distance-17)*1.2-(100-balance)*.21))
 return {span,score,balance:balance>80?'Balanced':balance>50?'Slightly off axis':'Off axis',distance,angle}
}
export const bestSeat=()=>seats.filter(a=>!a.taken).sort((a,b)=>quality(b).score-quality(a).score)[0]
