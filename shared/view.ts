/** Horizontal sightlines in metres. The target faces positive Z. */
export function sightlineToPlane(x:number, depth:number, width:number){
 if(!(depth>0 && width>0))throw new RangeError('Expected positive depth and width')
 const degrees=180/Math.PI
 return {
 distance:Math.hypot(x,depth),
 angle:Math.atan2(Math.abs(x),depth)*degrees,
 span:(Math.atan2(width/2-x,depth)+Math.atan2(width/2+x,depth))*degrees
 }
}
