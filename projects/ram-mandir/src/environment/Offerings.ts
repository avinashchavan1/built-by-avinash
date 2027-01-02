import * as T from 'three'
import {blossom} from './Blossom'

// Floral strands follow the stone bays. One transform per flower keeps
// the scalloped edges and the spaces between the strings visible in profile.
export function offerings(){
 const root=new T.Group()
 root.name='Flower offerings'
 const poses:T.Matrix4[]=[],colours:number[]=[]
 const node=new T.Object3D()
 const marigold=0xff890c,saffron=0xffb41c,jasmine=0xfff2cc,rose=0xb20e32,leaf=0x365628
 function bud(x:number,y:number,z:number,r:number,c:number,yaw:number){
  const k=poses.length
  node.position.set(x+.014*Math.sin(k*2.7),y+.012*Math.sin(k*1.33),z+.013*Math.cos(k*1.83))
  node.rotation.set(.35*Math.sin(k),yaw+.38*Math.cos(k*1.7),k*2.4,'YXZ')
  node.scale.set(r,r*(1+.13*Math.cos(k)),r*1.08)
  node.updateMatrix()
  poses.push(node.matrix.clone())
  colours.push(c)
 }
 function toran(x:number,y:number,z:number,width:number,sag:number,yaw=0){
  const n=Math.ceil(width/.139)
  function point(u:number,h:number,out:number,r:number,c:number){
   bud(x+Math.cos(yaw)*u+Math.sin(yaw)*out,y-h,z-Math.sin(yaw)*u+Math.cos(yaw)*out,r,c,yaw)
  }
  for(let i=0;i<=n;i++){
   const t=i/n,u=width*(t-.5),h=sag*(1-4*(t-.5)**2)
   const j=Math.abs(i-n/2)
   point(u,h+.04,.015,.119,leaf)
   point(u,h,.154,.145,j<2.5?rose:j<4.5?jasmine:i%4?marigold:saffron)
   point(u,h*.63-.19,.08,.118,i%11<3?rose:jasmine)
  }
  for(const side of [-1,0,1]){
   const u=side*width*.483
   for(let i=0;i<(side?12:6);i++)point(u+.024*Math.sin(i*.52),.115*i+(side?.07:sag),.16,.097,i%6<2?rose:i%6===2?jasmine:saffron)
  }
 }
 const runs=[0]
 toran(0,11.05,.312,5.55,1.04)
 for(const side of [-1,1]){
  toran(side*4.56,11.05,.312,3.22,.72)
  for(const x of [8.5,12.94])toran(side*x,11.04,-4.29,4.22,.81)
  runs.push(poses.length)
  for(let i=0;i<9;i++)toran(side*16.12,11.07,-7-i*4,3.96,.78,side*Math.PI/2)
  runs.push(poses.length)
  for(let i=0;i<32;i++){
   const z=11.025-i*.35,y=.16*(i+1)+.99
   for(let j=0;j<3;j++)bud(side*3.42,y,z+.112*j,.099,i%6===0?rose:i%6===1?jasmine:j?marigold:saffron,0)
  }
  for(const x of [2.8,6.22]){
   for(let j=0;j<48;j++){
    const a=j*.293
    bud(side*x+.631*Math.cos(a),6.66+.071*j,-1+.631*Math.sin(a),.131,j%10<2?jasmine:j%10<4?rose:marigold,Math.PI/2-a)
   }
  }
 }
 // Marigold ropes step down the exposed ridges of each mandapa.
 const roofStart=poses.length
 function canopy(x:number,y:number,z:number,r:number,h:number,n:number,front=false){
  runs.push(poses.length)
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   const extent=r*(front?(j%2?1.31:.943):1.31)
   for(let i=0;i<n;i++){
    const reach=extent*(1-i/n)**.87
    const next=extent*(1-(i+1)/n)**.87
    const levels=Math.ceil((reach-next+h/n)/.166)
    for(let k=0;k<levels;k++){
     const u=k/levels,rad=reach-Math.max(0,2*u-1)*(reach-next)
     bud(x+rad*Math.sin(a),y+(i+Math.min(1,u*2))*h/n+.082,z+rad*Math.cos(a),.132,
      i%4===0&&k<3?rose:k%7===1?jasmine:i%2?marigold:saffron,a)
    }
   }
  }
 }
 canopy(0,11.9,-2.21,3.8,3.54,9,true)
 for(const z of [-11.72,-22.72,-32.72])canopy(0,18.29,z,6.57,4.25,10)
 for(const side of [-1,1]){
  canopy(side*10.78,11.91,-9.4,4.33,2.91,7)
  canopy(side*8.76,17.55,-17.1,5.13,3.57,8)
  canopy(side*11.93,17.13,-29,5.18,3.17,7)
 }
 const exteriorCount=poses.length
 // Short strings and alternating bands of loose blossoms on the marble altar.
 toran(0,9.93,-33.33,3.3,.43)
 for(let j=0;j<72;j++){
  const x=(j-35.5)*.052
  for(let k=0;k<3;k++)bud(x,5.774-k*.056,-37.933,.046,k===1?jasmine:j%12<5?rose:marigold,0)
 }
 // Reference 02_13 shows folded garlands resting on the ledge and
 // hanging over the front. Follow the edge with a rounded turn.
 for(const [x,drop,width] of [[-1.17,.24,.14],[-.78,.39,.12],[-.42,.28,.16],[.14,.34,.16],[.64,.25,.13],[1.09,.31,.14]]){
  const rail=new T.CatmullRomCurve3([
   [x-width,5.936,-38.27],[x-width,5.936,-38.024],
   [x-width,5.853,-37.88],[x-width*.81,5.876-drop*.82,-37.862],
   [x,5.876-drop,-37.843],[x+width*.78,5.876-drop*.84,-37.84],
   [x+width,5.858,-37.875],[x+width,5.935,-38.024],[x+width,5.929,-38.22]
  ].map(v=>new T.Vector3(...v)))
  const count=Math.ceil(rail.getLength()/.054)
  for(let j=0;j<=count;j++){
   const q=rail.getPointAt(j/count)
   const k=Math.abs(j-Math.round(count/2))
   bud(q.x,q.y,q.z,.056,k<2?jasmine:k%6<2?rose:k%2?saffron:marigold,j*.73)
  }
 }
 const near=blossom()
 const material=new T.MeshLambertMaterial()
 function batch(start:number,end:number){
  const mesh=new T.InstancedMesh<T.BufferGeometry>(near,material,end-start)
  const tone=new T.Color()
  for(let i=start;i<end;i++){
   mesh.setMatrixAt(i-start,poses[i])
   mesh.setColorAt(i-start,tone.setHex(colours[i]).multiplyScalar(.83+.17*Math.cos(i*7.7)))
  }
  mesh.receiveShadow=true
  if(start<roofStart||start>=exteriorCount)mesh.layers.enable(1)
  root.add(mesh)
  return mesh
 }
 // Bounds follow the actual strands, not the union of the entire complex.
 const outside:T.Mesh[]=[],roofs:T.Mesh[]=[]
 runs.push(exteriorCount)
 for(let i=1;i<runs.length;i++){
  const flowers=batch(runs[i-1],runs[i])
  if(runs[i-1]>=roofStart)roofs.push(flowers)
  else outside.push(flowers)
 }
 batch(exteriorCount,poses.length)
 root.userData.exterior=outside
 root.userData.roofs=roofs
 return root
}
