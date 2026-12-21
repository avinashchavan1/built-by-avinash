import {instruments} from './desk'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {batchStatic} from '../core/batches'
export function drivingCab(scene:T.Object3D){
 const room=new T.Group();scene.add(room)
 const paint=(color:number,roughness=.46,metalness=.19)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const trim=paint(0x313d43),ivory=paint(0xc3c9ca),steel=paint(0x969b9e,.32,.8),black=paint(0x11151a),rubber=paint(0x272a30),red=paint(0xac2620),gold=paint(0xf2a122)
 const on=new T.MeshBasicMaterial({color:0x7df5ba}),white=new T.MeshBasicMaterial({color:0xe4faff})
 function add(g:T.BufferGeometry,x:number,y:number,z:number,m:T.Material,parent=room){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
 }
 function box(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material,r=0,parent=room){
  return add(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),x,y,z,m,parent)
 }
 // Satin cabinet lacquer, with recessed door edges and light falloff.
 function surface(floor:boolean){
  const c=document.createElement('canvas');c.width=512;c.height=1024
  const ctx=c.getContext('2d')!,g=ctx.createLinearGradient(0,0,0,1024)
  g.addColorStop(0,floor?'#595d5e':'#5c666a');g.addColorStop(.16,floor?'#484e51':'#d6d8d3')
  g.addColorStop(.62,floor?'#555c5e':'#b9bfbc');g.addColorStop(.92,floor?'#44494a':'#909a9b')
  g.addColorStop(1,floor?'#343638':'#515957')
  ctx.fillStyle=g;ctx.fillRect(0,0,512,1024)
  let seed=452
  for(let i=0;i<53000;i++){
   const x=(seed=seed*16807%2147483647)%512,y=(seed=seed*16807%2147483647)%1024
   ctx.fillStyle=floor?'#11151b44':'#4b544e17';ctx.fillRect(x,y,1.37,2.1)
  }
  const e=ctx.createLinearGradient(0,0,512,0)
  e.addColorStop(0,'#0d1116aa');e.addColorStop(.06,'#14161d00');e.addColorStop(.94,'#14161d00');e.addColorStop(1,'#0d1116aa')
  ctx.fillStyle=e;ctx.fillRect(0,0,512,1024)
  const map=new T.CanvasTexture(c);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({map,roughness:floor?.79:.46,metalness:.09,bumpMap:map,bumpScale:.00014})
 }
 const cabinet=surface(false),tread=surface(true)
 function display(x:number,y:number,z:number,w:number,h:number,title:string,lines:string[]=[],parent=room){
  const canvas=document.createElement('canvas')
  canvas.width=640;canvas.height=Math.max(50,Math.round(640*h/w))
  const c=canvas.getContext('2d')!,height=canvas.height
  c.fillStyle='#101e28';c.fillRect(0,0,640,height)
  c.fillStyle=lines.length?'#364d5a':'#12364c';c.fillRect(0,0,640,lines.length?58:height)
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#effbff';c.font='bold '+(lines.length?30:height*.58)+'px sans-serif'
  c.fillText(title,320,lines.length?30:height/2,600)
  if(lines.length){
   c.font='26px monospace'
   lines.forEach((line,i)=>{
    const y=85+i*(height-85)/lines.length
    c.fillStyle='#273e48';c.fillRect(16,y-16,608,35)
    c.textAlign='left';c.fillStyle='#cdf4ff';c.fillText(line,38,y)
    c.fillStyle='#67e6a7';c.fillRect(557,y-9,35,17)
   })
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const o=add(new T.PlaneGeometry(w,h),x,y,z,new T.MeshBasicMaterial({map,toneMapped:false}),parent)
  o.rotation.y=Math.PI/2;return o
 }
 box(-12.872,-.028,1.62,6.81,.073,3.17,tread)
 box(-15.253,.497,1.61,1.77,.067,2.36,rubber)
 for(const side of [-1,1]){
  box(-14.977,.744,1.61+side*.571,.138,.466,.138,steel)
  box(-14.953,.995,1.61+side*.571,.534,.112,.513,trim,.038)
 }
 box(-11.805,2.343,1.61,5.34,.107,3.21,ivory)
 for(const side of [-1,1]){
  box(-11.82,1.127,1.61+side*1.544,5.23,2.41,.088,trim)
  for(let j=0;j<6;j++){
   const x=-9.944-.78*j,z=side>0?2.927:1.005
   box(x,1.11,z,.759,2.223,.391,cabinet,.018)
   box(x,1.239,z-side*.208,.039,.207,.031,steel,.01)
   for(let k=0;k<7;k++)box(x,.261+.028*k,z-side*.199,.54,.012,.012,trim)
   box(x,1.786,z-side*.199,.147,.072,.012,gold)
  }
 }
 for(let k=0;k<4;k++){
  box(-10.062-k*1.24,2.285,1.958,.84,.033,.15,steel,.008)
  box(-10.062-k*1.24,2.273,1.958,.788,.024,.102,white)
  box(-10.062-k*1.24,.024,1.94,.022,.008,1.47,steel)
 }
 // Gasketed covers and recessed latches in the equipment passage.
 for(const s of [-1,1]){
  const z=1.61+s*1.087
  box(-15.55,1.371,z,.742,.113,.063,black,.016)
  for(let i=0;i<3;i++){
   box(-15.284,1.636+i*.102,z,.051,.065,.076,rubber,.007)
   box(-15.256,1.636+i*.102,z,.019,.025,.041,steel,.004)
  }
  box(-15.14,.76,1.61+s*.57,.366,.42,.28,rubber,.034)
  for(let j=0;j<7;j++)box(-15.14,.61+j*.048,1.61+s*.57,.384,.02,.295,trim,.009)
  const inner=s>0?2.713:1.22
  box(-11.898,.089,inner,4.68,.135,.038,trim)
  box(-11.898,2.22,inner,4.68,.127,.048,trim)
  for(let j=0;j<6;j++){
   const x=-9.944-.78*j,a=s>0?2.927:1.005
   const id=display(x+.168,1.58,a-s*.202,.17,.047,'EQ  '+(s>0?'B':'A')+'0'+(j+1))
   id.rotation.y=s>0?Math.PI:0
   box(x-.307,1.163,a-s*.204,.013,2.08,.014,steel)
   box(x,1.24,a-s*.202,.067,.257,.021,rubber,.006)
   for(let k=0;k<3;k++)box(x+.337,.342+k*.759,a-s*.211,.031,.106,.035,steel,.008)
   box(x,1.817,a-s*.202,.113,.008,.008,black)
   for(let k=0;k<3;k++)box(x,1.794-k*.009,a-s*.202,.109-k*.021,.004,.007,black)
  }
 }
 const doors:T.Group[]=[]
 for(const [x,z,w,label] of [[-9.51,2.323,2.131,'DRIVING CAB'],[-14.399,1.61,3.15,'CAB  01']] as const){
  const door=new T.Group();room.add(door);door.position.set(x,0,z);doors.push(door)
  for(const s of [-1,1]){
   box(x,1.137,z+s*(.456+w/4),.115,2.33,(w-1.824)/2+.456,ivory)
   box(x+.061,1.115,z+s*.473,.074,2.234,.046,steel)
  }
  box(x,2.238,z,.115,.308,1.02,ivory)
  display(x+.065,2.203,z,.72,.124,label)
  box(0,1.042,0,.083,2.084,.916,trim,.023,door)
  box(.045,1.34,0,.032,.723,.356,black,.015,door)
  box(.068,1.342,0,.01,.658,.302,steel,0,door)
  box(.094,1.02,-.332,.076,.318,.039,steel,.014,door)
 }
 instruments(room)
 batchStatic(room,room.children.slice())
 return (t:number)=>{
  doors[0].position.z=2.323-.972*T.MathUtils.smoothstep(t,26.49,27.27)
  doors[1].position.z=1.61-1.015*T.MathUtils.smoothstep(t,28.23,28.98)
 }
}
