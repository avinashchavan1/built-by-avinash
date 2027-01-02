import {prepareRelief,reliefShader} from './Relief'
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'

// Use the stone's modelled position so grooves and flecks remain fixed
// under the moving camera. No UV projection or source imagery.
const grain=`
varying vec3 stonePoint;
float hash3(vec3 p) {
 p=fract(p*vec3(.1031,.11369,.13787));
 p+=dot(p,p.yzx+19.19);
 return fract((p.x+p.y)*p.z);
}
float mineral(vec3 p){
 vec3 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),
                mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),
                mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1)),f.x),f.y),f.z);
}\n`
export function sandstone(root:T.Group){
 const floodlight={value:0}
 root.userData.floodlight=floodlight
 // Diffuse masonry shares programs across all bays. Retain the physical
 // shader for the portrait, metal, flame and polished materials.
 const materials=new Map<string,T.MeshLambertMaterial>()
 root.traverse(obj=>{
  if(!(obj instanceof T.Mesh && obj.material instanceof T.MeshStandardMaterial && obj.material.toneMapped&&obj.material.roughness>=.7))return
  const {color,side,vertexColors}=obj.material
  const g=obj.geometry
  const relief=vertexColors&&g.index&&g.attributes.color&&(
   obj.parent===root&&obj instanceof T.InstancedMesh&&g.type==='BufferGeometry'||
   obj.parent?.name==='Interior garlands'||obj.parent?.name==='Outer masonry'&&obj instanceof T.InstancedMesh)
  if(relief)prepareRelief(obj,.06)
  const key=[color.getHex(),side,vertexColors,!!relief].join('/')
  if(!materials.has(key))materials.set(key,new T.MeshLambertMaterial({color,side,vertexColors}))
  obj.material=materials.get(key)!
 })
 // Sanctuary lamps cannot reach the city or the distant forecourt.
 // Skip the point-light loop on stone outside the lamps' joint bounds.
 const localLighting=T.ShaderChunk.lights_fragment_begin.replace(
  /#pragma unroll_loop_start[\s\S]*?NUM_POINT_LIGHTS[\s\S]*?#pragma unroll_loop_end/,
  loop=>`if(abs(stonePoint.x)<11.1 && stonePoint.z < 3. && stonePoint.z > -47. && stonePoint.y < 19.5){
   ${loop}
  }`)
 for(const [key,material] of materials){
  const folded=key.endsWith("/true")
  material.onBeforeCompile=program=>{
   program.vertexShader='varying vec3 stonePoint;\n'+program.vertexShader.replace('#include <project_vertex>',`
    vec4 localStone=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     localStone=instanceMatrix*localStone;
    #endif
    stonePoint=(modelMatrix*localStone).xyz;
    #include <project_vertex>
   `)
   if(folded)program.vertexShader=reliefShader(program.vertexShader)
   program.uniforms.floodlight=floodlight
   program.fragmentShader='uniform float floodlight;\n'+grain+program.fragmentShader.replace('#include <lights_fragment_begin>',localLighting).replace('#include <color_fragment>',`
    #include <color_fragment>
    // World-space bedding with staggered ashlar joints on vertical faces.
    vec3 p=stonePoint;
    float footprint=length(fwidth(p));
    float detail=1.-smoothstep(.005,.034,footprint);
    float crystal=hash3(floor(p*157.));
    float grainAmount=(crystal-.5)*detail;
    float broad=.5+.29*sin(dot(p,vec3(.69,2.11,.78)))+.17*sin(dot(p,vec3(-.55,3.1,.49)));
    // Avoid eight noise samples on stone too distant to resolve the grain.
    float band=.5;
    if(footprint<.085)band=mix(mineral(p*vec3(2.7,17.,2.7)+broad*1.4),.5,smoothstep(.036,.085,footprint));
    float vein=1.-smoothstep(.02,.116,abs(band-.39));
    float course=p.y*2.21;
    vec2 uv=vec2((p.x+p.z)*.77+.5*mod(floor(course),2.),course);
    vec2 joint=abs(fract(uv+.5)-.5);
    vec3 slope=cross(dFdx(p),dFdy(p));
    float wall=1.-smoothstep(.44,.84,abs(slope.y)/max(length(slope),1e-9));
    float seam=wall*(1.-smoothstep(.002,.012+.38*footprint,min(joint.x,joint.y)))
              *(1.-smoothstep(.024,.17,footprint));
    float variation=hash3(vec3(floor(uv),.3))-.5;
    float sandstone=clamp((diffuseColor.r-diffuseColor.b)*3.4,0.,1.);
    float wear=.948+.17*(broad-.5)+.172*(band-.5)+.19*grainAmount;
    wear+=sandstone*(variation*.139-.088*vein)-.235*seam;
    if(p.y>5.1 && p.y<5.16 && abs(p.x)<12. && p.z<0. && p.z> -34.){
     float marbleLine=abs(sin(dot(p.xz,vec2(1.37,.86))+.86*sin(p.z*2.3+p.x)+.48*band));
     wear*=1.-.155*(1.-smoothstep(.002,.052+footprint,marbleLine));
     vec2 bay=vec2(abs(p.x)-3.6,mod(p.z+8.,4.)-2.);
     wear*=1.-.31*(1.-smoothstep(.58,1.52,length(bay)));
    }
    // Project the side openings into the aisle along the sun direction.
    // Rays cross the west colonnade at x = -3.6. Widen penumbrae as
    // the receiving stone recedes from the columns.
    if(p.z< -3. && p.z> -31. && p.y>5.1 && p.y<11.3 && abs(p.x)<5.){
     float run=max(0.,p.x+3.6);
     float height=p.y+run*24./76.;
     float across=p.z+run*42./76.;
     float gap=abs(mod(across+8.,4.)-2.);
     float penumbra=.14+.092*run;
     float aperture=smoothstep(.62-penumbra,.62+penumbra,gap);
     aperture*=1.-smoothstep(9.55,11.15,height);
     aperture*=smoothstep(-3.6,-2.86,p.x)*(1.-smoothstep(3.6,5.,p.x));
     aperture*=smoothstep(-31.,-25.,p.z)*(1.-smoothstep(-6.,-3.,p.z));
     float facing=clamp(dot(normalize(slope),normalize(vec3(-.79,.42,.43))),0.,1.);
     diffuseColor.rgb*=1.+aperture*(.12+.35*facing)*vec3(.88,.95,1.);
    }
    // Increase the warm contrast of pink sandstone only. Leave white
    // courtyard stone, the portrait, city, sky and garlands unchanged.
    float facade=(1.-smoothstep(18.,20.,abs(p.x)))*step(-58.,p.z)*step(p.z,11.5);
    float warm=facade*sandstone*smoothstep(.18,.37,diffuseColor.b);
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.18,.884,.765),warm);
    diffuseColor.rgb*=vec3(wear+.038*broad,wear,wear-.042*band);
   `).replace('#include <opaque_fragment>',`
    // Warm indirect light from the plinth and eave fixtures at dusk.
    vec3 q=stonePoint;
    if(floodlight>0. && abs(q.x)<19. && q.z<1. && q.z> -58. && q.y>1.){
     float tier=q.y<11.6?5.1:q.y<18.1?11.8:18.4;
     float height=max(0.,q.y-tier);
     float falloff=1./(1.+.058*height*height);
     float along=abs(q.x)>14.?q.z:q.x;
     float beam=.56+.44*pow(.5+.5*cos(1.42*along),2.);
     float tower=smoothstep(17.,23.,q.y);
     float edges=mix(beam,.79,tower);
     float strength=(.19+.54*falloff)*edges+.25*tower;
     outgoingLight+=diffuseColor.rgb*vec3(1.,.69,.37)*strength*floodlight;
    }
    #include <opaque_fragment>
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    float relief=grainAmount*.138+band*.122-seam*.184;
    normal=normalize(normal-vec3(dFdx(relief),dFdy(relief),0.));
   `)
  }
  material.customProgramCacheKey=()=>folded?'relief-24':'sandstone-v5'
 }
}

// The reflected light comes from a second camera mirrored in the actual floor.
export function marble(){
 const mirror=new Reflector(new T.PlaneGeometry(23.8,33.8),{textureWidth:512,textureHeight:320,multisample:0,clipBias:.0002})
 // The polished surface resolves large forms. Omit subpixel ornament
 // in the secondary view and keep the direct view at full detail.
 const getCamera=mirror.getReflectionCamera.bind(mirror)
 mirror.getReflectionCamera=camera=>{
  const reflected=getCamera(camera)
  reflected.layers.set(1)
  return reflected
 }
 mirror.rotation.x=-Math.PI/2
 mirror.position.set(0,5.173,-17)
 mirror.name='Polished floor'
 const mat=mirror.material as T.ShaderMaterial
 mat.uniforms.floorWeight={value:1}
 mirror.userData.weight=mat.uniforms.floorWeight
 mat.transparent=true
 mat.depthWrite=false
 mat.fragmentShader='uniform float floorWeight;\n'+mat.fragmentShader.replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',`
  vec2 uv=vUv.xy/vUv.w;
  vec3 light=base.rgb*.2;
  for(int i=0;i<8;i++){
   float a=float(i)*2.39996;
   light+=.1*texture2D(tDiffuse,uv+vec2(.0025*cos(a),.005*sin(a))).rgb;
  }
  // More light returns at grazing angles on the polished floor.
  float grazing=1.-clamp(1.6/max(.01,vUv.w),0.,1.);
  gl_FragColor=vec4(light,floorWeight*(.13+.265*grazing*grazing));
 `)
 return mirror
}
