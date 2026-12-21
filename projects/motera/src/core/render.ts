import {diffusion} from '../materials/diffusion'
import * as T from 'three'
import {period} from '../practice/delivery'
import {match} from '../practice/match'

// Keep the stadium depth buffer while stationary so every seat and railing can occlude play.
export function compositor(renderer:T.WebGLRenderer,world:T.Scene){
 const {stage,update,lighting,trace}=match()
 const grooms:T.Object3D[]=[]
 stage.traverse(o=>{if(o.name==='facialHair')grooms.push(o)})
 const scatter=diffusion(renderer,stage)
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:2,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const blur={value:new T.Vector2()}
 const copy=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,2)
 copy.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{blur,image:{value:target.texture},depthImage:{value:target.depthTexture}},
 vertexShader:'varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 tex;uniform sampler2D image,depthImage;
 uniform vec2 blur;
 void main(){
 gl_FragDepth=texture2D(depthImage,tex).r;
 gl_FragColor=texture2D(image,tex);
 if(blur.y>0.){
   vec3 light=gl_FragColor.rgb;
   vec2 dir=vec2(1.,0.);
   for(int i=1;i<=36;i++){
     dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
     light+=texture2D(image,tex+blur*dir*sqrt(float(i)/36.)).rgb;
   }
   gl_FragColor.rgb=light/37.;
 }
 #include <colorspace_fragment>
 }`,depthFunc:T.AlwaysDepth
 })))
 let previous='',time=-1,drive=0
 const size=new T.Vector2()
 renderer.autoClear=false
 return (cam:T.PerspectiveCamera,t:number,split:boolean)=>{
 if(time!==t){update(t);drive+=Math.min(.15,(t-time+period)%period);time=t}
 cam.updateMatrixWorld()
 const streetTime=cam.position.y>68||Math.hypot(cam.position.x,cam.position.z)>157?drive:0
 world.userData.drive(streetTime)
 if(streetTime)world.userData.wind(streetTime)
 const gold=!!cam.userData.golden
 if(world.userData.daylight(gold))renderer.shadowMap.needsUpdate=true
 const key=world.userData.board(t)+String(gold)+'/'+String(streetTime)+String(cam.userData.picking)+cam.userData.ticketKey+(cam.userData.highlight||"")+String(world.userData.landscape)+String(cam.userData.uncover)+cam.matrixWorld.elements.join()+cam.projectionMatrix.elements.join()
 renderer.getDrawingBufferSize(size)
 if(split){
 previous='';world.userData.update(cam);renderer.clear();renderer.render(world,cam)
 }else{
 if(previous!==key||target.width!==size.x||target.height!==size.y){
 previous=key
 target.setSize(size.x,size.y)
 renderer.setRenderTarget(target)
 world.userData.update(cam);renderer.clear();renderer.render(world,cam)
 renderer.setRenderTarget(null)
 }
 const radius=(cam.userData.tight||0)*.011
 blur.value.set(radius/cam.aspect,radius)
 renderer.clear();renderer.render(copy,flat)
 }
 const near=cam.position.y<12&&Math.hypot(cam.position.x,cam.position.z)<45
 // Submillimetre hairs stop contributing at wide focal distances.
 for(const strands of grooms){
 const head=strands.parent!.parent!
 strands.visible=head.position.distanceTo(cam.position)<cam.projectionMatrix.elements[5]*size.y*.006
 }
 trace(cam,t)
 lighting(near,gold)
 scatter(cam,near&&!split)
 renderer.shadowMap.needsUpdate=near
 renderer.render(stage,cam)
 }
}
