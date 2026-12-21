import * as T from 'three'
import {paint} from '../materials/surface'

// The curved title follows the roof pitch so that its baseline stays on the membrane.
export function roofTitles(scene:T.Scene){
 const sign=paint(4096,512,c=>{
 c.fillStyle='#102852';c.font='900 344px Arial';c.textAlign='center'
 c.fillText('NARENDRA MODI STADIUM',2048,383,3980)
 })
 const ink=new T.MeshBasicMaterial({map:sign,transparent:true,depthWrite:false,alphaTest:.12})
 for(let i=0;i<4;i++){
 const panel=new T.PlaneGeometry(1,1,100,4),p=panel.attributes.position
 for(let j=0;j<p.count;j++){
 const angle=i*Math.PI/2+p.getX(j)*1.23,r=139-p.getY(j)*22
 p.setXYZ(j,r*Math.sin(angle),62.52+(r-119)*.1,r*Math.cos(angle))
 }
 const m=new T.Mesh(panel,ink)
 scene.add(m)
 }
}
