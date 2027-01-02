import * as T from 'three'

// Fold subpixel carvings into their parent surface continuously. Keep
// both index ranges in one GPU buffer. At the far end, every omitted
// triangle has zero projected area and the retained vertices coincide.
const installed=new WeakMap<T.BufferGeometry,{full:number,small:number}>()
function cluster(g:T.BufferGeometry,cell:number){
 const {position:p,normal:n,color:c}=g.attributes
 const cells=new Map<number,number>()
 const ids=new Uint32Array(p.count)
 const target=new Float32Array(3*p.count),direction=target.slice(),tone=target.slice()
 for(let i=0;i<p.count;i++){
  const key=Math.round(p.getX(i)/cell)+4096*Math.round(p.getY(i)/cell)+16777216*Math.round(p.getZ(i)/cell)
  if(!cells.has(key))cells.set(key,i)
  const k=ids[i]=cells.get(key)!
  for(let j=0;j<3;j++){
   target[3*i+j]=p.array[3*k+j]
   direction[3*i+j]=n.array[3*k+j]
   tone[3*i+j]=c.array[3*k+j]
  }
 }
 const index=Array.from(g.index!.array),full=index.length
 for(let i=0;i<full;i+=3){
  const a=ids[index[i]],b=ids[index[i+1]],d=ids[index[i+2]]
  if(a!==b&&a!==d&&b!==d)index.push(a,b,d)
 }
 g.setAttribute('reliefTarget',new T.BufferAttribute(target,3))
 g.setAttribute('reliefNormal',new T.BufferAttribute(direction,3))
 g.setAttribute('reliefTone',new T.BufferAttribute(tone,3))
 g.setIndex(index)
 g.setDrawRange(0,full)
 const sizes={full,small:index.length-full}
 installed.set(g,sizes)
 return sizes
}
export function prepareRelief(mesh:T.Mesh,cell:number){
 const g=mesh.geometry
 const {full,small}=installed.get(g)??cluster(g,cell)
 // Long carving bands have large spheres that extend into the aisle.
 // Test the transformed box against the shader's outer radius instead.
 // Every point of every instance must have completed the fold.
 const bounds=new T.Box3(),eye=new T.Vector3()
 const source=mesh instanceof T.InstancedMesh?mesh:g
 if(!source.boundingBox)source.computeBoundingBox()
 mesh.onBeforeRender=(_gl,_scene,camera)=>{
  bounds.copy(source.boundingBox!).applyMatrix4(mesh.matrixWorld)
  const far=bounds.distanceToPoint(eye.setFromMatrixPosition(camera.matrixWorld))>13.01
  g.setDrawRange(far?full:0,far?small:full)
 }
}
export function reliefShader(vertex:string){
 return 'attribute vec3 reliefTarget,reliefNormal,reliefTone;\n'+vertex.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   transformed=mix(position,reliefTarget,collapse);
  `).replace('#include <beginnormal_vertex>',`
   vec4 base=vec4(position,1.);
   #ifdef USE_INSTANCING
    base=instanceMatrix*base;
   #endif
   float collapse=smoothstep(6.,13.,distance((modelMatrix*base).xyz,cameraPosition));
   #include <beginnormal_vertex>
   objectNormal=mix(normal,reliefNormal,collapse);
   if(dot(objectNormal,objectNormal)<.00001)objectNormal=reliefNormal;
   vColor.xyz=mix(color.xyz,reliefTone,collapse);
  `)
}
