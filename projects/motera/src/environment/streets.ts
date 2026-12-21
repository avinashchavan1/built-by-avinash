import * as T from 'three'
import mapData from '../../motera-map.json'
import {paint} from '../materials/surface'

type Place=(x:number,y:number,z:number,w:number,h:number,d:number,color:string,a?:number,lean?:number)=>void
type Batch=(geo:T.BufferGeometry,cap:number,mat?:T.Material)=>Place

// Roads, plots, trees and vehicles share metre coordinates and the same ground level.
export function streets(scene:T.Scene,batch:Batch,trees:Place,shadow:Place,rand:()=>number){
 const tau=Math.PI*2
 const road=paint(512,512,c=>{
 c.fillStyle='#484744';c.fillRect(0,0,512,512)
 for(let k=0;k<64000;k++){
 c.fillStyle=rand()<.5?'#29262440':'#837f7844'
 c.fillRect(rand()*512,rand()*512,2,2)
 }
 })
 road.wrapS=road.wrapT=T.RepeatWrapping;road.repeat.set(45,45)
 function ring(inner:number,outer:number,height:number,color:string,map:T.Texture|null=null){
 const m=new T.Mesh(new T.RingGeometry(inner,outer,384),new T.MeshLambertMaterial({color,map}))
 m.rotation.x=-Math.PI/2;m.position.y=height;scene.add(m)
 }
 ring(177,204,-.08,'#eeeeee',road)
 ring(177,182,.02,'#aaa596')
 ring(192,193,.08,'#9f9989')
 ring(203,207,.04,'#b2aa96')
 // Recessed side streets, dropped kerbs and zebra crossings at the main axes.
 for(let k=0;k<4;k++){
 const a=k*Math.PI/2,s=Math.sin(a),c=Math.cos(a)
 if(k===0)continue
 const apron=new T.Mesh(new T.PlaneGeometry(10,7).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:'#504e4a'}))
 apron.position.set(205*s,.055,205*c);apron.rotation.y=a;scene.add(apron)
 for(let i=-4;i<=4;i++){
 const stripe=new T.Mesh(new T.PlaneGeometry(.42,3.2).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:'#d8d4bc'}))
 stripe.position.set(205*s+i*c,.07,205*c-i*s);stripe.rotation.y=a;scene.add(stripe)
 }
 }
 // Vehicles on each carriageway share a moving parent transform.
 const lanes=[new T.Group(),new T.Group()]
 const start=scene.children.length
 const tire=batch(new T.CylinderGeometry(1,1,1,12).rotateZ(Math.PI/2),3600)
 // Loft the bonnet, swept windscreen, cabin and boot in longitudinal sections.
 function body(profile:number[][]){
 const points:number[]=[],idx:number[]=[]
 for(const [j,[z,y,w]] of profile.entries()){
 const i=2*j
 points.push(-w,y,z,w,y,z)
 if(j)idx.push(i-2,i,i+1,i-2,i+1,i)
 }
 for(const side of [0,1])for(let j=2;j<profile.length;j++)
 idx.push(side,side+2*j-2,side+2*j)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(idx);geo.computeVertexNormals();return geo
 }
 const enamel=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.28})
 const car=batch(body([[-2,.18,.79],[-2.09,.58,.87],[-1.95,.86,.86],[-1.55,.9,.86],[1.16,.84,.86],[1.96,.69,.83],[2.06,.38,.83],[2,.18,.78]]),440,enamel)
 const cabin=batch(body([[-1.6,.84,.82],[-1.04,1.43,.7],[.36,1.46,.7],[1.21,.82,.82]]),440,enamel)
 const parts=batch(new T.BoxGeometry(),6000)
 const traffic=scene.children.slice(start) as T.InstancedMesh[]
 const vehicles=traffic.map(m=>[0,1].map(i=>{
 const mesh=new T.InstancedMesh(m.geometry,m.material,1400);mesh.count=0;lanes[i].add(mesh)
 return mesh
 }))
 scene.add(...lanes)
 scene.userData.drive=(t:number)=>{lanes[0].rotation.y=t*.055;lanes[1].rotation.y=-t*.048}
 const markings=batch(new T.BoxGeometry(),2000)
 function vehicle(x:number,z:number,a:number){
 const s=Math.sin(a),c=Math.cos(a),h=.91+rand()*.19
 const tint=['#edeae2','#c6c5c3','#303e50','#ece8df','#4e565d','#7b2926','#f1eee7'][Math.floor(rand()*7)]
 car(x,-.07,z,1,h,1,tint,a);cabin(x,-.07,z,1,h,1,'#192e3b',a)
 parts(x+.16,-.055,z-.18,1.98,.015,4.3,'#292827',a)
 const part=(u:number,v:number,w:number,y:number,d:number,b:number,col:string)=>
 parts(x+u*c+v*s,y*h-.07,z-u*s+v*c,w,b,d,col,a)
 part(0,-.33,1.42,1.45,1.46,.07,tint)
 part(0,2.035,1.02,.47,.05,.16,'#242728')
 for(const k of [-1,1]){
 part(.76*k,-.29,.06,1.13,.12,.59,tint)
 part(.92*k,.68,.22,.94,.14,.1,tint)
 part(.6*k,1.994,.39,.6,.08,.13,'#eee8cb')
 part(.6*k,-2.07,.41,.62,.08,.16,'#94271e')
 for(const j of [-1,1]){
 const dx=k*c,dz=-k*s
 const xx=x+.833*dx+1.26*j*s,zz=z+.833*dz+1.26*j*c
 tire(xx,.245,zz,.16,.317,.317,'#17171a',a)
 tire(xx+.086*dx,.245,zz+.086*dz,.022,.187,.187,'#a7a8a5',a)
 }
 }
 }
 for(let j=0;j<224;j++){
 const a=j*tau/224,s=Math.sin(a),c=Math.cos(a)
 for(const r of [182.5,187,191.6,193.4,198,202.5]){
 if((r===187||r===198)&&j%2)continue
 markings(r*s,-.065,r*c,r===187||r===198?4:5.74,.016,.13,'#e4e0c9',a)
 }
 if(j%4===0)markings(192.5*s,.14,192.5*c,5.35,.21,.9,'#535044',a)
 if(c<.91&&rand()<.32){
 const r=[184.9,189.5,195.6,200.1][Math.floor(rand()*4)]
 vehicle(r*s,r*c,a+(r<192?1:-1)*Math.PI*.5)
 traffic.forEach((m,i)=>{
 const dest=vehicles[i][r<192?0:1]
 const transform=new T.Matrix4(),color=new T.Color()
 for(let n=0;n<m.count;n++){
 m.getMatrixAt(n,transform);m.getColorAt(n,color)
 dest.setMatrixAt(dest.count,transform);dest.setColorAt(dest.count++,color)
 }
 m.count=0
 })
 }
 }
 // OpenStreetMap coordinates are local metres east and south of the pitch.
 const radius=580
 const ground=paint(3072,3072,c=>{
 c.fillStyle='#948365';c.fillRect(0,0,3072,3072)
 for(let j=0;j<86000;j++){
 c.fillStyle=['#626d4144','#53523530','#c9b79041'][j%3]
 c.fillRect(rand()*3072,rand()*3072,rand()*28,rand()*23)
 }
 c.translate(1536,1536);c.scale(1536/radius,1536/radius)
 function path(nodes:number[][]){
 c.beginPath();for(const [x,z] of nodes)c.lineTo(x,z)
 }
 for(const [type,nodes] of mapData.green as [string,number[][]][]){
 path(nodes);c.fillStyle=type==='water'?'#557575':'#63743d';c.fill()
 }
 c.lineCap=c.lineJoin='round'
 for(const pass of [0,1,2]){
 for(const [kind,nodes] of mapData.roads as [string,number[][]][]){
 const w=kind==='primary'?14:kind==='tertiary'?10:kind==='service'?5:6
 if(pass===2&&w<10)continue
 path(nodes);c.strokeStyle=['#bfb199','#51504e','#efe7cd'][pass]
 c.lineWidth=[w+2.1,w,.2][pass];c.setLineDash(pass===2?[3,4]:[]);c.stroke()
 }
 }
 c.setLineDash([])
 for(const [,outline] of mapData.buildings as [number,number[][]][]){
 path(outline);c.fillStyle='#242421';c.fill();c.strokeStyle='#ae9d84';c.lineWidth=2;c.stroke()
 }
 const pixels=c.getImageData(0,0,3072,3072).data
 const trunks=batch(new T.BoxGeometry(),6000)
 for(let j=0;j<5300;j++){
 const x=rand()*1160-580,z=rand()*1160-580
 if(Math.hypot(x,z)<211||Math.hypot(x,z)>575||Math.abs(x)<63&&z>0&&z<244)continue
 const index=4*(Math.floor(1536+z*1536/radius)*3072+Math.floor(1536+x*1536/radius))
 if(pixels[index]<95||pixels[index]>164)continue
 const h=3.5+rand()*6
 trunks(x,h*.32,z,.23,h*.71,.25,'#5b4934')
 trees(x,h*.79,z,h*.62,h*.55,h*.62,['#44592c','#374421','#565628'][j%3],rand()*tau)
 shadow(x+2,-.12,z-2,h*2.15,1,h*2.15,'white')
 }
 })
 ring(204,radius,-.16,'#f1efe8',ground)
 const facade=paint(512,512,g=>{
 g.fillStyle='#ddd6c8';g.fillRect(0,0,512,512)
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
 const x=i*102,y=j*128
 g.fillStyle='#a39785';g.fillRect(x,y,103,17)
 g.fillStyle=rand()<.65?'#485258':'#6e7569';g.fillRect(x+16,y+24,68,71)
 g.fillStyle='#968e82';g.fillRect(x+47,y+24,4,72)
 g.fillStyle='#c9bead';g.fillRect(x,y+90,103,20)
 g.fillStyle='#ece5d5';g.fillRect(x,y+111,103,6)
 }
 })
 facade.wrapS=facade.wrapT=T.RepeatWrapping
 const walls:number[]=[],uv:number[]=[],colors:number[]=[],roofs:number[]=[],roofTint:number[]=[]
 const details=batch(new T.BoxGeometry(),6000)
 for(const [levels,outline] of mapData.buildings as [number,number[][]][]){
 if(outline.length<3)continue
 const points=outline.map(([x,z])=>new T.Vector2(x,z))
 const bounds=new T.Box2().setFromPoints(points)
 const size=bounds.getSize(new T.Vector2()),center=bounds.getCenter(new T.Vector2())
 const x=center.x,z=center.y
 const h=3.1*(levels||Math.ceil(1+rand()**2*(size.x*size.y>400?10:4)))
 const tint=new T.Color(['#c5b697','#eee5cc','#f7f5ee','#c4b4a5','#cec8bc'][Math.floor(rand()*5)])
 for(let j=0;j<outline.length;j++){
 const a=points[j],b=points[(j+1)%points.length],w=a.distanceTo(b)
 for(const [p,v] of [[a,0],[b,0],[b,1],[a,0],[b,1],[a,1]] as const){
 walls.push(p.x,v?h:-.16,p.y);uv.push(p===a?0:w/14,v*h/12.4)
 colors.push(...tint.toArray())
 }
 }
 const shade=.41+rand()*.35
 for(const face of T.ShapeUtils.triangulateShape(points,[]))for(const i of face){
 roofs.push(points[i].x,h,points[i].y);roofTint.push(shade,shade*.97,shade*.91)
 }
 shadow(x+h*.27,-.14,z-h*.34,size.x*1.7,1,size.y*1.8+h,'white',-.72)
 if(size.x>6&&size.y>6&&T.ShapeUtils.area(points)!==0){
 details(x,h+.83,z,2.9,1.64,3.3,'#c9c2ae')
 details(x,h+2.16,z,1.18,1.08,1.18,'#444245')
 if(rand()<.4)details(x+2.6,h+.19,z,1.9,.38,3.5,'#384b5d')
 }
 }
 for(const [verts,tones,wall] of [[walls,colors,true],[roofs,roofTint,false]] as const){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 if(wall)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,map:wall?facade:null,side:T.DoubleSide})))
 }
}
