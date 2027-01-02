import {offerings} from './Offerings'
import {neighbourhood} from './Ayodhya'
import {pujari} from '../people/Visitors'
import {sandstone,marble} from './Finishes'
import {mandap} from './Mandap'
import {elevations} from './Elevation'
import {createCarving} from './Carving'
import {useMemo} from 'react'
import * as T from 'three'
import {floorWeight,sceneAt} from '../location'

const stone=0xe9ae96,light=0xffdfbc,shade=0xb97458,gold=0xffae32,red=0xa01d19,flame=0xffec99
const sides=[-1,1],tau=Math.PI*2
function temple(){
 const root=new T.Group()
 const shell=new T.Group()
 shell.name='Outer masonry'
 root.add(shell)
 elevations(shell)
 const decor=new T.Group()
 decor.name='Interior garlands'
 root.add(decor)
 mandap(decor)
 const carving=createCarving(root)
 let seed=42
 const rand=()=> (seed=Math.imul(seed,16807)>>>0)/4294967296
 const exteriorBead=new T.IcosahedronGeometry(1,0)
 const box=new T.BoxGeometry(),round=new T.SphereGeometry(1,7,5),shaft=new T.CylinderGeometry(1,1,1,10)
 const fireClock={value:0}
 const wick=new T.LatheGeometry([[0,-.5],[.72,-.45],[.94,-.32],[.86,-.17],[.37,.19],[0,.5]].map(([x,y])=>new T.Vector2(x,y)),7)
 const wickPos=wick.attributes.position
 for(let i=0;i<wickPos.count;i++)wickPos.setX(i,wickPos.getX(i)+.29*Math.sin(4*wickPos.getY(i)))
 const tip=new T.CylinderGeometry(.12,1,1,12),bowl=new T.CylinderGeometry(1,.4,1,16)
 const batches=new Map<T.BufferGeometry,{matrix:T.Matrix4,color:number}[]>()
 const dummy=new T.Object3D()
 function put(shape:T.BufferGeometry,c:number,x:number,y:number,z:number,w:number,h:number,d:number,rz=0,ry=0,rx=0){
  dummy.position.set(x,y,z)
  dummy.scale.set(w,h,d)
  dummy.rotation.set(rx,ry,rz,'YXZ')
  dummy.updateMatrix()
  if(!batches.has(shape))batches.set(shape,[])
  batches.get(shape)!.push({matrix:dummy.matrix.clone(),color:c})
 }
 function block(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rz=0,ry=0){
  put(box,c,x,y,z,w,h,d,rz,ry)
 }
 function bead(c:number,x:number,y:number,z:number,r:number,h=r,d=r,rz=0){
  put((y>16||y<1)&&r<.18?exteriorBead:round,c,x,y,z,r,h,d,rz)
 }
 function flush(parent:T.Group){
  // Cull small decorative geometry by bay instead of drawing the entire
  // courtyard, roof and enclosure in both the aisle and its reflection.
  for(const [geometry,batch] of batches){
   const tiles=new Map<string,typeof batch>()
   for(const item of batch){
    const e=item.matrix.elements
    const key=batch.length<300?'all':[Math.round(e[12]/16),Math.floor(e[13]/11.5),Math.round(e[14]/16)].join(',')
    if(!tiles.has(key))tiles.set(key,[])
    tiles.get(key)!.push(item)
   }
   for(const items of tiles.values()){
   const material=geometry===wick?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial({roughness:.8})
   if(parent.name==='aarti' && material instanceof T.MeshStandardMaterial){
    material.roughness=.28
    material.metalness=.57
   }
   if(geometry===wick){
    material.onBeforeCompile=shader=>{
     shader.uniforms.fireClock=fireClock
     shader.vertexShader='uniform float fireClock; varying float tipHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tipHeight=position.y+.5;\n'+
      `float t=fireClock*11.+float(gl_InstanceID)*3.73;
       transformed.x+=tipHeight*tipHeight*(.36*sin(t)+.24*sin(1.61*t));
       transformed.y+=tipHeight*(.076*sin(t*1.32)+.054*cos(.79*t));
       transformed.z+=tipHeight*tipHeight*.34*cos(t*.83);`)
     shader.fragmentShader='varying float tipHeight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(vec3(1.,.36,.026),vec3(1.8,1.39,.43),smoothstep(0.,.65,tipHeight));\n #include <opaque_fragment>')
    }
   }
   const mesh=new T.InstancedMesh(geometry,material,items.length)
   items.forEach(({matrix,color},i)=>{
    mesh.setMatrixAt(i,matrix)
    mesh.setColorAt(i,new T.Color(color))
   })
   mesh.castShadow=mesh.receiveShadow=true
   parent.add(mesh)
   }
  }
  batches.clear()
 }
 function pillar(x:number,y:number,z:number,h=6){
  const k=h/6
  carving.pillar(x,y,z,k)
  for(const [level,r,height] of [[.16,.78,.32],[.42,.67,.2],[.66,.59,.25],[1,.56,.42],[1.4,.47,.38],[3.1,.39,3.1],[4.76,.5,.26],[5,.6,.23],[5.3,.51,.4],[5.65,.77,.3],[5.9,.96,.21]]){
   put(shaft,level===.42||level===5?shade:stone,x,y+level*k,z,r*k,height*k,r*k)
  }
  for(let i=0;i<10;i++){
   const a=tau*i/10
   const px=x+.389*k*Math.sin(a),pz=z+.389*k*Math.cos(a)
   put(shaft,light,px,y+3.08*k,pz,.056*k,2.9*k,.056*k)
   bead(light,px,y+1.42*k,pz,.14*k,.28*k,.14*k)
   bead(light,px,y+4.66*k,pz,.14*k,.25*k,.14*k)
  }
  for(const s of sides){
   block(stone,x+s*.86*k,y+5.44*k,z,1.6*k,.35*k,.62*k,s*.7)
   if(Math.abs(x)>7)for(let j=0;j<5;j++)bead(light,x+s*(.55+j*.21)*k,y+(4.95+j*.17)*k,z+.3*k,.15*k)
  }
 }
 function cornice(x:number,y:number,z:number,w:number,d:number){
  carving.cornice(x,y,z,w,d)
  for(const [dy,extra,c] of [[0,0,shade],[.18,.42,light],[.36,.27,stone],[.54,.7,shade],[.7,1,light]]){
   block(c,x,y+dy,z,w+extra,.185,d+extra)
  }
  for(let i=-w/2;i<=w/2;i+=.4)block(light,x+i,y-.16,z+d/2,.2,.36,.4)
 }
 function finial(x:number,y:number,z:number,k:number){
  for(let i=0;i<14;i++)bead(light,x+.42*k*Math.sin(i*tau/14),y,z+.42*k*Math.cos(i*tau/14),.17*k,.21*k,.17*k)
  bead(gold,x,y+.37*k,z,.32*k,.39*k)
  put(tip,gold,x,y+.96*k,z,.23*k,.77*k,.23*k)
 }
 function roof(x:number,y:number,z:number,r:number,h:number,n:number){
  for(let i=0;i<n;i++){
   const radius=r*(1-i/n)**.87
   const b=y+i*h/n
   for(const angle of (y===11.9?[0]:[0,Math.PI/4])){
    block(stone,x,b+h/n*.5,z,radius*1.8,h/n,radius*1.8,0,angle)
    block(shade,x,b-.027,z,radius*1.845,.074,radius*1.845,0,angle)
    for(const s of sides)for(const side of sides){
     const dx=s*radius*.884,dz=side*radius*.884
     const cx=x+dx*Math.cos(angle)+dz*Math.sin(angle),cz=z+dz*Math.cos(angle)-dx*Math.sin(angle)
     put(shaft,stone,cx,b+.178,cz,.287,.228,.287)
     put(tip,light,cx,b+.463,cz,.271,.387,.271)
     bead(light,cx,b+.673,cz,.066)
    }
    block(light,x,b+.066,z,radius*1.88,.134,radius*1.88,0,angle)
   }
   for(let j=0;j<16;j++){
    const a=tau*j/16
    const distance=radius*(j%2?1.02:.942)
    const px=x+distance*Math.sin(a),pz=z+distance*Math.cos(a)
    block(stone,px,b+.2,z+distance*Math.cos(a),.39,.32,.45,0,a)
    put(tip,light,px,b+.433,pz,.205,.34,.205)
   }
  }
  finial(x,y+h,z,Math.min(2,r/3))
 }
 const glows:number[]=[]
 function addGlow(parent:T.Group){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(glows,3))
  glows.length=0
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`void main(){
    vec4 view=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*view;
    gl_PointSize=clamp(310./-view.z,2.,114.);
   }`,
   fragmentShader:`void main(){
    float r=length(gl_PointCoord-.5)*2.;
    float strength=pow(max(0.,1.-r),4.);
    gl_FragColor=vec4(1.,.45,.09,strength*.73);
   }`
  })
  parent.add(new T.Points(geo,material))
 }
 function diya(x:number,y:number,z:number,k=1){
  put(bowl,0xb46621,x,y+.08*k,z,.2*k,.16*k,.2*k)
  put(wick,flame,x,y+.28*k,z,.041*k,.224*k,.041*k)
  glows.push(x,y+.25*k,z)
 }
 function lamp(x:number,y:number,z:number,h:number){
  put(shaft,gold,x,y+h/2,z,.062*h,h,.062*h)
  for(let i=0;i<4;i++){
   const r=h*(.26-i*.04)
   put(bowl,0xc87c24,x,y+h*(.34+i*.19),z,r,h*.07,r)
   for(let j=0;j<12;j++)diya(x+r*.85*Math.cos(j*tau/12),y+h*(.375+i*.19),z+r*.85*Math.sin(j*tau/12),h*.22)
  }
  finial(x,y+h,z,h*.16)
 }
 // Stone courtyard, brass inlays and central stair.
 block(0xa4a495,0,-.39,0,420,.42,420)
 block(0xe3dedb,0,-.12,-4,135,.21,155)
 for(const s of sides){
  for(const x of [11,11.34,24.2,24.54])block(0x736357,s*x,.008,28,.095,.01,52)
  for(let i=0;i<9;i++){
   const x=s*(12+i*5)
   block(0x786b62,x,.015,16,1.84,.016,1.84,0,Math.PI/4)
   block(0xeae4df,x,.028,16,1.49,.016,1.49,0,Math.PI/4)
  }
 }
 for(let i=-18;i<=18;i++)for(let j=-22;j<=23;j++){
  block([0xe5e3e3,0xeceae6,0xe7e5e5,0xeae7e4][Math.floor(rand()*4)],i*3,-.11,j*3,2.985,.22,2.985)
 }
 block(stone,0,2.55,-28.8,36,5.1,57.6)
 block(0xf2eade,0,5.09,-28.8,36,.06,57.6)
 for(let j=0;j<21;j++)for(let i=-8;i<=8;i++){
  block(rand()>.45?0xfffaf0:0xf5eee7,i*2,5.121,-1-j*2,1.993,.008,1.993)
 }
 for(const s of sides){
  for(const x of [2.42,2.58])block(0x603725,s*x,5.128,-17,.055,.004,34)
 }
 // Span the aisle from capital to capital, leaving the lotus bays open.
 const arch=new T.Shape()
 arch.moveTo(-3.65,2.14)
 arch.lineTo(-3.65,0)
 for(let i=0;i<=144;i++){
  const a=i*Math.PI/144
  const scallop=.14*Math.abs(Math.sin(a*9))
  arch.lineTo(-(3.4+scallop)*Math.cos(a),(1.68+scallop)*Math.sin(a))
 }
 arch.lineTo(3.65,0)
 arch.lineTo(3.65,2.14)
 arch.closePath()
 const vault=new T.ExtrudeGeometry(arch,{depth:.53,bevelSize:.042,bevelThickness:.044,bevelSegments:2})
 const uv=vault.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/2,uv.getY(i)/2.14)
 const arches=new T.InstancedMesh(vault,new T.MeshStandardMaterial({color:stone}),4)
 for(const [i,z] of [-5,-15,-25,-33].entries()){
  arches.setMatrixAt(i,new T.Matrix4().makeTranslation(0,9.55,z))
  for(let j=0;j<=90;j++){
   const a=j*Math.PI/90
   const scallop=.14*Math.abs(Math.sin(a*9))
   bead(light,-(3.4+scallop)*Math.cos(a),9.55+(1.68+scallop)*Math.sin(a),z+.58,.071)
  }
 }
 root.add(arches)
 // Festival runner with paired zari borders, following each tread and riser.
 const runner=0xb30928
 block(runner,0,.013,30.6,5.14,.024,38.8)
 for(const side of sides){
  for(const x of [2.29,2.48])block(0xffbf38,side*x,.027,30.6,.046,.006,38.8)
  for(let i=0;i<82;i++)block(0xffcc6a,side*2.386,.028,11.46+.47*i,.081,.009,.081,0,.7854)
 }
 for(let i=0;i<32;i++){
  const z=11.025-i*.35,y=.16*(i+1)
  block(0xfff9ed,0,y/2,z,13,y,.36)
  block(0xaf998a,0,y-.025,z+.184,12.4,.029,.026)
  block(runner,0,y-.067,z+.014,5.14,.173,.361)
  for(const side of sides)for(const x of [2.29,2.48])
   block(0xffbf38,side*x,y-.067,z+.018,.046,.179,.362)
  for(const s of sides){
   block(0xf5ecdf,s*3.42,y+.38,z,.22,.81,.357)
   block(0xfffbf3,s*3.42,y+.85,z,.35,.14,.376)
   if(i%4===0)block(0xe3d7c6,s*3.42,y+.51,z,.383,1.04,.33)
   block(stone,s*6.5,y*.5+.25,z,1,y+.5,.36)
   diya(s*6.5,y+.5,z,.85)
  }
 }
 for(const s of sides){
  for(let i=0;i<=10;i++)if(i!==6) pillar(s*15.22,5.12,-5-i*4)
  for(let i=0;i<7;i++)pillar(s*6.22,5.12,-1-i*4)
  pillar(s*2.8,5.12,-1)
  pillar(s*10.72,5.12,-5) // The outer corner already starts the long colonnade.
  for(let i=0;i<6;i++)pillar(s*3.6,5.12,-6-i*4)
  cornice(s*10.27,11.12,-25.25,11.85,40.5)
  block(stone,s*10.27,11.44,-7.94,11.2,.75,5.92)
  for(let i=0;i<10;i++)finial(s*15.61,11.95,-5.22-4*i,.46)
  roof(s*10.78,11.91,-9.4,4.33,2.91,7)
  roof(s*8.76,17.55,-17.1,5.13,3.57,8)
  roof(s*11.93,17.13,-29,5.18,3.17,7)
  for(const z of [-3,-14,-32])lamp(s*2.18,5.12,z,1.75)
  for(const [z,h] of [[9.4,1.83],[5.25,3.53],[1.28,5.23]]){
   block(stone,s*7.95,h/2-.37,z,3.18,h-.74,4.05)
   cornice(s*7.95,h-.74,z,3.18,4.05)
  }
 }
 cornice(0,11.12,-3.38,13,6.64)
 roof(0,11.9,-2.21,3.8,3.54,9)
 // The central boss is surrounded by overlapping, keeled lotus petals.
 const lotus=new T.PlaneGeometry(1,1,8,12)
 const lp=lotus.attributes.position
 for(let i=0;i<lp.count;i++){
  const u=lp.getX(i)*2,v=lp.getY(i)+.5
  const arch=Math.sin(v*Math.PI)
  lp.setXYZ(i,u*(.025+.47*arch**.68),-arch*(.57*(1-u*u)+.22*Math.exp(-18*u*u))-.25*v,v-.5)
 }
 lotus.computeVertexNormals()
 // A recessed annulus carved on the underside of the lotus. The two
 // interlacing ribs meet at each leaf tip. Geometry is shared by all bays.
 const lace=new T.RingGeometry(1.28,3.36,256,56)
 const relief=lace.attributes.position
 const tones=new Float32Array(relief.count*3)
 const stoneTint=new T.Color(0xffdaaa)
 for(let i=0;i<relief.count;i++){
  const x=relief.getX(i),z=relief.getY(i)
  const r=Math.hypot(x,z),a=Math.atan2(x,z)
  const v=(r-1.28)/2.08
  const wave=Math.cos(16*a)
  const rib=(d:number)=>Math.exp(-d*d*760)
  const rim=rib(v-.05)+rib(v-.95)
  const vines=rib(v-.33-.21*wave)+rib(v-.68+.22*wave)
  const leaf=Math.pow(Math.max(0,Math.sin(Math.PI*v)*Math.cos(a*32+v*4)),3)
  relief.setXYZ(i,x,14.49-(5.5-r)*.145/.52-.117*rim-.146*vines-.106*leaf,z)
  stoneTint.clone().multiplyScalar(.52+.49*rim+.68*vines+.53*leaf+.11*Math.cos(32*a)).toArray(tones,3*i)
 }
 lace.setAttribute('color',new T.BufferAttribute(tones,3))
 lace.computeVertexNormals()
 const cutStone=new T.MeshStandardMaterial({vertexColors:true,roughness:.83})
 const moulding=new T.TorusGeometry(1,.015,8,128)
 for(const z of [-10,-21,-31]){
  block(stone,0,16.51,z-1.72,12,2.33,10)
  cornice(0,17.46,z-1.72,13,10.56)
  roof(0,18.29,z-1.72,6.57,4.25,10)
  for(let i=0;i<12;i++){
   const a=i*tau/12
   block(stone,4.96*Math.sin(a),11.08,z+4.96*Math.cos(a),2.91,.58,1.22,0,a)
   pillar(4.9*Math.sin(a),11.35,z+4.9*Math.cos(a),3.9)
  }
  const reliefMesh=new T.Mesh(lace,cutStone)
  reliefMesh.position.z=z
  reliefMesh.receiveShadow=true
  root.add(reliefMesh)
  // The outer gallery of the dome has projecting brackets below the cornice.
  const count=z===-10?16:z===-21?20:12
  for(let i=0;i<count;i++){
   const a=tau*(i+.5)/count,x=Math.sin(a),d=Math.cos(a)
   block(0xba8761,4.18*x,14.23,z+4.18*d,.34,.63,.61,0,a)
   block(0xffdfa3,4.18*x,13.93,z+4.18*d,.39,.105,.65,0,a)
   put(lotus,0xf6ca79,4.18*x,13.87,z+4.18*d,.345,.21,.56,0,a)
  }
  for(const r of [1.16,1.27,3.42,3.6,4.84,4.98]){
   const h=14.31-(5.5-r)*.145/.52
   put(moulding,r===3.6||r===4.98?0xffda82:0xffebc4,0,h,z,r,r,r,0,0,Math.PI/2)
  }
  for(let i=0;i<10;i++){
   const r=5.5-i*.52
   put(shaft,i%2?0xe0ae5a:light,0,15.16-i*.145,z,r,.28,r)
   carving.band(0,15.16-i*.145,z,r+.015,.28,r+.015)
   const n=(z===-10?24:z===-21?20:16)*(i<5?2:1)
   for(let j=0;j<n;j++){
    const a=(j+.5*(i%2))*tau/n
    put(lotus,i%3===1?0xdcb57e:light,r*Math.sin(a),14.96-i*.145,z+r*Math.cos(a),r*tau/n*1.17,.32,.94,0,a)
    if(i%2===0)put(round,0xffcd76,r*Math.sin(a),14.72-i*.145,z+r*Math.cos(a),.06,.08,.06)
   }
  }
  for(const r of [.91,1.24,3.52,4.92]){
   const h=14.33-(5.5-r)*.145/.52
   const ring=new T.TorusGeometry(r,.052,6,96)
   put(ring,0xf4cf89,0,h,z,1,1,1,0,0,Math.PI/2)
   const n=Math.ceil(r*22)
   for(let j=0;j<n;j++)bead(light,r*Math.sin(j*tau/n),h-.046,z+r*Math.cos(j*tau/n),.076,.092,.076)
  }
  // Inner rosette and pendant beneath the stepped ceiling, reference 13.
  for(let i=0;i<16;i++){
   const a=i*tau/16
   put(lotus,0xffd699,.397*Math.sin(a),13.52,z+.397*Math.cos(a),.164,.231,.58,0,a)
   bead(gold,.645*Math.sin(a),13.364,z+.645*Math.cos(a),.059,.085)
  }
  finial(0,13.13,z,1.2)
 }
 block(stone,0,15.55,-21,14,.28,32)
 block(stone,0,11.39,-4.09,13,.57,3.74)
 block(light,0,10.44,-38,7.8,.34,8.25)
 // Curved, fluted shikhara rising from the sanctuary drum.
 const towerRadius=(u:number)=>5.62-1.52*u-2.6*u*u
 const towerZ=-45
 for(let i=0;i<48;i++){
  const u=i/48,r=towerRadius(u),y=18.42+u*14.2
  put(shaft,0xe2ad8b,0,y,towerZ,r,.35,r)
  for(let j=0;j<40;j++){
   const a=tau*j/40
   const radius=r*(j%4===0?1.055:1)
   block(j%4===0?0xefd0ae:0xcb8760,radius*Math.sin(a),y,towerZ+radius*Math.cos(a),r*.14,.274,r*.109,0,a)
  }
 }
 // Three faceted storeys with paired lattice arches, from 01_10 and 01_15.
 const drum=new T.CylinderGeometry(11.39,11.39,1,12)
 put(drum,stone,0,15.24,towerZ,1,8.1,1)
 for(let j=0;j<12;j++){
  const a=(j+.5)*tau/12,dx=Math.sin(a),dz=Math.cos(a)
  function bay(c:number,u:number,y:number,r:number,w:number,h:number,d:number,roll=0){
   block(c,r*dx+u*dz,y,towerZ+r*dz-u*dx,w,h,d,roll,a)
  }
  if(dz<.9)bay(stone,0,8.17,10.77,5.94,6.23,.5)
  roof(7.73*dx,19.38,towerZ+7.73*dz,1.6,2.03,6)
  for(const y of [8.28,13.02,17.22]){
   if(dz>.9&&y<16)continue
   for(const s of sides){
    const u=s*1.12
    // Pierced diagonal stone screens, with a radial fan in the arch.
    for(let k=-2;k<=2;k++)for(const turn of sides){
     bay(0x83715b,u+k*.239,y,11.205,.037,1.83,.05,.203*turn)
    }
    for(let k=0;k<=8;k++){
     const b=k*Math.PI/8
     bay(0x988061,u+.32*Math.cos(b),y+1+.32*Math.sin(b),11.195,.65,.056,.058,b)
    }
    for(let k=0;k<12;k++){
     const b=k*tau/12
     bay(light,u+.273*Math.sin(b),y+1+.272*Math.cos(b),11.24,.124,.074,.094,-b)
    }
    bay(0x39423d,u,y,11.05,1.41,2,.15)
    for(const k of sides){
     bay(light,u+k*.79,y,11.17,.17,2.16,.23)
     bay(shade,u+k*.37,y,11.15,.055,2,.07)
    }
    for(let k=0;k<9;k++){
     const b=k*Math.PI/8
     bay(0x39423d,u+.63*Math.cos(b),y+1+.31*Math.sin(b),11.05,.31,.15+.84*Math.sin(b),.14)
     bay(light,u+.79*Math.cos(b),y+1+.81*Math.sin(b),11.17,.34,.23,.23,b)
     if(k%2===0)bay(0x978679,u,y-.88+k*.23,11.15,1.4,.044,.06)
    }
    bay(light,2.68*s,y,11.11,.36,3.68,.39)
    for(const v of [-1.29,-1.05,1.27,1.62])bay(light,2.68*s,y+v,11.14,.57,.14,.54)
   }
   bay(light,0,y-1.12,11.12,4.35,.21,.32)
   for(let k=-6;k<=6;k++){
    bay(0xae8673,k*.378,y-1.55,11.058,.333,.42,.13)
    bay(light,k*.378,y-1.55,11.14,.201,.201,.095,Math.PI/4)
   }
   for(const level of [-1.82,-1.31])bay(light,0,y+level,11.12,5.9,.114,.38)
  }
  for(const h of [10.83,11.27,14.93,15.29,19.06,19.39]){
   bay(light,0,h,11.19,6.26,.19,.72)
   bay(shade,0,h-.15,11.1,6.17,.13,.52)
  }
 }
 for(let i=0;i<24;i++){
  const a=tau*i/24
  const x=5.54*Math.sin(a),z=towerZ+5.54*Math.cos(a)
  block(light,x,21.1,z,.55,2.84,.55,0,a)
  finial(x,22.44,z,.94)
 }
 finial(0,32.68,towerZ,2.44)
 // Saffron dhwaja, pleated along the fly
 function flag(x:number,y:number,z:number,h:number){
  put(shaft,gold,x,y+h/2,z,.052,h,.052)
  const silk=new T.PlaneGeometry(1,1,60,12)
  const pos=silk.attributes.position
  for(let i=0;i<pos.count;i++){
   const u=pos.getX(i)+.5
   pos.setXYZ(i,u*h*.51,h*(.87+.23*pos.getY(i)*(1-u)-u*.047)-.17*Math.sin(Math.PI*u),.29*u*Math.sin(10*u+pos.getY(i)*2))
  }
  silk.computeVertexNormals()
  const cloth=new T.MeshStandardMaterial({color:0xf35606,side:T.DoubleSide,roughness:.68})
  const banner=new T.Mesh(silk,cloth)
  banner.position.set(x,y,z)
  banner.name='dhwaja'
  root.add(banner)
 }
 flag(0,33.6,towerZ,6.9)
 // Ringed staff, cap and small hanging bells visible in 01_13.
 for(let j=0;j<17;j++)put(shaft,j%2?gold:0xc68524,0,35.13+.315*j,towerZ,.127,.118,.127)
 block(gold,0,40.52,towerZ,1.24,.18,.62)
 for(const side of sides)for(const end of sides){
  put(shaft,gold,side*.518,40.29,towerZ+end*.224,.018,.31,.018)
  put(tip,gold,side*.518,40.09,towerZ+end*.224,.074,.127,.074)
 }

 for(let j=0;j<1100;j++){
  const x=(rand()-.5)*22
  if(Math.abs(x)>2)put(exteriorBead,j%3?0xf87508:red,x,.016,12+rand()*23,.048,.018,.09,0,rand()*6)
 }
 // Inner marble wall, lamp niches and shrine
 for(const s of sides){
  block(light,s*9.86,10,-34,16.36,10,.6)
  for(let i=0;i<4;i++)pillar(s*(2.18+i*1.7),5.12,-33.5,5.1)
  for(let i=0;i<4;i++)pillar(-18-i*3.2,5.12,-30+s*2.6,5)
  block(light,s*3.9,8,-38,1,6,8)
 }
 cornice(-23,10.12,-30,10,6)
 block(light,-23,2.56,-30,10,5.12,6)
 for(let i=0;i<32;i++)for(const s of sides)diya(-28-i*.32,(32-i)*.16,-30+s*2.63,1.15)
 // Standalone perimeter pavilions. Leave the court behind the shrine open.
 for(const side of sides){
  for(const z of [-48.8,14]){
   const x=side*64.7
   block(stone,x,4.36,z,7.5,8.72,7.5)
   for(const y of [1.24,6.3,7.83,8.88])block(light,x,y,z,8.1,.32,8.1)
   roof(x,9.05,z,3.63,4.3,7)
   finial(x,13.31,z,1.09)
  }
 }
 for(let i=0;i<32;i++)block(light,-28-i*.32,(32-i)*.08,-30,.33,(32-i)*.16,6)
 block(stone,0,12.3,-34,5,4,.7)
 block(0xfff2ce,0,9,-41,9,8,.3)
 block(gold,0,5.47,-39,3.8,.7,2)
 for(const y of [5.173,5.293,5.68,5.785])block(0xffda7e,0,y,-37.976,3.88,.058,.083)
 for(let i=-10;i<=10;i++){
  const x=.179*i
  for(let j=0;j<10;j++){
   const a=j*tau/10
   put(exteriorBead,0xffdc7e,x+.061*Math.sin(a),5.482+.116*Math.cos(a),-37.971,.024,.047,.02,-a)
  }
  bead(0xad5d18,x,5.482,-37.966,.042,.066,.025)
 }
 for(const s of sides){
  pillar(s*2.13,5.12,-39.5,5)
  lamp(s*1.41,5.12,-37.4,1.42)
 }
 // Clay lamps sit on the landings and the raised outer stone mouldings.
 for(const side of sides){
  for(let j=0;j<16;j++){
   const step=2*j
   diya(side*3.42,(step+1)*.16+1.12,11.025-.35*step,.57)
  }
  for(let j=0;j<21;j++)diya(side*(6.99+.489*j),6.225,.325,.86)
  for(let j=0;j<95;j++){
   if(side<0&&j>=45&&j<=57)continue
   diya(side*18.28,6.225,-.53-j*.593,.79)
  }
  for(let j=0;j<15;j++)diya(side*(.124+j*.116),5.315,-37.962,.255)
 }
 carving.finish()
 // Shallow offering dishes and turned brass vessels on the altar ledge.
 const vessel=new T.LatheGeometry([[0,0],[.09,0],[.096,.013],[.059,.029],[.108,.092],[.101,.14],[.057,.184],[.057,.212],[.076,.222],[.069,.232],[.046,.221],[.045,.187]].map(([r,y])=>new T.Vector2(r,y)),32)
 for(const s of sides){
  block(0xd49a38,s*1.16,5.464,-37.84,.79,.078,.5)
  for(let i=0;i<18;i++){
   const a=tau*i/18
   bead(i%3===0?0xc32513:0xf49a24,s*.994+.145*Math.cos(a),5.618,-37.78+.145*Math.sin(a),.024,.026,.024)
  }
  // A turned rim, a foot and a hollow neck keep the vessel readable in profile.
  for(const [r,h] of [[.077,.225],[.097,.014],[.107,.104]]){
   put(moulding,0xffdd85,s*1.37,5.509+h,-37.79,r,r,.29,0,0,Math.PI/2)
  }
  put(vessel,gold,s*1.37,5.509,-37.79,1,1,1)
  put(bowl,0xffcf67,s*.994,5.56,-37.78,.162,.106,.162)
  for(let i=0;i<17;i++){
   const a=i*2.4,r=.028*Math.sqrt(i)
   bead(i%2?0xec5706:0xfbc22f,s*.994+r*Math.cos(a),5.66-r*.53,-37.78+r*Math.sin(a),.032)
  }
 }
 for(let i=0;i<410;i++){
  const x=(rand()-.5)*3.65
  bead([gold,red,light,0xff650a][i%4],x,5.8+rand()*.12+.29*Math.pow(x/1.84,6),-38.15+rand()*.29,.052)
 }
 addGlow(root)
 flush(root)
 const lights:T.Vector3[]=[]
 for(let i=0;i<=120;i++){
  for(const y of [4.95,11.8]){
   const side=y<6?18.42:16.68
   lights.push(new T.Vector3(-side,y,-45+i*.33))
   const x=-16+i*.267
   lights.push(new T.Vector3(x,y,y<6?.48:Math.abs(x)>6.62?-4.46:.52))
  }
  for(const x of [-21,-22,-23,-24])lights.push(new T.Vector3(x,.26,-23+i*.43))
  for(const x of [-33,-34,-35,-36,-37])lights.push(new T.Vector3(x,.16,-25+i*.39))
 }
 for(let i=0;i<16;i++)for(let j=0;j<50;j++){
  const a=i*tau/16,r=towerRadius(j/50)*1.12
  lights.push(new T.Vector3(r*Math.sin(a),18.42+.284*j,towerZ+r*Math.cos(a)))
 }
 for(let i=0;i<72;i++){
  for(const z of [-26.65,-33.35])lights.push(new T.Vector3(-18-i*.14,10.9,z))
 }
 for(let j=0;j<120;j++){
  const x=(j/119-.5)*12.98
  lights.push(new T.Vector3(x,18.23,-5.83))
  lights.push(new T.Vector3(x,11.94,.513))
  lights.push(new T.Vector3(-18.53,6.23,-j*.48))
 }
 for(const [x,y,z,w] of [[-12.77,17.72,-17.1,12],[-15.34,17.18,-29,10]]){
  for(let j=0;j<=58;j++)lights.push(new T.Vector3(x-.72,y,z+(j/58-.5)*w))
 }
 const glow=new T.InstancedMesh(new T.IcosahedronGeometry(.091),new T.MeshBasicMaterial({color:0xffcf68,transparent:true,depthWrite:false,opacity:0}),lights.length)
 lights.forEach((v,i)=>glow.setMatrixAt(i,new T.Matrix4().makeTranslation(v.x,v.y,v.z)))
 glow.name='festival'
 root.add(glow)
 const tray=new T.Group()
 tray.name='aarti'
 tray.userData.clock=fireClock
 // A rolled brass lip and five shallow cups leave clear gaps between flames.
 const thali=new T.LatheGeometry([[0,-.046],[.33,-.046],[.415,-.018],[.458,.024],[.456,.039],[.434,.039],[.423,.015],[.35,-.01],[0,-.01]].map(([x,y])=>new T.Vector2(x,y)),48)
 put(thali,0xc8892e,0,0,0,1,1,1)
 const rim=new T.TorusGeometry(1,.016,6,64)
 for(const r of [.438,.457])put(rim,0xffcf58,0,.038,0,r,r,r,0,0,Math.PI/2)
 for(let i=0;i<72;i++)bead(0xe19223,.437*Math.sin(i*tau/72),.014,.437*Math.cos(i*tau/72),.012)
 const cup=new T.LatheGeometry([[0,0],[.061,0],[.065,.012],[.038,.022],[.04,.034],[.095,.049],[.113,.079],[.116,.091],[.107,.095],[.102,.082],[.065,.057],[0,.051]].map(([x,y])=>new T.Vector2(x,y)),32)
 for(let i=0;i<5;i++){
  const a=i*tau/5,x=.288*Math.sin(a),z=.288*Math.cos(a)
  put(cup,0xf5a631,x,-.006,z,1,1,1)
  bead(0x88430c,x,.066,z,.098,.013,.098)
  const dx=.087*Math.sin(a),dz=.087*Math.cos(a)
  put(round,0xffc15a,x+dx,.077,z+dz,.041,.019,.072,0,a)
  put(round,0x643212,x+dx,.091,z+dz,.012,.017,.049,0,a)
  put(wick,flame,x+dx,.177,z+dz,.032,.161+.024*Math.sin(a),.032)
  glows.push(x+dx,.15,z+dz)
 }
 put(shaft,0xffb43b,0,.099,0,.024,.21,.024)
 for(let i=0;i<4;i++)bead(0xffc143,0,.022+i*.057,0,.078-.012*i,.024)
 put(tip,0xffc44d,0,.238,0,.041,.103,.041)
 // The shallow brass foot rests on the pujari's upturned palms.
 const foot=new T.LatheGeometry([[.139,-.046],[.163,-.064],[.182,-.071],[.19,-.061],[.161,-.034]].map(([r,y])=>new T.Vector2(r,y)),48)
 put(foot,0xcc8b34,0,0,0,1,1,1)
 const aartiLight=new T.PointLight(0xff7c0a,0,3)
 aartiLight.name='aartiLight'
 root.add(aartiLight)
 addGlow(tray)
 flush(tray)
 // Fine wisps use translucent swept tubes with a soft radial falloff.
 const incense=new T.Group()
 incense.name='Incense'
 for(const side of sides){
  const stick=new T.Mesh(new T.CylinderGeometry(.003,.003,.24,6),new T.MeshBasicMaterial({color:0x492113}))
  stick.position.set(side*1.37,5.816,-37.79)
  incense.add(stick)
  const haze=new T.Mesh(new T.CylinderGeometry(.028,.004,.72,9,34,true),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{clock:fireClock,signX:{value:side}},
   vertexShader:`uniform float clock,signX;varying float fade;
    void main(){
     float t=uv.y;
     vec3 p=position;
     p.x+=t*(.068*sin(t*8.-clock*1.6+signX)+.058*t*signX);
     p.z+=.049*t*sin(t*10.-clock);
     fade=.152*(1.-t)*pow(abs((normalMatrix*normal).z),1.6);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`varying float fade;
    void main(){
     gl_FragColor=vec4(.91,.85,.74,fade);
     #include <colorspace_fragment>
    }`
  }))
  haze.position.set(side*1.37,6.296,-37.79)
  incense.add(haze)
 }
 root.add(incense)
 const priest=pujari(tray)
 for(const s of sides){
  const door=new T.Group()
  door.name='door'+s
  door.position.set(s*1.7,5.12,-34)
  block(0xb26a12,-s*.85,2.5,0,1.7,5,.14)
  carving.leaf(door,s)
  flush(door)
  root.add(door)
 }
 const bell=new T.Group()
 bell.name='bell'
 bell.position.set(0,11,-.15)
 put(shaft,gold,0,-.81,0,.04,1.7,.04)
 put(tip,gold,0,-2,0,.47,.83,.47)
 bead(gold,0,-2.52,0,.12)
 flush(bell)
 root.add(bell)
 sandstone(root)
 root.add(neighbourhood(),offerings())
 root.add(priest)
 root.traverse(obj=>{
  if(!(obj instanceof T.Mesh))return
  const g=obj.geometry
  if(obj instanceof T.InstancedMesh && (g===shaft||g===round||g===wick||(g.index?.count??g.attributes.position.count)>350))return
  if(!(obj instanceof T.InstancedMesh)&&(g.index?.count??g.attributes.position.count)>3200)return
  if((g.index?.count??g.attributes.position.count)<50000)obj.layers.enable(1)
 })
 // Everything stays resident. Only skip the surroundings behind the
 // closed sanctuary walls while the camera is looking at the altar.
 const sealed:T.Object3D[]=[],upper:T.Object3D[]=[]
 for(const obj of root.children){
  if(!(obj instanceof T.Mesh))continue
  const b=new T.Box3().setFromObject(obj)
  if(b.min.y>15.45)upper.push(obj)
  if(b.max.z< -43||b.max.x< -7||b.min.x>7||b.min.y>12||b.min.z> -29)sealed.push(obj)
 }
 root.name='Temple'
 root.userData.sections={sealed,upper}
 root.add(marble())
 return root
}
const skyFragment=`
varying vec3 dir;
uniform float night;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.56,73.62)))*43267.31);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
 vec3 d=normalize(dir);
 float y=max(.001,d.y);
 float dist=distance(d,normalize(vec3(-.78,.75,-1.)));
 vec3 sun=normalize(vec3(-76.,24.,42.));
 float facing=max(0.,dot(d,sun));
 vec3 horizon=mix(vec3( .87,.683,.525),vec3(.983,.814,.619),facing);
 vec3 day=mix(horizon,vec3(.208,.332,.476),smoothstep(-.023,.369,y));
 vec2 uv=d.xz/(y+.16)*vec2(2.,6.);
 float clouds=0.;
 for(int i=0;i<4;i++){clouds+=noise(uv)*pow(.52,float(i));uv*=2.05;}
 day=mix(day,vec3(.993,.875,.746),smoothstep(.98,1.47,clouds)*.235);
 day+=vec3(1.,.78,.52)*(.017/(.035+distance(d,sun))+.22*pow(facing,12.));
 day+=vec3(1.,.92,.62)*(1.-smoothstep(.007,.009,distance(d,sun)));
 vec3 dusk=mix(vec3(.65,.21,.11),vec3(.008,.013,.077),smoothstep(.0,.42,y));
 dusk+=step(.998,hash(floor(vec2(atan(d.x,d.z),asin(d.y))*490.)))*.65;
 gl_FragColor=vec4(mix(day,dusk,night),1.);
 #include <colorspace_fragment>
}`
export function Gallery(){
 const uniforms=useMemo(()=>({night:{value:0}}),[])
 const model=useMemo(temple,[])
 return <>
 <fogExp2 attach="fog" args={["#dce2e4",.00215]}/>
 <mesh name="sky" renderOrder={50}><sphereGeometry args={[300,48,32]}/><shaderMaterial side={T.BackSide} uniforms={uniforms}
 vertexShader="varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}" fragmentShader={skyFragment}/></mesh>
 <primitive object={model}/>
 <hemisphereLight name="fill" args={['#f4f8ff','#ddc5b7',1.28]}/>
 <directionalLight name="sun" position={[-76,24,42]} intensity={3.1} color="#fffbf6" castShadow shadow-autoUpdate={false} shadow-needsUpdate={true} shadow-bias={-.00008} shadow-mapSize={[4096,4096]} shadow-camera-left={-78} shadow-camera-right={78} shadow-camera-top={65} shadow-camera-bottom={-46} shadow-camera-far={215} shadow-normalBias={.012}/>
 <pointLight position={[-.61,6.05,-37.36]} intensity={10} distance={3.9} color="#ffe0b9"/>
 <pointLight position={[-2.24,10.58,-36.92]} intensity={24} color="#fff0e6" distance={9}/>
 <pointLight position={[1.55,8.14,-37.46]} intensity={10} color="#fff7ef" distance={5}/>
 <pointLight name="tilak" position={[-.037,8.8,-38.654]} intensity={0} distance={.24} color="#ffbe34"/>
 {[-9,-20,-30].map(z=><pointLight key={z} position={[-1.45,8.15,z]} intensity={36} color="#fffaf0" distance={11}/>)}
 </>
}
export function animateHall(scene:T.Scene,position:number){
 const t=position-1
 const {open,night,tilak,bell}=sceneAt(position)
 // The low light of the enclosed shrine is independent of outdoor dusk.
 const shrineLight=T.MathUtils.smoothstep(position,11,12)*(1-T.MathUtils.smoothstep(position,12.4,13.5))
 const lowLight=Math.max(night,shrineLight)
 const sky=scene.getObjectByName('sky') as T.Mesh<T.SphereGeometry,T.ShaderMaterial>
 if(!sky)return
 sky.material.uniforms.night.value=night
 if(!sky.layers.isEnabled(1)){
  sky.layers.enable(1)
  scene.traverse(obj=>{if(obj instanceof T.Light)obj.layers.enable(1)})
 }
 const sanctuary=position>9.92 && position<12.34
 const city=scene.getObjectByName('Ayodhya neighbourhood')!
 city.visible=!sanctuary
 city.userData.dusk.value=night
 const temple=scene.getObjectByName('Temple')!
 temple.userData.floodlight.value=T.MathUtils.smoothstep(night,.04,.95)
 const parts=temple.userData.sections
 // Only the upper pavilions are screened by the mandap ceiling.
 // Side openings still reveal the court, especially in portrait.
 const shell=scene.getObjectByName('Outer masonry')!
 for(const pavilion of shell.userData.pavilions)pavilion.visible=position<3.68||position>12.48
 for(const part of parts.sealed)part.visible=!sanctuary
 for(const name of ['Outer masonry','Interior garlands','visitors']){
  const obj=scene.getObjectByName(name)
  if(obj)obj.visible=!sanctuary
 }
 // The hall ceiling occludes the upper storeys and roof garlands.
 const underRoof=position>3.92&&position<13.1
 const flowers=scene.getObjectByName('Flower offerings')!.userData
 for(const part of parts.upper)part.visible=!underRoof
 for(const part of flowers.exterior)part.visible=!sanctuary
 for(const part of flowers.roofs)part.visible=!underRoof
 const floor=scene.getObjectByName('Polished floor')!
 floor.userData.weight.value=floorWeight(position)
 floor.visible=floor.userData.weight.value>0
 scene.getObjectByName('Sanctuary panels')!.visible=position>8.85 && position<13.38
 scene.getObjectByName('Ram Lalla')!.visible=open>0 && position<13.54
 const festival=scene.getObjectByName('festival') as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>
 festival.material.opacity=T.MathUtils.smoothstep(night,.08,.88)
 const tray=scene.getObjectByName('aarti')!
 const priest=scene.getObjectByName('Pujari')!
 priest.visible=open>0&&position<13.54
 scene.getObjectByName("Incense")!.visible=priest.visible
 const phase=priest.userData.offer(position)??0
 // Keep the moving lamp's light in the scene to avoid shader recompilation at dusk.
 tray.userData.clock.value=phase
 const flame=scene.getObjectByName('aartiLight') as T.PointLight
 tray.getWorldPosition(flame.position)
 flame.position.y+=.118
 flame.intensity=priest.visible?.18+.57*lowLight*(1+.065*Math.sin(phase*16)+.032*Math.cos(phase*23)):0
 for(const s of sides){
  const door=scene.getObjectByName('door'+s)!
  door.rotation.y=-s*open*1.52
 }
 scene.getObjectByName('bell')!.rotation.z=bell*.28
 const light=(name:string)=>scene.getObjectByName(name) as T.Light
 // Warm raking light outside, with a soft transition to the
 // sanctuary lamps as the camera passes through Singh Dwar.
 const sunset=1-T.MathUtils.smoothstep(position,3.6,6.2)+T.MathUtils.smoothstep(position,13,15)
 const amber=sunset*(1-night)
 light('sun').intensity=3.1-lowLight*2.03+.53*amber
 light('sun').color.setRGB(1,.966-lowLight*.39-.387*amber,.922-lowLight*.67-.646*amber)
 if(scene.fog)scene.fog.color.setRGB(.717-.69*night+.27*amber,.761-.73*night-.156*amber,.776-.68*night-.385*amber)
 light('fill').intensity=1.02-lowLight*.77+.204*amber
 light('tilak').intensity=tilak*.039
}
