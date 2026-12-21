import {koi} from './koi'
import {palms} from '../environment/trees'
import * as T from 'three'
import {letters} from './letters'
import {bronzeCast} from '../passengers/people'
export function fountain(hall:T.Group,refresh:()=>void){
 const root=new T.Group();root.position.set(-7.25,0,3.46);hall.add(root)
 const paint=(color:number,metalness=.05,roughness=.42)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const graphite=paint(0x222729,.42,.28),red=paint(0xbc1322,.23,.21),chrome=paint(0xced6da,.89,.17),brass=paint(0xbb8241,.76),dark=paint(0x152828)
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,9)
 function part(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,w=1,h=1,d=1,parent:T.Object3D=root){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material)=>part(cube,m,x,y,z,w,h,d)
 const granite=document.createElement('canvas');granite.width=granite.height=256
 const ctx=granite.getContext('2d')!
 for(let i=0;i<65536;i++){
 const v=162+Math.random()*91;ctx.fillStyle='rgb('+v+','+v+','+v+')';ctx.fillRect(i%256,i>>8,1,1)
 }
 const fleck=new T.CanvasTexture(granite)
 const rock=[0x635e55,0x767268,0x827c70,0x575957].map(c=>paint(c,.24,.235))
 for(const m of rock){m.map=fleck;m.bumpMap=fleck;m.bumpScale=.002;m.roughnessMap=fleck}
 box(0,2.14,.036,5.44,4.28,.113,graphite)
 for(let row=0;row<9;row++)for(let j=-6;j<=6;j++){
 const x=j*.414
 box(x,.273+.467*row,.151+.156*(1-x*x/7),.41,.459,.309,rock[(row*5+j+8)%4]).rotation.y=x*.045
 }
 for(const [y,w,z] of [[4.247,5.32,.356],[3.305,4.66,.495],[2.297,4.93,.55],[1.441,5.21,.622]]){
 box(0,y,z,w,.082,.39,graphite);box(0,y-.044,z+.183,w,.015,.037,brass)
 }
 letters(root,9,-1.101,3.805,.472,.171,.613,.098,graphite)
 letters(root,8,.616,3.805,.474,1.47,.626,.113,graphite)
 const heart=new T.Shape()
 heart.moveTo(0,-.308);heart.bezierCurveTo(-.78,.237,-.19,.457,0,.17);heart.bezierCurveTo(.19,.457,.78,.237,0,-.308)
 part(new T.ExtrudeGeometry(heart,{depth:.105,bevelSize:.017,bevelThickness:.02,bevelSegments:4}),red,-.554,3.809,.486)
 const title=letters(root,10,0,2.819,.524,3.526,.727,.126,graphite)
 const geom=title.geometry.clone(),p=geom.attributes.position
 const colors=[]
 for(let j=0;j<p.count;j++){const x=p.getX(j);colors.push(...(x<-.275||x>.417?red:graphite).color.toArray())}
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 title.geometry=geom;title.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.26,metalness:.24})
 const casts:Promise<void>[]=[]
 for(const [id,x,s,turn] of [[5,-.773,1.39,-.11],[4,.803,1.37,.092],[3,-1.781,1.07,-.27]]){
 casts.push(bronzeCast(root,id,x, id===3?-.233:-.071, 1.03,turn,s))
 }
 box(0,.733,1.139,5.33,1.33,.049,dark)
 box(0,.112,1.229,5.429,.181,.901,graphite)
 box(0,1.389,1.237,5.441,.068,.867,graphite)
 const pane=new T.MeshPhysicalMaterial({color:0x389599,transparent:true,opacity:.195,roughness:.077,metalness:.26,clearcoat:1,depthWrite:false})
 box(0,.785,1.659,5.383,1.163,.014,pane)
 for(const x of [-2.689,-1.631,1.631,2.689]){
 box(x,.78,1.663,.026,1.17,.044,chrome)
 part(new T.CylinderGeometry(.022,.029,.906,14),chrome,x,.461,1.87)
 part(ball,chrome,x,.92,1.87,.057,.057,.057)
 }
 for(let i=0;i<107;i++)box(-2.658+.05*i,.82,1.866,.049,.018,.018,i%4<2?red:chrome)
 for(let j=0;j<15;j++){
 const x=(j-7)*.346
 for(let k=0;k<4;k++){
 const blade=part(ball,dark,x+.076*Math.sin(j+k),.358+.028*k,1.211,.013,.139+.056*k,.014)
 blade.rotation.z=Math.sin(k*5+j)*.36
 }
 }
 const gravel=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),rock[1],780)
 const dummy=new T.Object3D()
 for(let k=0;k<780;k++){
 dummy.scale.set(.025+.035*Math.random(),.042,.05);dummy.position.set(5.29*(Math.random()-.5),.21+Math.random()*.043,.91+.689*Math.random())
 dummy.rotation.y=k;dummy.updateMatrix();gravel.setMatrixAt(k,dummy.matrix)
 }
 root.add(gravel)
 for(const s of [-1,1]){
 const x=s*2.27
 part(new T.CylinderGeometry(.326,.219,.441,24),graphite,x,1.66,.982)
 palms(root,x)
 }
 const fish=Array.from({length:13},(_,i)=>{
  const body=koi(i);root.add(body.o);return body
 })
 // Thin parabolic sheets between stone lips with travelling ripples and broken edges.
 const flow=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:{value:0}},
 vertexShader:`uniform float clock;varying vec2 vUv;
 void main(){vUv=uv;vec3 p=position;float f=1.-uv.y;
 p.y=.5-f*f;p.z+=.149*f+.009*sin(uv.x*148.+clock*3.)+.008*cos(uv.x*94.-f*22.+clock*6.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 vUv;uniform float clock;
 void main(){float u=vUv.x;float t=clock*4.+vUv.y*7.;
 float spark=pow(abs(sin(257.*u+2.*sin(88.*u+t)+.9*cos(499.*u-t))),9.);
 float stream=.43+.24*sin(u*47.)+.23*cos(u*110.+.3*t);
 gl_FragColor=vec4(mix(vec3(.27,.39,.42),vec3(.94,.99,1.),spark),stream*(.36+spark*.59));}`})
 for(const [y,h,z,w] of [[2.813,.951,.691,4.486],[1.863,.782,.753,4.737]])
 part(new T.PlaneGeometry(w,1,168,16),flow,0,y,z,1,h,1)
 const streams=new T.InstancedMesh(new T.CylinderGeometry(.004,.007,1,5),new T.MeshPhysicalMaterial({color:0xb5eaff,transparent:true,opacity:.455,roughness:.09,metalness:.19,depthWrite:false}),980)
 streams.frustumCulled=false;root.add(streams)
 const foam=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xdaf8ff,transparent:true,opacity:.51}),170)
 foam.frustumCulled=false;root.add(foam)
 const blue=new T.PointLight(0x85faff,1.75,3.1);blue.position.set(0,1.222,1.511);root.add(blue)
 const key=new T.PointLight(0xfff9f3,8.9,5.2);key.position.set(-.96,3.475,2.72);root.add(key)
 return Object.assign((time:number)=>{
 flow.uniforms.clock.value=time
 fish.forEach(({o,tail},i)=>{
 const a=i*2.41+time*(.159+.017*(i%4)),dx=Math.cos(a)
 o.position.set(2.362*Math.sin(a),.41+(i%4)*.235+.102*Math.sin(a*3),1.402+.148*Math.cos(a))
 o.rotation.y=Math.atan2(.21*Math.sin(a),2.36*dx);o.rotation.z=.098*Math.sin(a*3)
 tail.rotation.y=.39*Math.sin(time*6.1+i)
 })
 for(let i=0;i<980;i++){
 const lower=i>536,u=(i*.618033)%1,v=(time*(1.67+(i%9)*.029)+i*.3713)%1
 const x=(u-.5)*(lower?4.77:4.51)+.042*Math.sin(61*u+time*.72)+.018*Math.sin(i*7+time*5)
 const rim=lower?2.297:3.305
 dummy.position.set(x,rim-(lower?.835:1.009)*v*v,(lower?.751:.69)+v*.112+.014*Math.sin(i+time*5))
 dummy.scale.setScalar(.55+.65*Math.sin(18*u+time)**2);dummy.scale.y=.029+.124*v
 dummy.rotation.set(-.136/(.21+v),0,.034*Math.sin(i));dummy.updateMatrix();streams.setMatrixAt(i,dummy.matrix)
 if(i<170){
 dummy.position.set(x,2.33+.061*Math.sin(i+time*7)**2,.752+.065*Math.cos(i))
 dummy.scale.set(.022,.011,.018);dummy.updateMatrix();foam.setMatrixAt(i,dummy.matrix)
 }
 }
 streams.instanceMatrix.needsUpdate=true;foam.instanceMatrix.needsUpdate=true
 },{ready:Promise.all(casts)})
}
