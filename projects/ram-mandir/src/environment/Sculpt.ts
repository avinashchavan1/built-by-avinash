import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type Point=[number,number,number]
export const tau=Math.PI*2
export const sides=[-1,1]
export const gold=0xe7a335,bright=0xffdf85,stone=0xe4c5b1,shadow=0xac806c,ivory=0xffebcc

// Bake small pieces into a single coloured model for repeated architectural details.
export function sculpt(){
 const pieces:T.BufferGeometry[]=[]
 const ball=new T.SphereGeometry(1,10,7),cube=new T.BoxGeometry()
 const disc=new T.CylinderGeometry(1,1,1,12)
 const petal=new T.IcosahedronGeometry(1,0)
 const node=new T.Object3D()
 function put(source:T.BufferGeometry,c:number,x:number,y:number,z:number,w=1,h=w,d=w,rz=0,ry=0,rx=0){
  node.position.set(x,y,z)
  node.scale.set(w,h,d)
  node.rotation.set(rx,ry,rz,'YXZ')
  node.updateMatrix()
  const geo=source.clone()
  // Retain shared vertices within each piece and preserve hard edges.
  if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i))
  geo.applyMatrix4(node.matrix)
  geo.deleteAttribute('uv')
  const color=new T.Color(c)
  const rgb=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i)
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  const occlusion=geo.getAttribute('occlusion')
  if(occlusion){
   for(let i=0;i<rgb.length;i++)rgb[i]*=occlusion.getX(Math.floor(i/3))
   geo.deleteAttribute('occlusion')
  }
  pieces.push(geo)
 }
 function curve(c:number,path:Point[],r:number,segments=16){
  const line=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
  put(new T.TubeGeometry(line,segments,r,7),c,0,0,0)
 }
 // Carve the petals with a folded spine and upturned tip.
 const lotus=new T.BufferGeometry()
 const vertices:number[]=[],indices:number[]=[]
 for(const [y,width,rise] of [[-1,.12,.04],[-.56,.74,.42],[.05,1,.81],[.62,.67,.94],[1,.025,.55]]){
  const k=vertices.length/3
  for(const x of [-1,-.27,0,.27,1])vertices.push(x*width,y,rise*(1.18-.96*Math.abs(x))-.12)
  if(k)for(let j=k;j<k+4;j++)indices.push(j-5,j-4,j,j,j-4,j+1)
 }
 lotus.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 lotus.setIndex(indices)
 lotus.computeVertexNormals()
 function flower(x:number,y:number,z:number,r:number,c:number,centre:number,n=8){
  for(let i=0;i<n;i++){
   const a=i*tau/n
   put(lotus,c,x+r*.57*Math.sin(a),y+r*.57*Math.cos(a),z,r*.235,r*.49,r*.24,-a)
  }
  put(petal,centre,x,y,z+r*.12,r*.31)
 }
 function finish(){
  const result=mergeGeometries(pieces)
  pieces.length=0
  return result
 }
 // Cull large assemblies in spatial sections, keeping each detail intact.
 function sections(parent:T.Group,material=carved){
  const bins=new Map<string,T.BufferGeometry[]>()
  for(const part of pieces){
   part.computeBoundingSphere()
   const {x,y}=part.boundingSphere!.center
   const key=Math.floor(y/.56)+':'+Math.round(x/.76)
   if(!bins.has(key))bins.set(key,[])
   bins.get(key)!.push(part)
  }
  for(const parts of bins.values())install(parent,mergeGeometries(parts),0,0,0,0,1,material)
  pieces.length=0
 }
 return {sections,put,ball,cube,disc,petal,curve,flower,finish}
}
export const carved=new T.MeshStandardMaterial({vertexColors:true,roughness:.8})
export function install(parent:T.Object3D,geometry:T.BufferGeometry,x:number,y:number,z:number,angle=0,scale=1,material=carved){
 const model=new T.Mesh(geometry,material)
 model.position.set(x,y,z)
 model.rotation.y=angle
 model.scale.setScalar(scale)
 model.castShadow=model.receiveShadow=true
 parent.add(model)
 return model
}
