import * as T from 'three'

// At a fixed eye point every viewing ray is independent of the head rotation.
// Capture six directions in small tiles during idle refreshes. Reuse only at
// that exact eye point, with all material and scene controls unchanged.
export function headTurn(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera){
 const tileSize=1536,side=tileSize*3
 const directions=[
  new T.Quaternion(),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2),
  new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2),
  new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2),
  new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2),
  new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI)]
 const base=new T.Quaternion(),rotation=new T.Matrix3(),rayScale=new T.Vector2()
 const view=new T.PerspectiveCamera(90,1,camera.near,camera.far)
 const faces=directions.map(()=>new T.WebGLRenderTarget(side,side,{depthBuffer:false}))
 const tile=new T.WebGLRenderTarget(tileSize,tileSize,{samples:4})
 // Use the same final-display shader variant, tone map and sRGB transfer
 // as the default framebuffer. The underlying RGBA8 stores display values.
 Object.assign(tile,{isXRRenderTarget:true})
 tile.texture.colorSpace=T.SRGBColorSpace
 tile.texture.internalFormat='RGBA8'
 const material=new T.ShaderMaterial({
  uniforms:{rotation:{value:rotation},rayScale:{value:rayScale},faces:{value:faces.map(f=>f.texture)}},
  depthWrite:false,depthTest:false,toneMapped:false,
  vertexShader:`uniform mat3 rotation;uniform vec2 rayScale;varying vec3 ray;
   void main(){ray=rotation*vec3(position.xy*rayScale,-1.);gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D faces[6];varying vec3 ray;
   void main(){
    vec3 a=abs(ray);
    vec3 p=ray*(0.5/max(a.x,max(a.y,a.z)));
    if(a.z>=max(a.x,a.y))
     gl_FragColor=p.z<0.?texture2D(faces[0],.5+p.xy):texture2D(faces[5],.5+vec2(-p.x,p.y));
    else if(a.x>=a.y)
     gl_FragColor=p.x>0.?texture2D(faces[1],.5+p.zy):texture2D(faces[2],.5+vec2(-p.z,p.y));
    else gl_FragColor=p.y>0.?texture2D(faces[3],.5+p.xz):texture2D(faces[4],.5+vec2(p.x,-p.z));
   }`})
 const pass=new T.Mesh(new T.PlaneGeometry(2,2),material)
 pass.frustumCulled=false
 const flat=new T.Camera(),delta=new T.Quaternion(),matrix=new T.Matrix4()
 let task=0,ready=false,enabled=false
 function warm(){
  if(renderer.capabilities.maxTextureSize<side||renderer.capabilities.maxSamples<4||
     matchMedia('(pointer: coarse)').matches)return
  const gl=renderer.getContext()
  if(gl.getError()!==gl.NO_ERROR)return
  for(const face of faces)renderer.initRenderTarget(face)
  renderer.initRenderTarget(tile)
  if(gl.getError()!==gl.NO_ERROR){
   for(const face of faces)face.dispose()
   tile.dispose()
   return
  }
  rayScale.set(1,1)
  renderer.render(pass,flat)
  enabled=gl.getError()===gl.NO_ERROR
 }
 function cancel(){
  cancelAnimationFrame(task);task=0;ready=false
  delete renderer.domElement.dataset.turn
 }
 function prepare(valid:()=>boolean){
  cancel()
  if(!enabled)return
  base.copy(camera.quaternion).invert()
  view.position.copy(camera.position)
  const h=Math.tan(T.MathUtils.degToRad(camera.fov/2))
  rayScale.set(h*camera.aspect,h)
  let n=0
  function build(){
   if(!valid())return
   const index=Math.floor(n/9),x=n%3,y=Math.floor(n/3)%3
   const face=faces[index]
   view.quaternion.copy(camera.quaternion).multiply(directions[index])
   view.setViewOffset(side,side,x*tileSize,y*tileSize,tileSize,tileSize)
   const update=scene.matrixWorldAutoUpdate
   scene.matrixWorldAutoUpdate=false
   try{
    renderer.setRenderTarget(tile)
    renderer.render(scene,view)
   }finally{
    renderer.setRenderTarget(null)
    scene.matrixWorldAutoUpdate=update
   }
   renderer.copyTextureToTexture(tile.texture,face.texture,null,new T.Vector2(x*tileSize,(2-y)*tileSize))
   if(++n<54)task=requestAnimationFrame(build)
   else{
    render()
    ready=true
    renderer.domElement.dataset.turn='ready'
   }
  }
  task=requestAnimationFrame(build)
 }
 function render(){
  rotation.setFromMatrix4(matrix.makeRotationFromQuaternion(delta.copy(base).multiply(camera.quaternion)))
  renderer.render(pass,flat)
 }
 return {warm,prepare,cancel,render,get ready(){return ready}}
}
