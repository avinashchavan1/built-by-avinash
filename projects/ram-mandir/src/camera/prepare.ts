import {Camera,InstancedMesh,Mesh,Scene,Vector4,WebGLRenderer} from 'three'

// Prepare every mesh before the first visible render, including the reverse
// faces of the doors and the people outside the opening camera frustum.
// A scissored pass uploads all vertex buffers and prepares the real shaders.
// One instance per batch suffices because the instance buffer is shared.
export function prepareWalk(gl:WebGLRenderer,scene:Scene,camera:Camera){
 const scissor=gl.getScissor(new Vector4()),test=gl.getScissorTest()
 const mask=camera.layers.mask,shadows=gl.shadowMap.autoUpdate
 const restore:(()=>void)[]=[]
 try{
  scene.traverse(obj=>{
   const visible=obj.visible
   restore.push(()=>{obj.visible=visible})
   obj.visible=true
   if(!(obj instanceof Mesh))return
   const cull=obj.frustumCulled
   obj.frustumCulled=false
   restore.push(()=>{obj.frustumCulled=cull})
   if(obj instanceof InstancedMesh){
    // Three caches this during sorting. Measure the complete batch so
    // later cameras never cull it using only the first instance.
    if(!obj.boundingSphere)obj.computeBoundingSphere()
    const count=obj.count
    obj.count=Math.min(1,count)
    restore.push(()=>{obj.count=count})
   }
  })
  // The mirror prepares the second camera and the reflected materials.
  camera.layers.enable(1)
  gl.shadowMap.autoUpdate=false
  gl.setScissorTest(true)
  gl.setScissor(0,0,1,1)
  gl.render(scene,camera)
 }finally{
  for(const reset of restore)reset()
  camera.layers.mask=mask
  gl.shadowMap.autoUpdate=shadows
  gl.setScissor(scissor)
  gl.setScissorTest(test)
 }
}
