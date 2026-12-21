// Modified HSRD-100 scans by Digital Reality Lab, CC BY 4.0. See README.
import * as T from 'three'
import counter from '../../loungeGuest.json'
import pickup from '../../ticketGuest.json'
import {paint} from '../materials/art'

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
 const image=new Image(),map=new T.Texture(image)
 map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 image.onload=()=>{map.needsUpdate=true};image.src=data.map
 const group=new T.Group();group.name=reading?'Ticket pickup':'Lounge visitor'
 group.position.set(x,0,z);group.rotation.y=yaw;lobby.add(group)
 const wool=new T.MeshStandardMaterial({map,roughness:.89,envMapIntensity:.48})
 wool.onBeforeCompile=shader=>{
 shader.uniforms.guestTime=clock
 shader.uniforms.reading={value:reading?1:0}
 // Limit the small exposure lift to warm skin tones on the original scans.
 // Work in linear colour after the texture lookup, before scene lighting.
 shader.fragmentShader='varying float guestHeight;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec3 albedo=diffuseColor.rgb;
 float warmth=(albedo.r-albedo.b)/max(albedo.r,.001);
 float skin=smoothstep(.19,.42,warmth)*smoothstep(.008,.039,albedo.r)
           *smoothstep(.00,.014,albedo.r-albedo.g)
           *(1.-smoothstep(.45,.76,albedo.r));
 float exposed=max(smoothstep(.79,.85,guestHeight),
                   smoothstep(.065,.095,guestHeight)*(1.-smoothstep(.24,.3,guestHeight)));
 diffuseColor.rgb*=mix(vec3(1.),vec3(1.20,1.22,1.23),skin*exposed);
 `)
 shader.vertexShader='varying float guestHeight; uniform float guestTime,reading;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 guestHeight=position.y;
 float t=guestTime+reading*5.4;
 float breath=sin(1.52*t+.25*sin(t*.53));
 float chest=smoothstep(.84,1.28,position.y)*(1.-smoothstep(1.36,1.56,position.y));
 float sway=smoothstep(.16,1.18,position.y);
 transformed.x+=sway*(.009*sin(.63*t)+.004*sin(.35*t));
 transformed.y+=sway*.0026*breath;
 transformed.z+=sway*.004*sin(.77*t)+chest*breath*position.z*.018;
 // Neck rotation tapers below the jaw and leaves the phone and hands still.
 vec3 neck=mix(vec3(.05,1.57,.012),vec3(-.01,1.396,.02),reading);
 float head=smoothstep(-.02,.085,position.y-neck.y);
 float glance=.5+.5*sin(t*.58+.64*sin(t*.8));
 float yaw=head*mix(.24*glance-.055,.042*sin(t*.78),reading);
 float pitch=head*mix(.043*sin(t*.92),.065*glance-.023,reading);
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
 place(false,-4.25,5.85,2.32,[[-.167,.055,.34],[.221,.005,-.31]])
 place(true,3.92,9.16,1.81,[[-.116,-.046,.21],[.055,-.026,-.08]])
 return (time:number)=>{clock.value=time}
}
