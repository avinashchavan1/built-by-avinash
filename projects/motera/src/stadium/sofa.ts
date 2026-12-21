import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {paint} from '../materials/surface'

// Metres, local floor at zero, front towards the pitch (-Z).
export function suiteSofas(){
 const grain=paint(512,512,c=>{
  let seed=42
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pixels=c.createImageData(512,512)
  for(let i=0;i<pixels.data.length;i+=4){
   const v=185+70*random()
   pixels.data.set([v,v,v,255],i)
  }
  c.putImageData(pixels,0,0)
  c.strokeStyle='#3c170b24'
  for(let i=0;i<3800;i++){
   const x=random()*512,y=random()*512
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4,y-3,x+random()*11,y+3);c.stroke()
  }
 })
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 const leather=new T.MeshStandardMaterial({color:0xb96334,map:grain,bumpMap:grain,bumpScale:.00033,roughness:.51,vertexColors:true})
 const frame=leather.clone();frame.color.set(0x76371f)
 const cord=new T.MeshStandardMaterial({color:0x582710})
 const base=new T.MeshStandardMaterial({color:0x271812})
 const brass=new T.MeshStandardMaterial({color:0xdca464,metalness:.55,roughness:.36})
 const velvet=leather.clone();velvet.color.set(0x154456);velvet.roughness=.94
 const parts=new Map<T.Material,T.BufferGeometry[]>()
 function put(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,tilt=0,roll=0){
  g.rotateX(tilt).rotateZ(roll).translate(x,y,z)
  if(!parts.has(m))parts.set(m,[])
  parts.get(m)!.push(g)
 }
 // Round a regular grid so even the broad faces can sag between seams.
 function pad(w:number,h:number,d:number,r:number,puff:number,quilt=false){
  const g=new T.BoxGeometry(w,h,d,quilt?168:Math.ceil(w*26)+6,quilt?52:Math.ceil(h*26)+6,Math.ceil(d*26)+6)
  const {position:p,uv}=g.attributes
  const colors=[],v=new T.Vector3(),core=v.clone(),n=v.clone()
  const half=new T.Vector3(w/2,h/2,d/2),limit=half.clone().subScalar(r),min=limit.clone().negate()
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i)
   core.copy(v).clamp(min,limit)
   n.subVectors(v,core).normalize()
   const a=v.x/half.x,b=v.y/half.y,c=v.z/half.z
   const edge=(1-a*a)*(1-b*b)
   const folds=.008*Math.sin(44*a+4*b)*Math.pow(Math.abs(b),5)*(1-a*a)
   const swell=edge*n.z*n.z+(1-a*a)*(1-c*c)*n.y*n.y+(1-b*b)*(1-c*c)*n.x*n.x
   v.copy(core).addScaledVector(n,r+puff*swell+folds*n.z*n.z)
   // Press the leather down along two intersecting bias seams.
   let recess=0
   if(quilt && n.z>.99){
    const u=v.x/.16,t=v.y/.12
    const panel=T.MathUtils.smoothstep(Math.min(.87-Math.abs(v.x),.224-Math.abs(v.y)),0,.024)
    recess=panel*(1-Math.pow(Math.abs(Math.cos((u+t)*Math.PI)*Math.cos((u-t)*Math.PI)),.46))
    v.z-=recess*.017
   }
   p.setXYZ(i,v.x,v.y,v.z)
   uv.setXY(i,(v.x+v.z*.72)*2,(v.y-v.z*.72)*2)
   const light=(1-recess*.56)*(.62+.38*(1-Math.pow(Math.abs(a),8)))*(.55+.45*(1-Math.pow(Math.max(0,-b),4)))
   colors.push(light,light,light)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
 }
 function welt(w:number,h:number,r:number){
  const path=new T.Shape()
  path.moveTo(-w/2+r,-h/2)
  for(let i=0;i<4;i++){
   const x=(i===0||i===3?1:-1)*(w/2-r),y=(i<2?1:-1)*(h/2-r)
   path.absarc(x,y,r,(i-1)*Math.PI/2,i*Math.PI/2,false)
  }
  path.closePath()
  return new T.TubeGeometry(new T.CatmullRomCurve3(path.getSpacedPoints(150).slice(0,-1).map(p=>new T.Vector3(p.x,p.y,0)),true),144,.0045,5,true)
 }
 put(new RoundedBoxGeometry(1.79,.1,.91,2,.024),base.clone(),0,.139,0)
 put(pad(1.86,.19,.96,.045,.009),frame,0,.247,0)
 put(pad(1.87,.57,.18,.058,.01,true),frame,0,.498,.406,.095)
 put(welt(1.747,.454,.045),cord,0,.489,.498,.095)
 for(const s of [-1,1]){
  for(const z of [-.39,.39]){
   put(new T.CylinderGeometry(.04,.026,.105,16),base,s*.818,.061,z)
   put(new T.CylinderGeometry(.029,.029,.025,16),brass,s*.818,.0125,z)
  }
  put(pad(.195,.5,.96,.07,.013),frame,s*.844,.465,-.033)
  put(pad(.209,.105,.928,.05,.01),leather,s*.844,.713,-.046)
  put(pad(.742,.176,.79,.075,.021),leather,s*.375,.408,-.118)
  put(pad(.748,.604,.226,.09,.043),leather,s*.375,.757,.241,.24)
  put(welt(.744,.598,.09),cord,s*.375,.757,.241,.24)
 }
 put(pad(.43,.434,.165,.076,.057),velvet,.51,.697,-.055,.33,-.22)
 const model=new T.Group()
 for(const [material,geometries] of parts){
  model.add(new T.Mesh(mergeGeometries(geometries),material))
 }
 const shadow=paint(256,160,c=>{
  c.fillStyle='#100704'
  for(let i=0;i<28;i++){
   c.globalAlpha=.089
   c.beginPath();c.roundRect(40-i,36-i,176+2*i,88+2*i,10+i);c.fill()
   for(const x of [46,210])for(const y of [41,119]){
    c.beginPath();c.arc(x,y,3+i*.37,0,2*Math.PI);c.fill()
   }
  }
 })
 const contact=new T.Mesh(new T.PlaneGeometry(2.56,1.6),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}))
 contact.rotation.x=-Math.PI/2;contact.position.y=.006
 model.add(contact)
 const suite=new T.Group()
 for(const s of [-1,1])for(const z of [111.65,114.55]){
  const sofa=model.clone()
  sofa.scale.x=s;sofa.position.set(1.98*s,25,z)
  suite.add(sofa)
 }
 return suite
}
