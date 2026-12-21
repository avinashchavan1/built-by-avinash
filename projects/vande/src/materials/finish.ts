import * as T from 'three'

// A reflected camera tracks the planar coach side. Curved cab panels use the
// station cube instead, sampled along their individual reflection directions.
export function platformFinish(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera){
 const mirror=new T.PerspectiveCamera()
 const target=new T.WebGLRenderTarget(512,320,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 // Reserve the complete reflection cone for a stationary head turn.
 // Keep texel density close to the original narrow moving mirror.
 const wideTarget=target.clone()
 wideTarget.setSize(1536,960)
 const platformView={value:target.texture}
 const projection=new T.Matrix4(),plane=new T.Plane(new T.Vector3(0,0,1),-3.47)
 const active={value:0}
 const cube={value:null as T.CubeTexture|null}
 function coat(material:T.MeshStandardMaterial,strength:number,blur:number){
  material.customProgramCacheKey=()=> 'rail-'+strength+'-'+blur
  material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{
    platformView,mirrorVP:{value:projection},useMirror:active,
    cabEnv:cube,polish:{value:strength},finishLod:{value:blur}
   })
   shader.vertexShader='varying vec3 surfacePos;\n'+shader.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\nsurfacePos=(modelMatrix*vec4(transformed,1.)).xyz;')
   shader.fragmentShader=`
    varying vec3 surfacePos;
    uniform sampler2D platformView;
    uniform samplerCube cabEnv;
    uniform mat4 mirrorVP;
    uniform float useMirror, polish, finishLod;
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 N=normalize(transpose(mat3(viewMatrix))*normal);
    vec3 V=normalize(cameraPosition-surfacePos);
    float grazing=pow(1.-clamp(dot(N,V),0.,1.),4.);
    // Slight ripples in long pressed sheets break up perfectly straight highlights.
    vec2 xy=surfacePos.xy;
    vec2 ripple=.0014*sin(xy*vec2(18.,25.)+xy.yx*4.)+.0021*sin(xy*5.7);
    vec3 ray=reflect(-V,normalize(N+vec3(ripple,0.)));
    vec3 shine=textureLod(cabEnv,ray,finishLod).rgb;
    if(useMirror>0. && surfacePos.x>-14.21 && N.z>.94){
     vec4 q=mirrorVP*vec4(surfacePos,1.);
     vec2 uv=q.xy/q.w*.5+.5+ripple;
     vec2 edge=min(uv,1.-uv);
     float blend=smoothstep(.0,.04,min(edge.x,edge.y));
     shine=mix(shine,textureLod(platformView,uv,finishLod).rgb,blend*useMirror);
    }
    float spec=polish*(.36+1.25*grazing);
    outgoingLight+=spec*shine;
    #include <opaque_fragment>
   `)
  }
 }
 function update(train:T.Object3D[],inside:T.Group,weight:number,wide=false){
  active.value=0
  if(!weight||camera.position.z<=3.62)return
  const z=3.48,dir=camera.getWorldDirection(new T.Vector3())
  mirror.position.copy(camera.position);mirror.position.z=2*z-camera.position.z
  dir.z*=-1;mirror.lookAt(dir.add(mirror.position))
  mirror.fov=camera.fov+5;mirror.near=.05;mirror.far=130;mirror.aspect=camera.aspect
  const output=wide?wideTarget:target
  if(wide){
   mirror.lookAt(mirror.position.x,mirror.position.y,mirror.position.z+1)
   mirror.fov=135;mirror.aspect=1.6
  }
  platformView.value=output.texture
  mirror.updateProjectionMatrix();mirror.updateMatrixWorld()
  projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  const hidden=[...train,inside].filter(o=>o.visible)
  const prior=renderer.getRenderTarget(),clip=renderer.clippingPlanes,shadow=renderer.shadowMap.enabled
  try{
   hidden.forEach(o=>o.visible=false)
   renderer.shadowMap.enabled=false
   renderer.clippingPlanes=[plane];renderer.setRenderTarget(output);renderer.render(scene,mirror)
   active.value=weight*T.MathUtils.smoothstep(camera.position.z,3.62,4.03)
  }finally{
   renderer.setRenderTarget(prior);renderer.clippingPlanes=clip;renderer.shadowMap.enabled=shadow
   hidden.forEach(o=>o.visible=true)
  }
 }
 return {coat,update,cube}
}
