import * as T from 'three'
import {batchStatic} from '../core/batches'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const V=T.Vector3, {smoothstep,clamp}=T.MathUtils
import {asset,base,names,chain as solve,type Rig} from '../../../../shared/people'
import {finish} from '../../../../shared/craft'
const platform=-.281
const colour=[0xb83222,0x38679a,0xd78829,0x314049,0x42665c]
function luggage(index:number){
 const group=new T.Group(),rim=new T.MeshStandardMaterial({color:0x232327}),finish=new T.MeshStandardMaterial({color:colour[index%5],roughness:.39,metalness:.16}),metal=new T.MeshStandardMaterial({color:0xcccccc,metalness:.65})
 function part(x:number,y:number,z:number,w:number,h:number,d:number,r:number,m:T.Material){
 const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),m)
 o.position.set(x,y,z);group.add(o);return o
 }
 part(0,.31,0,.347,.56,.225,.045,finish)
 part(0,.31,0,.35,.563,.018,.008,rim)
 for(const side of [-1,1]){
  for(let j=-3;j<=3;j++)part(.041*j,.301,.111*side,.017,.417,.012,.005,finish)
  part(.169*side,.296,0,.012,.457,.014,.004,rim)
  part(.174*side,.401,.01,.009,.051,.019,.004,metal)
  part(.136*side,.083,0,.081,.087,.184,.027,rim)
  part(.136*side,.55,0,.072,.076,.165,.024,rim)
 }
 part(0,.511,-.12,.084,.026,.006,.003,metal)
 part(0,.586,.062,.13,.036,.034,.011,rim)
 part(0,.591,0,.295,.009,.012,.004,rim)
 for(const s of [-1,1]){
 part(.067*s,.755,0,.014,.36,.014,.005,metal)
 const wheel=new T.Mesh(new T.CylinderGeometry(.04,.04,.032,16),rim)
 wheel.rotation.z=Math.PI/2;wheel.position.x=.128*s;group.add(wheel)
 }
 part(0,.94,0,.173,.033,.036,.014,rim)
 batchStatic(group,group.children.slice())
 return group
}
// Distance in metres along the platform, through the door and into the coach.
export const boarding=new T.CatmullRomCurve3([[-13,4.99],[-10,4.99],[-9.08,4.95],[-8.49,4.52],[-8.4,3.75],[-8.4,2.86],[-8.22,2.39],[-7.64,2.29],[-4,2.29],[1,2.29],[6.75,2.29]].map(([x,z])=>new V(x,0,z)))
const length=boarding.getLength()
export function floor(z:number){
 return platform+.174*smoothstep(z*-1,-3.89,-3.69)+.107*smoothstep(-z,-3.57,-3.37)
}
export function boardPosition(d:number){
 if(d<0)return new V(-13+d,platform,4.99)
 const p=boarding.getPointAt(clamp(d/length,0,1))
 p.y=floor(p.z);return p
}
// model, initial x (or distance for boarding), lane z, speed, case, height scale
export const routes=[
 [0,1.68,0,3,1,.988],
 [3,-12.68,8.18,2.03,1,.995],[2,-9.46,8.71,1.11,0,.965],
 [4,-7.11,6.76,-1.76,1,.97],[5,-4.4,7.58,1.81,0,.98],
 [6,-2.2,6.69,-1.69,0,.96],[0,-4.5,5.12,2.69,1,1.01],
 [2,1,5.9,1.5,0,.99],[1,2,7.34,1.88,1,.944],[3,4,8.39,1.73,1,.97],
 [4,7,5.05,2.36,0,1],[5,9,6.52,-1.81,1,.974],[0,11,7.57,2,0,.965],
 [6,13,5.17,1.98,1,.991],[2,16,6.6,-1.9,0,1],[1,18,8.19,1.39,0,.972],
 [3,21,5.6,1.75,0,.947],[5,24,7.52,1.56,1,1],[4,26,6.5,-1.85,0,.962],
 [4,-34.3,8.58,3.24,1,.959],[5,-37.6,9.87,3.14,0,1],
 [2,-62.7,5.79,-2.02,0,.99],[0,-39.1,4.415,2.91,1,.98],
 [6,-36.4,10.75,2.42,1,.971],[3,-63.66,8.033,-1.92,0,.968]
]
export async function crowd(scene:T.Scene,shade:T.Texture){
 const models=await Promise.all(names.map(id=>asset(id)))
 const metalTrim=finish('satinSteel')
 const movers=routes.map(([id,x,z,speed,carry,scale],routeIndex)=>{
 // Retain the other travellers' original luggage, palette and stride.
 const index=routeIndex===0?0:routeIndex+1
 const {g,mats,joints}=models[id],root=new T.Group()
 const parts=mats.map(m=>m.clone())
 if(index>=7)parts[0].color.set([0x94afcc,0xffca93,0xd89b89,0x87b395,0xe7e5da,0xb09cac][index%6])
 // Slight build differences between travellers sharing the same rig.
 const build=1+.068*Math.sin(2.36*index)
 root.scale.z=scale*(1+.052*Math.cos(index*4.31))

 const body=new T.SkinnedMesh(g,parts)
 body.castShadow=true;body.receiveShadow=true
 const bones=Object.keys(joints).map(key=>{const b=new T.Bone();b.name=key;b.position.fromArray(joints[key]);body.add(b);return b})
 body.bind(new T.Skeleton(bones));body.normalizeSkinWeights();body.boundingSphere=new T.Sphere(new V(0,.92,0),1.19)
 const rest=bones.map(b=>b.position.clone())
 const pack=new T.Group()
 if([0,1,3,5].includes(id)&&index%3!==1){
 root.add(pack)
 const cloth=new T.MeshStandardMaterial({color:[0x293745,0x684532,0x383638,0x48513f][index%4],roughness:.79})
 const piping=new T.MeshStandardMaterial({color:0x1e2021,roughness:.62})
 const item=(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material)=>{
 const geo=new RoundedBoxGeometry(w,h,d,3,.075),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/w,v=p.getY(i)/h
  p.setX(i,p.getX(i)*(1-.32*v*v-.086*v))
  p.setZ(i,p.getZ(i)*(1.1-.51*u*u-.48*v*v)+.003*Math.sin(v*31+u*6))
 }
 geo.computeVertexNormals()
 const panel=new T.Mesh(geo,m);panel.position.set(x,y,z);pack.add(panel)
 }
 item(0,0,-.176,.344,.433,.18,cloth)
 item(0,-.056,-.262,.291,.234,.085,piping)
 item(0,-.063,-.267,.282,.216,.09,cloth)
 item(0,.064,-.278,.217,.008,.012,piping)
 item(.066,.039,-.291,.012,.046,.009,metalTrim)
 item(0,-.038,-.315,.071,.031,.004,piping)
 const handle=new T.CatmullRomCurve3([new V(-.061,.202,-.163),new V(0,.262,-.16),new V(.061,.202,-.163)])
 pack.add(new T.Mesh(new T.TubeGeometry(handle,18,.011,8),piping))
 for(const side of [-1,1]){
 const loop=new T.CatmullRomCurve3([[.11,.13,-.19],[.137,.237,-.048],[.151,.178,.097],[.14,.054,.147],[.184,-.116,.03],[.132,-.17,-.151]].map(([x,y,z])=>new V(x*side,y,z)))
 const strap=new T.TubeGeometry(loop,28,.024,10),p=strap.attributes.position
 for(let i=0;i<p.count;i++){
  const a=loop.getPointAt(Math.floor(i/11)/28)
  p.setY(i,a.y+(p.getY(i)-a.y)*.46)
  p.setZ(i,a.z+(p.getZ(i)-a.z)*.46)
 }
 strap.computeVertexNormals()
 pack.add(new T.Mesh(strap,piping))
 item(.131*side,-.142,-.288,.026,.039,.012,piping)
 }
 }
 const bag=carry?luggage(index):null
 root.add(body);if(bag)root.add(bag)
 function contact(w:number,d:number){
 const shadow=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.85}))
 shadow.rotation.x=-Math.PI/2;root.add(shadow);return shadow
 }
 const feet=[contact(.32,.54),contact(.32,.54)],caseShadow=bag?contact(.55,.41):null
 root.scale.y=scale;scene.add(root)
 const grounding=contact(.82,.88)
 grounding.material.opacity=.46
 grounding.position.set(0,.004,.02)
 batchStatic(pack,pack.children.slice())
 const chain=solve.bind(null,bones,rest)
 return (t:number,travel:number)=>{
 if(index>=20&&t>0){root.visible=false;return}
 const boardingNow=z===0
 const d=boardingNow?Math.min(length-index*1.6,x+t*speed):speed*(t<=4.6?t:t<16?4.6+Math.max(0,t-9):t-23)
 root.visible=boardingNow||Math.abs(travel)<120&&(t<3.5||t>8.04&&t<24.8||t>28.5)
 if(!root.visible)return
 const pos=boardingNow?boardPosition(d):new V(x+d+travel,platform,z)
 const dir=boardingNow?boarding.getTangentAt(Math.max(0,d/length)):new V(Math.sign(speed),0,0)
 if(index>=20){
   const oldX=pos.x
   pos.x=-5.65+pos.z-7.3;pos.z=26.95-(oldX+51.7)
   dir.set(0,0,-Math.sign(speed))
  }
  root.position.copy(pos);root.rotation.y=Math.atan2(dir.x,dir.z)
 const tight=boardingNow?smoothstep(d,4.95,6.37):0
 root.scale.x=scale*build*(1-.105*tight)
 const stride=1.165+.092*Math.cos(index*3.71)
 const phase=40+Math.sign(speed)*d/(scale*stride)+index*.321,theta=phase*2*Math.PI
 const sway=Math.sin(theta),step=Math.cos(theta)
 const glance=.37*Math.sin(index*4.82+theta*.12)**7+.049*Math.sin(index+theta*.041)
 const cycle=(phase*.317+index*.731)%1
 const morph=body.morphTargetInfluences!
 morph[0]=smoothstep(cycle,.12,.146)*(1-smoothstep(cycle,.146,.193))
 morph[1]=.44+.36*Math.sin(theta*.091+index)+.14*glance
 const load=carry?.017:0
 const hip=new V(.029*sway+load*.47,-.032-.017*Math.cos(2*theta),.009*Math.cos(theta*2-.44))
 // Blend belt height over both risers before transferring weight onto the leading foot.
 if(boardingNow)hip.y+=((boardPosition(d-.24).y+boardPosition(d+.24).y)/2-pos.y)/scale
 bones[0].position.copy(hip).add(rest[0]);bones[0].rotation.y=-.081*step
 bones[1].position.copy(hip).add(rest[1]);bones[1].rotation.set(.039+load+.018*Math.cos(index)+.009*Math.sin(2*theta),.085*step,-.031*sway+load)
 bones[2].position.copy(rest[2]).sub(rest[1]).applyQuaternion(bones[1].quaternion).add(bones[1].position)
 pack.position.copy(bones[1].position);pack.position.y+=.207+.006*Math.sin(2*theta-.57);pack.quaternion.copy(bones[1].quaternion)
 bones[2].rotation.set(.026+.014*Math.cos(theta*2-.48)+.12*tight+.048*Math.sin(index*4),glance+.023*step,-.017*sway)
 for(let j=0;j<2;j++){
 const s=j?-1:1,i=3+j*6,u=(phase+j*.5)%1
 // Match the horizontal speed of the foot across heel strike and toe-off.
 const toe=stride*(.25-u+smoothstep(u,.5,1))
 const lift=u<.5?0:.091*Math.sin((u-.5)*2*Math.PI)**2*(1-.32*Math.cos(2*Math.PI*u))
 const level=boardingNow?(boardPosition(d+toe*scale).y-pos.y)/scale:0
 const foot=new V((.078+.013*Math.cos(index)+.014*lift)*s,rest[i+5].y+lift+level+.045*smoothstep(u,.39,.56)*(1-smoothstep(u,.56,.74)),toe)
 chain(i+3,hip.clone().add(rest[i+3]),foot,new V(.07*s,0,1))
 const roll=.38*smoothstep(u,.39,.58)*(1-smoothstep(u,.58,.79))
 const heel=.17*(smoothstep(u,.84,.97)+1-smoothstep(u,0,.09))
 bones[i+5].rotation.x=roll-heel
 bones[i+5].rotation.y=.099*s
 feet[j].material.opacity=.86-4*lift
 feet[j].position.set(foot.x,.007+level,toe+.04)
 const shoulder=rest[i].clone().sub(rest[1]).applyQuaternion(bones[1].quaternion).add(bones[1].position)
 const span=rest[i].distanceTo(rest[i+1])+rest[i+1].distanceTo(rest[i+2])
 const swing=.061-s*(.151+.03*Math.sin(index))*Math.cos(theta-.26)+.019*Math.sin(2*theta-.8)
 const wrist=new V(s*(Math.abs(rest[i].x)+.044+.013*sway),shoulder.y-Math.sqrt(span*span-swing*swing)+.019,swing)
 if(bag&&j===1){

 const behind=-.637-tight*.092
 const rise=boardingNow?(boardPosition(d+behind*scale).y-pos.y)/scale:0
 bag.position.set(-.287+.205*tight+.014*sway,.043+rise,behind)
 bag.rotation.x=.435
 caseShadow!.position.set(bag.position.x,.007+rise,behind)
 wrist.copy(new V(0,.94,0).applyQuaternion(bag.quaternion).add(bag.position))
 wrist.x-=.024;wrist.y+=.068;wrist.z+=.052
 }
 chain(i,shoulder,wrist,new V(.12*s,0,-1))
 bones[i+2].quaternion.copy(bones[i+1].quaternion)
 if(bag&&j===1){
 // Resolve the handle from the posed palm while keeping both wheels at ground height.
 const grip=bones[i+2].position.clone().add(new V(.016,-.085,-.018))
 const dy=grip.y-bag.position.y
 const tilt=Math.acos(clamp(dy/.94,.78,.986))
 bag.rotation.x=tilt

 bag.position.x=grip.x
 bag.scale.y=dy/(.94*Math.cos(tilt))
 bag.position.z=grip.z-dy*Math.tan(tilt)
 caseShadow!.position.z=bag.position.z
 bones[i+2].quaternion.setFromUnitVectors(new V(-.69,-.68,.25).normalize(),new V(.1,-.98,-.15).normalize())
 }
 }
 }
 })
 return (t:number,travel:number)=>movers.forEach(move=>move(t,travel))
}

// Bake the posed anatomy into one untextured casting, including the garment relief.
export async function bronzeCast(parent:T.Group,id:number,x:number,y:number,z:number,turn:number,size:number){
 const data:Rig=await (await fetch(base+names[id]+'.json')).json()
 const rest=Object.values(data.joints).map(p=>new V().fromArray(p))
 const target=rest.map(p=>p.clone()),rot=rest.map(()=>new T.Quaternion())
 const woman=id===4,child=id===3
 rot[2].setFromEuler(new T.Euler(.065,woman?-.37:child?-.52:-.53,woman?.063:0))
 for(const i of [3,9]){
  const s=i===3?1:-1
  const elbow=woman?(s>0?new V(.354,1.211,.023):new V(-.211,1.123,.021)):new V(s*.221,1.185,.119)
  const wrist=woman?(s>0?new V(.567,1.137,.114):new V(-.182,.912,.127)):new V(-s*.027,s>0?1.166:1.244,s>0?.218:.192)
  for(const k of [i,i+1]){
   const src=rest[k+1].clone().sub(rest[k]),dir=(k===i?elbow:wrist).clone().sub(target[k]).normalize()
   rot[k].setFromUnitVectors(src.clone().normalize(),dir)
   target[k+1].copy(target[k]).addScaledVector(dir,src.length())
  }
  rot[i+2].copy(rot[i+1])
 }
 const g=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(data.p,3)
 for(let j=0;j<pos.count;j++){
  const original=new V().fromBufferAttribute(pos,j),final=new V()
  for(let k=0;k<4;k++){
   const index=data.b[j*4+k],weight=data.w[j*4+k]
   if(weight)final.addScaledVector(original.clone().sub(rest[index]).applyQuaternion(rot[index]).add(target[index]),weight)
  }
  // Terminate the relief inside the coping, above the aquarium glass.
  const hem=(1.369-y)/size
  if(final.y<hem)final.set(final.x,hem,Math.min(final.z,.24))
  if(final.y>1.18&&final.y<1.433&&final.z>.064)
   final.z+=.004*Math.sin(130*final.x+35*final.y)*Math.cos(39*final.y)
  pos.setXYZ(j,final.x,final.y,final.z)
 }
 g.setAttribute('position',pos);const faces=[]
 for(let j=0;j<data.g[1][0]+data.g[1][1];j+=3){
  const tri=data.i.slice(j,j+3)
  if(tri.some(k=>pos.getY(k)*size+y>1.37))faces.push(...tri)
 }
 g.setIndex(faces);g.computeVertexNormals()
 const cast=new T.Group();cast.rotation.y=turn;cast.position.set(x,y,z);cast.scale.setScalar(size);parent.add(cast)
 const metal=new T.MeshStandardMaterial({color:0x625c59,roughness:.48,metalness:.76,side:T.DoubleSide})
 const edge=metal.clone();edge.color.set(0x5f5853)
 const parts:T.BufferGeometry[]=[]
 function add(geo:T.BufferGeometry){
  parts.push(geo)
 }
 function line(points:number[][],r:number){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new V().fromArray(a))),20,r,7))
 }
 function button(a:number,b:number,c:number,r:number){
  add(new T.SphereGeometry(r,12,8).translate(a,b,c))
 }
 if(woman){
  // Scarf folds sweep from both shoulders into a cowl across the chest.
  const cloth=new T.PlaneGeometry(1,1,84,48),p=cloth.attributes.position
  for(let k=0;k<p.count;k++){
   const u=p.getX(k)*2,v=p.getY(k)+.5,f=1-u*u
   const fold=.01*Math.sin(v*27+u*3)+.004*Math.cos(v*52-u*4)
   p.setXYZ(k,u*(.172-.093*v)+fold*u,1.433-(.344-.217*v)*f**.66+.015*u,
    -.068+.244*Math.pow(f,.44)+fold-.036*v)
  }
  cloth.computeVertexNormals();add(cloth)
  line([[-.073,1.451,-.037],[-.064,1.375,.094],[0,1.303,.151],[.064,1.375,.094],[.073,1.451,-.037]],.004)
  button(0,1.302,.155,.011)
 }else if(!child){
  for(const s of [-1,1]){
   const collar=new T.BufferGeometry()
   collar.setAttribute('position',new T.Float32BufferAttribute([0,1.427,.126,s*.072,1.526,.031,s*.133,1.421,.097,s*.055,1.466,.112],3))
   collar.setIndex([0,1,3,3,1,2,2,0,3]);collar.computeVertexNormals();add(collar)
   line([[0,1.427,.126],[s*.055,1.466,.112],[s*.133,1.421,.097]],.005)
   // Short sleeve with a rolled hem
   const axis=target[s>0?4:10].clone().sub(rest[s>0?3:9]).normalize()
   const centre=rest[s>0?3:9].clone().addScaledVector(axis,.102)
   const align=new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis)
   const sleeve=new T.CylinderGeometry(.089,.076,.19,56,20),v=sleeve.attributes.position
   for(let j=0;j<v.count;j++){
    const t=v.getY(j),a=Math.atan2(v.getZ(j),v.getX(j))
    const r=1+.067*Math.cos(9*a+t*12)+.031*Math.sin(15*a-t*28)+.073*Math.sin(74*t+4*a)
    v.setXYZ(j,v.getX(j)*r,t+.004*Math.sin(a*5),v.getZ(j)*r)
   }
   sleeve.computeVertexNormals()
   add(sleeve.applyQuaternion(align).translate(...centre.toArray()))
   centre.addScaledVector(axis,.092)
   add(new T.TorusGeometry(.088,.004,8,36).rotateX(Math.PI/2).applyQuaternion(align).translate(...centre.toArray()))
  }
  line([[0,1.429,.126],[0,1.345,.151],[0,1.16,.161]],.009)
  for(let j=0;j<4;j++)button(0,1.401-j*.067,.148+j*.009,.008)
  line([[.059,1.363,.145],[.099,1.357,.135],[.153,1.356,.107]],.006)
 }
 // Combed relief follows the skull in head-local coordinates.
 const head=new T.Group();head.position.copy(rest[2]);head.quaternion.copy(rot[2]);cast.add(head)
 const cap=new T.SphereGeometry(1,48,28,0,Math.PI*2,0,2.19),p=cap.attributes.position
 for(let j=0;j<p.count;j++){
  const a=p.getX(j),b=p.getY(j),c=p.getZ(j),r=.103+.003*Math.sin(48*a+11*c+5*b)
  p.setXYZ(j,a*r*.967,b*r+.114+.019*c-.006*a,c*r*1.12+(woman?-.016:.001))
 }
 cap.computeVertexNormals();head.add(new T.Mesh(cap,metal))
 if(woman)head.add(new T.Mesh(new T.SphereGeometry(.074,28,16).translate(0,.087,-.123),metal))
 // Fine, non-repeating pits in the cast metal, in object space.
 metal.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 foundry;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfoundry=position;')
  shader.fragmentShader='varying vec3 foundry;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 grain=fract(sin(floor(foundry*610.0)*mat3(12.1,18.2,21.7,11.3,5.7,19.4,28.9,17.2,13.7))*43758.5)-.5;
   normal=normalize(normal+grain*.056);
   diffuseColor.rgb*=1.+grain.x*.14;`)
 }
 edge.onBeforeCompile=metal.onBeforeCompile
 const bronze=metal.clone();bronze.onBeforeCompile=metal.onBeforeCompile;bronze.vertexColors=true
 const colors=[]
 for(let j=0;j<pos.count;j++){
  const a=pos.getX(j),b=pos.getY(j),c=pos.getZ(j)
  const patina=.79+.14*Math.sin(83*a+29*b)*Math.cos(114*c)+.16*Math.sin(520*a+921*b)+.21*g.attributes.normal.getY(j)
  colors.push(patina,patina,patina)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 cast.add(new T.Mesh(g,bronze))
 for(const part of parts)cast.add(new T.Mesh(part,edge))
 cast.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true})
}
