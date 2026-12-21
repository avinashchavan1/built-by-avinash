import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Batch only fixed opaque parts within a visibility group. Keep moving doors,
// transparent panes and independent tier variants outside these batches.
export function batchStatic(parent:T.Object3D,parts:T.Object3D[]){
 const groups=new Map<string,T.Mesh[]>()
 for(const part of parts){
  if(!(part instanceof T.Mesh)||part.parent!==parent||part instanceof T.InstancedMesh||
     Array.isArray(part.material)||part.material.transparent||part.geometry.attributes.color)continue
  const g=part.geometry
  if(!g.attributes.normal||!g.attributes.uv||g.attributes.position.count>5500)continue
  const key=part.material.uuid+':'+Math.floor((part.position.x+1.04)/3.12)+':'+Boolean(g.index)
  if(!groups.has(key))groups.set(key,[])
  groups.get(key)!.push(part)
 }
 const removed=new Set<T.Object3D>(),added:T.Mesh[]=[]
 for(const group of groups.values()){
  if(group.length<3)continue
  const geometry=mergeGeometries(group.map(o=>{
   o.updateMatrix()
   return o.geometry.clone().applyMatrix4(o.matrix)
  }))
  if(!geometry)continue
  const merged=new T.Mesh(geometry,group[0].material)
  parent.add(merged);added.push(merged)
  for(const o of group){removed.add(o);parent.remove(o)}
 }
 return [...parts.filter(o=>!removed.has(o)),...added]
}
