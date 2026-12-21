import {suiteSofas} from './sofa'
import {score} from '../practice/captured'
import {roofTitles} from './signage'
import {bowl} from './bowl'
import {exterior} from './exterior'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {paint,turf,wicketSquare} from '../materials/surface'

export function stadium(){
 const scene=new T.Scene()
 roofTitles(scene)
 scene.fog=new T.FogExp2(0xd4dce0,.00143)
 const pi=Math.PI,tau=pi*2
 const basic=(color:string,map:T.Texture|null=null)=>new T.MeshBasicMaterial({color,map,side:T.DoubleSide})
 const matte=(color:string)=>new T.MeshStandardMaterial({color,roughness:.62})
 function add(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
 const obj=new T.Mesh(g,m);obj.position.set(x,y,z);scene.add(obj);return obj
 }
 const cube=new T.BoxGeometry()
 function box(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material,r=0){
 const o=add(r?new RoundedBoxGeometry(w,h,d,3,r):cube,m,x,y,z)
 if(!r)o.scale.set(w,h,d)
 return o
 }
 function band(r:number,y:number,h:number,m:T.Material,upper=r){
 return add(new T.CylinderGeometry(upper,r,h,240,1,true),m,0,y+h/2)
 }
 const sky=paint(16,1024,c=>{
 const g=c.createLinearGradient(0,0,0,1024)
 ;['#388bdd','#71b8ed','#98ceef','#c7e2f2','#eef6ff'].forEach((col,i)=>g.addColorStop([0,.3,.39,.45,.5][i],col))
 c.fillStyle=g;c.fillRect(0,0,16,1024)
 })
 const sm=basic('white',sky);sm.fog=false
 add(new T.SphereGeometry(1750,64,64),sm)
 scene.add(new T.HemisphereLight(0xfff6ec,0xa1b0c7,1.46))
 const sun=new T.DirectionalLight(0xfff6dc,2.72);sun.position.set(-240,390,270);scene.add(sun)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-270,right:270,top:270,bottom:-270,near:2,far:950})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.14;sun.shadow.bias=-.00015
 sun.shadow.intensity=.68
 const dark=basic('#151d29'),white=basic('#ffffff'),gold=basic('#ffdc90'),stone=basic('#67707e')
 const field=turf(),{grass,clay}=wicketSquare(scene)
 const lawn=basic('white',field)
 // Keep turf grain in a mipmapped map so distant samples average out.
 const grainMap=paint(256,256,c=>{
 const pixels=c.createImageData(256,256)
 let seed=57
 for(let i=0;i<pixels.data.length;i+=4){
 seed=Math.imul(1664525,seed)+1013904223|0
 const shade=128+(seed>>24)
 pixels.data.set([shade,shade,shade,255],i)
 }
 c.putImageData(pixels,0,0)
 })
 grainMap.colorSpace=T.NoColorSpace
 grainMap.wrapS=grainMap.wrapT=T.RepeatWrapping
 lawn.onBeforeCompile=shader=>{
 shader.uniforms.clay={value:clay}
 shader.uniforms.grainMap={value:grainMap}
 shader.fragmentShader='uniform sampler2D clay,grainMap;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 vec2 q=vMapUv*8.0;
 float cloud=sin(q.x+sin(q.y*1.5))+.67*cos(q.y*1.7+sin(q.x*1.4));
 diffuseColor.rgb*=1.-.21*smoothstep(.37,1.69,cloud);
 vec2 metres=(vMapUv-.5)*(2048./12.);
 diffuseColor.rgb*=1.+.22*(texture2D(grainMap,metres*vec2(.35,.19)).r-.5);
 // Composite the high-resolution pitch in the same fragment as the
 // outfield. There is one depth value even at grazing camera angles.
 vec2 wicket=metres/vec2(3.12,25.6);
 vec2 edge=max(fwidth(wicket)*.5,vec2(.0001));
 vec2 mask=1.-smoothstep(vec2(.5)-edge,vec2(.5)+edge,abs(wicket));
 vec3 surface=texture2D(clay,wicket+.5).rgb;
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*surface,mask.x*mask.y);
 `)
 }
 add(new T.PlaneGeometry(2048/12,2048/12),lawn).rotation.x=-pi/2
 for(const s of [-1,1]){
 for(let j=-1;j<=1;j++){
 add(new T.CylinderGeometry(.018,.018,.711,20),matte('#e5c997'),j*.095,.356,s*10.06)
 for(let k=0;k<5;k++)add(new T.CylinderGeometry(.0186,.0186,.012,16),basic('#143778'),j*.095,.41+k*.05,s*10.06)
 }
 for(const k of [-1,1])add(new T.CylinderGeometry(.012,.012,.105,18),matte('#ffdc96'),k*.048,.723,s*10.06).rotation.z=pi/2
 }
 const rope=add(new T.TorusGeometry(72,.024,10,1536),matte('#faf7e9'),0,.022,0)
 rope.rotation.x=pi/2
 add(new T.RingGeometry(71.93,72.07,1536),new T.MeshBasicMaterial({color:0x16230b,transparent:true,opacity:.32,depthWrite:false}),0,.004,0).rotation.x=-pi/2
 function repeat(t:T.Texture,n:number){t.wrapS=T.RepeatWrapping;t.repeat.x=n;return t}
 const ad=paint(2048,96,c=>{
 ;['MOTERA','AHMEDABAD','GUJARAT','CRICKET'].forEach((name,i)=>{
 c.fillStyle=['#2346ad','#ae2153','#096894','#462398'][i];c.fillRect(i*512,0,512,96)
 c.textAlign='center';c.fillStyle='#fff';c.font='bold 56px Arial';c.fillText(name,i*512+256,68)
 })
 })
 const inside=basic('white',repeat(ad,-11));inside.side=T.BackSide
 band(76,0,1.1,inside)
 const outer=ad.clone();outer.repeat.x=11
 const outside=basic('white',outer);outside.side=T.FrontSide
 band(76.02,0,1.1,outside)
 band(80,0,2.3,dark)
 const seatsUpdate=bowl(scene)
 const start=scene.children.length
 exterior(scene)
 const district=scene.children.slice(start)
 for(const o of district){o.castShadow=true;o.receiveShadow=true}

 band(118,22.46,1.6,basic('white',ad))
 const windows=paint(1024,128,c=>{
 c.fillStyle='#111421';c.fillRect(0,0,1024,128)
 for(let i=0;i<32;i++){
 c.fillStyle=['#967050','#51444a','#463e41','#222c40'][Math.floor(Math.random()*4)]
 c.fillRect(i*32,16,29,84);c.fillStyle='#ffe1a6';c.fillRect(i*32,17,28,4)
 }
 })
 band(118,24,6,basic('white',repeat(windows,24)))
 band(112,29,2,stone)
 band(153.6,59.6,5,dark)
 const roofIndex=scene.children.length
 const membrane=paint(512,512,c=>{
 const g=c.createLinearGradient(0,0,512,0)
 ;['#a49f91','#d1cec6','#e9e7df','#d9d7cf','#aba89d'].forEach((v,i)=>g.addColorStop(i/4,v))
 c.fillStyle=g;c.fillRect(0,0,512,512)
 for(let i=0;i<512;i+=64){
 c.fillStyle='#746b582a';c.fillRect(0,i,512,2)
 c.fillStyle='#ffffff66';c.fillRect(0,i+2,512,1)
 }
 })
 membrane.wrapS=T.RepeatWrapping;membrane.repeat.x=144
 band(119,62,4,new T.MeshStandardMaterial({map:membrane,side:T.DoubleSide}),159).castShadow=true
 band(119,61,.95,white);band(119,62,.42,dark)
 for(let i=0;i<144;i++){
 const a=i*tau/144,x=Math.sin(a),z=Math.cos(a)
 const rib=box(x*139,63.8,z*139,.32,.55,41,stone)
 rib.rotation.order='YXZ';rib.rotation.y=a;rib.rotation.x=-.1
 box(x*118,60.8,z*118,4,.85,.6,white).rotation.y=a
 }
 const roof=[...scene.children.slice(0,4),...scene.children.slice(roofIndex)] as T.Mesh<T.BufferGeometry,T.Material>[]
 for(const part of roof){part.material=part.material.clone();part.material.transparent=true}
 const screen=paint(1024,400,()=>{})
 let lastBoard=''
 scene.userData.board=(time:number)=>{
 const {value,over,shot}=score(time)
 const key=value+over+shot
 if(key===lastBoard)return key
 lastBoard=key
 const c=screen.image.getContext('2d')!
 c.fillStyle='#0a1b40';c.fillRect(0,0,1024,400);c.textAlign='center'
 c.fillStyle='#ffbe62';c.font='bold 54px Arial';c.fillText('MOTERA   /   PRACTICE',512,86)
 c.fillStyle='white';c.font='bold 153px Arial';c.fillText('IND   '+value+' / 2',512,260)
 c.font='52px Arial';c.fillText(over+' OV     •     '+shot.toUpperCase(),512,355)
 screen.needsUpdate=true
 return key
 }
 for(const a of [-.62,pi-.62]){
 const x=Math.sin(a),z=-Math.cos(a)
 box(111*x,43,111*z,30,13,1,dark).rotation.y=-a
 add(new T.PlaneGeometry(28,11),basic('white',screen),110*x,43,110*z).rotation.y=-a
 }
 const sofas=suiteSofas();scene.add(sofas)
 scene.userData.update=(camera:T.Camera)=>{
 for(const part of roof){
 const opacity=1-(camera.userData.uncover||0)
 part.visible=opacity>.01;part.material.opacity=opacity;part.material.depthWrite=opacity>.98
 }
 sofas.visible=Math.abs(camera.position.x)<25&&Math.abs(camera.position.z-113)<46&&camera.position.y<65
 grass.visible=camera.position.length()<31
 seatsUpdate(camera)
 const visible=camera.position.y>57||Math.hypot(camera.position.x,camera.position.z)>115
 for(const o of district)o.visible=visible||Math.abs(camera.position.x)<5&&camera.position.z>92||o.position.z>=93&&o.position.z<=155&&Math.abs(o.position.x)<5
 }
 const walnut=matte('#4b2a21'),brass=matte('#be915d')
 const floor=paint(1024,1024,c=>{
 c.fillStyle='#5e4237';c.fillRect(0,0,1024,1024)
 for(let i=0;i<8000;i++){
 c.fillStyle=Math.random()<.5?'#160f0e24':'#f6c99219';c.fillRect(Math.random()*1024,Math.random()*1024,Math.random()*170,1)
 }
 for(let i=0;i<1024;i+=48){c.fillStyle='#271a17';c.fillRect(0,i,1024,2)}
 })
 const wood=matte('white');wood.map=floor
 box(0,24.87,113.95,16,.26,7.9,wood)
 box(0,28.48,115,16,.2,6,walnut)
 for(const s of [-1,1]){
 box(7*s,26.7,115,.3,3.4,6,walnut)
 for(let i=0;i<18;i++)box(s*(3.1+i*.16),26.7,113,.105,3.4,.23,walnut,.016)
 box(s*3,26.7,113,.045,3.4,.22,gold)
 box(s*2,28.36,115,.055,.03,5,gold)
 }
 for(let x=-7;x<=7;x+=2)box(x,25.51,110.1,.035,1.02,.05,dark)
 box(0,26.02,110.1,16,.052,.07,brass,.02)
 for(const s of [-1,1]){
 const lamp=new T.PointLight(0xffbc73,9,5)
 lamp.position.set(1.75*s,27.4,113);scene.add(lamp)
 for(let k=0;k<4;k++)box(s*(.7+k*.6),28.35,115,.04,.04,5,gold)
 }
 const glass=new T.MeshPhongMaterial({color:'#92bad5',transparent:true,opacity:.09,depthWrite:false,side:T.DoubleSide,specular:0xffffff,shininess:65})
 const reflection=sky.clone()
 reflection.mapping=T.EquirectangularReflectionMapping;reflection.needsUpdate=true
 glass.envMap=reflection;glass.reflectivity=.49;glass.combine=T.MixOperation
 const sunset=paint(16,1024,c=>{
 const g=c.createLinearGradient(0,0,0,1024)
 ;['#325680','#818fbe','#ffc18a','#ffdfac'].forEach((col,i)=>g.addColorStop([0,.33,.47,.5][i],col))
 c.fillStyle=g;c.fillRect(0,0,16,1024)
 })
 let previousLight=false
 scene.userData.daylight=(gold:boolean)=>{
 if(previousLight===gold)return false
 previousLight=gold
 sun.position.y=gold?159:390
 sun.color.setHex(gold?0xffb16b:0xfff6dc)
 scene.fog!.color.setHex(gold?0xffd5ac:0xd4dce0)
 lawn.color.setHex(gold?0xffdcac:0xffffff)
 sm.map=gold?sunset:sky
 reflection.image=gold?sunset.image:sky.image;reflection.needsUpdate=true
 return true
 }
 box(0,25.5,110.1,16,1,.012,glass)
 return scene
}
