import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'

const fit=JSON.parse(readFileSync('src/environment/stone-fit.json','utf8'))
const bundle=await build({stdin:{contents:"export * from './src/environment/Face';export * from './src/environment/Niches'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {carvedFace,niches}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const face=carvedFace()
assert.equal(face.material.map,null)
const stride=face.geometry.parameters.widthSegments+1
const positions=face.geometry.attributes.position
// The adaptive latitude samples remain ordered from crown to chin.
for(let i=stride;i<positions.count;i+=stride){
 assert.ok(positions.getY(i)<positions.getY(i-stride))
 assert.ok(Math.abs(positions.getY(i)-positions.getY(i+stride-1))<1e-6)
}
const bevel=face.geometry.attributes.bevel
assert.equal(bevel.count,face.geometry.attributes.position.count)
assert.ok(bevel.array.every(x=>Number.isFinite(x)&&x>=0&&x<1.5))
assert.ok(bevel.array.some(x=>x>.5))
assert.deepEqual(Object.keys(fit).sort(),['axis','facets','key','runs'])
for(const v of [fit.axis,fit.key])assert.ok(Math.abs(Math.hypot(...v)-1)<1e-6)
let last=-1,adjusted=0
for(const [first,...depths] of fit.runs){
 assert.ok(first>last)
 assert.ok(depths.every(d=>Number.isInteger(d)&&Math.abs(d)<=1000))
 adjusted+=depths.length
 last=first+depths.length-1
}
assert.ok(adjusted>20000 && last<face.geometry.attributes.position.count)
last=-1
assert.ok(fit.facets.length)
// Keep all fitted facets active at both portrait and full-figure distances.
const portrait=face.geometry
const normal=portrait.attributes.normal
const turns={eyes:0,lips:0}
assert.equal(face.userData.focus,undefined)
assert.equal(face.geometry.attributes.normal,normal)
assert.equal(face.geometry.attributes.position,positions)
assert.equal(face.geometry,portrait)
for(const [start,...data] of fit.facets){
 assert.ok(Number.isInteger(start)&&start>last&&data.length>0&&data.length%3===0)
 for(let i=0;i<data.length;i+=3){
  const length=Math.hypot(data[i],data[i+1],data[i+2])
  assert.ok(Math.abs(length-1023)<1)
  const k=start+i/3
  const x=normal.getX(k),y=normal.getY(k),z=normal.getZ(k)
  assert.ok(Math.abs(Math.hypot(x,y,z)-1)<1e-5)
  const angleCos=(x*data[i]+y*data[i+1]+z*data[i+2])/length
  if(bevel.getX(k)>.1&&angleCos<.999999){
   if(Math.abs(positions.getY(k))<.055)turns.eyes++
   if(Math.abs(positions.getY(k)+.16)<.04)turns.lips++
  }
 }
 last=start+data.length/3-1
 assert.ok(last<face.geometry.attributes.position.count)
}
assert.ok(turns.eyes>0 && turns.lips>0,JSON.stringify(turns))
for(const mesh of [face.geometry,niches(34,114),niches(21,70),niches(5,12)]){
 for(const key of ['position','normal','color']){
  assert.ok(mesh.attributes[key].array.every(Number.isFinite))
  assert.equal(mesh.attributes[key].count,mesh.attributes.position.count)
 }
}
console.log('Portrait mesh, depth limits and fixed pillar meshes passed')

const details=await build({stdin:{contents:"export * from './src/environment/Shrine';export * from './src/environment/Ayodhya';export * from './src/environment/Offerings';export {Group} from 'three';export {pujari} from './src/people/Visitors'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {shrine,neighbourhood,offerings,Group,pujari}=await import('data:text/javascript;base64,'+Buffer.from(details.outputFiles[0].contents).toString('base64'))
const study=new Group()
shrine(study)
const hands=study.getObjectByName('Hands and ornaments')
assert.ok(hands?.children.length)
const city=neighbourhood()
assert.ok(city.children.length)
for(const mesh of city.children){
 assert.equal(mesh.geometry.getAttribute('room').count,mesh.count)
}
const flowers=offerings()
const buds=flowers.children[0]
const detailed=buds.geometry
assert.ok(buds.count>0&&buds.instanceMatrix.array.every(Number.isFinite))
assert.equal(buds.instanceColor.count,buds.count)
assert.equal(flowers.userData.detail,undefined)
assert.ok(flowers.children.every(child=>child.geometry===detailed))
for(const root of [study,city,flowers])root.traverse(mesh=>{
 if(!mesh.isMesh)return
 assert.equal(mesh.material.map,null)
 assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
 assert.ok(mesh.geometry.attributes.normal.array.every(Number.isFinite))
})
console.log('Shrine geometry, city lighting instances and image-free materials passed')

// Check the actual animated mesh in the plate's reference frame, including
// poses between the baked samples. Both hands must support the underside.
const plate=new Group(),priest=pujari(plate)
const skin=priest.children[0].geometry.attributes.position
const point=plate.position.clone(),inverse=plate.quaternion.clone()
for(let frame=0;frame<=72;frame++){
 priest.userData.offer(12+.32*frame/72)
 inverse.copy(plate.quaternion).invert()
 const gaps=[Infinity,Infinity]
 for(let i=0;i<skin.count;i++){
  point.fromBufferAttribute(skin,i).sub(plate.position).applyQuaternion(inverse)
  if(Math.hypot(point.x,point.z)>.155||Math.abs(point.y)>.08)continue
  const clearance=-.046*plate.scale.y-point.y
  assert.ok(clearance>-.0001,'Hand intersects the flat base of the lamp')
  const side=point.x<0?0:1
  gaps[side]=Math.min(gaps[side],Math.abs(clearance))
 }
 assert.ok(gaps.every(d=>d<.003),'Both palms must stay under the lamp')
}
console.log('Aarti plate contact passed at 73 poses')

// Even when preparation only draws one copy, the cached culling volume
// must contain every instance, including lamps on the opposite side.
const warm=await build({stdin:{contents:"export {prepareWalk} from './src/camera/prepare';export {Scene,BoxGeometry,InstancedMesh,PerspectiveCamera,Matrix4,Vector3} from 'three'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const api=await import('data:text/javascript;base64,'+Buffer.from(warm.outputFiles[0].contents).toString('base64'))
const scene=new api.Scene(),camera=new api.PerspectiveCamera()
const lamps=new api.InstancedMesh(new api.BoxGeometry(),undefined,2)
lamps.setMatrixAt(1,new api.Matrix4().makeTranslation(0,0,-43))
lamps.visible=false
scene.add(lamps)
const gl={
 shadowMap:{autoUpdate:true},getScissor:v=>v,getScissorTest:()=>false,
 setScissor(){},setScissorTest(){},
 render(){
  assert.equal(lamps.count,1)
  if(!lamps.boundingSphere)lamps.computeBoundingSphere()
 }
}
api.prepareWalk(gl,scene,camera)
assert.equal(lamps.count,2)
assert.equal(lamps.visible,false)
assert.equal(lamps.frustumCulled,true)
assert.equal(camera.layers.mask,1)
assert.equal(gl.shadowMap.autoUpdate,true)
assert.ok(lamps.boundingSphere.containsPoint(new api.Vector3(0,0,-43)))
console.log('Preload and full instance bounds passed')

// The far draw range skips only zero-area triangles. Never replace a mesh
// or its attributes while crossing the distance threshold in either direction.
const reliefBundle=await build({stdin:{contents:"export * from './src/environment/Relief';export * from './src/environment/GoldPanel';export {Mesh,PerspectiveCamera} from 'three'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {prepareRelief,goldPanel,Mesh,PerspectiveCamera}=await import('data:text/javascript;base64,'+Buffer.from(reliefBundle.outputFiles[0].contents).toString('base64'))
const panel=goldPanel(-1),other=goldPanel(1)
const coords=panel.attributes.position
for(let i=0;i<coords.count;i++){
 const w=panel.parameters.widthSegments+1
 assert.equal(coords.getZ(i),other.attributes.position.getZ(i+w-1-2*(i%w)))
 assert.ok(Number.isFinite(panel.attributes.normal.getZ(i)))
}
const reliefMesh=new Mesh(panel),view=new PerspectiveCamera()
const originalCount=panel.index.count
const maxZ=Math.max(...Array.from({length:coords.count},(_,i)=>coords.getZ(i)))
prepareRelief(reliefMesh,.06)
const indices=panel.index
for(const z of [5,maxZ+13.005,maxZ+13.02,30,5]){
 view.position.z=z
 view.updateMatrixWorld()
 reliefMesh.onBeforeRender(null,null,view)
 assert.equal(panel.index,indices)
 if(z<=maxZ+13.01)assert.deepEqual(panel.drawRange,{start:0,count:originalCount})
 else{
  const target=panel.attributes.reliefTarget
  const key=i=>[target.getX(i),target.getY(i),target.getZ(i)].join(',')
  let offset=originalCount
  for(let j=0;j<originalCount;j+=3){
   const tri=[0,1,2].map(k=>key(indices.getX(j+k)))
   if(new Set(tri).size<3)continue
   for(const v of tri)assert.equal(key(indices.getX(offset++)),v)
  }
  assert.equal(panel.drawRange.start,originalCount)
  assert.equal(panel.drawRange.count,offset-originalCount)
  assert.ok(panel.drawRange.count>0&&panel.drawRange.count<originalCount)
 }
}
