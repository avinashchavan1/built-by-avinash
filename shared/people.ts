import * as T from 'three'
// Adapted Microsoft Rocketbox rigs, MIT. Copy people/ with its license.
export type Rig={face:[number,number,number,number][],ao:number[],p:number[],uv:number[],n:number[],i:number[],b:number[],w:number[],joints:Record<string,number[]>,g:[number,number,string][]}
export const names=['Male_Adult_17','Female_Adult_08','Male_Adult_15','Male_Adult_09','Female_Adult_15','Male_Adult_20','Female_Adult_04']
export const base=(import.meta.env?.BASE_URL??"/")+'people/'
export async function asset(id:string,baseUrl=base){
 const data:Rig=await (await fetch(baseUrl+id+'.json')).json()
 const g=new T.BufferGeometry()
 for(const [key,src,len] of [['position',data.p,3],['normal',data.n,3],['uv',data.uv,2],['skinWeight',data.w,4]] as const)
 g.setAttribute(key,new T.Float32BufferAttribute(src,len))
 // Short-range visibility baked on the actual rig, including facial
 // recesses, garment folds and contact between layers of clothing.
 const visibility=new Uint8Array(data.ao.length*3)
 data.ao.forEach((v,i)=>visibility.fill(v,i*3,i*3+3))
 g.setAttribute('color',new T.Uint8BufferAttribute(visibility,3,true))
 g.setAttribute('skinIndex' ,new T.Uint16BufferAttribute(data.b,4));g.setIndex(data.i)
 // Blend the original rig's weighted eyelid, eyebrow and lip movements.
 const blink=new Float32Array(data.p.length),expression=new Float32Array(data.p.length)
 for(const [i,lid,brow,mouth] of data.face){
  blink[i*3+1]=lid
  blink[i*3+2]=Math.abs(lid)*.17
  expression[i*3+1]=brow+mouth
  expression[i*3]=Math.sign(data.p[i*3])*mouth*.43
 }
 g.morphTargetsRelative=true
 g.morphAttributes.position=[new T.BufferAttribute(blink,3),new T.BufferAttribute(expression,3)]
 const mats=await Promise.all(data.g.map(async([from,count,name],index)=>{
 g.addGroup(from,count,index)
 const map=await new T.TextureLoader().loadAsync(baseUrl+name+'.webp')
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const hair=name.endsWith('opacity'),face=name.endsWith('head')
 const normalMap=hair?null:await new T.TextureLoader().loadAsync(baseUrl+name+'_normal.webp')
 const amount=face?.51:.83
 return new T.MeshPhysicalMaterial({map,normalMap,normalScale:new T.Vector2(amount,-amount),
  sheen:face?0:hair?.21:.16,sheenColor:hair?0xe1c2a4:0xbfb5aa,sheenRoughness:hair?.42:.83,roughness:face?.61:hair?.48:.84,vertexColors:true,side:T.DoubleSide,alphaToCoverage:hair,alphaTest:hair?.32:0})
 }))
 return {g,mats,joints:data.joints}
}
 // A two-link chain with a forward knee pole or a rearward elbow pole.
export function chain(bones:T.Bone[],rest:T.Vector3[],i:number,origin:T.Vector3,goal:T.Vector3,pole:T.Vector3){
 const a=rest[i+1].clone().sub(rest[i]),b=rest[i+2].clone().sub(rest[i+1])
 const l=a.length(),r=b.length(),dir=goal.clone().sub(origin)
 const d=T.MathUtils.clamp(dir.length(),Math.abs(l-r)+.001,l+r-.0001);dir.normalize()
 const m=(l*l-r*r+d*d)/(2*d)
 pole.addScaledVector(dir,-pole.dot(dir)).normalize()
 const mid=origin.clone().addScaledVector(dir,m).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-m*m)))
 const end=origin.clone().addScaledVector(dir,d)
 bones[i].position.copy(origin);bones[i+1].position.copy(mid);bones[i+2].position.copy(end)
 bones[i].quaternion.setFromUnitVectors(a.normalize(),mid.clone().sub(origin).normalize())
 bones[i+1].quaternion.setFromUnitVectors(b.normalize(),end.clone().sub(mid).normalize())
 }
