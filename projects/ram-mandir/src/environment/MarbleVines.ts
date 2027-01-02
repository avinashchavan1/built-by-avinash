import * as T from 'three'
import {sculpt,install,tau,sides,type Point} from './Sculpt'

// Paired scrolls growing from the carved urn in photographs 04_03 and
// 02_03. Each leaf curls away from the wall, with a recessed midrib.
export function sanctuaryPanels(root:T.Group){
 const {put,curve,disc,finish}=sculpt()
 const stone=0xf2e5d3,ivory=0xfff5e3,aged=0xd5bda8
 const leaf=new T.SphereGeometry(1,8,5)
 const p=leaf.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  p.setXYZ(i,x*(1+.37*y)+.24*y*y,y,z*.65+.47*y*y+.23*Math.abs(x))
 }
 leaf.computeVertexNormals()
 function crown(x:number,y:number,r:number){
  for(let i=0;i<12;i++){
   const a=tau*i/12
   put(leaf,i%2?stone:ivory,x+.6*r*Math.sin(a),y+.6*r*Math.cos(a),.092,r*.211,r*.55,r*.23,-a)
  }
  put(leaf,stone,x,y,.13,.26*r,.27*r,.36*r)
 }
 // Scalloped frame and stepped pedestal.
 for(let j=0;j<3;j++){
  const path:Point[]=[]
  const r=1.255+.065*j
  for(let k=0;k<=96;k++){
   const a=k*Math.PI/96,q=r+.085*Math.abs(Math.sin(7*a))
   path.push([q*Math.cos(a),3.475+q*Math.sin(a),.054])
  }
  curve(j===1?aged:stone,[[r,.08,.054],...path,[-r,.08,.054]],.041,116)
 }
 for(const [y,r,h] of [[.14,.76,.12],[.268,.61,.083],[.39,.538,.183],[.58,.626,.202],[.748,.683,.139],[.89,.70,.097],[.998,.59,.14],[1.123,.78,.087]]){
  put(disc,stone,0,y,0,r,h,.19)
 }
 for(let j=-6;j<=6;j++){
  put(leaf,ivory,j*.092,.619,.182-.002*j*j,.051,.225,.05,-j*.06)
 }
 for(const sign of sides){
  curve(stone,[[0,1.08,.076],[sign*.39,1.47,.081],[sign*.28,2.03,.068],[sign*.032,2.52,.07],[sign*.26,3.21,.081],[0,4.52,.071]],.038,50)
  for(let j=0;j<4;j++){
   const y=1.65+j*.712,r=.43-j*.021,cx=sign*(.794-j*.034)
   const spiral:Point[]=[[sign*.18,y-.3,.067]]
   for(let n=0;n<43;n++){
    const a=n*.209-1.79,d=r*(1-n/50)
    const x=cx+sign*d*Math.cos(a),v=y+d*Math.sin(a)
    spiral.push([x,v,.073])
    if(n%4===1&&n<24)put(leaf,ivory,x,v,.103,.064,.176-.003*n,.056,sign*(a-1.16))
   }
   curve(stone,spiral,.03,42)
   crown(cx,y,.132)
  }
  for(let j=0;j<14;j++){
   const y=1.26+.224*j
   put(leaf,stone,sign*(.12+.125*Math.cos(4*y)),y,.122,.079,.207,.068,-sign*.78)
  }
 }
 crown(0,2.465,.279)
 crown(0,4.31,.187)
 const panel=finish()
 for(const side of sides){
  install(root,panel,side*1.552,5.24,-40.763)
  install(root,panel,side*3.357,5.24,-37.91,-side*Math.PI/2)
 }
}
