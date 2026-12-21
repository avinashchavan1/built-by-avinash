import * as T from 'three'
const V=T.Vector3
// Build curved, folded blades from a centre line and a transverse vector.
function foliage(parent:T.Group){
 const pos:number[]=[],rgb:number[]=[],indices:number[]=[]
 function blade(a:T.Vector3,b:T.Vector3,bend:T.Vector3,width:T.Vector3,c:T.Color,steps:number){
  let prev=pos.length/3
  for(let i=0;i<=steps;i++){
   const t=i/steps,f=Math.sin(Math.PI*t),p=a.clone().lerp(b,t).addScaledVector(bend,4*t*(1-t))
   for(let j=-1;j<=1;j++){
    const v=p.clone().addScaledVector(width,j*(.025+f**.72))
    if(j===0)v.y+=width.length()*.32*f
    pos.push(v.x,v.y,v.z);rgb.push(...c.clone().multiplyScalar(.61+.37*t+(j===0?.18:0)).toArray())
   }
   if(i)for(let j=prev;j<prev+2;j++)indices.push(j,j+1,j+3,j+3,j+1,j+4)
   if(i)prev+=3
  }
 }
 function finish(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(indices);g.computeVertexNormals()
  parent.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.57})))
 }
 return {blade,finish}
}
export function palms(parent:T.Group,x:number){
 const {blade,finish}=foliage(parent)
 for(let i=0;i<23;i++){
  const a=i*2.4+x,r=new V(Math.cos(a),0,.72*Math.sin(a)),side=new V(-r.z,0,r.x)
  const base=new V(x,1.82,.948).addScaledVector(r,.125),reach=.24+.57*(i%7)/6
  const stem=(t:number)=>base.clone().addScaledVector(r,reach*t**1.65).add(new V(0,t*(1.65+.45*Math.sin(i*7))-(reach*1.74-.18)*t*t,0))
  const spine=new T.CatmullRomCurve3(Array.from({length:10},(_,j)=>stem(j/9)))
  parent.add(new T.Mesh(new T.TubeGeometry(spine,16,.006,5),new T.MeshStandardMaterial({color:0x69722b})))
  for(let k=0;k<26;k++)for(const s of [-1,1]){
   const t=.34+k*.025+.005*s,p=stem(t),len=.25*Math.sin((t-.28)*4.28)**.61
   const tip=p.clone().addScaledVector(side,s*len*.68).addScaledVector(r,len*.64)
   tip.y+=len*(.64-reach*1.45-.49*t+.14*Math.sin(k))
   blade(p,tip,new V(0,len*.29,0),stem(t+.015).sub(p).normalize().multiplyScalar(.013),new T.Color([0x50621c,0x8da135,0x314d16,0x597c21,0x344e1b][(i+k)%5]),4)
  }
 }
 finish()
}
export function tree(parent:T.Group,x:number,z:number,size:number){
 let seed=837+Math.abs(x*31)
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const root=new T.Group();root.position.set(x,.61,z);root.scale.setScalar(size);parent.add(root)
 const {blade,finish}=foliage(root)
 const wood=new T.InstancedMesh(new T.CylinderGeometry(.66,1,1,8),new T.MeshStandardMaterial({color:0x514333}),1300)
 const o=new T.Object3D(),up=new V(0,1,0)
 let n=0
 function limb(p:T.Vector3,v:T.Vector3,w:number){
  o.position.copy(p).addScaledVector(v,.5);o.scale.set(w,v.length()+w*.45,w)
  o.quaternion.setFromUnitVectors(up,v.clone().normalize());o.updateMatrix()
  wood.setMatrixAt(n++,o.matrix);return p.clone().add(v)
 }
 const fork=limb(new V(),new V(.19,2.15,.04),.253)
 function sprout(p:T.Vector3,a:number,level:number){
  const len=[.58,.97,1.68][level]*(.72+.51*rand())
  const tip=limb(p,new V(len*Math.cos(a),len*(rand()+level*.55-.24),len*Math.sin(a)),[.018,.048,.114][level])
  if(level){
   for(let j=0;j<5;j++)sprout(tip,a+(j-2)*.88+rand()*.6,level-1)
   return
  }
  const light=T.MathUtils.clamp((tip.y-2)*.24,.34,1)
  for(let j=0;j<5;j++){
   const b=j*2.4+a,axis=new V(.53*Math.cos(b),rand()*.79-.29,.53*Math.sin(b))
   limb(tip,axis,.007)
   const count=size>1?10:7
   for(let k=0;k<count;k++){
    const t=k/count,angle=b+(k%2?1:-1)*(1.43-t)+rand()*.6
    const start=tip.clone().addScaledVector(axis,t),l=.19+.18*rand()
    const end=start.clone().add(new V(Math.cos(angle)*l,(rand()-.82)*l,Math.sin(angle)*l))
    const c=new T.Color([0x1b321a,0x2f4621,0x495728,0x263c20,0x526626][Math.floor(rand()*5)]).multiplyScalar(light*(.63+rand()*.6))
    blade(start,end,new V(0,.07,0),new V(-Math.sin(angle),rand()-.5,Math.cos(angle)).multiplyScalar(l*.26),c,size>1?4:2)
   }
  }
 }
 for(let i=0;i<7;i++)sprout(fork,i*2.4,2)
 wood.count=n;root.add(wood);finish()
}
