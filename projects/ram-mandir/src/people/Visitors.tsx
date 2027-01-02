import * as T from 'three'
import {useEffect,useMemo} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import {timeAt,times,offeringSeconds,offeringPhase} from '../camera/tour'
import {chain,type Rig} from '../../../../shared/people'
import male from './Male_Adult_09.json'
import elder from './Male_Adult_15.json'
import alternate from './Female_Adult_04.json'
import female from './Female_Adult_08.json'

const V=T.Vector3
const tau=2*Math.PI
const palette=[0xf2dcbe,0xe3ae3a,0xc9482c,0x814053,0x42697d,0xe9e3d2,0x9b2738,0xea7224,0x24796d,0x6b4678,0xd9be8d,0xefede5]

// Retarget the studio's Rocketbox skeleton to a walking cycle. Bake the
// weighted vertices once per phase and share them across the entire queue.
function pose(rig:Rig,phase:number,praying:boolean,offering=false,reach=new V()){
 const rest=Object.values(rig.joints).map(v=>new V().fromArray(v))
 const bones=rest.map(v=>{
  const bone=new T.Bone()
  bone.position.copy(v)
  return bone
 })
 const hip=new V(.014*Math.sin(phase*tau),-.03-.013*Math.cos(phase*tau*2),0)
 for(let i=0;i<3;i++)bones[i].position.add(hip)
 bones[1].rotation.y=.075*Math.cos(phase*tau)
 for(let j=0;j<2;j++){
  const s=j?-1:1,i=3+j*6,u=(phase+j*.5)%1
  const toe=1.12*(.25-u+T.MathUtils.smoothstep(u,.5,1))
  const lift=u<.5?0:.105*Math.sin((u-.5)*tau)**2
  const foot=new V(.094*s,rest[i+5].y+lift,toe-.026)
  chain(bones,rest,i+3,rest[i+3].clone().add(hip),foot,new V(s*.045,0,1))
  bones[i+5].rotation.y=s*.092
  const shoulder=rest[i].clone().add(hip)
  const wrist=offering?new V(s*.124,1.231,.408).add(reach):praying?new V(s*.048,shoulder.y-.126,.25):new V(.237*s,shoulder.y-.44,.036-s*.152*Math.cos(phase*tau))
  chain(bones,rest,i,shoulder,wrist,praying?new V((offering?.29:.4)*s,-1,-.2):new V(.18*s,0,-1))
  bones[i+2].quaternion.copy(bones[i+1].quaternion)
  if(offering)bones[i+2].quaternion.setFromUnitVectors(new V(s*.69,-.68,.25).normalize(),new V(-s*.34,.067,1).normalize())
  else if(praying)bones[i+2].quaternion.setFromUnitVectors(new V(s*.69,-.68,.25).normalize(),new V(-s*.11,1,.03).normalize())
 }
 const matrices=bones.map((bone,i)=>{
  bone.updateMatrix()
  return bone.matrix.clone().multiply(new T.Matrix4().makeTranslation(-rest[i].x,-rest[i].y,-rest[i].z))
 })
 const p=new V(),out=new V(),temp=new V()
 const points=new Float32Array(rig.p.length)
 for(let i=0;i<rig.p.length/3;i++){
  p.fromArray(rig.p,3*i)
  // Taper the heel, soften the arch and lower the forefoot before
  // skinning so each bare foot still follows the ankle through a stride.
  if(p.y<.126){
   const k=1-T.MathUtils.smoothstep(p.y,.075,.126)
   const heel=1-T.MathUtils.smoothstep(p.z,-.04,.088)
   const fore=T.MathUtils.smoothstep(p.z,.01,.138)
   const centre=Math.sign(p.x)*(.117+.19*Math.max(0,p.z))
   p.x+=(centre-p.x)*k*(.11+.28*heel)
   p.y*=1-k*(.17+.36*fore)
   p.z*=1-.12*k*heel
  }
  out.setScalar(0)
  let weight=0
  for(let j=i*4;j<i*4+4;j++){
   if(!rig.w[j])continue
   out.addScaledVector(temp.copy(p).applyMatrix4(matrices[rig.b[j]]),rig.w[j])
   weight+=rig.w[j]
  }
  out.divideScalar(weight||1)
  if(offering&&Math.abs(p.x)>.47&&p.y<1.27){
   // Cup the hands under the rolled thali. Ease from the wrist to the
   // fingertip pads, following the underside of the actual lathe profile.
   const grip=T.MathUtils.smoothstep(Math.abs(p.x),.47,.555)
   const u=out.x-reach.x,v=out.z-reach.z-.492
   const r=Math.hypot(u,v)
   const edge=T.MathUtils.smoothstep(r,.157,.217)
   const surface=1.264+reach.y-.046*.475+.03*edge
   const lift=.009*Math.sin(Math.PI*T.MathUtils.clamp((v+.09)/.2,0,1))
   const d=out.y+lift-surface
   const pad=surface+.5*(d-Math.hypot(d,.003))
   out.y=T.MathUtils.lerp(out.y,pad,grip)
  }
  out.toArray(points,i*3)
 }
 return points
}
function body(rig:Rig, sari:boolean,praying:boolean,shawl:boolean,offering=false){
 const geo=new T.BufferGeometry()
 const rest=pose(rig,.25,praying,offering)
 const indices=rig.i.slice(0,rig.g[1][0]+rig.g[1][1])
 const head=new Set(indices.slice(rig.g[1][0]))
 const skin=new T.Color(0x9e5b39),hair=new T.Color(0x201716),trousers=new T.Color(0x484446)
 const clothing:number[]=[],colors:number[]=[]
 const height=rig.joints.Head[1]
 const centerZ=rig.joints.Head[2]
 const exp=(u:number)=>Math.exp(-u*u)
 for(let i=0;i<rig.p.length/3;i++){
  const x=rig.p[i*3],y=rig.p[i*3+1],z=rig.p[i*3+2]
  const eyeY=y-height-.094,forehead=y-height-.139
  const profile=Math.abs(x)
  const hand=Math.abs(x)>.52&&y<1.28
  const isHair=(sari&&z<-.141&&y>1.285&&Math.abs(x)<.095)||head.has(i)&&(forehead>.019-.026*exp((profile-.062)/.023)+.005*Math.sin(97*x)||z<rig.joints.Head[2]-.013&&y>height-.026||Math.abs(x)>.079&&y>height+.06)
  const face=isHair||head.has(i)||hand||y>height-.078
  const fabric=!face&&(y>.75||sari&&y>.11)
  const base=isHair?hair:face?skin:y<.11?skin:trousers
  const shade=Math.pow(rig.ao[i]/255,1.8)
  const tone=fabric?new T.Color(0xffffff):base.clone()
  if(head.has(i)&&!isHair&&z>centerZ+.068){
   const orbit=exp((profile-.032)/.016)
   const brow=orbit*exp((eyeY-.017+.18*profile)/.005)
   const lash=orbit*exp(eyeY/.004)
   tone.multiplyScalar(1-.63*brow-.72*lash-.19*orbit*exp(eyeY/.015))
   tone.lerp(new T.Color(0x763431),.78*exp(profile/.023)*exp((eyeY+.069)/.007))
   if(!sari&&shawl)tone.lerp(hair,.6*(1-T.MathUtils.smoothstep(eyeY,-.103,-.058)))
   if(sari)tone.lerp(new T.Color(0xb62c14),exp(x/.009)*exp((eyeY-.027)/.008))
  }
  if(isHair)tone.multiplyScalar(.81+.25*Math.cos(347*x+50*y))
  // Contact shading at the sole and the trouser cuff.
  if(y<.11)tone.multiplyScalar(.5+.4*Math.sin(Math.PI*y/.11))
  tone.multiplyScalar(shade).toArray(colors,3*i)
  clothing.push(isHair?-2:fabric?1:face?-1:0)
 }
 // A pleated wrap and border draped over the shoulder. Each ring shares
 // the pelvis sway and opens towards the feet.
 const extra:number[]=[]
 function fabric(count:number,rows:number,point:(u:number,v:number)=>number[],trim=false){
  const start=colors.length/3
  for(let j=0;j<=rows;j++)for(let i=0;i<=count;i++){
   const u=i/count,v=j/rows
   extra.push(...point(u,v))
   const border=trim?i===1||i===count-1||j===1||j===rows-1:j===1
   const fold=trim?.76+.21*Math.sin(20*u+1.4*Math.cos(Math.PI*v)):.81+.16*Math.cos(20*Math.PI*u+v)
   const hem=j===0||j===2||trim&&(i===0||i===count||i===2||i===count-2)
   colors.push(...(border?[.93,.52,.085]:hem?[.48,.29,.16]:[fold,fold*.965,fold*.947]))
   clothing.push(border?3:trim?2:1)
   const a=start+j*(count+1)+i
   if(i<count&&j<rows)indices.push(a,a+1,a+count+1,a+1,a+count+2,a+count+1)
  }
 }
 if(sari){
  fabric(52,15,(u,v)=>{
   const a=tau*u
   const gather=.019*Math.cos(a*18+.6*v)*Math.exp(-5*(1-Math.cos(a)))
   const r=.182+.078*(1-v)+.011*Math.sin(14*a+.72*v)+gather*(1-.65*v)
   return [r*Math.sin(a),.058+.944*v,.021+r*Math.cos(a)*(.95-.13*v)]
  })
  fabric(18,23,(u,v)=>[.18-.316*v+.143*(u-.5),.888+.505*v,.117+.066*Math.sin(Math.PI*(.12+.833*v))+.012*Math.cos(u*29)],true)
 }else{
  fabric(48,16,(u,v)=>{
   const a=tau*u
   const pleat=.012*Math.sin(10*a+v)+.005*Math.sin(17*a-2*v)+(offering?.009*Math.sin(28*a+v*4):0)
   const drape=.014*Math.sin(5*a+v*9)*(1-v)
   return [(.239-.035*v+pleat)*Math.sin(a),.575+.475*v+drape,.005+(.203-.036*v+pleat)*Math.cos(a)]
  })
 }
 // Measure the clothed back after skinning. Each drape column clears the
 // shoulder and follows a relaxed envelope to the hip.
 if(shawl||sari){
  for(const side of (sari?[-1]:[-1,1])){
   const h=sari?1.445:1.509
   const envelope=Array.from({length:17},(_,j)=>{
    const y=.7+j*.05
    let z=-.101
    for(let i=0;i<rest.length;i+=3){
     if(Math.abs(rest[i+1]-y)<.043&&Math.abs(rest[i]-side*.118)<.069)z=Math.min(z,rest[i+2])
    }
    return Math.min(z,y<1.05?-.202:-.119)
   })
   // A draped cloth bridges hollows instead of following every body contour.
   const drape=envelope.map((_,j)=>Math.min(...envelope.map((z,i)=>z+.007*(i-j)**2)))
   for(let pass=0;pass<4;pass++){
    const previous=drape.slice()
    for(let i=1;i<16;i++)drape[i]=Math.min(envelope[i],.25*(previous[i-1]+2*previous[i]+previous[i+1]))
   }
   const shoulder=(u:number,v:number)=>{
    const angle=Math.PI*v
    const fall=1-Math.sin(angle)
    const y=h-(.795+side*.044)*fall-.044*u*u+.017*Math.sin(u*10)*fall
    const t=T.MathUtils.clamp((y-.7)*20,0,14.99),i=Math.floor(t)
    const back=T.MathUtils.lerp(drape[i],drape[i+1],t-i)-.018
    const x=side*(.066+.12*u+fall*.019*Math.sin(3*v+.3)+.009*Math.sin(7*v+side))
    if(offering){
     const trail=v>.5?fall:0
     const width=(u-.5)*(.16+.07*trail)
     const gather=.007*Math.sin(u*29+fall*3)+.005*Math.sin(u*55+fall*8)
     // Gather the front edge inward above the raised upper arm.
     const tuck=Math.exp(-((v-.428)**2)/.0038)
     return [x-side*.027*u*tuck+side*width*.27-side*.076*trail+.026*Math.sin(8*v)*fall,
      y+(.022-.018*u)*(1-fall)**4-.022*u*tuck-.118*fall-.065*u*trail+.019*Math.sin(8*u)*fall,
      -.042+((v>.5?back-.019:.173-.035*tuck)+.042)*Math.tanh(3.08*Math.abs(Math.cos(angle)))+gather]
    }
    const pleat=.008*Math.sin(u*20+fall*1.4)+.006*Math.sin(u*7)+.003*Math.cos(38*u+6*v)
    const z=v>.5?back:.191
    return [x,y,-.042+(z+.042)*Math.tanh(3.4*Math.abs(Math.cos(angle)))+pleat]
   }
   fabric(offering?42:16,offering?58:40,shoulder,true)
   // Knotted fringe follows the curved end of each woven stole.
   for(const v of [0,1])for(let i=0;i<14;i++){
    const [x,y,z]=shoulder((i+.5)/14,v)
    const start=colors.length/3
    for(let j=0;j<=3;j++){
     const a=j*tau/3
     extra.push(x+.003*Math.cos(a),y+.002,z+.003*Math.sin(a),
      x+.004*side+.002*Math.cos(a),y-.035-.009*Math.sin(i*5),z+.002*Math.sin(a))
     colors.push(.91,.68,.29,.68,.42,.19)
     clothing.push(3,3)
     const k=start+j*2
     if(j<3)indices.push(k,k+1,k+2,k+1,k+3,k+2)
    }
   }
  }
 }
 // A tied bun or a short textured hairline follows the skull. The ears,
 // bangles and necklace move with the same pose as the standing rig.
 function detail(x:number,y:number,z:number,rx:number,ry:number,rz:number,c:number,part=0){
  const base=colors.length/3
  const color=new T.Color(c)
  for(let j=0;j<=6;j++)for(let k=0;k<=10;k++){
   const a=k*tau/10,b=Math.PI*j/6
   const r=Math.sin(b)
   extra.push(x+rx*r*Math.cos(a),y+ry*Math.cos(b),z+rz*r*Math.sin(a))
   const shade=.83+.16*Math.cos(b)
   colors.push(color.r*shade,color.g*shade,color.b*shade)
   clothing.push(part)
   const v=base+j*11+k
   if(j<6&&k<10)indices.push(v,v+1,v+11,v+1,v+12,v+11)
  }
 }
 if(!sari){
  // Swept hair with a lower hairline at the nape and small ridges at the part.
  const first=colors.length/3
  for(let i=0;i<=32;i++)for(let j=0;j<=11;j++){
   const a=tau*i/32,v=j/11
   const polar=v*(1.52-.59*Math.cos(a)+.045*Math.sin(a*7))
   const wave=.0035*Math.cos(14*a+5*v)
   const r=Math.sin(polar)*(.098+wave)
   extra.push(.014+r*Math.sin(a)-.014*(1-v),height+.094+.115*Math.cos(polar)+wave,centerZ+r*1.25*Math.cos(a))
   const tone=.012+.016*(1-v)+wave*2
   colors.push(tone,tone*.82,tone*.77)
   clothing.push(-2)
   const n=first+i*12+j
   if(i<32&&j<11)indices.push(n,n+12,n+1,n+1,n+12,n+13)
  }
 }
 if(sari){
  // The sari pallu passes over the crown and settles on the shoulders.
  if(shawl){
   fabric(42,22,(u,v)=>{
    const a=(u-.5)*(4.32+.38*v)
    const polar=Math.min(1,v*2.5)*Math.PI/2
    const fall=Math.max(0,(v-.4)/.6)
    const ripple=(.012*Math.cos(12*a+3*v)+.006*Math.cos(7*a-6*v))*fall
    const radius=Math.sin(polar)*(.123+fall*fall*.119+ripple)
    return [.014+radius*Math.sin(a),height+.06+.152*Math.cos(polar)-fall*(.32+.084*Math.cos(a))+.015*fall*Math.sin(5*a),
     centerZ-radius*Math.cos(a)*(1.22-.33*fall)+.01]
   },true)
  }
  if(!shawl){
   // Wreath of jasmine around a tied bun.
   for(let j=0;j<=10;j++){
    const a=j*.34-.18
    detail(.014+.061*Math.cos(a),height+.014-.057*Math.sin(a),centerZ-.124,.012,.011,.011,j%4?0xffefd7:0xb93a1a)
   }
  }
  if(!shawl)detail(.014,height+.018,centerZ-.09,.061,.061,.054,0x1b1412,-2)
  for(const side of [-1,1]){
   detail(.014+side*.076,height+.012,centerZ+.039,.009,.015,.009,0xf4b74e)
   detail(.014+side*.076,height-.002,centerZ+.039,.006,.009,.006,0xa12418)
  }
 }
 if(praying&&!offering){
  for(const side of [-1,1])for(let j=0;j<12;j++){
   const a=tau*j/12
   detail(side*.053+.037*Math.cos(a),height-.29,.245+.029*Math.sin(a),.006,.007,.006,j%2?0xf6be62:0x85411d)
  }
 }
 function complete(points:Float32Array){return new T.Float32BufferAttribute([...points,...extra],3)}
 geo.setIndex(indices)
 geo.setAttribute('position',complete(rest))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('cloth',new T.Float32BufferAttribute(clothing,1))
 if(!praying)geo.setAttribute('folded',complete(pose(rig,.25,true)))
 if(!praying)for(let i=0;i<4;i++)geo.setAttribute('stride'+i,complete(pose(rig,i/4,false)))
 geo.computeVertexNormals()
 return geo
}

type Visitor={x:number,y:number,z:number,heading:number,travel:number}
// Two straight lanes joined by tangent semicircles. A walker's feet and
// contact shadow share the same continuous transform.
const pathGLSL=`
 vec3 lane(vec3 p,float side,float start,float time){
  if(side==0.)return p;
  float r=.74,arc=3.14159265*r,len=19.4;
  if(abs(side)>1.5){
   bool aisle=abs(side)>2.5;
   side=sign(side);
   len=aisle?15.5:18.;
   r=aisle?.44:.55;
   arc=3.14159265*r;
  }
  float s=mod(time*.8512+start,2.*(len+arc));
  float a=clamp((s-len)/r,0.,3.14159265)+clamp((s-2.*len-arc)/r,0.,3.14159265);
  float c=cos(a),b=sin(a)*side;
  p.xz=mat2(c,-b,b,c)*p.xz;
  p.x+=side*r*c;
  p.z+=min(s,len)-clamp(s-len-arc,0.,len)+r*sin(a)-start*.5;
  return p;
 }
`
// Collapse vertices sharing a small cell for the far queue. Preserve
// the original indexed mesh for visitors along the camera route.
function distant(geo:T.BufferGeometry,detail=16){
 const cells=new Map<number,number>()
 const position=geo.attributes.position
 const vertex=Array.from({length:position.count},(_,i)=>{
  const key=Math.round(position.getX(i)*detail)+128*Math.round(position.getZ(i)*detail)+16384*Math.round(position.getY(i)*detail)
  if(!cells.has(key))cells.set(key,i)
  return cells.get(key)!
 })
 const indices:number[]=[],ids=new Map<number,number>()
 const used:number[]=[]
 function take(i:number){
  if(!ids.has(i)){ids.set(i,used.length);used.push(i)}
  return ids.get(i)!
 }
 const original=geo.index!.array
 for(let i=0;i<original.length;i+=3){
  const a=vertex[original[i]],b=vertex[original[i+1]],c=vertex[original[i+2]]
  if(a!==b&&b!==c&&a!==c)indices.push(take(a),take(b),take(c))
 }
 // Preserve per-instance timing and colour. Compact all skin, cloth and
 // walk-cycle attributes together so each index reads adjacent vertices.
 for(const [name,attr] of Object.entries(geo.attributes)){
  if(attr instanceof T.InstancedBufferAttribute||name==='normal')continue
  const compact=new T.BufferAttribute(new Float32Array(used.length*attr.itemSize),attr.itemSize)
  used.forEach((original,i)=>compact.copyAt(i,attr as T.BufferAttribute,original))
  geo.setAttribute(name,compact)
 }
 geo.deleteAttribute("normal")
 geo.setIndex(indices)
 geo.computeVertexNormals()
}
function crowd(){
 const root=new T.Group()
 root.name='visitors'
 const clock={value:0}
 let seed=115
 function random(){seed=Math.imul(seed,16807)>>>0;return seed/4294967296}
 const cullers:((frustum:T.Frustum)=>void)[]=[]
 const batches:Visitor[][]=Array.from({length:30},()=>[])
 function add(x:number,y:number,z:number,heading:number,travel=0){
  const kind=(random()<.47?1:0)+(travel===0&&random()<.62?2:0)
  batches[kind+(y>5?4:travel||y>.1?0:8)+(random()<.45?12:0)].push({x,y,z,heading,travel})
 }
 for(const side of [-1,1]){
  for(let row=0;row<4;row++)for(let k=0;k<17;k++){
   add(side*(6+row*1.17+random()*.54),.007,13.4+k*1.42+random()*.6,Math.PI+side*(.18+random()*.51))
  }
  for(let j=0;j<22;j++)add(side*(12+random()*16),.008,3+random()*9,Math.PI+side*.87)
  for(let i=0;i<5;i++)add(side*4.5,.006,33-i*4.35,Math.PI,1)
  for(const step of [2,8,15,23,29])add(side*(4.26+random()),(step+1)*.16,11.02-step*.35,Math.PI+side*.18)
  for(const z of [-4.2,-7.6,-11.6,-16.5,-20.2,-26.8]){
   add(side*(2.49+random()*.13),5.14,z+(side>0?.47:-.33)*Math.sin(z),Math.PI+side*(.39+.23*Math.cos(z*3)))
  }
  for(let j=0;j<6;j++)add(side*(9.7+random()*.6),5.14,-2-j*4.28,Math.PI+side*.5)
  for(let j=0;j<3;j++)add(side*8.16,5.14,-4-j*6.56,Math.PI,2)
  // People pause in small groups along the sides, leaving the camera lane free.
  for(const z of [-8.8,-13.2,-16.9,-21.7,-24.8]){
   add(side*(4.45+.31*random()),5.14,z,Math.PI+side*(.47+random()*.57))
   add(side*5.34,5.14,z-.49,Math.PI+side*(.38+random()*.59))
  }
  for(let j=0;j<8;j++)add(side*(23.8+random()*7),0,-4-j*2.8,Math.PI+side*1.68)
 }
 // Loose queues, with transverse walking aisles and a clear centre approach.
 let queueSeed=17
 function jitter(){queueSeed=(Math.imul(queueSeed,1664525)+1013904223)>>>0;return queueSeed/4294967296}
 for(const side of [-1,1]){
  for(let row=0;row<12;row++)for(let i=0;i<22;i++){
   if(i===9||i===16||row===6||jitter()<.12)continue
   const x=side*(12.64+row*1.19+.42*jitter())
   const z=10.54+i*1.26+.47*jitter()
   const kind=Math.floor(jitter()*4)+(jitter()<.5?8:20)
   batches[kind].push({x,y:.007,z,heading:Math.PI+Math.atan2(x,z)+.38*(jitter()-.5),travel:0})
  }
  for(let i=0;i<36;i++){
   const x=side*(21.4+3.2*jitter()),z=-1-i*1.58
   if(z< -26&&z> -35)continue
   batches[8+i%4].push({x,y:.007,z,heading:Math.PI+side*.39,travel:0})
  }
 }
 // Offset the returning pair by half a circuit. Their outer lane clears
 // the people at prayer and the turn finishes before the Gudh Mandap pan.
 for(const side of [-1,1]){
  const phase=side<0?6.8:13.94
  for(let i=0;i<2;i++){
   const start=phase+i*(15.5+Math.PI*.44)
   batches[(side<0?4:16)+i].push({x:side*1.52,y:5.14,z:-4-start/2,heading:Math.PI,travel:3})
  }
 }
 // Family groups, queues along the outer walk and rear parikrama.
 // Reject overlapping feet and reserve the stair, camera and lamp lanes.
 const occupied=batches.flat().filter(p=>p.y<.1)
 function gather(n:number,left:number,right:number,back:number,front:number,side:number){
  let x=0,z=0,accepted=0
  for(let i=0;i<n*60&&accepted<n;i++){
   if(i%6===0){x=left+(right-left)*jitter();z=back+(front-back)*jitter()}
   const px=side*(x+(jitter()-.5)*3.58),pz=z+(jitter()-.5)*3.61
   if(pz>0&&Math.abs(px)<5.82&&pz<42||Math.abs(px)>63||Math.abs(px)<1.96&&pz>0||pz< -71||pz>53)continue
   if(px< -18&&pz> -34.55&&pz< -25.45||Math.abs(pz+48.8)<1.8)continue
   if(Math.abs(px)<19&&pz<1&&pz> -58.8||Math.abs(px)<10&&pz>0&&pz<12)continue
   if(Math.abs(px)>3.24&&Math.abs(px)<5.75&&pz>11&&pz<35)continue
   if(occupied.some(v=>(v.x-px)**2+(v.z-pz)**2<.76**2))continue
   const heading=Math.atan2(-px,-21-pz)+(jitter()-.5)*1.85
   const person={x:px,y:.008,z:pz,heading,travel:0}
   occupied.push(person)
   const close=Math.abs(px)<11||px< -30&&Math.abs(pz+30)<8
   batches[(close?8:24)+Math.floor(4*jitter())].push(person)
   accepted++
  }
  if(accepted<n)throw new Error('Insufficient space on the outer walk')
 }
 for(const side of [-1,1]){
  gather(216,27,60,3,49,side)
  gather(196,22,41,-58,-1,side)
  gather(126,43,60,-58,0,side)
  gather(144,1,54,-69,-61,side)
  gather(101,3,25,39,51,side)
  gather(34,10.65,12.23,13,37,side)
 }
 // A pair of processions alongside the plinth. Offset both return lanes
 // by half a loop in local space, as in the inner aisle.
 for(const side of [-1,1])for(let i=0;i<11;i++){
  const start=(i+.36*Math.sin(i*3.7+side))*(36+1.1*Math.PI)/11
  batches[28+i%2].push({x:side*19.96,y:.008,z:-4-start/2,heading:Math.PI,travel:2})
 }
 root.userData.population=batches.reduce((n,group)=>n+group.length,0)
 batches.forEach((visitors,index)=>{
  if(!visitors.length)return
  const walking=visitors.some(v=>v.travel!==0)
  const variant=index>=12
  const rig=variant?(index%2?alternate:elder):(index%2?female:male)
  const geo=body(rig as unknown as Rig,index%2===1,index%4>=2,variant)
  const outer=index>=24||index%12>=8
  if(index>=24)distant(geo,6)
  else if(index%12>=8)distant(geo,9)
  else if(index%12<4)distant(geo,24)
  const mat=new T.MeshStandardMaterial({roughness:.84,vertexColors:true,side:T.DoubleSide})
  const gesture=!!geo.getAttribute('folded')
  mat.customProgramCacheKey=()=>walking?'procession':gesture?'greeting':'devotion'
  mat.onBeforeCompile=shader=>{
   shader.uniforms.seconds=clock
   shader.vertexShader=`
   uniform float seconds;
   ${pathGLSL}
   varying float dye; varying vec3 clothSpace;
   varying float weave;
   attribute float cloth;
   attribute vec3 fabricTone;
   attribute vec3 timing;
   ${gesture?'attribute vec3 folded;':''}
   ${walking?'attribute vec3 stride0,stride1,stride2,stride3;':''}
   `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
    #include <beginnormal_vertex>
    ${walking?`
    if(timing.y!=0.){
     // Rotate the clothing normals through the same turn as the feet.
     objectNormal=lane(objectNormal,timing.y,timing.z,seconds)-lane(vec3(0.),timing.y,timing.z,seconds);
    }`:''}
   `).replace('#include <color_vertex>',`
    #include <color_vertex>
    clothSpace=position; dye=fract(timing.x*.927);
    weave=clamp(cloth,0.,2.);
    vec3 accent=mix(vec3(.95,.54,.17),vec3(.9,.78,.5),fract(timing.x*.33));
    if(dye>.68)accent=mix(vec3(.43,.035,.018),vec3(.89,.22,.024),fract(timing.x*.45));
    if(dye<.21)accent=mix(vec3(.018,.15,.18),vec3(.064,.26,.13),fract(timing.x*.72));
    if(cloth>2.5)vColor.rgb*=vec3(1.,.89,.65);
    else if(cloth>1.5)vColor.rgb*=mix(accent,fabricTone,mix(.12,.75,step(.65,fract(timing.x*.37))));
    else if(cloth>0.)vColor.rgb*=fabricTone;
    else if(cloth< -1.5){
     float grey=smoothstep(.69,1.,fract(timing.x*.21));
     vColor.rgb=mix(vColor.rgb,vec3(.41,.38,.34),grey*.87);
    }
    else if(cloth<0.)vColor.rgb*=.68+.82*fract(timing.x*.756);
   `).replace('#include <begin_vertex>',`
    vec3 transformed=position;
    float t=seconds+timing.x;
    ${walking?`
    if(timing.y!=0.){
     float phase=fract(t*.76)*4.;
     vec3 a=phase<1.?stride0:phase<2.?stride1:phase<3.?stride2:stride3;
     vec3 b=phase<1.?stride1:phase<2.?stride2:phase<3.?stride3:stride0;
     vec3 prev=phase<1.?stride3:phase<2.?stride0:phase<3.?stride1:stride2;
     vec3 next=phase<1.?stride2:phase<2.?stride3:phase<3.?stride0:stride1;
     float u=fract(phase);
     transformed=mix(a,b,u*u*(3.-2.*u))+.5*u*(1.-u)*((1.-u)*(b-prev)-u*(next-a));
     if(cloth>0.)transformed.z+=.046*cos(t*4.775-position.x*7.)*(1.-smoothstep(.18,.94,position.y));

    }`:''}
    // Keep the trouser mesh within the hem of the overhanging kurta.
    if(cloth==0.&&position.y>.57&&position.y<.95)transformed.z*=.86;
    float idle=1.-min(abs(timing.y),1.);
    float pace=.8+.43*fract(timing.x);
    float nod=idle*(.018+.21*pow(.5+.5*sin(.48*t*pace),7.));
    float stance=idle*(fract(timing.x*.43)-.5);
    transformed.x+=stance*.089*smoothstep(.11,1.25,position.y);
    transformed.z+=idle*.012*sin(.78*t)*smoothstep(.15,1.35,position.y);
    ${gesture?`
    float joinHands=idle*smoothstep(.36,.86,sin(.49*t*pace))*step(.37,fract(timing.x*.29));
    vec3 delta=folded-position;
    transformed+=joinHands*delta;
    transformed.z+=.45*joinHands*(1.-joinHands)*min(1.,length(delta)*3.);
    nod+=.1*joinHands;
    `:''}
    // Shift weight over the planted leg and let the shoulders follow.
    float shift=idle*sin(.47*t*pace)*.022;
    transformed.x+=shift*smoothstep(.22,1.05,position.y);
    transformed.y-=shift*position.x*1.35*smoothstep(.92,1.45,position.y);
    float lean=nod*smoothstep(.82,1.42,position.y);
    transformed.yz=mat2(cos(lean),sin(lean),-sin(lean),cos(lean))*(transformed.yz-vec2(.87,0.))+vec2(.87,0.);
    float talk=idle*step(.74,fract(timing.x*.92))*smoothstep(.32,.83,cos(.41*t*pace));
    float skull=smoothstep(1.43,1.62,position.y);
    float age=fract(.21*timing.x);
    transformed.y-=.026*skull*smoothstep(.75,1.,age);
    transformed.x*=1.+.13*(fract(timing.x*.69)-.5)*smoothstep(.79,1.17,position.y)*(1.-skull);
    transformed.x*=1.+skull*.13*(dye-.5);
    transformed.z*=1.+skull*.16*(fract(timing.x*.73)-.5);
    // Change the lower face independently of the brow. Use the same
    // head proportions when turning or bowing, with no per-frame noise.
    // Slightly different temple widths and chin depths across each group.
    float cranial=smoothstep(1.51,1.68,position.y);
    transformed.x+=cranial*(position.x-.014)*.088*(fract(timing.x*.832)-.5);
    transformed.z+=cranial*.014*(fract(timing.x*.281)-.5);
    float jaw=skull*(1.-smoothstep(1.61,1.71,position.y));
    float cheek=fract(timing.x*.397)-.5;
    transformed.x+=jaw*.19*cheek*(position.x-.014);
    transformed.z+=jaw*.012*(fract(timing.x*.64)-.5);
    float turn=(talk*.36*sign(stance)+.18*sin(.63*t*pace)+.11*sin(.37*t)+.12*idle*sin(timing.x))*smoothstep(1.41,1.6,position.y);
    if(cloth>0.){
     float hem=1.-smoothstep(.08,1.05,position.y);
     float pleats=sin(position.x*86.+position.z*52.+dye*12.+position.y*4.6);
     transformed.z+=.009*pleats*hem*sign(position.z);
     transformed.y+=hem*.012*sin(position.x*18.+dye*6.);
     if(cloth>1.5){
      transformed.x+=.025*(dye-.5)*sin(5.*position.y);
      transformed.y-=(.047+.028*sin(t*.63))*dye*hem;
     }
     transformed.x+=hem*.012*sin(t*2.17+position.y*8.+position.z*9.);
     transformed.z+=hem*.012*sin(t*1.52+position.x*6.);
    }
    if(cloth>1.5)transformed.z+=.024*sin(3.*t+position.x*8.)*(1.-smoothstep(.68,1.21,position.y));
    transformed.xz=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*transformed.xz;
    transformed.x+=(.013*sin(.91*t)+.018*idle*sin(.59*t*pace))*smoothstep(.5,1.8,position.y);
    transformed=lane(transformed,timing.y,timing.z,seconds);
    // Lift both feet over the raised marble inlay. Use the same plane
    // in the mirrored view so the reflected step meets the stone.
    vec3 floorPoint=(instanceMatrix*vec4(transformed,1.)).xyz;
    if(instanceMatrix[3].y>5.){
     float radius=min(length(floorPoint.xz-vec2(0.,-19.)),length(floorPoint.xz-vec2(0.,-28.8))/.67);
     transformed.y+=.026*(1.-smoothstep(3.13,3.48,radius))/instanceMatrix[1].y;
    }
    transformed.y+=.005*cos(1.9*t)*smoothstep(.88,1.42,position.y);
   `)
   shader.fragmentShader='varying float dye; varying vec3 clothSpace; varying float weave;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 loom=vec2(clothSpace.x+clothSpace.z*.74,clothSpace.y);
    vec2 uv=loom*vec2(12.,16.)*(.73+.57*dye);
    float visible=1.-smoothstep(.18,.7,length(fwidth(uv)));
    float seam=1.-smoothstep(.002,.008,abs(clothSpace.y-.615));
    float thread=sin(loom.x*218.)*sin(loom.y*245.);
    vec2 tile=abs(fract(uv)-.5);
    float motif=1.-smoothstep(.035,.095,abs(tile.x+tile.y-.24));
    // Strands and scalloped floral embroidery at the edges of the wrap.
    vec2 local=fract(uv)-.5;
    float scallop=.22+.045*cos(6.*atan(local.y,local.x+.00001));
    float petals=1.-smoothstep(.02,.08,abs(length(local)-scallop));
    float spine=sin(loom.x*112.+sin(loom.y*36.));
    motif=mix(motif,petals,step(.46,dye));
    motif=mix(motif,smoothstep(.89,.98,spine),step(.82,dye));
    motif*=smoothstep(.14,.31,dye);
    float edge=abs(clothSpace.y-.648);
    float piping=(1.-smoothstep(.002,.006,abs(edge-.018)))*step(.5,dye);
    motif=max(motif,piping);
    float fabric=smoothstep(.1,.9,weave);
    float brocade=smoothstep(1.1,1.8,weave);
    float relief=sin(loom.x*87.+loom.y*3.+1.3*sin(loom.y*9.));
    // Bias folds downwards at the waist, with narrow diagonal creases.
    float waist=1.-smoothstep(.01,.22,abs(clothSpace.y-.99));
    float wrinkle=sin(loom.y*98.+sin(loom.x*19.)*1.6+loom.x*14.);
    // Hem borders and a second fine woven line.
    float band=abs(clothSpace.y-(clothSpace.y<.41?.146:.663));
    float border=1.-smoothstep(.004,.009,abs(band-.014));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.402,.084),.39*border*visible*fabric);
    diffuseColor.rgb*=1.+.115*waist*wrinkle*fabric*visible;
    diffuseColor.rgb*=1.+fabric*(.065*relief-.36*seam)*visible;
    diffuseColor.rgb*=1.+fabric*(.048*sin(loom.x*114.+loom.y*2.)+.09*thread*visible);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.51,.132),(.155*fabric+.46*brocade)*motif*visible);
   `)
  }
  // The outer queues never enter the close-up camera lane. Keep the
  // same geometry for the entire walk and light them with diffuse colour.
  const queue=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  queue.onBeforeCompile=shader=>{
   shader.uniforms.seconds=clock
   shader.vertexShader=`
    attribute vec3 timing, fabricTone;
    attribute float cloth;
    uniform float seconds;
   `+shader.vertexShader.replace('#include <color_vertex>',`
    #include <color_vertex>
    if(cloth>2.5)vColor.rgb*=vec3(1.,.89,.65);
    else if(cloth>1.5)vColor.rgb*=mix(fabricTone,vec3(.92,.46,.1),.39);
    else if(cloth>0.)vColor.rgb*=fabricTone;
    else if(cloth< -1.5)vColor.rgb=mix(vColor.rgb,vec3(.4,.35,.31),smoothstep(.76,1.,fract(timing.x*.21)));
    else if(cloth<0.)vColor.rgb*=.68+.82*fract(timing.x*.756);
   `).replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float sway=sin(timing.x+.76*seconds);
    transformed.x+=.022*sway*max(0.,position.y-.43);
    transformed.z+=.044*smoothstep(.9,1.65,position.y)*sin(.54*seconds+timing.x*1.4);
   `)
  }
  const mesh=new T.InstancedMesh<T.BufferGeometry,T.Material>(geo,outer&&!walking?queue:mat,visitors.length)
  const tones:number[]=[],timing:number[]=[]
  const pose=new T.Object3D()
  visitors.forEach(({x,y,z,heading,travel},i)=>{
   const family=index>=24 && travel===0
   const young=family && (i+index)%9===0
   const scale=travel?1:young?.65+.14*random():.851+.242*random()
   pose.position.set(x,y,z)
   pose.scale.set(travel?1:scale*(.89+.235*random()),scale,scale*(1+.095*Math.sin(3.52*i+index)))
   pose.rotation.y=heading+(travel?0:(family?.59:.179)*Math.sin(i*11+index))
   pose.updateMatrix()
   mesh.setMatrixAt(i,pose.matrix)
   const tint=new T.Color(palette[Math.floor(random()*palette.length)])
   tint.offsetHSL(.028*Math.sin(i*14.9+index),-.055,.055*Math.cos(i*2.22))
   tones.push(...tint.toArray())
   timing.push(71*random(),travel*Math.sign(x),travel?((travel>=2?-4:33)-z)*2:0)
  })
  geo.setAttribute('fabricTone',new T.InstancedBufferAttribute(new Float32Array(tones),3))
  geo.setAttribute('timing',new T.InstancedBufferAttribute(new Float32Array(timing),3))
  const contact=new T.CircleGeometry(1,16)
  contact.rotateX(-Math.PI/2)
  contact.setAttribute('timing',geo.getAttribute('timing'))
  const shadow=new T.ShaderMaterial({
   uniforms:{seconds:clock},transparent:true,depthWrite:false,
   vertexShader:`
    uniform float seconds;
   ${pathGLSL}
    attribute vec3 timing;
    varying float radius;
    void main(){
     vec3 p=position*vec3(.392,1.,.437);
     radius=length(position.xz);
     p.y=.066;
     p=lane(p,timing.y,timing.z,seconds);
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    varying float radius;
    void main(){gl_FragColor=vec4(.09,.047,.035,.52*(1.-smoothstep(.08,1.,radius)));}
   `
  })
  const region=index<28&&index%12>=4 && index%12<8?'hall':'court'
  const shade=new T.InstancedMesh(contact,shadow,visitors.length)
  shade.instanceMatrix=mesh.instanceMatrix
  if(visitors.some(v=>v.travel)){
   mesh.boundingSphere=index>=28?new T.Sphere(new V(0,1,-22),30):region==='hall'?new T.Sphere(new V(0,6,-22),25):new T.Sphere(new V(0,1,17),22)
   shade.boundingSphere=mesh.boundingSphere
  }
  mesh.userData.region=shade.userData.region=region
  root.add(shade)
  mesh.castShadow=!walking
  if(region==='hall'){
   // Only a silhouette is resolved in the blurred reflection.
   const coarse=geo.clone()
   distant(coarse,10)
   const reflected=new T.InstancedMesh(coarse,mat,visitors.length)
   reflected.instanceMatrix=mesh.instanceMatrix
   reflected.layers.set(1)
   reflected.userData.region=region
   if(mesh.boundingSphere)reflected.boundingSphere=mesh.boundingSphere
   root.add(reflected)
  }
  // The mirrored floor and contact shadows retain their complete batches.
  // Compact the direct pass only when somebody crosses a frustum plane.
  const bounds=visitors.map(({x,y,z,travel})=>travel?null:new T.Sphere(new V(x,y+.95,z),1.24))
  const source=mesh.instanceMatrix
  mesh.instanceMatrix=new T.InstancedBufferAttribute(source.array.slice(),16)
  if(!mesh.boundingSphere)mesh.computeBoundingSphere()
  const active=visitors.map((_,i)=>i)
  const fabric=geo.getAttribute('fabricTone') as T.InstancedBufferAttribute
  const phase=geo.getAttribute('timing') as T.InstancedBufferAttribute
  contact.setAttribute('timing',phase.clone())
  cullers.push(frustum=>{
   if(!mesh.visible)return
   let count=0,changed=false
   for(let i=0;i<bounds.length;i++){
    const bound=bounds[i]
    if(bound&&!frustum.intersectsSphere(bound))continue
    if(active[count]!==i){
     active[count]=i
     mesh.instanceMatrix.copyAt(count,source,i)
     fabric.setXYZ(count,tones[i*3],tones[i*3+1],tones[i*3+2])
     phase.setXYZ(count,timing[i*3],timing[i*3+1],timing[i*3+2])
     changed=true
    }
    count++
   }
   mesh.count=count
   if(changed){
    mesh.instanceMatrix.needsUpdate=true
    fabric.needsUpdate=true
    phase.needsUpdate=true
   }
  })
  mesh.receiveShadow=true
  root.add(mesh)
 })
 const frustum=new T.Frustum(),viewProjection=new T.Matrix4()
 function trim(camera:T.Camera){
  camera.updateMatrixWorld()
  viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(viewProjection)
  for(const select of cullers)select(frustum)
 }
 root.userData.trim=trim
 root.userData.animate=(seconds:number)=>{
  const scene=root.parent
  if(!scene)return
  const flag=scene.getObjectByName('dhwaja') as T.Mesh | undefined
  if(flag){
   const pos=flag.geometry.attributes.position
   for(let i=0;i<pos.count;i++){
    const u=flag.geometry.attributes.uv.getX(i)
    const v=flag.geometry.attributes.uv.getY(i)-.5
    const wave=10*u-seconds*3+v*2
    pos.setY(i,6.9*(.87+.23*v*(1-u)-u*.047)-.17*Math.sin(Math.PI*u)+.115*u*Math.sin(wave))
    pos.setZ(i,u*(.38*Math.sin(wave)+.116*Math.cos(20*u-seconds*5)))
   }
   pos.needsUpdate=true
   flag.geometry.computeVertexNormals()
  }
  clock.value=seconds
 }
 return {root,clock,trim}
}
export function Visitors(){
 const visitors=useMemo(crowd,[])
 const invalidate=useThree(state=>state.invalidate)
 const surface=useThree(state=>state.gl.domElement)
 const reduced=useMemo(()=>window.matchMedia('(prefers-reduced-motion: reduce)'),[])
 useEffect(()=>{
  // Camera input and guided travel already request every display frame.
  // A slower independent tick only keeps the procession alive at rest.
  const id=window.setInterval(()=>{
   if(document.hidden||reduced.matches||surface.dataset.moving||!visitors.root.children.some(o=>o.visible))return
   invalidate()
  },1000/30)
  return ()=>window.clearInterval(id)
 },[invalidate,reduced,visitors,surface])
 useFrame(({clock,scene,camera})=>{
  visitors.trim(camera)
  if(reduced.matches)return
  visitors.root.userData.animate(clock.elapsedTime)
 })
 return <primitive object={visitors.root}/>
}

// The officiant and the brass thali share a local frame. Bake the arm
// poses with the same two-bone solver as the visitors, keeping each
// elbow free to bend as the tray rises. Blend only the moving vertices.
export function pujari(tray:T.Group){
 const root=new T.Group()
 root.name='Pujari'
 root.position.set(-.992,5.14,-36.61)
 root.rotation.y=2.39
 const rig=elder as unknown as Rig
 const geo=body(rig,false,true,true,true)
 const {color,cloth,position,normal}=geo.attributes
 const moving:number[]=[]
 for(let i=0;i<position.count;i++){
  const c=cloth.getX(i),y=position.getY(i)
  const tint=new T.Color(c===1?0xff8621:c===2?0xc82c12:c>2?0xffcf76:0xffffff)
  if(c>0)color.setXYZ(i,color.getX(i)*tint.r,color.getY(i)*tint.g,color.getZ(i)*tint.b)
  if(i<rig.p.length/3){
   const lateral=Math.abs(rig.p[3*i])
   if(lateral>.115)moving.push(i)
   if(c===1){
    const cuff=T.MathUtils.smoothstep(lateral,.31,.336)
    const crease=.84+.09*Math.cos(87*y+position.getX(i)*17)+.052*Math.cos(44*y-19*position.getZ(i))
    const k=color.getX(i)*crease
    color.setXYZ(i,k*(1-.48*cuff),k*(.312-.175*cuff),k*(.046+.011*cuff))
   }
  }
 }
 const robe=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide})
 robe.onBeforeCompile=shader=>{
  shader.uniforms.plate={value:tray.position}
  shader.vertexShader='attribute float cloth; varying float textile; varying vec3 weavePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweavePoint=position; textile=cloth;')
  shader.fragmentShader='uniform vec3 plate; varying float textile; varying vec3 weavePoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   // Project the brass saucer onto the hands and robe from the central
   // lamp. The penumbra grows as the cloth falls away from the tray.
   vec3 delta=weavePoint-plate;
   float separation=max(0.,-delta.y);
   float radius=length(delta.xz)*.118/(separation+.118);
   float shadow=(1.-smoothstep(.148,.229+separation*.09,radius))*smoothstep(.004,.036,separation);
   diffuseColor.rgb*=1.-shadow*.43*exp(-separation*2.6);
   float warp=weavePoint.x*132.+weavePoint.z*68.;
   float weft=weavePoint.y*292.;
   float thread=sin(warp*3.)*sin(weft);
   float edge=1.-smoothstep(.16,.6,fwidth(warp));
   float brocade=pow(max(0.,cos(warp)*sin(weft*.18)),5.);
   if(textile>0.) diffuseColor.rgb*=1.+edge*(.086*thread+.25*brocade);
   if(textile>1.5){
    vec2 lattice=vec2(weavePoint.x+weavePoint.z*.13,weavePoint.y)*vec2(21.,15.);
    vec2 q=abs(fract(lattice)-.5);
    float dist=q.x+q.y;
    float threadWidth=max(.022,fwidth(dist)*.52);
    float motif=1.-smoothstep(.022,.022+threadWidth,abs(dist-.32));
    float seed=1.-smoothstep(.058,.058+threadWidth,dist);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.47,.046),(.64*motif+.82*seed)*(1.-smoothstep(.08,.29,threadWidth)));
   }
  `)
 }
 const priest=new T.Mesh(geo,robe)
 priest.receiveShadow=true
 root.add(priest)
 // Tied hair, fine greying strands and a short mala at the nape.
 const hair=new T.MeshStandardMaterial({color:0x281b16,roughness:.88})
 const knot=new T.Mesh(new T.SphereGeometry(.052,19,14),hair)
 knot.scale.set(1,.9,1.19)
 knot.position.set(.011,1.735,-.081)
 root.add(knot)
 for(let j=0;j<9;j++){
  const loop=new T.Mesh(new T.TorusGeometry(.047-j*.001,.005,5,24),j===6?new T.MeshStandardMaterial({color:0x59443a}):hair)
  loop.position.set(.011,1.735,-.056-j*.009)
  loop.rotation.x=.28+.14*Math.sin(j)
  loop.rotation.y=.25*Math.sin(j*.66)
  root.add(loop)
 }
 const mala=new T.InstancedMesh(new T.SphereGeometry(.009,7,5),new T.MeshStandardMaterial({roughness:.68}),46)
 for(let i=0;i<46;i++){
  const a=i*tau/46
  mala.setMatrixAt(i,new T.Matrix4().makeTranslation(.014+.106*Math.sin(a),1.439-.069*Math.cos(a),.006+.107*Math.cos(a)))
  mala.setColorAt(i,new T.Color(i%9?0x67311b:0xeaad47))
 }
 root.add(mala)
 // Cotton dhoti with a folded centre, narrow zari stripes and a deep hem.
 const wrap=new T.CylinderGeometry(.169,.239,.854,112,42,true)
 const p=wrap.attributes.position
 const rgb=new Float32Array(3*p.count)
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),a=Math.atan2(p.getX(i),p.getZ(i))
  const fold=.057*Math.sin(17*a+2.8*y)+.033*Math.cos(24*a-2*y)+.023*Math.cos(9*a+y*4)
  const w=.978+fold-.17*Math.exp(-17*Math.sin(a)**2)*(.45-y)
  p.setXYZ(i,p.getX(i)*w,y+.018*Math.sin(5*a)+.046*Math.cos(2*a)*(.44-y),p.getZ(i)*w*.89)
  new T.Color(y<-.394?0xa33614:y<-.367?0xe9a73d:y<-.363?0xb54a1a:0xffdfab).multiplyScalar(.84+fold*1.61).toArray(rgb,3*i)
 }
 wrap.computeVertexNormals()
 wrap.setAttribute('color',new T.BufferAttribute(rgb,3))
 const dhoti=new T.Mesh(wrap,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94}))
 dhoti.position.y=.506
 root.add(dhoti)
 tray.scale.setScalar(.475)
 root.add(tray)
 // Retain the same contact points as the tray inclines through each orbit.
 const pads=moving.filter(i=>Math.abs(rig.p[i*3])>.47&&rig.p[i*3+1]<1.27)
 const pad=new V(),up=new V()
 const rest=position.array.slice(),restN=normal.array.slice()
 const circle=(a:number)=>new V(.144*Math.sin(a),.173+.182*Math.cos(a)+.013*Math.sin(a*2),-.035+.025*Math.sin(2*a))
 const count=36
 const frames=Array.from({length:count},(_,j)=>{
  const posed=pose(rig,.25,true,true,circle(j*tau/count))
  for(const i of moving)position.setXYZ(i,posed[3*i],posed[3*i+1],posed[3*i+2])
  geo.computeVertexNormals()
  return {posed,n:normal.array.slice()}
 })
 position.array.set(rest)
 normal.array.set(restN)
 root.userData.offer=(t:number)=>{
  if(!root.visible)return
  const sec=timeAt(t)-times[12]
  const k=T.MathUtils.smoothstep(sec,-5,0)*(1-T.MathUtils.smoothstep(sec,offeringSeconds,offeringSeconds+5))
  const cycle=offeringPhase(sec)
  const phase=cycle-Math.floor(cycle)
  // Periodic cubic interpolation preserves velocity through all joints
  // and across the seam of each revolution.
  const j=Math.floor(count*phase)%count,u=count*phase%1
  const l=frames[(j+count-1)%count],m=frames[j],n=frames[(j+1)%count],r=frames[(j+2)%count]
  const b=u*u*(3-2*u),c=.5*u*(1-u)
  const interpolate=(w:number,x:number,y:number,z:number)=>x+b*(y-x)+c*((1-u)*(y-w)+u*(x-z))
  for(const i of moving)for(let a=3*i;a<3*i+3;a++){
   position.array[a]=rest[a]+k*(interpolate(l.posed[a],m.posed[a],n.posed[a],r.posed[a])-rest[a])
   normal.array[a]=restN[a]+k*(interpolate(l.n[a],m.n[a],n.n[a],r.n[a])-restN[a])
  }
  position.needsUpdate=normal.needsUpdate=true
  tray.position.set(0,1.264,.492).addScaledVector(circle(phase*tau),k)
  tray.rotation.z=.033*k*Math.sin(phase*tau)
  tray.rotation.x=-.025*k*Math.sin(phase*tau*2)
  for(const i of pads){
   const grip=T.MathUtils.smoothstep(Math.abs(rig.p[3*i]),.47,.555)
   pad.fromBufferAttribute(position,i).sub(tray.position)
   // The interpolated arm can overshoot the plate between sampled poses.
   // Enforce the flat contact patch before rotating into the lamp frame.
   const rim=T.MathUtils.smoothstep(Math.hypot(pad.x,pad.z),.157,.197)
   pad.y=Math.min(pad.y,-.046*.475+.013*rim+.12*(1-grip))
   up.copy(pad).applyQuaternion(tray.quaternion)
   pad.lerp(up,grip).add(tray.position)
   position.setXYZ(i,pad.x,pad.y,pad.z)
   pad.fromBufferAttribute(normal,i)
   up.copy(pad).applyQuaternion(tray.quaternion)
   pad.lerp(up,grip).normalize()
   normal.setXYZ(i,pad.x,pad.y,pad.z)
  }
  root.rotation.y=2.39+.076*k*Math.sin(phase*tau)
  root.position.y=5.14+.012*k*Math.cos(phase*tau)+.003*Math.sin(sec*1.7)
  dhoti.rotation.y=.01*Math.sin(sec*1.7)
  dhoti.rotation.z=.008*k*Math.sin(tau*phase)
  dhoti.position.x=.004*k*Math.sin(tau*phase)
  root.rotation.x=.013*k*(1-Math.cos(phase*tau))
  return sec
 }
 return root
}
