import assert from 'node:assert/strict'
import {build} from 'esbuild'
const bundle=await build({stdin:{contents:"export * from './src/camera/layout';export * from '../../shared/view';export * from './src/location'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {entranceCamera,stops,sightlineToPlane,sample,end,sceneAt,locationDesign}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
assert.ok(stops.length>1)
for(const aspect of [1.78,.46]){
 const camera=entranceCamera(aspect)
 assert.deepEqual(camera.position.toArray(),stops[0].position)
 camera.updateMatrixWorld()
 const target=camera.position.clone().set(...stops[0].target).project(camera)
 assert.ok(Math.hypot(target.x,target.y)<1e-6 && Math.abs(target.z)<1)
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
 let crossed=false
 const frames=[]
 for(let i=0;i<=end*120;i++){
  const t=i/120,p=sample(t,aspect),state=sceneAt(t)
  assert.ok(Object.values(p).every(Number.isFinite))
  assert.ok(p.y>.85&&p.y<2&&p.fov>30&&p.fov<95)
  if(Math.abs(p.z-locationDesign.gateZ)<.3){
   assert.ok(Math.abs(p.x)+.35<1.41*state.open,'Door clearance')
   crossed=true
  }
  if(i){
   const prev=frames[i-1].p
   assert.ok(Math.hypot(prev.x-p.x,prev.y-p.y,prev.z-p.z)<.05)
   assert.ok(Math.abs(prev.heading-p.heading)<.02)
  }
  frames.push({p,state})
 }
 assert.ok(crossed)
 for(let i=end*120;i>=0;i--)assert.deepEqual({p:sample(i/120,aspect),state:sceneAt(i/120)},frames[i])
}
const close=sample(stops.findIndex(s=>s.id==='seat'),1.6)
const aim=Math.atan2(locationDesign.seatX-close.x,close.z-locationDesign.seatZ)
assert.ok(Math.abs(aim-close.heading)<.12,'The seat must fill the close-up')
assert.equal(sceneAt(7).night,1)
assert.equal(sceneAt(end).night,0)
console.log('Reversible camera, lens, gate clearance and lighting passed in both orientations')
