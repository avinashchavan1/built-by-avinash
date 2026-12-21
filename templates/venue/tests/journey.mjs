import assert from 'node:assert/strict'
import {build} from 'esbuild'
const bundle=await build({stdin:{contents:"export * from './src/camera/layout';export * from '../../shared/view'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {entranceCamera,stops,sightlineToPlane}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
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
 assert.ok(sightlineToPlane(x,z+6,2.54).span>0)
}
assert.throws(()=>sightlineToPlane(0,0,2))
console.log('Camera stops and sightlines passed')
