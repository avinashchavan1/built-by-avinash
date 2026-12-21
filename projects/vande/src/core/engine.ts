import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {entranceCamera} from '../camera/layout'

export function createEngine(){
 // Omit physically zero contributions from finite-range cabin lights.
 // Keep a single shader variant as fittings cross the view frustum.
 T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin
  .replace(/(getPointLightInfo[^;]+;[\s\S]*?)(RE_Direct\( directLight,)/,'$1if (directLight.visible) $2')
  .replace('RE_Direct_RectArea( rectAreaLight,','if (dot(rectAreaLight.color, vec3(1.)) > 0.0) RE_Direct_RectArea( rectAreaLight,')
 // Reject pixels outside a point light's finite radius before normalizing
 // directions and evaluating attenuation. The contribution there is zero.
 T.ShaderChunk.lights_pars_begin=T.ShaderChunk.lights_pars_begin.replace(
  'vec3 lVector = pointLight.position - geometryPosition;',`
  vec3 lVector = pointLight.position - geometryPosition;
  if (pointLight.distance > 0.0 && dot(lVector,lVector) >= pointLight.distance * pointLight.distance) {
   light.visible=false;
   light.color=vec3(0.0);
   light.direction=vec3(0.0);
   return;
  }`)
 const scene=new T.Scene(),camera=entranceCamera(innerWidth/innerHeight),renderer=new T.WebGLRenderer({antialias:true})
 // Early depth rejection before shading coach fittings and the world outside.
 renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id)
 document.body.append(renderer.domElement)
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.045
 scene.environment=new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.025).texture
 scene.environmentIntensity=.18
 // Overcast daylight above the open platform end.
 const skyDome=new T.Mesh(new T.SphereGeometry(104,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray;
  float hash(vec2 p){return fract(sin(dot(p,vec2(45.13,73.47)))*47897.1);}
  float noise(vec2 p){
  vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(a),hash(a+vec2(1,0)),u.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),u.x),u.y);
  }
  void main(){
  vec3 r=normalize(ray);vec2 p=r.xz/max(.13,r.y+.08)*1.62;
  float clouds=0.,a=.48;
  for(int i=0;i<6;i++){clouds+=a*noise(p);p=p*2.07+vec2(4.,6.);a*=.52;}
  vec3 c=mix(vec3(.715,.773,.845),vec3(.246,.393,.56),smoothstep(.04,.72,r.y));
  gl_FragColor=vec4(mix(c,vec3(.89,.91,.94),smoothstep(.28,.82,clouds)*smoothstep(0.,.32,r.y)),1.);
  #include <colorspace_fragment>
  }`
 }))
 scene.add(skyDome)
 const distanceFog=new T.FogExp2(0xd3dce6,.016);scene.fog=distanceFog
 const composer=new EffectComposer(renderer),ao=new GTAOPass(scene,camera)
 ao.updateGtaoMaterial({radius:.29,thickness:.22,samples:16})
 ao.blendIntensity=1.5
 composer.addPass(new RenderPass(scene,camera));composer.addPass(ao);composer.addPass(new OutputPass())
 return {
    camera, composer, distanceFog, renderer, scene, skyDome
 }
}
