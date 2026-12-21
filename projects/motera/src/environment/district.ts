import {streets} from './streets'
import aerial from '../../city.png?inline'
import * as T from 'three'
import {paint} from '../materials/surface'
export function district(scene:T.Scene){
 const tau=Math.PI*2
 let seed=112
 const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296)
 const o=new T.Object3D(),c=new T.Color()
 function batch(geo:T.BufferGeometry,cap:number,mat:T.Material=new T.MeshLambertMaterial()){
 const m=new T.InstancedMesh(geo,mat,cap);m.count=0;scene.add(m)
 return (x:number,y:number,z:number,w:number,h:number,d:number,color:string,a=0,lean=0)=>{
 if(m.count>=cap)throw new Error("District batch overflow "+cap)
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,a,lean,'YXZ');o.updateMatrix()
 m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count++,c.set(color))
 }
 }
 const box=batch(new T.BoxGeometry(),45000)
 // A branching canopy with several layers of sunlit and shaded leaves.
 const foliage=paint(256,256,g=>{
 for(let j=0;j<125;j++){
 const a=rand()*tau,r=rand()**.55*96,x=128+r*Math.cos(a),y=128+r*Math.sin(a)
 const light=1-y/256
 for(let k=0;k<80;k++){
 const u=x+rand()*39-19,v=y+rand()*34-17
 const l=19+light*45+(y-v)*1.25+rand()*12
 g.fillStyle='hsl('+(75+rand()*20)+',32%,'+l+'%)'
 g.fillRect(u,v,2+rand()*6,2+rand()*6)
 }
 }
 })
 const crowns=batch(new T.PlaneGeometry(2,2),42000,new T.MeshLambertMaterial({map:foliage,alphaTest:.37,side:T.DoubleSide}))
 const tops=batch(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),20000,new T.MeshLambertMaterial({map:foliage,alphaTest:.4,side:T.DoubleSide}))
 function trees(x:number,y:number,z:number,w:number,h:number,d:number,color:string,a=0){
 const tint=new T.Color(color).multiplyScalar(3.2).getStyle()
 tops(x,y+.38*h,z,w,h,d,tint,a)
 crowns(x,y,z,w,h,d,tint,a)
 crowns(x,y,z,w,h,d,tint,a+Math.PI/2)
 }
 const shadowMap=paint(128,128,g=>{
 const t=g.createRadialGradient(64,64,0,64,64,64)
 t.addColorStop(0,'#141821ac');t.addColorStop(.6,'#211d1a78');t.addColorStop(1,'#211d1a00')
 g.fillStyle=t;g.fillRect(0,0,128,128)
 })
 const shadow=batch(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),16000,new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}))

 // Populate all matrices before WebGL uploads the first frame. Only the
 // horizon texture loads asynchronously, outside the modelled neighbourhood.
 streets(scene,batch,trees,shadow,rand)
 const ground=new T.TextureLoader().load(aerial,()=>{
 scene.userData.landscape=true
 window.dispatchEvent(new Event('resize'))
 })
 ground.colorSpace=T.SRGBColorSpace;ground.anisotropy=8
 ground.wrapS=ground.wrapT=T.MirroredRepeatWrapping
 ground.repeat.set(3,3);ground.offset.set(1,1)
 const base=new T.Mesh(new T.PlaneGeometry(3624,3624),new T.MeshLambertMaterial({map:ground,color:0xdfdcd7}))
 base.position.y=-.32;base.rotation.x=-Math.PI/2;scene.add(base)
 // Segmented concourse paving and a planted verge around the ring road.
 const paving=paint(512,512,g=>{
 g.fillStyle='#827f76';g.fillRect(0,0,512,512)
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){
 g.fillStyle='hsl(39,12%,'+(63+rand()*7)+'%)';g.fillRect(i*32,j*32,31,31)
 }
 g.fillStyle='#625e55';g.fillRect(0,0,512,6);g.fillRect(0,0,6,512)
 })
 paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(26,26)
 const plaza=new T.Mesh(new T.RingGeometry(146,178,192),new T.MeshLambertMaterial({map:paving}))
 plaza.rotation.x=-Math.PI/2;plaza.position.y=-.12;scene.add(plaza)
 for(let j=0;j<288;j++){
 const a=tau*j/288,x=Math.sin(a),z=Math.cos(a)
 if(z>.93)continue
 box(175*x,.05,175*z,3.88,.3,5.5,'#978e7a',a)
 if(j%24>3)box(175*x,.25,175*z,3.86,.3,5,'#677244',a)
 if(j%6===0){
 box(172*x,4.5,172*z,.13,9,.13,'#30383c',a)
 box(172*x,9,172*z,.46,.16,2.3,'#bfc1b9',a)
 }
 }
 for(let i=0;i<360;i++){
 const a=rand()*tau,r=174+rand()*3
 if(Math.cos(a)>.93||Math.abs(Math.sin(5*a))<.22)continue
 const x=r*Math.sin(a),z=r*Math.cos(a)
 box(x,1.7,z,.26,3.8,.26,'#463929')
 for(let j=0;j<6;j++){
 const size=1+rand()*1.7
 trees(x+rand()*3-1,3+rand()*2,z+rand()*3-1,size,size*1.14,size,['#283b1d','#536634','#566b39'][j%3],rand()*6)
 }
 }
 for(let i=0;i<144;i++){
 const a=i*tau/144,s=Math.sin(a),z=Math.cos(a)
 if(z<.94){
 box(161*s,31,161*z,.84,65,.9,'#dbd6c7',a,i%2?.115:-.115)
 box(166*s,5,166*z,7.35,10,11,'#34444b',a)
 for(let j=-2;j<=2;j++)box(171.65*s+j*1.44*z,4.8,171.65*z-j*1.44*s,.13,9.6,.28,'#e2dccc',a)
 box(172*s,7.8,172*z,7.53,.25,.9,'#c8c1b0',a)
 box(167*s,10.66,167*z,7.35,.18,13.8,'#968e82',a)
 box(173*s,11.36,173*z,7.62,.11,.12,'#62594d',a)
 for(let j=-3;j<=3;j++)box(173*s+j*z,11,173*z-j*s,.06,.79,.06,'#59534c',a)
 box(167*s,10,167*z,7.35,1,14,'#e4dfd1',a)
 }
 box(158*s,68.5,158*z,.46,9.2,.45,'#fcfbef',a,i%2?.88:-.88)
 box(156*s,63,156*z,.28,10,.3,'#f6f3e2',a,i%2?.77:-.77)
 for(let j=0;j<11;j++)if(z<.994)box(154.2*s,4+j*5,154.2*z,6.83,.32,.85,'#ede5d3',a)
 }
 // Folded perforated cladding shaped as four staggered courses around the pavilion.
 const gold=paint(512,256,g=>{
 const grad=g.createLinearGradient(0,0,0,256)
 ;['#815022','#e4a03d','#ffcb62','#c37921','#4b2e1c'].forEach((v,i)=>grad.addColorStop(i*.25,v))
 g.fillStyle=grad;g.fillRect(0,0,512,256)
 g.fillStyle='#362716a8'
 for(let j=0;j<256;j+=6)for(let i=0;i<512;i+=6)g.fillRect(i+j%4,j,2.6,2.6)
 })
 const copper=new T.MeshStandardMaterial({map:gold,side:T.DoubleSide,roughness:.44,metalness:.12})
 for(let row=0;row<4;row++){
 const n=7+row
 for(let k=0;k<n;k++){
 const geo=new T.PlaneGeometry(1,1,32,8),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
 const u=pos.getX(i),v=pos.getY(i),a=(k-(n-1)/2+u)*.091
 const bend=Math.cos(Math.PI*u),r=159+3.1*bend+2.4*v+.65*Math.sin(u*6)
 pos.setXYZ(i,r*Math.sin(a),25+row*8.4+v*(.24+8.6*bend)+u*.5,r*Math.cos(a))
 }
 geo.computeVertexNormals();scene.add(new T.Mesh(geo,copper))
 }
 }
 for(let i=-34;i<=34;i++){
 const a=i*.014
 box(Math.sin(a)*156,37,Math.cos(a)*156,2.23,35,1,'#342e28',a)
 box(Math.sin(a)*157,37,Math.cos(a)*157,.13,35,.2,'#837361',a)
 }
 // Break up the apron with recessed access bays, louvres and stair flights.
 for(let j=0;j<24;j++){
 const a=j*tau/24,dx=Math.sin(a),dz=Math.cos(a)
 if(dz>.93)continue
 const at=(side:number,r:number,y:number,w:number,h:number,d:number,col:string)=>
 box(r*dx+side*dz,y,r*dz-side*dx,w,h,d,col,a)
 for(const sign of [-1,1]){
 at(sign*11,164,10.93,8,.47,9,'#796d5e')
 for(let k=0;k<9;k++)at(sign*11+k%3*2.4-2.4,161+3*Math.floor(k/3),11.32,2.35,.58,2.78,'#49582d')
 for(let k=0;k<6;k++){
 const side=sign*11+rand()*5-2.5,r=161+rand()*6
 trees(r*dx+side*dz,13,r*dz-side*dx,2.2,2.1,2.2,'#445126',a+rand()*3)
 }
 at(sign*4,166,10.8,.22,.12,15,'#575852')
 }
 for(let k=0;k<21;k++)at(0,173.6+k*.42,10.74-k*.49,7,.5,.47,k%2?'#b2afa2':'#c2bfab')
 at(0,163,11.1,7,.21,10,'#938b7b')
 for(let k=0;k<12;k++)at(0,158,14.1+k*.22,7,.09,.27,'#4f4c45')
 }
 const flagMap=paint(300,200,g=>{
 ;['#f89132','#fff','#158640'].forEach((col,k)=>{g.fillStyle=col;g.fillRect(0,k*200/3,300,67)})
 g.translate(150,100);g.strokeStyle='#162d69';g.lineWidth=3;g.beginPath();g.arc(0,0,29,0,tau);g.stroke()
 g.lineWidth=1.4
 for(let i=0;i<24;i++){g.rotate(tau/24);g.beginPath();g.moveTo(0,0);g.lineTo(0,29);g.stroke()}
 })
 const cloth=new T.MeshStandardMaterial({map:flagMap,side:T.DoubleSide})
 // Entry canopy, recessed doors, sun fins and stainless queue rails.
 for(const s of [-1,1]){
 for(let j=0;j<14;j++){
 const x=s*(5+j*1.72)
 box(x,12.78,157,1.69,5.5,.14,j%3?'#29404a':'#384c52')
 box(x,12.78,157.14,.08,5.5,.12,'#b1ac9c')
 box(x,13.93,157.14,1.72,.09,.12,'#88877f')
 box(x,11.26,157.2,1.5,.048,.04,'#c0ad8d')
 box(x,15.52,159,1.68,.14,5,'#635d53')
 }
 for(let j=0;j<6;j++){
 const x=s*(4.7+j*2.15)
 for(let k=0;k<7;k++)box(x,10.55,162+k*2,.06,1.1,.06,'#888582')
 for(const y of [10.55,11.1])box(x,y,168,.055,.054,12.1,'#aaa59a')
 }
 }
 // Anchor the hoist to its pole. Waves travel with the wind and grow
 // towards the free edge. Recalculate normals so each fold catches the sun.
 const flags:{geo:T.PlaneGeometry,phase:number,width:number}[]=[]
 function hoist(x:number,y:number,z:number,width:number){
 box(x,y+4.75,z,.105,9.5,.105,'#868580')
 const geo=new T.PlaneGeometry(width,width*2/3,24,9)
 const flag=new T.Mesh(geo,cloth)
 flag.position.set(x,y+8.4,z);scene.add(flag)
 flags.push({geo,phase:x*.11+z*.054,width})
 }
 for(const side of [-1,1])for(let j=0;j<9;j++)hoist(side*(12+5.1*j),10,184,2.45)
 for(let i=0;i<48;i++){
 const a=tau*i/48
 if(Math.cos(a)<.93)hoist(171*Math.sin(a),10.68,171*Math.cos(a),3.3)
 }
 scene.userData.wind=(t:number)=>{
 for(const {geo,phase,width} of flags){
 const {position,uv}=geo.attributes
 for(let i=0;i<position.count;i++){
 const u=uv.getX(i),v=uv.getY(i)-.5
 const wave=u*7.3+v*.84+phase-t*4.6
 const ripple=Math.sin(wave)+.29*Math.sin(1.93*wave+t*1.25-v)
 position.setXYZ(i,width*u*(.936+.023*Math.cos(wave)),width*(v*2/3-u*.066+.04*u*ripple),width*u*(.18+.123*ripple+.11*Math.sin(t*1.63+phase)))
 }
 position.needsUpdate=true;geo.computeVertexNormals()
 }
 }
 scene.userData.wind(0)
 for(let i=-29;i<=29;i++)box(i*1.9,10.008,189,.045,.012,50,'#847e70')
 for(const s of [-1,1])for(let i=0;i<10;i++){
 box(s*(12+i*4.6),10.35,178,3.9,.72,5,'#d6c9ad')
 const x=s*(12+i*4.6)
 box(x,10.74,178,3.65,.07,4.66,'#543a2e')
 for(let j=0;j<110;j++){
 const a=rand()*tau,r=Math.sqrt(rand())*1.57
 const y=Math.sqrt(2.75-r*r)
 trees(x+Math.cos(a)*r,10.76+y*.89+rand()*.18,178+Math.sin(a)*r,.37,.35,.35,['#35531f','#557435','#354c25','#658338'][j%4],a)
 }

 }
}
