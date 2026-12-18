import * as T from 'three'

// Sample in surface area, so subdividing a head doesn't thicken the beard.
export function groom(head:T.Mesh<T.BufferGeometry,T.MeshPhysicalMaterial>,id:number){
 const g=head.geometry,indices=g.index!.array
 const p=g.getAttribute('position'), normals=g.getAttribute('normal')
 const jaw=g.morphAttributes.position![1]
 let seed=id*1931
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const points:number[]=[],tint:number[]=[],offset:number[]=[]
 const a=new T.Vector3(),b=a.clone(),c=a.clone(),root=a.clone(),n=a.clone(),v=a.clone(),delta=a.clone()
 const s=T.MathUtils.smoothstep
 const density=({18:1.06,93:.66,45:.33,1:.81,7:.28,22:1.1,33:.75,63:.25,8:1.26,12:.49,11:.14,35:.92,16:.53} as Record<number,number>)[id]
 head.material.userData.density=density
 for(let i=0;i<indices.length;i+=3){
 const j=indices[i],k=indices[i+1],l=indices[i+2]
 a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,k);c.fromBufferAttribute(p,l)
 const trials=Math.floor(v.subVectors(b,a).cross(delta.subVectors(c,a)).length()*730000+rand())
 for(let m=0;m<trials;m++){
 const u=Math.sqrt(rand()),w=u*rand()
 root.copy(a).multiplyScalar(1-u).addScaledVector(b,u-w).addScaledVector(c,w)
 const {x,y,z}=root,r=Math.abs(x)
 if(y<-.102||y>.036)continue
 const hair=z<-.027&&y>-.052+.18*z+rand()*.009 || r>.065&&z>-.01&&z<.023+.41*y+.012*rand()&&y>-.024+.016*rand()
 const cheek=s(-y+r*.51,.046,.084)*s(z,.008,.053)
 const lip=Math.exp(-(((y+.054)/.0048)**2+(x/.027)**4))*s(z,.062,.079)
 if(!hair&&(rand()>density*Math.max(cheek,lip)||Math.hypot(x/.029,(y+.067)/.010)<1))continue
 function blend(attr:T.BufferAttribute|T.InterleavedBufferAttribute,target:T.Vector3){
 target.fromBufferAttribute(attr,j).multiplyScalar(1-u).addScaledVector(v.fromBufferAttribute(attr,k),u-w).addScaledVector(v.fromBufferAttribute(attr,l),w)
 }
 blend(normals,n);n.normalize()
 if(n.y>.7||!hair&&n.z<-.05)continue
 blend(jaw,delta)
 root.addScaledVector(n,.00023)
 const len=(hair?.0065:.0028*density)*(.42+rand())
 const width=hair?.00041:.000115
 const tone=(.005+rand()**4*.037)*(hair?.65:1)
 const dx=(rand()-.5)*.52+Math.sign(x)*(hair?.14:lip*.6)
 const dz=hair?-.47:-.14
 for(const side of [-1,1,0]){
 v.copy(root)
 if(side)v.add(new T.Vector3(n.z,0,-n.x).multiplyScalar(side*width))
 else v.addScaledVector(n,len*.56).add(new T.Vector3(dx,-.83,dz).multiplyScalar(len))
 points.push(v.x,v.y,v.z);offset.push(delta.x,delta.y,delta.z)
 tint.push(tone,tone*.62,tone*.39)
 }
 }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 geometry.morphTargetsRelative=true
 geometry.morphAttributes.position=[new T.Float32BufferAttribute(offset,3)]
 const strands=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 strands.name="facialHair"
 head.add(strands)
 return (open:number)=>{strands.morphTargetInfluences![0]=open}
}
