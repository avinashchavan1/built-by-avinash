import assert from 'node:assert/strict'
import {build} from 'esbuild'
const bundle=await build({stdin:{contents:"export * from './src/passengers/people';export * from './src/playback/scroll-film';export * from './src/environment/vegetation';export * from './src/materials/upholstery';export * from './src/environment/landscape';export {Scene,MeshBasicMaterial,Box3,Vector3,Matrix4} from 'three';export * from './src/camera/layout';export * from '../../shared/view'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {landscape,Box3,Vector3,Matrix4,nearest,readIndex,vegetation,routes,departure,cushion,Scene,MeshBasicMaterial,boardPosition,boarding,sample,entranceCamera,walkPace,stops,berths,sightlineToPlane}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
for(const t of [-9,-4,0,5,25])assert.equal(walkPace(t),1.35)
for(const t of [1.55,2.48,3.65,7,8,9,11,14,19,23,27,31])assert.equal(walkPace(t),1)
for(let i=-900;i<3100;i++){
 const pace=walkPace(i/100)
 assert.ok(pace>=1&&pace<=1.35&&Math.abs(walkPace((i+1)/100)-pace)<.00875)
}
assert.equal(berths.length,8)
assert.deepEqual(berths.slice(0,3),berths.slice(3,6))
assert.deepEqual(berths.slice(6),["Side lower","Side upper"])
assert.ok(stops.length>1)
for(const aspect of [1.78,.46]){
 const camera=entranceCamera(aspect)
 assert.deepEqual(camera.position.toArray(),stops[0].position)
 assert.equal(camera.fov,sample(0,aspect).fov)
 camera.updateMatrixWorld()
 const target=camera.position.clone().set(...stops[0].target).project(camera)
 assert.ok(Math.hypot(target.x,target.y)<1e-6 && Math.abs(target.z)<1)
 assert.equal(camera.aspect,aspect)
}
for(const stop of stops){
 const [x,y,z]=stop.position
 assert.ok(y>0 && Number.isFinite(y))
 assert.ok(sightlineToPlane(x,z+6,2.54).span>0)
}
assert.throws(()=>sightlineToPlane(0,0,2))
console.log('Camera stops and sightlines passed')
for(const aspect of [1.78,.46]){
 for(let i=0;i<=4000;i++){
 const t=i/100,p=sample(t,aspect)
 assert.ok(p.fov<125&&p.position.y>.95)
 if(t>=13&&t<=15)assert.ok(p.position.z>2.1&&p.position.z<2.6)
 if(t>11&&t<12)assert.ok(Math.abs(p.position.x+8.4)<.15)
 if(i>0)assert.ok(p.position.distanceTo(sample(t-.01,aspect).position)<.085)
 }
}
assert.deepEqual(sample(-.001,1),sample(0,1))
assert.deepEqual(sample(40.001,1),sample(40,1))
for(let i=0;i<=600;i++){
 const d=boarding.getLength()*i/600
 const position=boardPosition(d)
 if(position.z>3.29&&position.z<3.83){
 assert.ok(Math.abs(position.x+8.4)<.13)
 assert.ok((d-1.68)/3>1.05)
 }
 if(position.x> -7.3)assert.ok(Math.abs(position.z-2.29)<.09)
 if(i>0)assert.ok(position.distanceTo(boardPosition(d-boarding.getLength()/600))<.075)
}
console.log('Boarding clearance and door timing passed')
assert.equal(stops[0].name,'KSR Bengaluru')
assert.equal(stops[8].name,'Platform 5')
for(let i=0;i<=100;i++){
 const p=sample(8+i/100,.46).position
 if(p.x>-27.6&&p.x<-24)assert.ok(p.z<7.45,'Clear the nameboard and parcel trolley')
}
for(const lead of routes.filter(r=>r[2]===0).map(r=>r[1])){
 for(let step=0;step<600;step++){
 const clock=step/100
 const body=boardPosition(lead+clock*3)
 if(Math.abs(body.x+1.099)<.28){
 assert.ok(clock>=3.65,'Open corridor partition before passengers enter')
 assert.ok(Math.abs(body.z-2.29)<.09)
 }
 if(body.x>-7.28&&body.x< -1.04)assert.ok(body.z>2.08&&body.z<2.36)
 }
}
console.log('Passenger and corridor partition timing passed')
for(let i=0;i<=4000;i++){
 const t=i/100,{x,z,y}=sample(t,1.6).position
 if(z>14.8&&z<29)assert.ok(Math.abs(x+5.65)<3.12,'Clear concourse rails')
 if(t>=6&&t<=11.5){
  for(let k=0;k<10;k++)assert.ok(Math.hypot(x+15.5-6.88*k,z-9.78)>.76,'Pillar at '+t)
  for(const [,start,lane,v] of routes.slice(1,20))
   assert.ok(Math.hypot(x-start-(t-9)*v,z-lane)>.73,'Passenger at '+t)
 }
 if(t>=12&&t<=13)assert.ok(z>2.17,'Vestibule wall at '+t)
 if(t>=18&&t<=33)assert.ok(y<1.42&&z<3.02,'Side berth at '+t)
 if(t>35&&Math.abs(x+9.51)<.19)assert.ok(t>36.27&&Math.abs(z-2.323)<.32)
 if(t>37&&Math.abs(x+14.399)<.19)assert.ok(t>37.98&&Math.abs(z-1.61)<.32)
}
assert.equal(stops[2].name,'Fountain')
// Check generated mesh bounds as well as camera positions. The boundary
// wall used to intersect the aisle even when the camera spline was correct.
{
 const noop=()=>{}
 const ink={fillRect:noop,save:noop,restore:noop,scale:noop,translate:noop,
  createRadialGradient:()=>({addColorStop:noop})}
 globalThis.document={createElement:()=>({getContext:()=>ink})}
 const world=new Scene()
 try{landscape(world)}finally{delete globalThis.document}
 const passage=new Box3(new Vector3(-8.65,-.27,15.3),new Vector3(-2.65,2.75,24))
 const m=new Matrix4(),bounds=new Box3()
 let instances=0
 world.traverse(obj=>{
  if(!obj.isInstancedMesh)return
  obj.geometry.computeBoundingBox()
  for(let i=0;i<obj.count;i++){
   obj.getMatrixAt(i,m)
   bounds.copy(obj.geometry.boundingBox).applyMatrix4(m)
   assert.ok(!passage.intersectsBox(bounds),'Trackside scenery overlaps the Platform 5 entrance at '+m.elements.slice(12,15))
   instances++
  }
 })
 assert.ok(instances>1000)
 console.log('Concourse verified against',instances,'landscape instances')
}
console.log('Forecourt, entrance and concourse checks passed')
const {readFileSync,readdirSync,existsSync}=await import('node:fs')
const shots=JSON.parse(readFileSync('shots.json','utf8'))
const validPose=t=>Number.isFinite(t)&&t>=-9&&t<=stops.length-10
assert.ok(validPose(shots.hero)&&validPose(shots.cover))
assert.equal(shots.shots[0][0],-9)
assert.equal(shots.shots.at(-1)[1],stops.length-10)
for(const [from,to,seconds] of shots.shots){
 assert.ok(validPose(from)&&validPose(to)&&from<to&&seconds>0&&Number.isInteger(24*seconds))
}
const trainSource=readFileSync('src/train/exterior.ts','utf8')
assert.doesNotMatch(trainSource,/dharwad/i)
assert.match(trainSource,/BANGALORE  →  MUMBAI/)
assert.match(trainSource,/fillText\('MUMBAI'/)
assert.ok(stops.some(s=>s.name==='Mumbai arrival'))
assert.match(readFileSync('src/train/desk.ts','utf8'),/MUMBAI +• +ARRIVAL/)
for(const file of readdirSync('src',{recursive:true}).filter(f=>/\.tsx?$/.test(f)).map(f=>'src/'+f)){
 const source=readFileSync(file,'utf8')
 assert.doesNotMatch(source,/\.(?:jpe?g|png|webp|avif)\b|TextureLoader|ImageBitmapLoader/i,'Photographic surface in '+file)
}
for(const kind of ['grass','palm','canopy']){
 const g=vegetation(kind,418)
 assert.ok(g.index.count>1000)
 assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
 for(const a of ['normal','color','position'])assert.ok(g.attributes[a].array.every(Number.isFinite))
}
console.log('Generated environment surfaces passed')

for(const f of readdirSync('public/people').filter(f=>f.endsWith('.json'))){
 const {g,ao,p,face}=JSON.parse(readFileSync('public/people/'+f,'utf8'))
 assert.ok(face.length>100)
 assert.ok(face.every(([i,...v])=>i>=0&&i<p.length/3&&v.every(x=>Math.abs(x)<.015)))
 assert.ok(face.some(([,lid])=>lid<0)&&face.some(([,lid])=>lid>0))
 assert.equal(ao.length*3,p.length)
 assert.ok(ao.every(x=>Number.isInteger(x)&&x>0&&x<=255))
 for(const [,,part] of g){
  if(!part.endsWith('opacity'))assert.ok(existsSync('public/people/'+part+'_normal.webp'),part)
 }
}
console.log('Passenger material maps passed')
for(const [width,depth] of [[.632,1.832],[1.912,.592]]){
 const scene=new Scene()
 cushion(scene,0,0,0,width,depth,new MeshBasicMaterial(),new MeshBasicMaterial())
 const [cover,piping]=scene.children
 assert.equal(piping.geometry.type,'TubeGeometry')
 assert.equal(piping.geometry.parameters.closed,true)
 const g=cover.geometry
 for(const attr of ['position','normal','uv'])assert.ok(g.attributes[attr].array.every(Number.isFinite))
 g.computeBoundingBox()
 const {min,max}=g.boundingBox
 assert.ok(max.y-min.y>.056 && max.y-min.y<.064)
 assert.ok(Math.abs(max.x-min.x-width)<.01 && Math.abs(max.z-min.z-depth)<.01)
}
console.log('Berth cover dimensions and continuous piping passed')

assert.equal(routes.length,25)
assert.deepEqual(routes.filter(r=>r[2]===0).map(r=>r[0]),[0])
for(let i=1;i<40;i++){
 const a=sample(i-.0001,1.6),b=sample(i,1.6),c=sample(i+.0001,1.6)
 const before=b.position.clone().sub(a.position).multiplyScalar(10000)
 const after=c.position.clone().sub(b.position).multiplyScalar(10000)
 assert.ok(before.distanceTo(after)<.012,'Continuous speed at '+i)
 if(i<17)assert.ok(before.length()>.1,'No unplanned stop at '+i)
 for(const field of ['heading','tilt','fov'])assert.ok(Math.abs(a[field]+c[field]-2*b[field])<.00001)
}
assert.equal(departure(10.12),0)
assert.ok(departure(10.2)<.01 && departure(11)>2)
assert.equal(departure(23),420)
assert.equal(departure(31),420)
for(let i=1;i<3100;i++){
 const a=departure(i/100),b=departure((i-1)/100),c=departure((i+1)/100)
 assert.ok(a>=b-1e-8 && Math.abs(c+b-2*a)<.0022)
}
console.log('Camera velocity, single boarding route and departure passed')

if(existsSync('public/ride/journey.mp4')){
 const {openSync,readSync,closeSync,fstatSync}=await import('node:fs')
 const fd=openSync('public/ride/journey.mp4','r')
 const header=new Uint8Array(262144),length=fstatSync(fd).size
 readSync(fd,header);closeSync(fd)
 const poses=JSON.parse(readFileSync('public/ride/frames.json'))
 const {keys,offsets}=readIndex(header,length,poses.length)
 assert.equal(offsets.at(-1),length)
 assert.ok(offsets.every((v,i)=>!i||offsets[i-1]<v))
 for(let i=0;i<poses.length;i++){
  assert.equal(poses[nearest(poses,poses[i])],poses[i])
 }
 assert.throws(()=>readIndex(header,length-1,poses.length))
 assert.throws(()=>readIndex(header,length,poses.length+1))
 console.log('Bidirectional frame index passed',keys.length-1,'groups',poses.length,'frames')
}
