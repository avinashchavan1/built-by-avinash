import {seats,inventory,rowName,sections,type Seat} from '../booking/layout'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {paint} from '../materials/surface'

export function seatDetails(scene:T.Scene){
 const positions:number[]=[],indices:number[]=[]
 // Section through a single moulded shell, from rolled front lip to backrest.
 const profile=[[.335,-.207],[.37,-.235],[.405,-.225],[.41,-.18],[.382,.02],[.39,.103],[.44,.15],[.55,.17],[.68,.187],[.79,.215],[.813,.24],[.8,.255],[.74,.25],[.54,.213],[.408,.20],[.36,.16],[.35,.02],[.335,-.207]]
 for(let j=0;j<profile.length;j++)for(let k=0;k<=12;k++){
 const u=k/6-1,[y,z]=profile[j],n=j*13+k
 positions.push(.235*u*(1-Math.max(0,y-.67)*.64),y+(j<7||j>14?.038:-.049)*u**4,z-(j>=6&&j<=14?.073:.025)*u*u)
 if(j*k)indices.push(n-14,n-13,n,n-14,n,n-1)
 }
 for(const k of [0,12]){
 const rim=profile.slice(0,-1).map((_,j)=>new T.Vector2(positions[(j*13+k)*3+1],positions[(j*13+k)*3+2]))
 for(const tri of T.ShapeUtils.triangulateShape(rim,[])){
 const face=tri.map(i=>i*13+k)
 indices.push(...(k?face:face.reverse()))
 }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));geom.setIndex(indices);geom.computeVertexNormals()
 // Darken the seat crease and underside, highlight the rolled lip.
 const tones:number[]=[]
 for(let j=0;j<profile.length;j++)for(let k=0;k<=12;k++){
 const light=[.42,.78,1,.98,.84,.51,.60,.81,.96,1,1,.86,.75,.52,.39,.3,.35,.42][j]*(1-.14*((k-6)/6)**4)
 tones.push(light,light,light)
 }
 geom.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 const shell=new T.InstancedMesh(geom,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.43,vertexColors:true}),1600)
 const legs=new T.InstancedMesh(new T.BoxGeometry(.09,.38,.155),new T.MeshStandardMaterial({color:0x2c3033}),1600)
 const map=paint(64,64,g=>{
 const f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#0c0805fa');f.addColorStop(1,'#170d0300');g.fillStyle=f;g.fillRect(0,0,64,64)
 })
 const shade=new T.InstancedMesh(new T.PlaneGeometry(.86,.85).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),1600)
 const foot=new T.InstancedMesh(new T.BoxGeometry(.23,.026,.27),legs.material,1600)
 const hardware=new T.MeshStandardMaterial({color:'#666b70',metalness:.27,roughness:.4})
 const beam=new T.InstancedMesh(new T.BoxGeometry(.47,.04,.07),hardware,1600)
 const bolts=new T.InstancedMesh(new T.SphereGeometry(.012,8,5),hardware,3200)
 const ribs=new T.InstancedMesh(new T.BoxGeometry(.012,.26,.016),legs.material,3200)
 const rest=new T.InstancedMesh(new RoundedBoxGeometry(.048,.047,.384,1,.018),new T.MeshStandardMaterial({color:'#343942',roughness:.5}),3200)
 const post=new T.InstancedMesh(new T.BoxGeometry(.027,.245,.05),hardware,3200)
 const groove=new T.InstancedMesh(new RoundedBoxGeometry(.135,.026,.014,1,.006),new T.MeshStandardMaterial({color:'#322923'}),1600)
 // Pigment on the actual curved plastic, lit with the same normals and
 // specular response. The blank underside never samples the lettering.
 const numberMap=paint(4096,4096,g=>{
 g.textAlign='center';g.font='bold 56px Arial'
 for(let i=0;i<52;i++)for(let j=0;j<32;j++){
 const x=j*128+64,y=i*76+58
 g.fillStyle='#fff';g.fillText(rowName(i)+(j+1),x,y,116)
 }
 })
 numberMap.generateMipmaps=true
 const digit=new T.InstancedBufferAttribute(new Float32Array(1600),1)
 geom.setAttribute('digit',digit)
 const print=[]
 for(let j=0;j<profile.length;j++)for(let k=0;k<=12;k++){
 const i=3*(13*j+k),back=j>=11&&j<=13
 print.push(.5+positions[i]*(back?1:-1)/.265,(.68-positions[i+1])/.151+.5,j>=7&&j<=13?1:0)
 }
 geom.setAttribute('printCoord',new T.Float32BufferAttribute(print,3))
 shell.material.onBeforeCompile=shader=>{
 shader.uniforms.ink={value:numberMap}
 shader.vertexShader='attribute float digit; attribute vec3 printCoord; varying vec3 labelCoord; varying vec2 labelBase;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n labelCoord=printCoord; labelBase=vec2(mod(digit,32.)*128.,floor(digit/32.)*76.);')
 shader.fragmentShader='uniform sampler2D ink; varying vec3 labelCoord; varying vec2 labelBase;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 st=(labelBase+labelCoord.xy*vec2(128.,76.))/4096.;
 float pigment=texture2D(ink,vec2(st.x,1.-st.y)).a;
 if(labelCoord.z>.95 && all(greaterThanEqual(labelCoord.xy,vec2(0.))) && all(lessThanEqual(labelCoord.xy,vec2(1.)))) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.95,.84),pigment*.97);`)
 }
 const pieces=[shell,legs,shade,foot,beam,bolts,ribs,rest,post,groove]
 for(const m of pieces){m.count=0;m.frustumCulled=false;scene.add(m)}
 const keyFor=(a:number,y:number,r:number)=>[Math.sin(a).toFixed(6),Math.cos(a).toFixed(6),y.toFixed(2),r.toFixed(2)].join('/')
 const numbers=new Map(seats.map(s=>[keyFor(s.theta,s.position[1]-1.24,Math.hypot(s.position[0],s.position[2])),s]))
 let lastKey=''
 type Record3D={x:number,y:number,z:number,a:number,tint:string,index:number,seat:Seat,code:number}
 const cells=new Map<number,Record3D[]>()
 const cell=(x:number,z:number)=>Math.floor(x/14)*100+Math.floor(z/14)
 const obj=new T.Object3D(),color=new T.Color(),temp=new T.Matrix4()
 let previous=new T.Vector3(999,999,999)
 const restore=new Map<number,T.Matrix4>()
 return {
 record(a:number,r:number,y:number,tint:string,index:number,block:number,bay:number,row:number,number:number){
 const [section,,tier,price]=sections[block]
 const legacy=numbers.get(keyFor(a,y,r))
 const id=legacy?.id??[block,'bay',bay,row,number].join('-')
 const theta=a+Math.round((sections[block][1]-a)/(2*Math.PI))*2*Math.PI
 const seat:Seat={id,theta,section:tier===2?section:section+' · Bay '+(bay+1),row:rowName(row),number,price,taken:false,position:[r*Math.sin(a),y+1.24,r*Math.cos(a)]}
 inventory.set(id,seat)
 const x=r*Math.sin(a),z=r*Math.cos(a),key=cell(x,z)
 if(!cells.has(key))cells.set(key,[])
 cells.get(key)!.push({x,y,z,a,tint,index,seat,code:row*32+number-1})
 },
 update(camera:T.Camera,chairs:T.InstancedMesh){
 const eye=camera.position
 const picking=camera.userData.picking
 const renderKey=(picking?camera.projectionMatrix.elements.join()+camera.matrixWorld.elements.join():'')+camera.userData.ticketKey+'|'+(camera.userData.highlight||'')
 if(eye.distanceTo(previous)<1.4&&lastKey===renderKey)return
 lastKey=renderKey
 if(eye.y>68&&!restore.size)return
 previous.copy(eye)
 for(const [i,m] of restore){chairs.setMatrixAt(i,m);chairs.instanceMatrix.addUpdateRange(i*16,16)}
 restore.clear()
 const nearby:Seat[]=[]
 scene.userData.nearby=nearby
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const centre=new T.Vector3()
 let n=0
 if(eye.y<68&&Math.hypot(eye.x,eye.z)>65)
 for(const offset of (picking?Array.from({length:49},(_,i)=>(Math.floor(i/7)-3)*100+i%7-3):[-101,-100,-99,-1,0,1,99,100,101]))
 for(const {x,y,z,a,tint,index,seat,code} of cells.get(cell(eye.x,eye.z)+offset)??[]){
 const dist=(eye.x-x)**2+(eye.z-z)**2+(eye.y-y)**2
 if(dist>(picking?1600:160)||n>=1600)continue
 if(picking){
 if(!frustum.intersectsSphere(new T.Sphere(centre.set(x,y+.56,z),.54)))continue
 nearby.push(seat)
 }
 {const i=index;chairs.instanceMatrix.addUpdateRange(i*16,16)
 chairs.getMatrixAt(i,temp);restore.set(i,temp.clone());chairs.setMatrixAt(i,temp.makeScale(0,0,0))
 }
 const unavailable=seat&&(seat.taken||camera.userData.booked?.includes(seat.id))
 const chosen=seat&&camera.userData.chosen?.includes(seat.id)
 obj.rotation.set(0,a,0,'YXZ');obj.position.set(x,y,z);obj.updateMatrix();shell.setMatrixAt(n,obj.matrix);shell.setColorAt(n,color.set(unavailable?"#5b6066":seat.id===camera.userData.highlight?"#cc8615":chosen?"#118372":tint))
 obj.position.y+=.183;obj.updateMatrix();legs.setMatrixAt(n,obj.matrix)
 obj.position.y=y+.009;obj.updateMatrix();shade.setMatrixAt(n,obj.matrix)
 foot.setMatrixAt(n,obj.matrix)
 digit.setX(n,code)
 function at(m:T.InstancedMesh,i:number,dx:number,dy:number,dz:number,tilt=0,back=false){
 obj.position.set(x+dx*Math.cos(a)+dz*Math.sin(a),y+dy,z-dx*Math.sin(a)+dz*Math.cos(a))
 obj.rotation.set(tilt,a+(back?0:Math.PI),0,'YXZ');obj.updateMatrix();m.setMatrixAt(i,obj.matrix)
 }

 at(groove,n,0,.537,.162,-.18)

 at(beam,n,0,.319,.05)
 for(let h=0;h<2;h++){
 at(rest,2*n+h,(h-.5)*.493,.558,-.04,.035)
 at(post,2*n+h,(h-.5)*.493,.431,.038)
 at(bolts,2*n+h,(h-.5)*.354,.53,.115)
 at(ribs,2*n+h,(h-.5)*.307,.563,.205,.18,true)
 }
 n++
 }
 digit.needsUpdate=true;if(chairs.instanceMatrix.updateRanges.length)chairs.instanceMatrix.needsUpdate=true
 for(const m of pieces){m.count=m===bolts||m===ribs||m===rest||m===post?n*2:n;m.instanceMatrix.needsUpdate=true}
 if(shell.instanceColor)shell.instanceColor.needsUpdate=true
 }
 }
}
