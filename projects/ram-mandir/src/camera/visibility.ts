import {Box3,Camera,Frustum,Group,InstancedMesh,Matrix4,Mesh,Vector3} from 'three'

// Project the entire box onto an opaque rectangle. With the box wholly
// behind the plane the extrema occur at its corners. Leave a margin for
// the edge bevels, the moving doors and the floor joints.
export function screened(b:Box3,e:Vector3,closed:boolean){
 const {min:a,max:c}=b
 if(e.y>5.2&&c.y<5.04){
  const t=(e.y-5.04)/(e.y-c.y),u=(e.y-5.04)/(e.y-a.y)
  if(e.x+(a.x-e.x)*t> -17.9&&e.x+(c.x-e.x)*t<17.9&&
     e.z+(a.z-e.z)*t> -57.5&&Math.max(e.z+(c.z-e.z)*t,e.z+(c.z-e.z)*u)<-.04&&
     Math.abs(e.x)<17.9&&e.z> -57.5)return true
 }
 if(e.z> -33.6&&c.z< -34.4&&Math.abs(e.x)<1.66&&e.y>5.2&&e.y<14.9){
  const t=(e.z+34)/(e.z-c.z),u=(e.z+34)/(e.z-a.z)
  // The shut leaves span the opening only up to the lintel.
  if(closed&&e.y<10.08&&e.y+(a.y-e.y)*t>5.15&&e.y+(c.y-e.y)*t<10.08&&
     e.x+(a.x-e.x)*t> -17.9&&e.x+(c.x-e.x)*t<17.9)return true
  return e.y+(a.y-e.y)*t>5.1&&e.y+(c.y-e.y)*t<14.9&&
   (e.x+(a.x-e.x)*u>1.74&&e.x+(c.x-e.x)*t<17.9||
    e.x+(c.x-e.x)*u< -1.74&&e.x+(a.x-e.x)*t> -17.9)
 }
 return false
}

// Only change the main camera layer. Keep the original reflection batches,
// shadow casters and vertex buffers intact, even when looking backwards.
export function entranceVisibility(temple:Group){
 const batches:{mesh:Mesh,box:Box3}[]=[]
 for(const group of [temple,...temple.children.filter(o=>['Outer masonry','Interior garlands','Flower offerings','Ayodhya neighbourhood'].includes(o.name))]){
  for(const mesh of group.children){
   if(!(mesh instanceof InstancedMesh)||!mesh.layers.isEnabled(0))continue
   const box=new Box3().setFromObject(mesh).expandByScalar(.15)
   batches.push({mesh,box})
  }
 }
 const door=temple.getObjectByName('door1')!
 const frustum=new Frustum(),matrix=new Matrix4()
 return (camera:Camera)=>{
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const {mesh,box} of batches){
   if(frustum.intersectsBox(box)&&!screened(box,camera.position,door.rotation.y===0))mesh.layers.enable(0)
   else mesh.layers.disable(0)
  }
 }
}
