import {plinthFigure} from './Niches'
import * as T from 'three'
import {sculpt,sides,tau,install} from './Sculpt'

// Projections and cornices follow the daylight elevations 01_03, 01_04 and 01_06.
const pink=0xd6b9af,trim=0xedd5c6,recess=0xb89282
function opening(){
 const profile=new T.Shape()
 profile.moveTo(-.5,1)
 profile.lineTo(-.5,0)
 profile.lineTo(-.403,0)
 for(let i=0;i<=72;i++){
  const a=Math.PI*i/72
  const r=.39+.024*Math.abs(Math.sin(a*9))
  profile.lineTo(-r*Math.cos(a),.42+1.09*r*Math.sin(a))
 }
 profile.lineTo(.403,0)
 profile.lineTo(.5,0)
 profile.lineTo(.5,1)
 profile.closePath()
 return new T.ExtrudeGeometry(profile,{depth:.14,bevelSize:.007,bevelThickness:.008,bevelSegments:1})
}
export function elevations(root:T.Group){
 const {put,disc,cube,petal,flower,finish,curve}=sculpt()
 const arch=opening()
 // Batch adjacent bays together while keeping opposite sides of the
 // enclosure independently cullable.
 function repeat(geometry:T.BufferGeometry){
  const tiles=new Map<string,T.Matrix4[]>()
  const node=new T.Object3D()
  function place(x:number,y:number,z:number,yaw=0){
   const key=Math.floor(x/28)+','+Math.floor(z/28)
   if(!tiles.has(key))tiles.set(key,[])
   node.position.set(x,y,z)
   node.rotation.y=yaw
   node.updateMatrix()
   tiles.get(key)!.push(node.matrix.clone())
  }
  function build(){
   const mat=new T.MeshStandardMaterial({vertexColors:true})
   for(const poses of tiles.values()){
    const mesh=new T.InstancedMesh(geometry,mat,poses.length)
    poses.forEach((pose,i)=>mesh.setMatrixAt(i,pose))
    mesh.castShadow=mesh.receiveShadow=true
    root.add(mesh)
   }
  }
  return {place,build}
 }
 function pavilion(width:number,depth:number,height:number){
  // Three pierced bays. The small side lights sit above a solid dado.
  for(const s of sides){
   put(cube,pink,s*(width/2-.16),height/2,-depth/2,.32,height,depth)
   put(cube,pink,s*width*.357,height*.172,0,width*.289,height*.344,.41)
   put(arch,pink,s*width*.357,height*.34,-.15,width*.29,height*.42,2.6)
   put(cube,pink,s*width*.357,height*.874,0,width*.29,height*.256,.42)
   for(const u of [.215,.481]){
    put(cube,pink,s*width*u,height*.48,.234,.37,height,.49)
    for(const f of [.11,.19,.67,.77,.91])put(cube,trim,s*width*u,height*f,.256,.55,.112,.64)
   }
   for(let j=0;j<5;j++)flower(s*width*.356,height*(.065+j*.054),.232,.138,trim,recess)
   for(let i=0;i<15;i++){
    const a=i*Math.PI/14
    put(cube,trim,s*width*.357+width*.125*Math.cos(a),height*(.521+.227*Math.sin(a)),.302,.26,.24,.18,a)
   }
  }
  put(arch,pink,0,0,-.14,width*.43,height,3)
  // Recessed stone lattice. Clip the two sets of slats to the jambs
  // and run their ends behind the cusps of the surrounding arch.
  const half=width*.183,top=height*.89
  for(const sign of sides){
   for(let offset=-half-top;offset<half;offset+=.32){
    const lo=Math.max(.08,-half-offset),hi=Math.min(top,half-offset)
    if(hi-lo<.02)continue
    const y=(lo+hi)*.5
    put(cube,sign<0?recess:pink,sign*(y+offset),y,-.32+sign*.022,.057,(hi-lo)*Math.SQRT2,.089,-sign*Math.PI/4)
   }
   for(let i=-2;i<=2;i++){
    put(disc,trim,sign*width*.209+.071*i,height*.43,.323,.052,height*.8,.16-.021*Math.abs(i))
   }
  }
  for(const [lift,r] of [[.011,.057],[.035,.033]]){
   const path:[number,number,number][]=[]
   for(let i=0;i<=108;i++){
    const a=Math.PI*i/108,k=.39+lift+.024*Math.abs(Math.sin(a*9))
    path.push([width*.43*k*Math.cos(a),height*(.42+1.09*k*Math.sin(a)),.303])
   }
   curve(trim,path,r,108)
  }
  put(cube,0x493b35,0,height*.48,-.67,width,height,.18)
  put(cube,pink,0,height*.48,-.84,width,height,.12)
  for(const s of sides){
   for(const fraction of [.17,.49,.81]){
    const z=-depth*fraction
    put(arch,pink,s*(width/2+.014),height*.22,z,depth*.29,height*.58,1.9,0,s*Math.PI/2)
    put(cube,trim,s*(width/2+.12),height*.18,z,.29,.22,depth*.32)
    put(cube,0x684d42,s*(width/2+.019),height*.42,z,.029,height*.38,depth*.19)
   }
  }
  for(let j=0;j<35;j++){
   const a=j*Math.PI/34
   put(petal,trim,width*.18*Math.cos(a),height*(.42+.466*Math.sin(a)),.31,.102,.151,.122,a)
  }
  for(const [level,extra,h,c] of [[0,.19,.34,pink],[.42,.38,.14,trim],[.63,.29,.23,pink],[.84,.58,.17,trim]]){
   put(cube,c,0,height+level,-depth/2,width+extra*2,h,depth+2*extra)
  }
  for(let x=-width/2;x<width/2;x+=.34)put(cube,trim,x,height-.156,.38,.17,.38,.46)
  return finish()
 }
 const upper=pavilion(12,8,4.84)
 install(root,upper,0,11.92,-6.29)
 const wing=pavilion(10,6,4.3)
 for(const s of sides){
  install(root,wing,15.33*s,11.87,-29,s*Math.PI/2)
  install(root,upper,12.76*s,11.87,-17.1,s*Math.PI/2)
 }
 root.userData.pavilions=root.children.slice()
 // Repeated scalloped arcades along the enclosure, with stone finials.
 put(arch,pink,0,0,0,4.96,5,4)
 put(cube,trim,0,5.04,0,5,.3,1.94)
 put(cube,pink,0,5.5,0,5,.65,1.52)
 put(cube,trim,0,5.89,0,5,.15,1.87)
 put(disc,trim,0,6.12,0,.31,.34,.31)
 put(petal,pink,0,6.47,0,.264,.486,.264)
 const bay=repeat(finish())
 for(let j=0;j<31;j++){
  for(const s of sides)bay.place(s*66,0,54-j*5,-s*Math.PI/2)
  if(j<27){
   bay.place(65-j*5,0,-73)
   if(Math.abs(65-j*5)>6)bay.place(65-j*5,0,56,Math.PI)
  }
 }
 bay.build()
 // A perforated parapet above recessed relief panels.
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.96
  flower(x,5.62,.168,.374,pink,trim,12)
  for(let j=0;j<16;j++){
   const a=j*tau/16
   put(petal,trim,x+.41*Math.cos(a),5.62+.41*Math.sin(a),.151,.089,.092,.08)
  }
 }
 put(cube,recess,0,5.59,-.076,3.84,1,.34)
 for(const [y,h,d,c] of [[.26,.52,.44,pink],[.62,.15,.54,trim],[.93,.36,.44,pink],[1.23,.24,.58,trim],[3.55,.16,.42,trim],[4.16,1,.32,pink],[4.78,.16,.39,trim],[5.03,.26,.48,pink],[6.13,.17,.52,trim]]){
  put(cube,c,0,y,0,3.85,h,d)
 }
 put(cube,pink,-1.83,2.4,0,.22,2.28,.55)
 put(cube,0xbda297,0,2.32,-.12,3.84,2.18,.26)
 // Recess the standing figures behind a double band of foliate moulding.
 for(let j=-1;j<=1;j++){
  const x=j*1.177
  put(plinthFigure(j+1),pink,x,2.39,.014,3.65,4.31,2.32)
  for(const side of sides){
   put(cube,trim,x+side*.57,2.39,.137,.07,2.1,.071)
   for(let k=0;k<4;k++)put(cube,pink,x+side*.57,1.65+.47*k,.183,.095,.058,.09)
  }
 }
 for(let i=0;i<15;i++){
  const x=(i-7)*.252
  put(petal,pink,x,4.13,.174,.129,.29,.081,.39)
  put(petal,trim,x,4.13,.23,.051,.158,.04,.39)
 }
 // Carved jambs and a low stepped surround remain legible in raking light.
 for(let j=-1;j<=1;j++){
  const x=j*1.177
  for(const side of sides){
   put(cube,trim,x+side*.531,2.394,.105,.026,1.97,.068)
   put(cube,trim,x,2.394+side*.982,.113,1.072,.055,.068)
   for(let k=0;k<7;k++)put(petal,pink,x+side*.52,1.55+k*.272,.158,.047,.119,.044,side*.35)
  }
 }
 // Recessed borders and the paired raised rails below the figures.
 for(const y of [1.374,3.457]){
  put(cube,trim,0,y,.196,3.84,.063,.089)
  for(let j=-12;j<=12;j++)put(petal,pink,j*.151,y,.244,.069,.048,.045,.39)
 }
 const wall=repeat(finish())
 for(const s of sides){
  for(let i=0;i<3;i++)wall.place(s*(8.4+i*3.84),0,.17)
  for(let i=0;i<15;i++){
   if(s<0&&i>=7&&i<=8)continue
   wall.place(s*18.14,0,-1.92-i*3.84,s*Math.PI/2)
  }
 }
 for(let i=0;i<9;i++)wall.place((i-4)*3.84,0,-57.71,Math.PI)
 wall.build()
 // Reuse an open tracery arch over each ground-floor bay.
 // Cut two stepped cusped archivolts and rosettes into each bay.
 // The relief shares a mesh across all openings, including the side returns.
 put(arch,pink,0,0,0)
 for(const side of sides){
  const z=side>0?.157:-.017
  for(const j of [0,1]){
   const path:[number,number,number][]=[]
   for(let n=0;n<=108;n++){
    const a=n*Math.PI/108
    const radius=.427+.014*j+.022*Math.abs(Math.sin(9*a))
    path.push([-radius*Math.cos(a),.42+1.09*radius*Math.sin(a),z])
   }
   curve(j?trim:recess,path,j?.007:.01,108)
  }
  for(let n=0;n<45;n++){
   const a=(n+.5)*Math.PI/45
   const radius=.463+.017*Math.abs(Math.sin(9*a))
   put(petal,trim,-radius*Math.cos(a),.42+1.09*radius*Math.sin(a),z,.013,.023,.012,a-Math.PI/2)
  }
  for(const k of sides){
   flower(k*.356,.829,z,.077,trim,pink,12)
   for(let n=0;n<9;n++)put(petal,trim,k*.449,.031+n*.045,z,.019,.027,.015,.47*k)
  }
 }
 // Bound each run independently. The front arch remains in the
 // frustum after the camera has crossed the first step inside.
 const gallery=finish()
 const stone=new T.MeshStandardMaterial({vertexColors:true})
 const runs=new Map<string,T.Matrix4[]>()

 const node=new T.Object3D()
 function span(x:number,z:number,width:number,yaw=0){
  node.position.set(x,7.99,z)
  node.rotation.y=yaw
  node.scale.set(width,3.35,3.5)
  node.updateMatrix()
  const key=[Math.round(x/8),Math.round(z/8)].join('/')
  if(!runs.has(key))runs.set(key,[])
  runs.get(key)!.push(node.matrix.clone())
 }
 span(0,-1.12,5.64)
 for(const s of sides){
  span(4.53*s,-1.12,3.53)
  span(8.48*s,-5,4.4)
  span(12.93*s,-5,4.52)
  for(let i=0;i<10;i++){
   if(i===6||i===7)continue
   span(s*15.22,-7-i*4,4,s*Math.PI/2)
  }
 }
 for(const poses of runs.values()){
  const arcade=new T.InstancedMesh(gallery,stone,poses.length)
  poses.forEach((pose,i)=>arcade.setMatrixAt(i,pose))
  arcade.castShadow=arcade.receiveShadow=true
  root.add(arcade)
 }
}
