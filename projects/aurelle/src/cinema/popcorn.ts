import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {paint} from '../materials/art'

export function kernel(){
 const geo=new T.IcosahedronGeometry(1,1),a=geo.attributes.position,colors=[]
 for(let i=0;i<a.count;i++){
 const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
 const shape=.86+.14*Math.sin(6*x+2*y)*Math.cos(6*z)+.13*Math.sin(5*y-4*z)+.05*Math.cos(15*x+8*z)
 const k=shape<.72?.53:.98
 colors.push(k,k*k,k*k*k*.91)
 a.setXYZ(i,x*shape,y*shape,z*shape)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals();return geo
}
export function concession(bar:T.Group){
 const g=new T.Group();bar.add(g);g.position.set(-1.18,1.09,1.069);g.rotation.y=-.46
 const metal=(color:string,metalness=.72,roughness=.23)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const gold=metal('#edb568'),steel=metal('#c4b5a4'),enamel=metal('#60151e',.42,.25),dark=metal('#221819',.3)
 const light=new T.MeshBasicMaterial({color:'#fff6cb'})
 function add(geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m
 }
 const box=(mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=.004)=>add(new RoundedBoxGeometry(w,h,d,1,r),mat,x,y,z)
 const tube=(mat:T.Material,x:number,y:number,z:number,r:number,h:number)=>add(new T.CylinderGeometry(r,r,h,36),mat,x,y,z)
 const panel=paint(1024,180,c=>{
 const gradient=c.createLinearGradient(0,0,0,180);gradient.addColorStop(0,'#461017');gradient.addColorStop(.47,'#a32e26');gradient.addColorStop(1,'#410f10')
 c.fillStyle=gradient;c.fillRect(0,0,1024,180)
 c.strokeStyle='#f8c77e';c.lineWidth=3;c.strokeRect(10,10,1004,160)
 c.textAlign='center';c.fillStyle='#ffe9b4';c.shadowColor='#ffb335';c.shadowBlur=14
 c.font='bold 91px Georgia';c.fillText('P O P C O R N',512,129)
 c.font='bold 22px Arial';c.fillText('A U R E L L E',512,46)
 for(const x of [95,929]){c.font='54px Georgia';c.fillText('✦',x,110)}
 },6)
 const sign=new T.MeshBasicMaterial({map:panel})
 box(dark,0,.016,0,.83,.032,.53)
 box(enamel,0,.115,0,.89,.183,.59,.024)
 box(gold,0,.056,0,.898,.012,.595)
 box(steel,0,.203,0,.9,.023,.596)
 box(enamel,0,.951,0,.97,.18,.657,.036)
 box(gold,0,1.037,0,.976,.018,.665,.008)
 box(gold,0,.861,0,.967,.015,.656)
 box(light,0,.85,0,.848,.01,.525)
 add(new T.PlaneGeometry(.891,.154),sign,0,.951,.33)
 const glass=new T.MeshPhysicalMaterial({color:'#ffefcf',transparent:true,opacity:.105,depthWrite:false,roughness:.1,metalness:.26,envMapIntensity:2.4,side:T.DoubleSide})
 // Warm specular strips from the lounge pendants, strongest at glancing angles.
 const sheen=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
 vertexShader:`varying vec3 r;varying float edge;void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalMatrix*normal;
 vec3 v=normalize(p.xyz);edge=1.-abs(dot(v,n));r=(vec4(reflect(v,n),0.)*viewMatrix).xyz;
 gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 r;varying float edge;void main(){
 vec3 a=normalize(r);float s=pow(abs(dot(a.xz,vec2(.6,.8))),200.)*.24;
 float v=.15*pow(edge,2.)+s+.12*exp(-420.*pow(abs(a.y-.34),2.));
 gl_FragColor=vec4(1.,.85,.61,v);}`})
 for(const side of [-1,1]){
 for(const z of [-.27,.27]){
 box(gold,.423*side,.533,z,.032,.657,.032)
 box(dark,.423*side,.533,z+.013,.013,.631,.008)
 }
 for(const surface of [glass,sheen]){
 add(new T.PlaneGeometry(.822,.64),surface,0,.53,.27*side)
 add(new T.PlaneGeometry(.536,.64),surface,.419*side,.53,0).rotation.y=side*Math.PI/2
 }
 add(new T.PlaneGeometry(.571,.137),sign,side*.486,.95,0).rotation.y=side*Math.PI/2
 box(steel,side*.19,.767,0,.02,.173,.04)
 tube(gold,side*.19,.704,0,.021,.039)
 for(const z of [-.18,.18])box(dark,.34*side,.02,z,.085,.04,.1)
 }
 box(steel,0,.138,.3,.797,.095,.018)
 box(dark,0,.138,.312,.55,.063,.018)
 for(let i=0;i<24;i++)box(steel,-.253+i*.022,.138,.323,.006,.053,.009)
 for(const x of [-.35,.35]){
 tube(dark,x,.138,.317,.028,.023).rotation.x=Math.PI/2
 tube(light,x,.138,.331,.009,.012).rotation.x=Math.PI/2
 }
 for(const x of [-.04,.04]){
 box(gold,x,.55,.297,.012,.164,.019)
 for(const y of [.48,.62])box(steel,x,y,.28,.015,.015,.04)
 }
 const pot=add(new T.LatheGeometry([[0,.55],[.114,.55],[.15,.565],[.181,.7],[.191,.704],[.191,.714],[.17,.714],[.15,.583],[0,.58]].map(a=>new T.Vector2(...a)),56),steel,0,0,0)
 pot.material.side=T.DoubleSide
 for(const y of [.58,.685,.71])tube(gold,0,y,0,y===.58?.159:.19,.009)
 tube(steel,0,.782,0,.021,.14)
 tube(dark,0,.827,0,.092,.046)
 box(dark,.229,.69,.055,.16,.031,.042,.013)
 const lamp=new T.PointLight('#ffba54',.58,1.3,1.5);lamp.position.set(0,.795,.197);g.add(lamp)
 const geo=kernel(),butter=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,emissive:0x301800})
 const rand=T.MathUtils.seededRandom,o=new T.Object3D(),pile=new T.InstancedMesh(geo,butter,2400)
 for(let i=0;i<pile.count;i++){
 const x=(rand()-.5)*.788,z=(rand()-.5)*.493
 const top=.374+.12*Math.exp(-12*((x+.104)**2+z*z))+.018*Math.sin(20*x+9*z)+.019*rand()
 const y=i<990?top:.224+rand()*(top-.224)
 o.position.set(x,y,z);o.rotation.set(rand()*6,rand()*6,rand()*6)
 o.scale.set(.019+rand()*.008,.018+rand()*.006,.023);o.updateMatrix();pile.setMatrixAt(i,o.matrix)
 const color=new T.Color().setHSL(.103+rand()*.032,.75,.52+.4*rand())
 pile.setColorAt(i,color.multiplyScalar(.44+.56*T.MathUtils.smoothstep(y,.23,.405)))
 }
 g.add(pile)
 const popping=new T.Group();popping.name='Kernels';g.add(popping)
 for(let i=0;i<7;i++){
 const m=new T.Mesh(geo,butter);m.scale.setScalar(.019);popping.add(m)
 }
}
