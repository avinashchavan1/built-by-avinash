import {kernel,scattering} from './diffusion'
import * as T from 'three'
import dermis from '../../dermis.jpg?inline'
const skinDetail=new T.TextureLoader().load(dermis)
skinDetail.flipY=false
skinDetail.anisotropy=4

// Split a triangle into four patches. Project edge midpoints onto the
// two tangent planes before averaging, retaining the UV seams and rig.
export function refine(g:T.BufferGeometry){
 const index=g.index!.array, next:number[]=[], seen=new Map<number,number>()
 const channels=[...Object.values(g.attributes),...g.morphAttributes.position!] as T.BufferAttribute[]
 const data=channels.map(a=>Array.from(a.array))
 const size=g.attributes.position.count
 function edge(a:number,b:number){
 const key=Math.min(a,b)*size+Math.max(a,b)
 const found=seen.get(key)
 if(found!==undefined)return found
 const j=data[0].length/3
 seen.set(key,j)
 channels.forEach((attr,k)=>{
 for(let l=0;l<attr.itemSize;l++)data[k].push((attr.array[a*attr.itemSize+l]+attr.array[b*attr.itemSize+l])*.5)
 })
 const pos=g.attributes.position,norm=g.attributes.normal
 const na=new T.Vector3().fromBufferAttribute(norm,a),nb=new T.Vector3().fromBufferAttribute(norm,b)
 const v=new T.Vector3().fromBufferAttribute(pos,b).sub(new T.Vector3().fromBufferAttribute(pos,a))
 if(na.dot(nb)>.45){
 const shift=nb.clone().multiplyScalar(nb.dot(v)).addScaledVector(na,-na.dot(v)).multiplyScalar(.125).clampLength(0,.0015)
 for(let k=0;k<3;k++)data[0][3*j+k]+=shift.getComponent(k)
 }
 return j
 }
 for(let i=0;i<index.length;i+=3){
 const a=index[i],b=index[i+1],c=index[i+2],ab=edge(a,b),bc=edge(b,c),ca=edge(c,a)
 next.push(a,ab,ca,b,bc,ab,c,ca,bc,ab,bc,ca)
 }
 const names=Object.keys(g.attributes)
 channels.forEach((a,i)=>{
 const attr=new T.Float32BufferAttribute(data[i],a.itemSize)
 if(i<names.length)g.setAttribute(names[i],attr)
 else g.morphAttributes.position![i-names.length]=attr
 })
 g.setIndex(next)
}

// Use local wrap only for distant views and devices without floating point targets.
// Keep direct shadow attenuation and the original microfacet response.
export function skinLight(m:T.MeshStandardMaterial,face=false){
 m.userData.diffuseSkin=true
 m.customProgramCacheKey=()=>face?'portrait-2':'body-2'
 m.onBeforeCompile=shader=>{
 const lighting=T.ShaderChunk.lights_physical_pars_fragment.replace(
 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );',`
 ${face?`
 vec3 toSun=vec3(dot(headX,directLight.direction),dot(headY,directLight.direction),dot(headZ,directLight.direction));
 vec2 brim=localFace.xz+toSun.xz*(.029-localFace.y)/max(.08,toSun.y);
 float shade=(1.-smoothstep(.78,1.19,length((brim-vec2(0.,.103))/vec2(.098,.071))))*smoothstep(.08,.32,toSun.y)*(1.-smoothstep(.015,.03,localFace.y));
 irradiance*=1.-shade*.68;
 `:'float shade=0.;'}
 float incidence=dot(geometryNormal,directLight.direction);
 vec3 spread=vec3(.36,.17,.10);
 vec3 wrap=max(vec3(0.),(incidence+spread)/(1.+spread));
 vec3 soft=skinMode!=0?vec3(dotNL):mix(vec3(dotNL),wrap,.68);
 float transmitted=pow(max(0.,dot(-directLight.direction,geometryViewDir)),3.)*(1.-abs(incidence));
 reflectedLight.directDiffuse += directLight.color*(1.-shade*.68)*(soft+vec3(.105,.025,.01)*transmitted)*BRDF_Lambert(material.diffuseContribution);
 `)
 shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_pars_fragment>',lighting)
 Object.assign(shader.uniforms,scattering)
 shader.fragmentShader=kernel+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float skinMask=${face?'1.-smoothstep(.05,.55,region.x)':'1.'};
 if(skinMode==1){
   gl_FragColor=skinMask>.5?vec4(totalDiffuse,vViewPosition.z):vec4(0.);
   return;
 }
 if(skinMode==2 && skinMask>0.){
   vec4 src=texture2D(skinSource,gl_FragCoord.xy/skinSize);
   if(abs(src.a-vViewPosition.z)<.006){
     vec3 scattered=diffuseAxis(skinHorizontal,vec2(0.,1.)).rgb;
     float strength=.78*skinMask*smoothstep(.2,.8,.001*skinFocal/src.a);
     outgoingLight+=max(-totalDiffuse,scattered-src.rgb)*strength;
   }
 }
 #include <opaque_fragment>
 `)
 if(!face)return
 shader.uniforms.beard={value:m.userData.density}
 shader.uniforms.skinTone={value:m.userData.skinTone}
 shader.uniforms.skinDetail={value:skinDetail}
 const vary='varying vec2 skinUV; varying vec3 headX,headY,headZ,localFace;\n'
 shader.fragmentShader=vary+shader.fragmentShader
 shader.vertexShader=vary+'attribute vec2 scanUV; attribute vec2 tissue; varying vec2 region;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nskinUV=scanUV;region=tissue;localFace=position;headX=normalize(modelViewMatrix[0].xyz);headY=normalize(modelViewMatrix[1].xyz);headZ=normalize(modelViewMatrix[2].xyz);')
 shader.fragmentShader='uniform float beard; uniform vec3 skinTone; uniform sampler2D skinDetail; varying vec2 region;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 float scalp=(1.-smoothstep(-.047,-.018,localFace.z))*smoothstep(-.085,-.045,localFace.y);
 scalp=max(scalp,smoothstep(.067,.078,abs(localFace.x))*(1.-smoothstep(.018,.05,localFace.z))*smoothstep(-.048,.012,localFace.y));
 vec3 temple=mix(skinTone,vec3(.008,.004,.002),scalp);
 float coverage=smoothstep(.024,.059,localFace.z)*(1.-smoothstep(.060,.082,abs(localFace.x)));
 diffuseColor.rgb=mix(temple,diffuseColor.rgb,coverage);
 // Band-pass the scan to keep the rig's pigmentation and avoid doubled features.
 vec3 fine=texture2D(skinDetail,skinUV).rgb-texture2D(skinDetail,skinUV,3.5).rgb;
 vec2 q=vec2(abs(localFace.x),localFace.y);
 float facial=smoothstep(.046,.077,localFace.z)*(1.-region.x);
 float lips=1.-smoothstep(.85,1.35,length((q-vec2(0.,-.067))/vec2(.032,.012)));
 float sockets=1.-smoothstep(.7,1.4,length((q-vec2(.033,.009))/vec2(.028,.022)));
 diffuseColor.rgb*=1.+clamp(4.2*fine,vec3(-.46),vec3(.36))*facial*(1.-max(lips,sockets));
 // Occlusion along the lower eyelid, the nose crease and the lip seam.
 float cheek=exp(-dot((q-vec2(.04,-.025))/vec2(.024,.016),(q-vec2(.04,-.025))/vec2(.024,.016)));
 float lid=exp(-pow(abs((q.y+.007+q.x*.054)/.0024),2.))*sockets;
 float crease=exp(-pow(abs((q.x+.48*q.y+.002)/.0026),2.))*smoothstep(.027,.042,-q.y)*(1.-smoothstep(.053,.067,-q.y));
 float seam=exp(-pow(abs((q.y+.066-.002*cos(85.*q.x))/.002),2.))*lips;
 diffuseColor.rgb*=1.-facial*(.22*lid+.18*crease+.31*seam);
 diffuseColor.rgb*=mix(vec3(1.),vec3(1.11,.965,.925),facial*(cheek*.65+lips*.54));
 // Blend short follicles into their roots and soften eyelid shadows.
 float chin=smoothstep(.046,.092,-q.y+.50*q.x)*smoothstep(.012,.059,localFace.z);
 float moustache=exp(-pow(abs((q.y+.054)/.006),2.)-pow(q.x/.03,4.))*facial;
 float shadow=smoothstep(-.01,.008,q.y)*sockets;
 float lash=exp(-pow((abs(q.y-.004+.002*pow(abs(q.x-.033)/.014,2.))/.0014),2.))*sockets;
 diffuseColor.rgb*=1.-.53*lash;
 float stubble=clamp(beard*max(chin,moustache)*(1.-lips),0.,1.);
 diffuseColor.rgb*=1.-.64*stubble-.31*shadow;
 float brow=exp(-pow(abs((q.y-.016+.002*cos(q.x*102.))/.0037),2.)-pow(abs((q.x-.033)/.021),4.));
 diffuseColor.rgb*=1.-.62*brow*facial;
 // Iris coordinates stay attached to the eyeball as gaze morphs rotate it.
 vec2 eye=(q-vec2(.0325,-.00085))/.0066;
 float rad=length(eye),theta=atan(eye.y,eye.x);
 float rays=sin(theta*62.+sin(theta*17.)*3.+rad*4.)*.12+.88;
 vec3 iris=mix(vec3(.006,.003,.002),vec3(.073,.034,.014)*rays,smoothstep(.40,.51,rad)*(1.-smoothstep(.75,.98,rad)));
 vec3 white=vec3(.28,.245,.219)*(1.-.53*smoothstep(.14,.92,eye.y));
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(iris,white,smoothstep(.95,1.05,rad)),smoothstep(.72,.94,region.x));
 `).replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 float oil=roughnessFactor;
 float perspiration=facial*(.09*cheek+.064*region.y+.064*lips);
 roughnessFactor=mix(clamp(.64-.43*oil-perspiration+fine.r*.48,.3,.67),.18,region.x);
 `).replace('#include <opaque_fragment>',`
 // Broad sky reflection on the cornea, evaluated in view space.
 vec3 reflection=reflect(-normalize(vViewPosition),normal);
 float glint=pow(max(0.,dot(reflection,normalize(vec3(-.34,.58,.75)))),145.);
 float wet=pow(max(0.,dot(reflection,normalize(vec3(.37,.44,.81)))),215.);
 outgoingLight+=vec3(.34,.39,.46)*region.x*wet;
 float pin=exp(-pow(length((vec2(abs(localFace.x),localFace.y)-vec2(.034,.0013))/.00074),2.));
 outgoingLight+=region.x*vec3(.58,.66,.72)*pin;
 outgoingLight+=region.x*(vec3(.67,.75,.87)*glint+vec3(.045,.057,.07)*smoothstep(.18,.84,reflection.y));
 #include <opaque_fragment>
 `)
 }
}
