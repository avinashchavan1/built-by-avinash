import * as T from 'three'

// Linear diffuse radiance in RGB and positive view-space metres in alpha.
export const scattering={
 skinMode:{value:0},skinSize:{value:new T.Vector2()},skinFocal:{value:1},
 skinSource:{value:null as T.Texture|null},skinHorizontal:{value:null as T.Texture|null}
}
export const kernel=`
uniform sampler2D skinSource,skinHorizontal;
uniform int skinMode;
uniform vec2 skinSize;
uniform float skinFocal;
vec4 diffuseAxis(sampler2D image, vec2 axis){
 vec2 uv=gl_FragCoord.xy/skinSize;
 vec4 centre=texture2D(image,uv);
 if(centre.a<=0.)return centre;
 // Truncated Gaussian profiles with standard deviations in millimetres.
 float pxPerMM=.001*skinFocal/centre.a;
 float stride=max(1.,floor(pxPerMM*1.1+.5));
 vec3 sum=centre.rgb,energy=vec3(1.);
 for(int i=-6;i<=6;i++){
  if(i==0)continue;
  float px=float(i)*stride;
  vec4 tap=texture2D(image,uv+axis*px/skinSize);
  float dz=(tap.a-centre.a)*1000.;
  float distance2=pow(abs(px/pxPerMM),2.)+dz*dz;
  vec3 w=exp(-.5*distance2/vec3(5.76,1.69,.81));
  sum+=tap.rgb*w;energy+=w;
 }
 return vec4(sum/energy,centre.a);
}`

export function diffusion(r:T.WebGLRenderer,stage:T.Scene){
 const supported=r.extensions.has('EXT_color_buffer_float')||r.extensions.has('EXT_color_buffer_half_float')
 const opts={type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter}
 const flux=new T.WebGLRenderTarget(1,1,opts)
 const horizontal=new T.WebGLRenderTarget(1,1,{...opts,depthBuffer:false})
 const quad=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,2)
 quad.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:scattering,depthTest:false,depthWrite:false,
 vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:kernel+'\nvoid main(){gl_FragColor=diffuseAxis(skinSource,vec2(1.,0.));}'
 })))
 const heads:T.Object3D[]=[]
 stage.traverse(o=>{
 if(o.name.startsWith('head-'))heads.push(o)
 if(o instanceof T.Light||o instanceof T.Mesh&&o.material.userData?.diffuseSkin)o.layers.enable(2)
 })
 const color=new T.Color(),size=scattering.skinSize.value
 return (cam:T.PerspectiveCamera,enabled:boolean)=>{
 const u=scattering
 u.skinMode.value=0
 if(!enabled||!supported)return
 r.getDrawingBufferSize(size)
 u.skinFocal.value=size.y*cam.projectionMatrix.elements[5]*.5
 if(!heads.some(h=>h.position.distanceTo(cam.position)<u.skinFocal.value*.005))return
 flux.setSize(size.x,size.y);horizontal.setSize(size.x,size.y)
 const mask=cam.layers.mask,alpha=r.getClearAlpha(),target=r.getRenderTarget()
 r.getClearColor(color)
 try{
 cam.layers.set(2)
 u.skinSource.value=u.skinHorizontal.value=null
 u.skinMode.value=1
 r.setRenderTarget(flux);r.setClearColor(0,0);r.clear()
 r.shadowMap.needsUpdate=true
 r.render(stage,cam)
 u.skinSource.value=flux.texture
 r.setRenderTarget(horizontal);r.render(quad,flat)
 u.skinHorizontal.value=horizontal.texture
 u.skinMode.value=2
 }finally{
 cam.layers.mask=mask;r.setClearColor(color,alpha);r.setRenderTarget(target)
 }
 }
}
