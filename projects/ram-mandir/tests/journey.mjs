import assert from 'node:assert/strict'
import {build} from 'esbuild'
const bundle=await build({stdin:{contents:"export * from './src/camera/layout';export * from '../../shared/view';export * from './src/location'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {entranceCamera,nearPlane,placeCamera,stops,sightlineToPlane,sample,end,sceneAt,floorWeight,locationDesign}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
assert.ok(stops.length>1)
for(const aspect of [1.78,.46,.412]){
 const camera=entranceCamera(aspect)
 const opening=sample(0,aspect)
 assert.deepEqual(camera.position.toArray(),[opening.x,opening.y,opening.z])
 camera.updateMatrixWorld()
 // The portrait pullback must keep the flag, rear wall and foot of the stairs visible.
 for(const point of [[0,42.25,-45],[-18,5,-57],[8,0,11.2],[0,0,11.2]]){
  const v=camera.position.clone().set(...point).project(camera)
  assert.ok(Math.abs(v.x)<1 && Math.abs(v.y)<1 && Math.abs(v.z)<1)
 }
 assert.equal(camera.aspect,aspect)
}
for(const stop of stops){
 const [x,y,z]=stop.position
 assert.ok(y>0 && Number.isFinite(y))
 assert.ok(sightlineToPlane(x,Math.abs(z)+6,2.54).span>0)
}
assert.throws(()=>sightlineToPlane(0,0,2))
console.log('Camera stops and sightlines passed')
const motion=await build({stdin:{contents:"export * from '../../shared/motion'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {advanceJourney,motionDefaults}=await import('data:text/javascript;base64,'+Buffer.from(motion.outputFiles[0].contents).toString('base64'))
assert.equal(motionDefaults.fps,120)
for(const hz of [60,120]){
 let cursor=0,speed=0
 for(let i=0;i<hz;i++){
 const next=advanceJourney(cursor,1800,speed,1/hz)
 assert.ok(next.cursor>cursor)
 cursor=next.cursor;speed=next.speed
 }
 assert.ok(advanceJourney(cursor,0,speed,1/hz).cursor<cursor)
}
assert.equal(new Set(stops.map(s=>s.id)).size,stops.length)
for(const aspect of [1.6,.46]){
 for(let i=0;i<=end*120;i++){
  const t=i/120,p=sample(t,aspect)
  assert.ok(Object.values(p).every(Number.isFinite))
  assert.ok(p.y>1.4 && p.fov<100)
  if(t>=1&&p.z<locationDesign.gateZ+1)assert.ok(sceneAt(t).open>.95)
  if(Math.abs(p.x)<6.5&&p.z>=0&&p.z<11.2)assert.ok(p.y-(11.2-p.z)*.16/.35>1.15)
  if(i>0){
   const last=sample(t-1/120,aspect)
   assert.ok(Math.abs(last.heading-p.heading)<(t>16?.085:.03))
  }
 }
}
for(const aspect of [1.6,.46]){
 assert.ok(Math.abs(sample(0,aspect).heading-sample(1,aspect).heading)<1)
 assert.ok(Math.abs(sample(16,aspect).heading-sample(17,aspect).heading-2*Math.PI)<1e-6)
 for(let i=0;i<=240;i++){
  const p=sample(16+i/240,aspect)
  assert.ok(Math.hypot(p.x,p.z+26)>70)
 }
}
assert.equal(sceneAt(9).open,0)
assert.equal(sceneAt(11).tilak,1)
assert.equal(sceneAt(16).night,0)
assert.equal(sceneAt(16.5).night,.5)
assert.equal(sceneAt(17).night,1)
const tourBundle=await build({entryPoints:['src/camera/tour.ts'],bundle:true,write:false,format:'esm'})
const {times,duration,atTime,timeAt,offeringPhase,playbackInterval}=await import('data:text/javascript;base64,'+Buffer.from(tourBundle.outputFiles[0].contents).toString('base64'))
assert.equal(times.length,stops.length)
times.forEach((time,i)=>assert.equal(atTime(time),i))
for(let frame=1;frame<=duration*120;frame++){
 const t=frame/120
 const position=atTime(t)
 assert.ok(position>atTime(t-1/120))
 assert.ok(Math.abs(atTime(timeAt(position))-position)<1e-6)
 const p=sample(position,1.65)
 if(position>=1&&position<4 && p.z>0 && p.z<11.2)assert.ok(Math.abs(p.x)<3.1)
 if(position>=1&&position<16&&p.x<-2 && p.z<-28 && p.x>-28)assert.ok(Math.abs(p.z+30)<1.5)
}
console.log('Guided playback, scrub recovery and exit clearance passed')
assert.ok(sample(11,.46).fov<25)

// Keep a full-length view for the first seven seconds. Complete three
// 12-second offerings before turning towards the southern portico.
assert.equal(times[1],10)
assert.equal(times[10],85)
assert.equal(times[12],126)
assert.equal(atTime(times[12]+36),12.21)
assert.equal(atTime(times[12]+48),12.34)
assert.equal(duration,249)
assert.ok(atTime(times[10]+7)<10.07)
for(const a of [.46,1.6]){
 for(const start of [0,6.5,14.5]){
  const initial=sample(atTime(times[11]+start),a)
  for(let i=1;i<=35;i++)assert.deepEqual(sample(atTime(times[11]+start+i/10),a),initial)
 }
}
// The view must cross the centreline and keep the entire crown in frame.
for(const aspect of [.46,1.6]){
 assert.ok(sample(11.18,aspect).x>1 && sample(11.56,aspect).x<-.8)
 for(const t of [11,11.18,11.56]){
  const camera=entranceCamera(aspect)
  const pose=sample(t,aspect)
  camera.position.set(pose.x,pose.y,pose.z)
  camera.rotation.set(pose.pitch,-pose.heading,0,'YXZ')
  camera.fov=pose.fov
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  for(const x of [-.18,0,.18]){
   const point=camera.position.clone().set(x,9.47,-38.87).project(camera)
   assert.ok(Math.abs(point.x)<1 && Math.abs(point.y)<1)
  }
 }
}
assert.equal(offeringPhase(0),0)
assert.equal(offeringPhase(36),3)
for(let i=1;i<=3600;i++){
 const step=offeringPhase(i/100)-offeringPhase((i-1)/100)
 assert.ok(step>=0&&step<.00091)
}
for(const aspect of [.46,1.6]){
 for(let i=0;i<=48*4;i++){
  const u=atTime(times[12]+i/4)
  const camera=entranceCamera(aspect)
  const pose=sample(u,aspect)
  camera.position.set(pose.x,pose.y,pose.z)
  camera.rotation.set(pose.pitch,-pose.heading,0,'YXZ')
  camera.fov=pose.fov
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  for(const xyz of [[-1.15,6.9,-36.61],[0,9.75,-39],[0,5.84,-39]]){
   const pt=camera.position.clone().set(...xyz).project(camera)
   assert.ok(Math.abs(pt.x)<1&&Math.abs(pt.y)<1)
  }
 }
}
console.log('Darshan timing and aarti framing passed')

// The orbit has its own crane lift. Its offset must be fully released at
// the join so scrubbing across the forecourt does not snap vertically.
for(const aspect of [1.78,1.6,.46,.412])for(const join of [1,16]){
 const a=sample(join-1e-6,aspect),b=sample(join,aspect)
 assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.001)
 assert.ok(Math.abs(a.pitch-b.pitch)<.00001)
 assert.ok(Math.abs(a.fov-b.fov)<.0001)
}
console.log('Orbit and forecourt join passed')

// The opening is a short reveal. The final chapter alone covers 360°.
// Verify the closing path in clock time, including portrait aspect ratios.
assert.equal(times[16],214)
assert.equal(times[17]-times[16],35)
for(const aspect of [.412,.46,1.6,1.78]){
 let last=sample(16,aspect),dusk=0
 for(let i=1;i<=35*60;i++){
  const t=atTime(times[16]+i/60),p=sample(t,aspect)
  const glow=sceneAt(t).night
  assert.ok(glow>=dusk&&glow-dusk<.002)
  assert.ok(last.heading>=p.heading-1e-6)
  assert.ok(Math.hypot(p.x-last.x,p.z-last.z,p.y-last.y)<1.25)
  assert.ok(Math.abs(p.pitch-last.pitch)<.006)
  assert.ok(Math.abs(p.heading-last.heading)<.006)
  last=p
  dusk=glow
 }
 const start=sample(16,aspect)
 assert.ok(Math.hypot(last.x-start.x,last.y-start.y,last.z-start.z)<1e-5)
 assert.equal(dusk,1)
}
const angularStep=offeringPhase(12.01)-offeringPhase(12)
for(let i=300;i<=3300;i++){
 const t=i*.01
 assert.ok(Math.abs(offeringPhase(t+.01)-offeringPhase(t)-angularStep)<1e-10)
}
console.log('Dusk circuit and steady aarti cadence passed')

// Scrub over every reflection boundary in both directions.
for(const [a,b] of [[3.55,3.91],[9.62,9.84],[12.39,12.60],[13.24,13.51]]){
 const direction=Math.sign(floorWeight(b)-floorWeight(a))
 assert.equal(Math.abs(direction),1)
 for(let i=1;i<=240;i++){
  const t=a+(b-a)*i/240,delta=direction*(floorWeight(t)-floorWeight(t-(b-a)/240))
  assert.ok(delta>=-1e-12&&delta<.007)
 }
}
for(const i of [0,3,10,11,12,14,17])assert.equal(floorWeight(i),0)
for(const i of [4,7,9,13])assert.equal(floorWeight(i),1)

// Uneven callbacks on the stairs used to move the lens by alternating
// long and short steps. Check both local jitter and long-term timing.
for(const hz of [24,30,60,120]){
 const ms=1000/hz
 assert.equal(playbackInterval(0,ms),ms)
 assert.equal(playbackInterval(ms,ms),ms)
}
let filtered=25,total=0,worst=0
for(let i=0;i<600;i++){
 const next=playbackInterval(filtered,i%2?17:33)
 worst=Math.max(worst,Math.abs(next-filtered))
 total+=next
 filtered=next
}
assert.ok(worst<2.3&&Math.abs(total-15000)<5)
assert.ok(playbackInterval(filtered,5000)<30)
assert.equal(playbackInterval(0,5000),42)
console.log('Guided playback interval smoothing and stall limits passed')

// Keep the entrance, hands, tray and doorway on the original near plane.
// Out on the orbit a millimetre at 100 m must span a full depth step.
for(const aspect of [16/9,9/16]){
 const camera=entranceCamera(aspect)
 for(const t of [0,.5,1,2,4,6,8,9,10,11,12,12.48,13,14,15,16,16.75,17]){
  placeCamera(camera,t)
  const wide=t<=1||t>=16
  assert.equal(camera.near,wide?1:.035)
  if(wide){
   const depth=z=>(1/camera.near-1/z)/(1/camera.near-1/camera.far)
   assert.ok((depth(100.001)-depth(100))*0xffffff>1)
  }
 }
}
for(let i=1;i<=17000;i++){
 const a=nearPlane((i-1)/1000),b=nearPlane(i/1000)
 assert.ok(b>=.035&&b<=1&&Math.abs(a-b)<.004)
}
console.log('Forecourt depth precision and close-up clearance passed')
