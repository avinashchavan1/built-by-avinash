import * as T from 'three'
import {sculpt,install,sides,stone,shadow,ivory,tau} from './Sculpt'

function tapered(points:number[][],base:number,end:number,wrinkles=0){
 const axis=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
 const g=new T.TubeGeometry(axis,96,1,16),p=g.attributes.position
 const v=new T.Vector3()
 for(let j=0;j<=96;j++){
  const t=j/96,c=axis.getPointAt(t)
  for(let i=0;i<=16;i++){
   const k=j*17+i
   const r=T.MathUtils.lerp(base,end,t)*(1+wrinkles*Math.sin(t*145+Math.cos(tau*i/16)))
   v.fromBufferAttribute(p,k).sub(c).multiplyScalar(r).add(c)
   p.setXYZ(k,v.x,v.y,v.z)
  }
 }
 g.computeVertexNormals()
 return g
}
export function elephant(){
 const {put,ball,disc,curve,flower,finish}=sculpt()
 put(ball,stone,0,1.67,-.28,.84,.95,1.36)
 put(ball,stone,0,2.22,.63,.75,.83,.73)
 for(const s of sides){
  for(const z of [-1,.43]){
   // The wider knee turns back into the shoulder above the ankle bands.
   const leg=new T.LatheGeometry([[.247,.16],[.28,.29],[.252,.53],[.242,.64],[.277,.82],[.26,.93],[.289,1.19],[.327,1.48],[.272,1.69]].map(([r,h])=>new T.Vector2(r,h)),20)
   const points=leg.attributes.position
   for(let i=0;i<points.count;i++){
    const y=points.getY(i)
    points.setZ(i,points.getZ(i)+(z<0?-.079:.036)*Math.sin(3.5*y))
   }
   leg.computeVertexNormals()
   put(leg,stone,s*.49,0,z,1,1,1.08)
   put(ball,stone,s*.49,.19,z,.31,.19,.34)
   for(let j=0;j<4;j++)put(disc,j===1?shadow:ivory,s*.49,.31+.067*j,z,.287,.051,.32)
   for(let j=-1;j<=1;j++)put(ball,ivory,s*.49+j*.123,.107,z+.292,.061,.08,.046)
  }
  put(ball,stone,s*.75,2.16,.54,.49,.69,.17,-s*.4,-s*.34)
  for(let i=0;i<7;i++)curve(shadow,[[s*.57,2.39,.86],[s*(.7+i*.06),2.41-i*.059,.78],[s*(.76+i*.068),1.69+i*.139,.72]],.012,6)
  put(ball,shadow,s*.426,2.33,1.224,.093,.047,.038,s*.13)
  curve(ivory,[[s*.32,2.36,1.28],[s*.43,2.414,1.24],[s*.56,2.39,1.14]],.037)
  put(tapered([[s*.32,2,1.17],[s*.4,1.94,1.53],[s*.49,2.045,1.966]],.112,.003),ivory,0,0,0)
  curve(stone,[[s*.314,2.291,1.28],[s*.447,2.274,1.215],[s*.554,2.323,1.139]],.024)
  for(let j=0;j<16;j++){
   const a=tau*j/16
   put(ball,ivory,s*(.794+.383*Math.sin(a)),2.17+.552*Math.cos(a),.695,.043,.062,.035,-a)
  }
  for(let j=0;j<9;j++){
   const t=j/8
   put(ball,ivory,s*(.22+.416*t),2.708-.298*t,1.297-.239*t,.034,.047,.034,-s*.46)
  }
  put(ball,stone,s*.257,2.74,1.02,.32,.32,.29)
 }
 put(tapered([[0,2.39,1.14],[0,2.05,1.5],[0,2.19,1.93],[0,2.87,2.05],[0,3.23,1.69],[0,3.07,1.47]],.277,.103,.034),stone,0,0,0)
 put(ball,shadow,0,3.067,1.465,.094,.057,.072)
 for(let i=0;i<19;i++){
  const a=(i-9)*.144
  flower(.72*Math.sin(a),1.28+.49*(1-Math.cos(a)),.13+1.04*Math.cos(a),.085,ivory,shadow,6)
 }
 curve(stone,[[0,2,-1.52],[.13,1.35,-1.68],[.22,.51,-1.6]],.05)
 return finish()
}
function lion(){
 const {put,ball,curve,finish}=sculpt()
 put(ball,stone,0,1.42,-.23,.72,.87,1.19)
 for(const s of sides){
  for(const z of [-.83,.59]){
   const rear=z<0
   put(tapered([[s*.433,1.57,z],[s*.44,1.12,z+(rear?.122:-.077)],[s*.44,.653,z+(rear?-.077:.022)],[s*.425,.23,z+.048]],.26,.17),stone,0,0,0)
   put(ball,stone,s*.425,.18,z+.1,.283,.176,.367)
   for(let j=-1;j<=1;j++)put(ball,ivory,s*.425+j*.14,.126,z+.34,.094,.118,.16)
  }
  put(ball,stone,s*.45,1.03,-.67,.37,.72,.54)
  put(ball,stone,s*.47,2.72,.47,.184,.208,.132)
 }
 for(let i=0;i<30;i++){
  const a=tau*i/30
  put(ball,i%2?stone:0xcfa791,.57*Math.sin(a),2.12+.69*Math.cos(a),.48,.162,.37,.34,-a+.28)
  const r=.59+.044*Math.cos(5*a)
  curve(ivory,[[.38*Math.sin(a),2.19+.418*Math.cos(a),.998],[r*Math.sin(a+.12),2.16+.639*Math.cos(a+.12),.936],[.728*Math.sin(a),2.14+.845*Math.cos(a),.651]],.03,9)
  put(ball,stone,.49*Math.sin(a),2.17+.54*Math.cos(a),.78,.123,.245,.21,-a-.28)
 }
 put(ball,stone,0,2.19,.85,.514,.573,.45)
 put(ball,shadow,0,1.934,1.25,.261,.135,.098)
 for(const s of sides){
  put(ball,ivory,s*.135,2.094,1.26,.192,.141,.16)
  put(ball,shadow,s*.198,2.32,1.244,.078,.044,.034)
  curve(stone,[[s*.117,2.303,1.286],[s*.204,2.27,1.259],[s*.275,2.305,1.184]],.018,9)
  for(let j=0;j<3;j++)curve(ivory,[[s*.151,2.098-.041*j,1.396],[s*.249,2.091-.044*j,1.375],[s*.318,2.123-.051*j,1.268]],.009,9)
  put(ball,stone,s*.204,2.41,1.229,.194,.064,.074,s*.24)
 }
 put(ball,shadow,0,2.164,1.42,.109,.077,.074)
 curve(stone,[[0,1.4,-1.2],[.86,.63,-1.1],[1.04,1.43,-.84],[.93,1.63,-.71]],.07)
 return finish()
}
function guardian(wings:boolean){
 const {put,disc,ball,curve,flower,finish}=sculpt()
 put(ball,stone,0,1.81,0,.434,.67,.264)
 put(ball,stone,0,2.51,0,.295,.362,.282)
 put(ball,stone,0,2.412,.22,.164,.093,.124)
 put(ball,shadow,0,2.455,.331,.061,.035,.032)
 for(let i=0;i<9;i++)put(disc,i%2?ivory:stone,0,2.786+.049*i,0,.34-.029*i,.06,.34-.029*i)
 flower(0,2.895,.258,.143,ivory,shadow)
 for(const s of sides){
  curve(stone,[[s*.041,2.593,.279],[s*.123,2.618,.268],[s*.206,2.592,.226]],.018)
  for(let i=0;i<4;i++)put(ball,ivory,s*.034,2.103-i*.014,.367+i*.039,.025,.128,.021,s*.13)
  flower(s*.289,2.428,.081,.073,ivory,shadow,7)
  for(let j=0;j<11;j++)put(ball,ivory,s*.23*Math.sin(j*.15),1.89+.29*(1-Math.cos(j*.15)),.28,.022)
  put(ball,shadow,s*.112,2.565,.26,.044,.018,.016)
  put(ball,stone,s*.207,.622,0,.131,.634,.163)
  put(ball,stone,s*.205,.086,.102,.148,.09,.256)
  put(ball,stone,s*.189,1.016,0,.24,.428,.269)
  for(const y of [.19,.255,1.39])put(disc,ivory,s*.207,y,0,y>1?.196:.143,.036,y>1?.234:.174)
  for(let j=0;j<3;j++)curve(ivory,[[s*(.224+.024*j),2.16,.213],[s*(.354+.032*j),1.566,.196],[s*(.495+.037*j),.813,.133],[s*(.603+.038*j),.143,-.012]],.024,16)
  curve(stone,[[s*.314,2.106,0],[s*.552,1.738,.153],[s*.087,1.897,.427]],.118)
  put(ball,ivory,s*.052,2.018,.428,.052,.193,.092,s*.1)
  curve(stone,[[s*.31,2.171,-.1],[s*.48,1.52,-.22],[s*.71,.09,-.13]],.113)
  for(let j=0;j<6;j++){
   put(ball,ivory,s*(.037+j*.059),1.12,.246-j*.009,.045,.361,.046,s*.22)
   if(wings)put(ball,stone,s*(.43+j*.097),1.65+j*.11,-.27,.14,.722,.18,-s*.46)
  }
  for(let j=0;j<14;j++)put(ball,ivory,s*.33*Math.sin(j*.109),1.566+.57*(1-Math.cos(j*.109)),.279,.036)
 }
 if(!wings){
  put(disc,stone,.64,.97,.08,.047,1.94,.047)
  put(ball,stone,.64,.319,.08,.254,.29,.254)
 }
 return finish()
}
export function guardians(root:T.Group){
 const gaja=elephant(),simha=lion()
 for(const s of sides){
  install(root,gaja,s*7.95,1.85,9.14,-s*.23)
  install(root,simha,s*7.95,3.55,5.17,-s*.25)
  install(root,guardian(s>0),s*7.82,5.25,1.28,-s*.28)
 }
}
