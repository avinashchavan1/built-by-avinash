import {build} from 'esbuild'
import * as T from 'three'
await build({entryPoints:['src/cinema/room.ts'],bundle:true,packages:'external',format:'esm',outfile:'.geometry.mjs'})
const {room,seats}=await import('../.geometry.mjs')
globalThis.Image=class{};globalThis.Path2D=class{}
const stub=new Proxy({},{get:(o,k)=>()=>k==='getImageData'?{data:[]}:stub})
globalThis.document={createElement:()=>({getContext:()=>stub})}
const {scene,chairs,doors,recline,crowd,animateLobby,reflection}=room()
await build({entryPoints:['src/camera/journey.ts'],bundle:true,external:['three'],format:'esm',outfile:'.flight.mjs'})
const {entranceCamera,makeFlight,drive,journey}=await import('../.flight.mjs')
import assert from 'node:assert/strict'
await new Promise(resolve=>{drive(p=>{assert.equal(p,1);resolve()},()=>{});journey.run(1)})
await new Promise(resolve=>{drive(p=>{assert.equal(p,0);resolve()},()=>{});journey.run(0)})
console.log('Bidirectional timeline passed')
scene.updateMatrixWorld(true)
for(let aspect of [2.04,1.6,1.33,.46]){
const cam=entranceCamera(aspect)
const first=cam.clone()
const flight=makeFlight(aspect)
flight(cam,doors,0)
assert.ok(first.position.z>14)
assert.deepEqual(first.position,cam.position)
assert.ok(first.quaternion.equals(cam.quaternion))
assert.ok(first.projectionMatrix.equals(cam.projectionMatrix))
for(let j=0;j<=500;j++){
 flight(cam,doors,j/500)
 const {x,y,z}=cam.position
 assert.ok(y>1.3&&y<9.7&&Math.abs(x)<7)
 if(Math.abs(z)<.2)assert.ok(Math.abs(x)<.5&&y<2.3&&Math.abs(doors[0].rotation.y)>1.5)
 for(let seat of seats)if(Math.abs(x-seat.x)<.58&&Math.abs(z-seat.z)<.62)assert.ok(y>seat.y+1.42)
}
cam.updateMatrixWorld()
let bad=[]
for(let a of seats){
let p=new T.Vector3(a.x,a.y+1.18,a.z+.36).project(cam),ray=new T.Raycaster()
ray.setFromCamera(p,cam)
if(Math.abs(p.x)>1||Math.abs(p.y)>.70||ray.intersectObjects(chairs)[0]?.object.userData.id!==a.id)bad.push(a.id)
}
assert.deepEqual(bad,[]);console.log(aspect,'path + 180 seats passed')
}
for(const a of seats){
 const origin=new T.Vector3(a.x,a.y+1.28,a.z-.09)
 for(let x of [-10.4,0,10.4]){
 const ray=new T.Raycaster(origin,new T.Vector3(x,-1.255,-26).sub(origin).normalize())
 assert.equal(ray.intersectObjects(chairs,false).length,0,'sightline '+a.id)
 }
}
console.log('540 bottom-edge sightline checks passed')
const {portraitFlight}=await import('../.flight.mjs')
const clip=portraitFlight(),eye=new T.PerspectiveCamera(55,9/16,.035,60)
for(let i=0;i<=500;i++){
 clip(eye,i/500)
 const {x,y,z}=eye.position
 if(Math.abs(z)<.3)assert.ok(Math.abs(x)<.3&&y<2)
 for(let seat of seats)if(Math.abs(x-seat.x)<.55&&Math.abs(z-seat.z)<.6&&seat.id!=='F9')assert.ok(y>seat.y+1.34)
}
const d5=seats.find(s=>s.id==='F9')
assert.ok(eye.position.distanceTo(new T.Vector3(d5.x,d5.y+1.28,d5.z-.09))<.001)
console.log('Portrait path and F9 destination passed')
for(const aspect of [.39,.46,.5625,1,1.6,2.04]){
 const path=makeFlight(aspect)
 for(let i=0;i<=200;i++){
 path(eye,doors,i/500)
 const {x,y,z}=eye.position
 assert.ok(z<18&&y>1.3&&y<2.7)
 if(z>5&&z<10)assert.ok(x<1.12&&x>-4.42,'clear service counters')
 if(z<4)assert.ok(Math.abs(x)<1.6,'clear velvet ropes')
 }
}
console.log('Foyer clearance passed at six aspect ratios')
const bundle=await build({entryPoints:['src/booking/ticket.tsx'],bundle:true,write:false,format:'esm',jsx:'automatic'})
const api=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const ticket=api.createTicket(['J18','F10','F9'],1,2440)
assert.deepEqual(ticket.seats,['F9','F10','J18'])
assert.match(ticket.id,/^\d{9}$/)
assert.equal(api.barcode(ticket.id).reduce((a,b)=>a+b),176)
const storage=new Map()
globalThis.localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)}
assert.equal(api.saveTickets([ticket]),true)
assert.deepEqual(api.loadTickets(),[ticket])
console.log('Ticket data, barcode widths and local history passed')
await build({entryPoints:['src/booking/layout.ts'],bundle:true,format:'esm',outfile:'.layout.mjs'})
const layout=await import('../.layout.mjs')
assert.equal(new Set(seats.map(a=>a.id)).size,180)
layout.seats.forEach(s=>s.taken=false)
assert.equal(layout.pairs().length,150)
for(const a of layout.pairs()){
 const b=layout.seats[layout.seats.indexOf(a)+1]
 assert.equal(a.row,b.row)
 assert.equal(a.section,b.section)
 assert.ok(Math.abs(b.x-a.x-1.12)<1e-5)
}
console.log('All 150 possible pairs stay together in their section')
const get=id=>layout.seats.find(s=>s.id===id)
const original=[get('C9'),get('H10')]
const swapped=layout.changeView(original,1,get('J18'))
assert.deepEqual(swapped.map(s=>s.id),['C9','J18'])
assert.equal(layout.changeView(swapped,0,get('J18')),swapped)
get('B3').taken=true
assert.equal(layout.changeView(swapped,0,get('B3')),swapped)
assert.ok(+layout.sightline(swapped[0]).distance < +layout.sightline(swapped[1]).distance)
console.log('Seat comparison, blocked seats and distance checks passed')
const volume=scene.getObjectByName('Projection volume')
assert.ok(volume && !volume.material.depthWrite && volume.material.side===T.BackSide)
const verts=volume.geometry.attributes.position
const point=i=>new T.Vector3().fromBufferAttribute(verts,i)
for(let i=0;i<8;i++){
 const v=point(i)
 assert.ok(Math.abs(Math.abs(v.x)-(i<4?.075:10.4))<.0001)
 assert.ok(Math.abs(v.z-(i<4?-.33:-25.975))<.0001)
 assert.ok(Math.abs(Math.abs(v.y-(i<4?6.65:3.1))-(i<4?.075:4.355))<.0001)
}
const indices=volume.geometry.index.array
for(let i=0;i<indices.length;i+=3){
 const tri=new T.Triangle(...Array.from(indices.slice(i,i+3),point))
 assert.ok(tri.getPlane(new T.Plane()).distanceToPoint(new T.Vector3(0,4.9,-13))<0)
}
console.log('Projector aperture, screen coverage and face orientation passed')
assert.ok(!layout.bestSeat().taken)
assert.ok(layout.quality(layout.bestSeat()).score>layout.quality(get('A1')).score)
const originalGeometry=chairs[89].geometry
recline(89,1)
assert.notEqual(chairs[89].geometry,originalGeometry)
assert.ok(chairs[89].geometry.boundingSphere.radius>0)
assert.equal(chairs[88].geometry,originalGeometry)
recline(-1,0)
assert.equal(chairs[89].geometry,originalGeometry)
animateLobby(reflection,2)
crowd(true,1)
crowd(false,2)
console.log('Recommendation, animated lobby, audience and recline reset passed')
for(const name of ['Lounge visitor','Ticket pickup']){
 const guest=scene.getObjectByName(name)
 const mesh=guest.children[0]
 const g=mesh.geometry
 assert.ok(g.index.count>290000)
 assert.equal(g.attributes.position.count,g.attributes.uv.count)
 g.computeBoundingBox()
 assert.ok(Math.abs(g.boundingBox.min.y)<.01 && g.boundingBox.max.y>1.6 && g.boundingBox.max.y<2)
 assert.ok(mesh.material.map.image.src.startsWith('data:image/webp;base64,'))
 assert.equal(reflection.getObjectByName(name).children[0].geometry,g)
}
console.log('Guest meshes, floor contact, embedded textures and reflections passed')
