import assert from 'node:assert/strict'
import {build} from 'esbuild'
const bundle=await build({stdin:{contents:"export * from './src/camera/glide';export * from './src/camera/journey';export * from './src/camera/flight';export * from './src/booking/layout';export * from '../../shared/view'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {stops,sightlineToPlane}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
assert.ok(stops.length>1)
for(const stop of stops){
 const [x,y,z]=stop.position
 assert.ok(y>0 && Number.isFinite(y))
 assert.ok(sightlineToPlane(0,Math.hypot(x,z),3.05).span>0)
}
assert.throws(()=>sightlineToPlane(0,0,2))
console.log('Camera stops and sightlines passed')
const {Glide,seats,routes,total,flight,sample,air,standView,selection,track,length}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
assert.equal(new Set(seats.map(s=>s.id)).size,480)
assert.equal(total([seats[0],seats[2]]),9600)
assert.ok(!seats.some(s=>s.taken))
assert.equal(routes.flat().length,12)
for(const seat of seats)assert.ok(seat.position.every(Number.isFinite))

for(const s of seats){
 assert.ok(air(s,1).every((n,i)=>Math.abs(n-s.position[i])<.0001))
 assert.deepEqual(air(s,0),air(sample,0))
 for(let i=0;i<=100;i++){
 const [x,y,z]=air(s,i/100)
 if(y>57&&y<73)assert.ok(Math.hypot(x,z)<115)
 }
}
for(const t of [0,18,27,30,34])assert.ok(flight(t).every(Number.isFinite))
assert.ok(flight(0).every((v,i)=>Math.abs(v-flight(18)[i])<.0001))
assert.deepEqual(flight(27),air(sample,1))
assert.deepEqual(flight(34),air(sample,0))

for(const [i,s] of seats.entries()){
 const k=Math.floor(i/24)
 assert.deepEqual(standView(k,s,0).eye,air(sample,0))
 assert.ok(standView(k,s,2).eye.every((n,j)=>Math.abs(n-s.position[j])<.00001))
 for(let t=0;t<=200;t++){
 const {eye,target}=standView(k,s,t/100)
 assert.ok([...eye,...target].every(Number.isFinite))
 if(eye[1]>57&&eye[1]<73)assert.ok(Math.hypot(eye[0],eye[2])<115)
 }
}
console.log('Checked drone and all stand-to-seat paths')
const delivery=await build({stdin:{contents:"export * from './src/practice/delivery';export * from './src/players/expression';export * from './src/practice/captured';export * from './src/camera/follow';export * from './src/camera/tracking';export {Mesh,MeshStandardMaterial,SphereGeometry,PerspectiveCamera,Vector3} from 'three'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {seatLens,ballTracking,Mesh,MeshStandardMaterial,SphereGeometry,followCamera,replaySpeed,expression,Vector3,gait,approach,keeper,score,tracked,bat,bowler,release,bounce,impact,ballAt,period,ballLength,plays}=await import('data:text/javascript;base64,'+Buffer.from(delivery.outputFiles[0].contents).toString('base64'))
for(const walking of [true,false]){
 for(let frame=0;frame<=120;frame++){
 const pose=gait(new Vector3(1,0,2),.75,frame/120,walking)
 assert.ok(Math.abs(Math.min(...pose.feet.map(p=>p.y))-.094)<1e-6)
 assert.ok(pose.hip.distanceTo(pose.chest)<.68)
 assert.ok(pose.feet.every(p=>p.distanceTo(pose.hip)<1.18))
 }
}
const origin=new Vector3(0,.94,0)
const walkIn=gait(origin,Math.PI,1)
const before=walkIn.hands[0].clone()
approach(walkIn,origin,1)
assert.ok(before.distanceTo(walkIn.hands[0])>.01)
assert.equal(keeper(-2).weight,0)
assert.equal(keeper(0).weight,1)
assert.equal(keeper(1).weight,0)
assert.ok(keeper(-.45).hands[1].distanceTo(keeper(.15).hands[1])>.1)
for(let i=-150;i<=100;i++){
 const a=keeper(i/100),b=keeper((i+1)/100)
 assert.ok(a.hands.every((v,j)=>v.distanceTo(b.hands[j])<.16))
}
console.log('Checked reference approach, keeper movement and blending')
for(const name of ['bowling','drive','cut']){
 assert.equal(tracked(name,0).blend,1)
 assert.equal(tracked(name,-2).blend,0)
 assert.equal(tracked(name,2).blend,0)
}
assert.deepEqual(plays.map((_,i)=>score(i*15+14).value),[116,117,119,119,120,120])
assert.equal(score(89.9).over,'19.0')
assert.equal(new Set(plays.map((_,i)=>ballAt(bounce,i).z)).size,6)
console.log('Checked optical gait grounding, markerless clips, six lengths and running score')
assert.ok(bowler(0).pelvis.z-bowler(release).pelvis.z>17)
assert.ok(ballAt(release).distanceTo(bowler(release).wrist)<.08)
assert.ok(ballAt(release).y>2)
assert.equal(ballAt(bounce).y,.036)
assert.ok(ballAt(bounce-.01).y>ballAt(bounce).y&&ballAt(bounce+.01).y>ballAt(bounce).y)
assert.ok(ballAt(impact-.01).z>ballAt(impact).z&&ballAt(impact+.01).z>ballAt(impact).z)
const hit=bat(impact)
assert.ok(Math.abs(ballAt(impact).distanceTo(hit.grip.clone().addScaledVector(hit.direction,.59))-.062)<.003)
assert.ok(bat(impact+.001).point.z-bat(impact-.001).point.z>.012)
assert.equal(period,90)
for(const key of ['pelvis','wrist','chest'])assert.ok(bowler(0)[key].distanceTo(bowler(ballLength)[key])<1e-6)
for(let i=1;i<=period*1000;i++){
 const t=(i-1)%(ballLength*1000)/1000+.001,n=Math.floor((i-1)/(ballLength*1000)),p=ballAt(t,n),b=bat(t,n)
 assert.ok(p.y>=.0359&&p.distanceTo(ballAt(t-.001,n))<.06,'ball '+n+' at '+t)
 assert.ok(bowler(t).pelvis.distanceTo(bowler(t-.001).pelvis)<.01,'bowler at '+t)
 assert.ok(b.grip.clone().addScaledVector(b.direction,.731).y>0)
}
for(const [i,[,x,z,duration]] of plays.entries()){
 const pickup=ballAt(impact+duration,i)
 assert.ok(Math.hypot(pickup.x-x,pickup.z-z)<.001)
 assert.ok(ballAt(ballLength,i).distanceTo(ballAt(0))<1e-6)
}
console.log('90s over, 6 pickups, ball returns, running continuity, bounce and contact passed')

assert.deepEqual(track(length).eye,[0,360,0])
assert.equal(track(length).pitch,-Math.PI/2)
assert.equal(track(length).yaw,0)
for(let p=1;p<=length;p++){
 const frame=track(p)
 assert.ok([...frame.eye,frame.yaw,frame.pitch,frame.fov].every(Number.isFinite))
 assert.ok(Math.hypot(...frame.eye.map((n,i)=>n-track(p-1).eye[i]))<6)
}
for(const [i,s] of seats.entries()){
 const k=Math.floor(i/24)
 assert.deepEqual(selection(k,s,0).eye.map(x=>x+0),track(length).eye)
 for(let t=0;t<=200;t++){
 const [x,y,z]=selection(k,s,t/100).eye
 if(y>57&&y<73)assert.ok(Math.hypot(x,z)<118)
 }
 assert.ok(selection(k,s,2).eye.every((v,j)=>Math.abs(v-s.position[j])<.0001))
}
console.log('Checked connected route, overhead alignment and all 480 seat paths')

let previous=track(0)
for(let p=.25;p<=length;p+=.25){
 const frame=track(p),[x,y,z]=frame.eye,r=Math.hypot(x,z)
 assert.ok(Math.hypot(frame.yaw-previous.yaw,frame.pitch-previous.pitch)<.0075,'turn at '+p)
 previous=frame
 if(p>800&&p<1010&&z>=94.4&&z<=155){
 assert.ok(Math.abs(x)<2.8&&y>11.02&&y<12.97,'tunnel at '+p)
 }else if(r>=80&&r<118.4){
 assert.ok(y>2.3+.42*Math.floor((r-80)/.8)+.9,'lower tier at '+p)
 }
 if(r>=112&&r<153.6&&y>=29)assert.ok(y>31+.55*Math.floor((r-112)/.8)+.9,'upper tier at '+p)
 if(z>110&&z<117&&p>1100&&p<1305)assert.ok(y>26.4&&y<28,'suite at '+p)
 if(y<2.8){
 assert.ok(Math.hypot(x-.46,z+9.31)>2.5,'striker at '+p)
 if(z>3)assert.ok(Math.abs(x+.91)>3,'bowler at '+p)
 }
}
for(const hz of [24,60,120]){
 const g=new Glide()
 let p=0
 for(const dest of [length,0]){
 g.aim(dest)
 for(let i=0;g.active&&i<hz*40;i++){
 const next=g.advance(i===30?.5:1/hz)
 const a=track(p),b=track(next)
 assert.ok(dest?next>=p:next<=p)
 assert.ok(Math.abs(b.yaw-a.yaw)<.14)
 p=next
 }
 assert.equal(p,dest)
 }
 const fling=new Glide(1830)
 fling.aim(length,true)
 assert.ok(fling.goal<length)
 for(let i=0;i<hz*2;i++)fling.advance(1/hz)
 assert.ok(!fling.active)
}
console.log('Checked tunnel, suite, tiers, player separation and bidirectional motion at 24/60/120 Hz')

// Exercise actual instance transforms without needing a WebGL context.
const geometry=await build({stdin:{contents:"export * from './src/stadium/sofa';export {Box3,Vector3 as Eye} from 'three';export * from './src/stadium/bowl';export {inventory,rowName} from './src/booking/layout';export * from './src/environment/district';export {Scene,PerspectiveCamera,Matrix4} from 'three'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm',loader:{'.png':'empty'},plugins:[{
 name:'geometry-only',setup(api){
 api.onLoad({filter:/surface\.ts$/},()=>({contents:"import {Texture} from 'three';export function paint(){return new Texture()}"}))
 }
}]})
const {suiteSofas,Box3,Eye,bowl,district,inventory,rowName,Scene,PerspectiveCamera,Matrix4}=await import('data:text/javascript;base64,'+Buffer.from(geometry.outputFiles[0].contents).toString('base64'))
const world=new Scene(),camera=new PerspectiveCamera(),matrix=new Matrix4()
const update=bowl(world)
globalThis.document={createElementNS:()=>({addEventListener(){}})}
district(world)
delete globalThis.document
camera.position.set(0,360,0)
update(camera)
for(const mesh of world.children.filter(o=>o.isInstancedMesh)){
 for(let i=0;i<mesh.count;i++){
 mesh.getMatrixAt(i,matrix)
 const e=matrix.elements
 assert.ok(Math.hypot(e[12],e[14])>70,'Stray geometry over field at instance '+i)
 }
}
const plates=world.children.find(o=>o.geometry?.attributes.digit)
const ids=new Set()
for(const seat of inventory.values()){
 const key=seat.section+' '+seat.row+seat.number
 assert.ok(!ids.has(key),key)
 ids.add(key)
 assert.ok(seat.number>0&&seat.number<=32&&!seat.taken)
}
assert.equal(inventory.size,world.children.find(m=>m.isInstancedMesh&&m.instanceMatrix.count===160000).count)
for(let k=0;k<20;k++){
 const {eye,target}=selection(k,null,1)
 camera.position.set(...eye);camera.lookAt(...target);camera.updateMatrixWorld()
 camera.userData={section:k,ticketKey:String(k),picking:true}
 update(camera)
 assert.ok(plates.count>=24)
 assert.equal(plates.count,world.userData.nearby.length)
 for(const [i,s] of world.userData.nearby.entries()){
 const code=plates.geometry.attributes.digit.getX(i)
 plates.getMatrixAt(i,matrix)
 const e=matrix.elements
 assert.ok(Math.hypot(e[12]-s.position[0],e[14]-s.position[2])<.001)
 assert.equal(rowName(Math.floor(code/32)),s.row)
 assert.equal(code%32+1,s.number)
 const end=selection(k,s,2).eye
 assert.ok(end.every((v,j)=>Math.abs(v-s.position[j])<.001))
 }
}
console.log('Verified field clearance, '+inventory.size+' physical chairs, ink and selectable coordinates in every stand')

// Keep the offline motion rig compatible with the packed head and garment meshes.
const {readFileSync}=await import('node:fs')
const meshData=name=>JSON.parse(readFileSync(new URL('../'+name,import.meta.url),'utf8'))
const roster=meshData('roster.json')
const {f,uv,scanUV,jaw,oral,features}=meshData('face-rig.json')
const shirtNumbers=[18,93,45,7,22,33,63,8,12,1,11,35,16]
const unique=new Set(),scans=new Set(),maps=new Set()
assert.equal(Object.keys(roster).length,shirtNumbers.length)
for(const id of shirtNumbers){
 const {p,scan}=roster[id]
 const count=p.length/3
 assert.ok(count>5000&&p.every(Number.isFinite))
 assert.equal(features.length,count)
 assert.ok(features.every(v=>v.length===11&&v.every(Number.isFinite)))
 assert.ok(f.every(i=>Number.isInteger(i)&&i>=0&&i<count))
 for(const channel of [jaw,oral,uv,scanUV])assert.ok(channel.every(Number.isFinite))
 assert.equal(oral.length,count)
 assert.equal(jaw.length,count)
 assert.equal(uv.length,2*count)
 assert.equal(scanUV.length,2*count)
 unique.add(JSON.stringify(p))
 scans.add(scan)
 maps.add(readFileSync(new URL('../player-'+id+'.jpg',import.meta.url)).toString('base64'))
}
for(const values of [unique,scans,maps])assert.equal(values.size,13)
const {torso,arm,leg}=meshData('athletic.json')
assert.ok(torso.length===32&&torso.every(row=>row.length===25&&row.every(n=>n>0&&n<.3)))
for(const part of [arm,leg])assert.ok(part.f.every(i=>i>=0&&i<part.p.length/3))
console.log('Checked 13 unique scan sources, surfaces, diffuse maps, facial weights and fitted athletic mesh')
for(const id of [93,18,45,1]){
 for(let tick=0;tick<5400;tick++){
 const clock=tick/60
 const pose=expression(clock,id,id===18)
 assert.ok(Object.values(pose).every(v=>Number.isFinite(v)&&v>=0&&v<=1))
 if(clock%15>=release&&clock%15<=impact)assert.equal(pose.blink,0)
 }
}
assert.ok(expression(release,93,false).jaw>expression(2,93,false).jaw)
assert.ok(expression(impact,18,true).load>expression(2,18,true).load)
console.log('Checked role-based expressions, facial channels and visibility during the delivery')
const performanceData=JSON.parse(await (await import('node:fs/promises')).readFile('performance.json','utf8'))
assert.equal(performanceData.effort.length+performanceData.watch.length,178)
for(const track of [performanceData.effort,performanceData.watch]){
 assert.ok(track.every(row=>row.length===performanceData.channels.length&&row.every(v=>v>=0&&v<=1000)))
}
const sampled=Array.from({length:360},(_,i)=>expression(i/24,93,false))
assert.ok(sampled.some(x=>Math.abs(x.blink-x.rightBlink)>.05))
assert.ok(sampled.some(x=>x.pucker>.25))
assert.ok(Math.abs(track(520).yaw-track(0).yaw)<Math.PI/4)
assert.equal(track(0,true).yaw,-2*Math.PI)
const clips=JSON.parse(await (await import('node:fs/promises')).readFile('training.json','utf8'))
assert.equal(clips.focus.length+clips.response.length,56)
for(const frame of [...clips.focus,...clips.response])assert.ok(frame.length===10&&frame.every(x=>x>=0&&x<=1000))
const crossing=impact+2.84
const atRope=ballAt(crossing)
assert.ok(Math.abs(Math.hypot(atRope.x,atRope.z)-72)<.001&&atRope.y>.084)
assert.equal(score(crossing-.001).value,112)
assert.equal(score(crossing).value,116)
assert.ok(replaySpeed(impact)<.1&&replaySpeed(impact+1)===1)
for(const aspect of [16/9,390/844]){
 const camera=new PerspectiveCamera(34,aspect,.045,2100)
 let peak=0,when=0
 for(let d=0;d<6;d++){
 for(let n=0;n<900;n++){
 const t=n/60
 const old=camera.quaternion.clone()
 followCamera(camera,15*d+t,1,aspect)
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 const change=old.angleTo(camera.quaternion)*replaySpeed(t)
 if(n&&change>peak){peak=change;when=15*d+t}
 assert.ok(camera.position.y>1&&Math.hypot(camera.position.x,camera.position.z)<75)
 if(t<release||t>impact+plays[d][3])continue
 const ball=ballAt(t,d).project(camera)
 assert.ok(Math.max(Math.abs(ball.x),Math.abs(ball.y))<.94&&ball.z<1,'ball out of frame '+d+' '+t+' '+[ball.x,ball.y])
 }
 }
 assert.ok(peak<.06,'camera turn at '+when)
 console.log('Largest replay angle per frame',peak,when)
}

// The optional trace must never scale the leather or its children.
{
 const scene=new Scene(),cam=new PerspectiveCamera(40,1.5,.045,2100)
 const ball=new Mesh(new SphereGeometry(.036),new MeshStandardMaterial())
 const trace=ballTracking(scene,ball)
 for(const distance of [1,12,100,180,360])for(const assist of [true,false]){
 cam.position.set(0,distance,0)
 cam.userData.assist=assist
 for(const t of [release,release+.2,impact,crossing,8.2]){
 ball.position.copy(ballAt(t))
 trace(cam,t)
 assert.deepEqual(ball.scale.toArray(),[1,1,1])
 }
 }
 console.log('Checked constant ball scale with tracking on and off')
}

// Seated tracking is optical only. Sample both tiers and hospitality,
 // including the closest approach to the boundary and the return throws.
for(const aspect of [1080/630,390/844]){
 const lens=new PerspectiveCamera(57,aspect,.045,2100)
 for(const s of seats.filter((_,i)=>i%24===0)){
 lens.position.set(...s.position)
 for(let i=0;i<6;i++){
 for(let t=release;t<impact+plays[i][3]+.7;t+=.06){
 lens.zoom=1
 seatLens(lens,ballLength*i+t,1,aspect)
 assert.deepEqual(lens.position.toArray(),s.position)
 lens.updateMatrixWorld();lens.updateProjectionMatrix()
 const screen=ballAt(t,i).project(lens)
 assert.ok(Math.max(Math.abs(screen.x),Math.abs(screen.y))<.65&&screen.z<1)
 }
 }
 }
}
console.log('Fixed seat origin and ball framing passed for all 20 sections')

const sofas=suiteSofas()
assert.equal(sofas.children.length,4)
sofas.updateMatrixWorld()
for(const sofa of sofas.children){
 const bounds=new Box3()
 for(const part of sofa.children){
  if(part.material.transparent)continue // floor shadow
  bounds.expandByObject(part,true)
 }
 assert.ok(Math.abs(bounds.min.y-25)<.001 && bounds.max.y>26)
 assert.ok(Math.max(Math.abs(bounds.min.x),Math.abs(bounds.max.x))<3.1)
 for(let p=1060;p<=1305;p++){
  assert.ok(bounds.distanceToPoint(new Eye(...track(p).eye))>.9)
 }
}
console.log('Suite furniture grounded and camera aisle clear')
