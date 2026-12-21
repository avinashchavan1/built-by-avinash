import * as T from 'three'
const V=T.Vector3
// One indexed mesh per botanical form. Each blade has a dark root, lit tip
// and a normal biased toward the sky to approximate light through the leaves.
export function vegetation(form:'palm'|'canopy'|'grass',seed:number){
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const pos:number[]=[],tone:number[]=[],indices:number[]=[],normal:number[]=[]
 function vertex(p:T.Vector3,c:T.Color,n:T.Vector3){
  pos.push(p.x,p.y,p.z);tone.push(c.r,c.g,c.b);normal.push(n.x,n.y,n.z)
 }
 function blade(p:T.Vector3,q:T.Vector3,w:T.Vector3,color:number,value:number){
  const k=pos.length/3,c=new T.Color(color).multiplyScalar(value)
  const n=w.clone().cross(q.clone().sub(p)).normalize()
  if(n.y<0)n.negate()
  n.y+=.66;n.normalize()
  vertex(p,c.clone().multiplyScalar(.35),n)
  const m=p.clone().lerp(q,.48)
  vertex(m.clone().add(w),c,n)
  vertex(m.sub(w),c.clone().multiplyScalar(.69),n)
  vertex(q,c.clone().multiplyScalar(1.47),n)
  indices.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 function branch(p:T.Vector3,q:T.Vector3,r:number,r2:number){
  const k=pos.length/3,axis=q.clone().sub(p).normalize()
  const b=new V(1,0,0).cross(axis).normalize(),a=axis.clone().cross(b)
  for(let j=0;j<6;j++){
   const n=a.clone().multiplyScalar(Math.cos(j*Math.PI/3)).addScaledVector(b,Math.sin(j*Math.PI/3))
   const c=new T.Color(0x554535).multiplyScalar(.62+rand()*.53)
   vertex(p.clone().addScaledVector(n,r),c,n)
   vertex(q.clone().addScaledVector(n,r2),c,n)
   const i=k+j*2,l=k+(j+1)%6*2
   indices.push(i,l,i+1,l,l+1,i+1)
  }
 }
 if(form==='palm'){
  let top=new V()
  for(let k=1;k<=9;k++){
   const tip=new V(.061*Math.sin(k*.31),k/9,k*.007)
   branch(top,tip,.018-.0009*k,.016-.00086*k);top=tip
  }
  for(let j=0;j<14;j++){
   const angle=j*2.4,rad=new V(Math.sin(angle),0,Math.cos(angle)),side=new V(rad.z,0,-rad.x)
   const rise=.11+rand()*.28,len=.23+rand()*.17
   const arc=(t:number)=>top.clone().addScaledVector(rad,t*len).add(new V(0,rise*t-.32*t*t,0))
   for(let k=0;k<12;k++){
    const t=k/12,a=arc(t)
    blade(a,arc(t+.121),side.clone().multiplyScalar(.007),0x667138,.9)
    for(const s of [-1,1]){
     const b=a.clone().addScaledVector(side,.052*s*Math.sin(.37+t*2.72)).addScaledVector(rad,.034)
     b.y-=.022+rand()*.042
     blade(a,b,rad.clone().multiplyScalar(.016),0x567429,.6+rand()*.66)
    }
   }
  }
 }else if(form==='canopy'){
  const fork=new V(rand()*.16-.08,.16+rand()*.19,.04)
  branch(new V(),fork,.029,.021)
  for(let i=0;i<13;i++){
   const a=i*2.4,r=.057+rand()*.327
   const tip=new V(r*Math.cos(a),.94-r*.92+rand()*.25-.125,r*Math.sin(a))
   const elbow=fork.clone().lerp(tip,.52);elbow.y+=rand()*.15-.074;elbow.x+=rand()*.12-.06
   branch(fork,elbow,.013,.007);branch(elbow,tip,.007,.003)
   for(let j=0;j<5;j++){
    const theta=j*2.4+i
    const center=tip.clone().add(new V(.13*Math.cos(theta),rand()*.22-.084,.14*Math.sin(theta)))
    branch(tip,center,.0035,.001)
    for(let k=0;k<71;k++){
     const angle=rand()*6.28,radius=rand()**.49*.155
     const p=center.clone().add(new V(radius*Math.cos(angle),rand()*.20-radius*.49,radius*Math.sin(angle)))
     const q=p.clone().add(new V(.042*Math.cos(angle),.038-rand()*.091,.042*Math.sin(angle)))
     blade(p,q,new V(-Math.sin(angle)*.015,.012*rand(),Math.cos(angle)*.015),j%2?0x70863c:0x526735,(.26+rand()*1.07)*p.y*p.y*1.4)
    }
   }
  }
 }else{
  for(let i=0;i<360;i++){
   const p=new V(rand()-.5,0,rand()-.5),a=rand()*6.28
   const h=.27+.65*rand(),tip=p.clone().add(new V(.095*Math.cos(a),h,.11*Math.sin(a)))
   const w=new V(-.006*Math.sin(a),.001,.006*Math.cos(a))
   blade(p,tip,w,i%3?0x858d42:0xb8a454,.47+rand()*.86)
   if(i%7===0)blade(tip,tip.clone().add(new V(.024*Math.cos(a),.16,.028*Math.sin(a))),w.multiplyScalar(1.31),0xdfc582,.96)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tone,3));g.setIndex(indices)
 return g
}
