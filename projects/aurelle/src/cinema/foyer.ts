import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {paint,glow,lettering} from '../materials/art'

type Palette=Record<'gold'|'brass'|'jade'|'dark'|'lit'|'white'|'wood'|'wine'|'cream'|'rail',T.Material>
export function foyer(lobby:T.Group,m:Palette){
 const {gold,brass,jade,dark,lit,white,wood,wine,cream,rail}=m
 const unit=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 const material=(map:T.Texture)=>new T.MeshBasicMaterial({map})
 const aura=new T.MeshBasicMaterial({map:glow(),transparent:true,depthWrite:false,opacity:.56,blending:T.AdditiveBlending})
 function mesh(g:T.Object3D,geometry:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number){
 const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);g.add(o);return o
 }
 function box(g:T.Object3D,mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
 const o=mesh(g,d?unit:plane,mat,x,y,z);o.scale.set(w,h,d||1);return o
 }
 function group(x:number,z:number,yaw=0){
 const g=new T.Group();g.position.set(x,0,z);g.rotation.y=yaw;lobby.add(g);return g
 }
 function batch(g:T.Object3D,geo:T.BufferGeometry,mat:T.Material,count:number,pose:(o:T.Object3D,i:number)=>void){
 const set=new T.InstancedMesh(geo,mat,count),o=new T.Object3D()
 for(let i=0;i<count;i++){pose(o,i);o.updateMatrix();set.setMatrixAt(i,o.matrix)}
 g.add(set);return set
 }
 const canopy=new T.CylinderGeometry(1,1,1,96)
 const tube=new T.CylinderGeometry(1,1,1,12),pearl=new T.SphereGeometry(1,12,8)
 const metal=new T.MeshStandardMaterial({color:'#daa260',metalness:.54,roughness:.24})
 const goldGlass=material(paint(128,256,c=>{
 const tint=c.createLinearGradient(0,0,128,0)
 ;['#805126','#dba761','#fff0bb','#b28643','#653311','#f6c876','#8b4b18'].forEach((s,i)=>tint.addColorStop(i/6,s))
 c.fillStyle=tint;c.fillRect(0,0,128,256)
 const fade=c.createLinearGradient(0,0,0,256);fade.addColorStop(0,'#1b0d05bb');fade.addColorStop(.7,'#32120618');fade.addColorStop(1,'#ffdda585')
 c.fillStyle=fade;c.fillRect(0,0,128,256)
 },9))
 // Two intersecting ribbons of pendant lights, each suspended from a dark elliptical canopy.
 function chandelier(x:number,z:number,r:number,phase:number){
 const g=group(x,z,phase)
 mesh(g,canopy,dark,0,3.76,0).scale.set(r*1.1,.155,r*.83)
 mesh(g,canopy,metal,0,3.678,0).scale.set(r*1.09,.017,r*.82)
 mesh(g,canopy,dark,0,3.662,0).scale.set(r*1.06,.022,r*.8)
 box(g,aura,0,3.83,0,r*4.6,r*3.7,0).rotation.x=Math.PI/2
 const count=Math.floor(r*54)
 const point=(i:number)=>{
 const t=i/count*Math.PI*2
 return new T.Vector3(r*Math.cos(t),3.065+.265*Math.sin(2*t+phase),r*.715*Math.sin(t))
 }
 for(let ring=0;ring<2;ring++){
 const n=ring?Math.floor(count*.74):count
 const pos=(i:number)=>{const p=point(i*count/n);if(ring)p.set(p.x*.71,6.09-p.y,p.z*.7);return p}
 batch(g,tube,goldGlass,n,(o,i)=>{
 const p=pos(i);o.position.set(p.x,(p.y+3.65)/2,p.z);o.scale.set(.019,3.65-p.y,.019)
 })
 batch(g,pearl,white,n,(o,i)=>{o.position.copy(pos(i));o.scale.setScalar(.033)})
 batch(g,plane,aura,n,(o,i)=>{o.position.copy(pos(i));o.position.z+=.036;o.scale.set(.285,.285,1)})
 }
 }
 chandelier(3.67,7.32,1.94,-.28)
 chandelier(-3.42,6.65,1.48,.33)
 chandelier(.05,9.53,1.27,-.12)
 // Capsule-shaped service island with a curved reeded fascia.
 const counter=group(3.72,7.34,-.16)
 function slab(mat:T.Material,y:number,h:number,r:number,len=2.52){
 const b=len/2,s=new T.Shape()
 s.moveTo(-b,-r);s.lineTo(b,-r);s.absarc(b,0,r,-Math.PI/2,Math.PI/2,false)
 s.lineTo(-b,r);s.absarc(-b,0,r,Math.PI/2,Math.PI*1.5,false)
 const geo=new T.ExtrudeGeometry(s,{depth:h,bevelSize:.006,bevelThickness:.005,bevelSegments:2,curveSegments:26})
 geo.rotateX(-Math.PI/2)
 mesh(counter,geo,mat,0,y,0)
 }
 slab(dark,0,.079,.88);slab(brass,.08,.07,.89);slab(lit,.15,.019,.948)
 slab(jade,.17,.75,.937);slab(gold,.92,.045,.956);slab(lit,.966,.014,.968)
 slab(wood,.985,.091,1.008)
 const pool=material(paint(256,128,c=>{
 c.scale(2,1);const g=c.createRadialGradient(64,64,20,64,64,64)
 g.addColorStop(0,'#361001b8');g.addColorStop(1,'#27100400');c.fillStyle=g;c.fillRect(0,0,128,128)
 }))
 pool.transparent=true;pool.depthWrite=false
 for(const x of [-1.43,0,1.43])box(counter,pool,x,1.086,x===0?-.15:.48,x===0?2.68:.67,x===0?.83:.41,0).rotation.x=-Math.PI/2
 const rim=(u:number,r:number)=>{
 let a=u*(5.04+2*Math.PI*r)
 if(a<2.52)return [-1.26+a,r]
 a-=2.52
 if(a<Math.PI*r)return [1.26+r*Math.sin(a/r),r*Math.cos(a/r)]
 a-=Math.PI*r
 if(a<2.52)return [1.26-a,-r]
 a-=2.52;return [-1.26-r*Math.sin(a/r),-r*Math.cos(a/r)]
 }
 batch(counter,tube,jade,245,(o,i)=>{const [x,z]=rim(i/245,.941);o.position.set(x,.545,z);o.scale.set(.021,.732,.021)})
 for(const r of [1.32,1.365]){
 const path=new T.CatmullRomCurve3(Array.from({length:160},(_,i)=>{const [x,z]=rim(i/160,r);return new T.Vector3(x,.006,z)}),true)
 mesh(counter,new T.TubeGeometry(path,200,.009,5,true),r===1.32?brass:dark,0,0,0)
 }
 const letters=material(lettering('A U R E L L E',119));letters.transparent=true
 box(counter,dark,0,.55,.97,1.86,.39,.035)
 box(counter,letters,0,.55,.994,1.54,.301,0)
 for(const y of [.355,.745])box(counter,metal,0,y,.993,1.86,.009,.014)
 // Back-to-back ordering terminals and planters.
 const display=material(paint(512,320,c=>{
 c.fillStyle='#112527';c.fillRect(0,0,512,320);c.fillStyle='#f8ddad';c.textAlign='center'
 c.font='24px Georgia';c.fillText('A U R E L L E',256,80);c.font='italic 66px Georgia';c.fillText('Welcome',256,184)
 c.font='20px Arial';c.fillText('T I C K E T S    /    P I C K U P',256,265)
 }))
 for(const sign of [-1,1]){
 const x=sign*1.43
 box(counter,brass,x,1.095,.48,.29,.02,.23);box(counter,brass,x,1.2,.48,.063,.23,.061)
 mesh(counter,new RoundedBoxGeometry(.49,.31,.046,2,.022),dark,x,1.35,.48).rotation.x=-.18
 box(counter,display,x,1.355,.509,.452,.278,0).rotation.x=-.18
 box(counter,aura,sign*1.47,.17,.99,1.72,.34,0)
 }
 const leaf=new T.SphereGeometry(1,9,8)
 const edge=leaf.attributes.position
 for(let i=0;i<edge.count;i++){
 const y=edge.getY(i),x=edge.getX(i)
 edge.setXYZ(i,x*(1-.58*y*y),y,edge.getZ(i)*.25+2*y*y+.53*Math.abs(x))
 }
 leaf.computeVertexNormals()
 function planter(g:T.Group,x:number,y:number,z:number,w:number){
 mesh(g,new RoundedBoxGeometry(w,.23,.41,2,.045),metal,x,y+.115,z)
 box(g,dark,x,y+.231,z,w-.055,.012,.366)
 const rand=T.MathUtils.seededRandom
 const leaves=batch(g,leaf,new T.MeshStandardMaterial({roughness:.56,metalness:.04}),Math.ceil(140*w),(o)=>{
 o.position.set(x+(rand()-.5)*(w-.08),y+.29+rand()*.13,z+(rand()-.5)*.31)
 o.scale.set(.019+rand()*.021,.09+rand()*.121,.017);o.rotation.set((rand()-.5)*2,rand()*6,(rand()-.5)*2)
 })
 for(let i=0;i<leaves.count;i++)leaves.setColorAt(i,new T.Color().setHSL(.21+rand()*.112,.34,.082+rand()*.145))
 }
 planter(counter,0,1.08,-.15,1.78)
 // Side lounge with upholstered banquettes, recessed panels and cocktail tables.
 const lounge=group(8.38,8,-Math.PI/2)
 box(lounge,wood,0,1.93,0,17,3.86,.21)
 const velvet=new T.MeshStandardMaterial({color:'#85342b',roughness:.79})
 const cushion=new RoundedBoxGeometry(3.08,.31,.82,4,.108)
 for(const x of [-5.83,-1.94,1.94,5.83]){
 box(lounge,rail,x,1.69,.13,3.58,3.38,.15)
 box(lounge,dark,x,1.61,.225,3.32,3.1,.06)
 box(lounge,brass,x,.138,.69,3.05,.226,.77)
 mesh(lounge,cushion,velvet,x,.39,.75)
 batch(lounge,new RoundedBoxGeometry(.3,1.67,.29,3,.114),velvet,10,(o,i)=>o.position.set(x+(i-4.5)*.312,1.19,.428))
 for(const side of [-1,1]){
 box(lounge,metal,x+side*1.69,1.65,.276,.028,3.27,.035)
 mesh(lounge,tube,brass,x+side*.88,.31,1.65).scale.set(.032,.6,.032)
 mesh(lounge,tube,brass,x+side*.88,.026,1.65).scale.set(.197,.05,.197)
 mesh(lounge,new T.CylinderGeometry(.33,.33,.05,42),wood,x+side*.88,.634,1.65)
 }
 mesh(lounge,pearl,lit,x,2.58,.52).scale.setScalar(.123)
 box(lounge,brass,x,2.99,.52,.021,.82,.021)
 box(lounge,aura,x,2.58,.69,1.56,1.56,0)
 }
 for(const x of [-3.87,0,3.87])planter(lounge,x,0,1.03,.56)
 // Framed wall branding and warm perimeter lighting.
 const logo=group(-6.3,10.95,Math.PI/2)
 box(logo,brass,0,1.98,0,3.25,1.71,.094)
 box(logo,dark,0,1.98,.06,3.17,1.63,.055)
 box(logo,letters,0,2.02,.099,2.88,.564,0)
 planter(logo,0,0,.43,2.89)
 for(const x of [-5.98,7.84]){
 box(lobby,rail,x,3.69,8,.68,.3,16)
 box(lobby,lit,x,3.526,8,.038,.025,16)
 }
 // Contact falloff stays on the real floor, outside the mirrored group.
 const baseShade=material(paint(512,256,c=>{
 const g=c.createRadialGradient(128,128,61,128,128,128)
 g.addColorStop(0,'#210d02de');g.addColorStop(1,'#1c0e0000')
 c.scale(2,1);c.fillStyle=g;c.fillRect(0,0,256,256)
 }))
 baseShade.transparent=true;baseShade.depthWrite=false
 return (scene:T.Group)=>{
 for(const [x,z,w,d,angle] of [[3.72,7.34,6.38,3.18,-.16],[-5.47,6.12,3.55,8,0],[7.77,7,3.7,16,0]]){
 const shade=box(scene,baseShade,x,.004,z,w,d,0);shade.rotation.set(-Math.PI/2,angle,0,'YXZ');shade.renderOrder=4
 }
 }
}
