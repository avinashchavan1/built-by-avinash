// Adapted CC0 Mint models. Original guest assets are archived separately.
import * as T from 'three'
import counter from './loungeGuest.json'
import pickup from './ticketGuest.json'
import {paint} from './art'

function bytes(data:string){
 const raw=atob(data),out=new Uint8Array(raw.length)
 for(let n=0;n<raw.length;n++)out[n]=raw.charCodeAt(n)
 return out.buffer
}
function surface(asset:typeof counter){
 const packed=bytes(asset.vertices),signed=new Int16Array(packed),words=new Uint16Array(packed)
 const count=words.length/6,positions=new Float32Array(count*3),uv=new Uint16Array(count*2)
 for(let i=0;i<count;i++){
 for(let j=0;j<3;j++)positions[3*i+j]=signed[i*6+j]/15000
 uv[i*2]=words[i*6+3];uv[i*2+1]=words[i*6+4]
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(positions,3))
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2,true))
 geometry.setIndex(new T.BufferAttribute(new Uint32Array(bytes(asset.faces)),1))
 geometry.computeVertexNormals()
 // Weld shading across atlas islands using the source OBJ position index.
 const normals=geometry.attributes.normal,accum=new Float32Array(65536*3)
 for(let i=0;i<count;i++){
 const k=words[6*i+5]*3
 accum[k]+=normals.getX(i);accum[k+1]+=normals.getY(i);accum[k+2]+=normals.getZ(i)
 }
 for(let i=0;i<count;i++){
 const k=words[6*i+5]*3
 normals.setXYZ(i,accum[k],accum[k+1],accum[k+2])
 }
 geometry.normalizeNormals()
 return geometry
}

export function lobbyGuests(lobby:T.Group){
 const clock={value:0}
 const contact=new T.MeshBasicMaterial({map:paint(128,128,c=>{
 const v=c.createRadialGradient(64,64,3,64,64,64)
 v.addColorStop(0,'#090401f3');v.addColorStop(.38,'#120c0690');v.addColorStop(1,'#06030200')
 c.fillStyle=v;c.fillRect(0,0,128,128)
 }),transparent:true,depthWrite:false})
 function place(reading:boolean,x:number,z:number,yaw:number,feet:number[][]){
 const data=reading?pickup:counter
 function load(src:string,colour=false){
 const image=new Image(),texture=new T.Texture(image)
 texture.flipY=false;texture.anisotropy=4
 if(colour)texture.colorSpace=T.SRGBColorSpace
 image.onload=()=>{texture.needsUpdate=true};image.src=src
 return texture
 }
 const map=load(data.map,true),orm=load(data.orm)
 const group=new T.Group();group.name=reading?'Ticket pickup':'Lounge visitor'
 group.position.set(x,0,z);group.rotation.y=yaw;lobby.add(group)
 const wool=new T.MeshStandardMaterial({map,normalMap:load(data.normal),normalScale:new T.Vector2(.68,.68),roughnessMap:orm,aoMap:orm,aoMapIntensity:.72,roughness:1,envMapIntensity:.39})
 wool.onBeforeCompile=shader=>{
 shader.uniforms.guestTime=clock
 shader.uniforms.reading={value:reading?1:0}
 shader.vertexShader='uniform float guestTime,reading;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 float t=guestTime+reading*5.4;
 float breath=sin(1.52*t+.25*sin(t*.53));
 float chest=smoothstep(.84,1.28,position.y)*(1.-smoothstep(1.36,1.56,position.y));
 float sway=smoothstep(.16,1.18,position.y);
 transformed.x+=sway*(.009*sin(.63*t)+.004*sin(.35*t));
 transformed.y+=sway*.0026*breath;
 transformed.z+=sway*.004*sin(.77*t)+chest*breath*position.z*.018;
 // Neck rotation tapers below the jaw and leaves the phone and hands still.
 vec3 neck=mix(vec3(.035,1.536,.0),vec3(-.038,1.425,.0),reading);
 float head=smoothstep(-.02,.085,position.y-neck.y);
 float glance=.5+.5*sin(t*.58+.64*sin(t*.8));
 float yaw=head*mix(.245*glance-.09,-.09+.11*sin(t*.78),reading);
 float pitch=head*mix(.043*sin(t*.92),-.11+.065*glance,reading);
 vec3 p=transformed-neck;
 p.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*p.xz;
 p.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*p.yz;
 transformed=neck+p;
 `)
 }
 const figure=new T.Mesh(surface(data),wool)
 figure.receiveShadow=true;figure.frustumCulled=true;group.add(figure)
 for(const [sx,sz,angle] of feet){
 const heel=new T.Mesh(new T.PlaneGeometry(.295,.59),contact)
 heel.rotation.set(-Math.PI/2,angle,0,'YXZ');heel.position.set(sx,.006,sz);heel.renderOrder=5;group.add(heel)
 }
 const pool=new T.Mesh(new T.PlaneGeometry(1.05,.84),contact.clone())
 pool.material.opacity=.26;pool.position.y=.005;pool.rotation.x=-Math.PI/2;pool.renderOrder=4;group.add(pool)
 }
 place(false,-4.27,5.85,2.23,[[-.123,.057,.24],[.123,-.13,-.24]])
 place(true,3.87,9.13,1.33,[[-.08,-.1,.135],[.08,.057,-.135]])
 return (time:number)=>{clock.value=time}
}
