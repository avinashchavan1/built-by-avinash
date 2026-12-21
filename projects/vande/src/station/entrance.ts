import {tree} from '../environment/trees'
import {letters} from './letters'
import {fountain} from './fountain'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// Local +Z points out into the forecourt. X=0 is the walkable centre of the entrance.
export function entrance(scene:T.Scene,refresh:()=>void){
 const hall=new T.Group()
 hall.position.set(-5.65,-.281,26.95);scene.add(hall)
 const paint=(color:string,metalness=.08,roughness=.54)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const stone=paint('#d2cec5'),clad=paint('#b9b9b6',.4),red=paint('#913129'),iron=paint('#393b3b',.6),ink=paint('#1d2327'),chrome=paint('#cccac6',.85,.21),glass=paint('#343f45',.58,.22),silver=paint('#92999c',.51),brick=paint('#a84737'),gold=paint('#e6ac41'),cream=paint('#ebe6d5')
 const light=new T.MeshBasicMaterial({color:new T.Color(4,3.9,3.6)})
 const batches=new Map<T.Material,T.Matrix4[]>()
 function cub(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material,rz=0,rx=0){
 const list=batches.get(m)??[]
 list.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz)),new T.Vector3(w,h,d)))
 batches.set(m,list)
 }
 function add(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);hall.add(o);return o
 }
 function text(x:number,y:number,z:number,w:number,h:number,label:string,bg='#122942',fg='#fff'){
 const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w)
 const ctx=c.getContext('2d')!;ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=fg
 ctx.font='bold '+c.height*.57+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,512,c.height*.52,980)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}),x,y,z)
 }
 const blueInk=paint('#163a94',.25),greenInk=paint('#094531',.22)
 function board(x:number,y:number,z:number,w:number,h:number,id:number){
 cub(x,y,z-.068,w,h,.132,clad)
 letters(hall,id,x,y,z,w*.946,h*.806,.084,id<2?blueInk:id===2||id>5?greenInk:red)
 }
 const pavement=document.createElement('canvas');pavement.width=pavement.height=512
 const ctx=pavement.getContext('2d')!
 ctx.fillStyle='#847f76';ctx.fillRect(0,0,512,512)
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 ctx.fillStyle=['#b6b1a8','#b8b3ac','#aca69b','#b1aba3'][(i*7+j*j+i*j)%4];ctx.fillRect(i*64+1,j*64+1,63,63)
 }
 for(let j=0;j<90000;j++){ctx.fillStyle=j%2?'#160b0020':'#ffffff26';ctx.fillRect(j*37%512,Math.floor(Math.abs(Math.sin(j*13.9))*10243)%512,1,1)}
 const map=new T.CanvasTexture(pavement);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(13,10)
 cub(0,-.091,8.01,65,.18,40,new T.MeshStandardMaterial({map,roughness:.87,bumpMap:map,bumpScale:.007}))
 // Window bays and fin cladding, with recessed horizontal joints.
 cub(0,8.89,-1.15,56,8.1,2.1,stone)
 for(let i=-10;i<=10;i++){
 const x=i*2.62
 cub(x,8.44,.04,2.22,6.91,.245,glass)
 for(const s of [-1,0,1])cub(x+1.024*s,8.44,.24,.103,6.98,.257,red)
 for(let j=0;j<4;j++)cub(x,5.01+j*2.29,.244,2.162,.101,.22,red)
 for(const s of [-1,1])cub(x+.514*s,8.44,.17,.027,6.84,.04,clad)
 cub(x+1.31,8.76,.344,.455,7.64,.842,iron)
 for(let k=0;k<5;k++)cub(x+1.31,5.72+k*1.516,.395,.479,1.495,.849,clad)
 cub(x,12.455,.042,2.61,1.086,.197,clad)
 if(Math.abs(x)>5)cub(x,2.46,-.414,2.62,4.94,.62,brick)
 }
 for(const s of [-1,1]){
 cub(s*15,2.5,1.69,20.6,5,3.34,brick)
 cub(s*16,4.94,2.6,21.6,.29,5.3,iron)
 cub(s*16,5.095,5.24,21.5,.322,.106,red)
 for(let k=0;k<5;k++)if(s>0||k!==0)cub(s*(6+k*4.2),2.45,4.59,.43,4.9,.43,red)
 }
 for(let i=-9;i<=9;i++){
 cub(i*1.62,13.84,.087,.048,2.18,.064,iron)
 cub(i*1.62,13.56,-.36,.041,1.92,.054,iron,0,.55)
 }
 board(-9.22,14.93,.157,11.68,1.232,0)
 board(-9.22,13.69,.157,5.12,1.138,1)
 board(0,15.83,.19,6.94,.842,2)
 board(0,14.74,.19,6.17,1.014,3)
 board(0,13.61,.19,2.61,1.04,4)
 board(0,16.992,.19,1.26,1.24,5)
 board(9.89,14.79,.166,11.46,1.07,6)
 board(9.89,13.668,.166,4.81,.967,7)
 cub(12.61,14.39,-2.97,5.44,5.27,2.17,stone)
 for(let i=0;i<6;i++)cub(10.13+i*.99,14.38,-1.858,.065,5.28,.065,red)
 // Ground floor tiled reveals and recessed window grilles.
 for(const side of [-1,1]){
 for(let i=0;i<4;i++){
 const x=side*(12.25+i*4.2)
 cub(x,2.312,3.41,3.74,3.94,.161,ink)
 for(let j=-2;j<=2;j++){
 cub(x+.71*j,2.58,3.525,.686,3.286,.062,glass)
 cub(x+.71*j,2.56,3.566,.032,3.29,.028,iron)
 }
 cub(x,1.041,3.586,3.632,.069,.069,clad)
 cub(x,3.75,3.59,3.632,.063,.072,silver)
 cub(x,4.28,3.674,3.893,.249,.512,iron)
 }
 for(let j=1;j<16;j++)cub(side*16,j*.287,3.371,21.6,.012,.017,red)
 cub(side*16,.245,3.392,21.6,.494,.114,iron)
 }
 cub(7.98,2.301,3.401,3.77,4.486,.109,ink)
 for(let i=-2;i<=2;i++)cub(7.98+.71*i,2.053,3.481,.665,3.714,.062,glass)
 text(7.98,4.172,3.527,3.621,.46,'ENQUIRY    /    ವಿಚಾರಣೆ')
 for(const side of [-1,1]){
 for(let i=0;i<4;i++){
 const z=-1.55-i*3.04
 for(let j=-1;j<=1;j++)cub(side*5.021,2.009,z+j*.71,.041,2.42,.041,silver)
 cub(side*4.999,1.63,z,.071,.039,2.626,silver)
 cub(side*5.066,.439,z,.221,.757,2.98,red)
 cub(side*4.96,3.739,z,.245,.296,2.584,ink)
 }
 for(let j=0;j<12;j++)cub(side*2.494,4.614,-j-.26,4.98,.017,.027,silver)
 }
 // Curved ribbed portico, kept open below.
 for(let i=-50;i<=50;i++){
 const x=i*.108,h=.34+1.11*(1-(x/5.52)**2)
 cub(x,4.661+h/2,5.453,.11,h,.097,clad)
 cub(x,4.661+h/2,5.522,.026,h,.04,silver)
 cub(x,4.661+h,5.477,.121,.085,.181,iron,-.072*x)
 cub(x,4.68+h*.92,2.713,.112,.071,5.434,silver,-.069*x)
 }
 for(const s of [-1,1]){
 for(const z of [.52,5.04])cub(s*4.084,2.343,z,.468,4.686,.475,red)
 cub(s*4.084,4.63,2.647,.436,.34,5.46,iron)
 }
 cub(0,4.707,2.5,10.18,.137,5.773,ink)
 for(let i=-2;i<=2;i++)cub(i*2.09,4.594,3.21,1.192,.089,.246,light)
 // Concourse leading to the existing platform end.
 cub(0,4.85,-6.156,12.3,.33,12.5,stone)
 for(const s of [-1,1]){
 cub(s*5.46,2.438,-6.19,.552,4.876,12.42,stone)
 for(let i=0;i<4;i++){
 const z=-1.55-3.04*i
 cub(s*5.123,2,z,.134,2.42,2.585,glass)
 cub(s*4.986,1.023,z,.559,.127,2.75,iron)
 cub(s*4.924,2.235,z-1.436,.581,4.47,.34,clad)
 cub(s*2.49,4.625,z,1.376,.078,.284,light)
 cub(s*1.91,.003,z,.195,.008,3.05,gold)
 }
 cub(s*4.368,2.321,-11.925,2.119,4.642,.351,clad)
 }
 for(const z of [-.66,-9.6]){
 cub(0,3.448,z,5.026,.892,.121,ink)
 for(const s of [-1,1])cub(s*2.22,4.284,z,.039,.893,.039,iron)
 text(0,3.45,z+.066,4.94,.819,'↑    PLATFORM     5    /    ವೇದಿಕೆ  ೫')
 }
 text(-3.562,3.68,.791,2.48,.456,'DEPARTURES','#101721','#ffc348')
 for(let j=0;j<4;j++)text(-3.562,3.31-j*.291,.791,2.48,.29,['MUMBAI   VB SLEEPER   05','EXPRESS              03','LOCAL                   02','INTERCITY            06'][j],'#12151c','#ffa248')
 const fx=-7.25
 const cascade=fountain(hall,refresh)
 // Return wings, neighbourhood and shade trees bound the forecourt.
 cub(0,-.18,18,164,.138,80,stone)
 for(const side of [-1,1]){
 for(let k=0;k<6;k++){
 const x=side*(30+k*8.2),h=7+(k*13%9)
 cub(x,h*.5,-2,8.14,h,6,k%2?clad:stone)
 for(let row=0;row<Math.floor(h/3);row++)for(let j=-2;j<=2;j++){
 cub(x+j*1.55,1.54+row*2.96,1.097,1.1,1.467,.23,glass)
 cub(x+j*1.55,2.33+row*2.96,1.231,1.318,.126,.395,iron)
 }
 }
 for(let k=0;k<7;k++){
 cub(side*30,4,5+k*6,7,8,5.995,clad)
 cub(side*26.4,3.6,5+k*6,.25,2.36,5.788,glass)
 cub(side*26.2,5.058,5+k*6,.95,.23,5.98,red)
 }
 }
 for(const [x,z,size] of [[-19,8,.86],[12,11,1],[18,7,.88],[23,13,1],[-20,16,1],[-1,17,1.42]]){
 cub(x,.307,z,2.15,.61,2.15,iron)
 cub(x,.621,z,2.22,.078,2.22,stone)
 tree(hall,x,z,size)
 }
 // Soft contact shade below the marquee, tiled walls and posts.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=512
 const a=shadowCanvas.getContext('2d')!
 const radial=a.createRadialGradient(256,256,0,256,256,256)
 radial.addColorStop(0,'#140e0cce');radial.addColorStop(.52,'#18131282');radial.addColorStop(1,'#211b1700')
 a.fillStyle=radial;a.fillRect(0,0,512,512)
 const soft=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false})
 function shade(x:number,z:number,w:number,d:number){
 add(new T.PlaneGeometry(w,d),soft,x,.001,z).rotation.x=-Math.PI/2
 }
 shade(0,1.16,17,13)
 shade(fx,4.5,8.42,2.446)
 for(const side of [-1,1]){
 shade(side*4.084,5.04,1.78,1.67)
 for(let j=0;j<5;j++){
 const x=side*(6+j*4.2)
 shade(x,3.54,8,5.66)
 if(side>0||j>0)shade(x,4.59,1.54,1.34)
 }
 }
 // Queue rails along the edges of the open hall.
 for(const side of [-1,1]){
 for(let j=0;j<6;j++){
 const z=-1.62-j*1.69
 add(new T.CylinderGeometry(.037,.037,1.025,16),chrome,side*3.48,.513,z)
 add(new T.CylinderGeometry(.157,.177,.063,20),iron,side*3.48,.032,z)
 if(j<5)cub(side*3.48,.963,z-.845,.03,.078,1.69,red)
 }
 }
 shade(12,11,10,8);shade(18,7,11,8);shade(-19,8,10,7);shade(-1,17,12,9)
 const cube=new T.BoxGeometry()
 for(const [m,matrices] of batches){
 const batch=new T.InstancedMesh(cube,m,matrices.length)
 matrices.forEach((q,i)=>batch.setMatrixAt(i,q))
 hall.add(batch)
 }
 hall.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true}})
 return Object.assign((t:number,seconds=performance.now()*.001)=>{hall.visible=t< -1.9;if(t< -4)cascade(seconds)},{ready:cascade.ready})
}
