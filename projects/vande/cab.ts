import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {batchStatic} from './batches'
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
 function dial(x:number,y:number,z:number,r:number,h:number,m:T.Material){
  return add(new T.CylinderGeometry(r,r,h,24),x,y,z,m)
 }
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
 box(-12.872,-.028,1.62,6.81,.073,3.17,rubber)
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
   box(x,1.11,z,.759,2.223,.391,ivory,.018)
   box(x,1.239,z-side*.208,.039,.207,.031,steel,.01)
   for(let k=0;k<7;k++)box(x,.261+.028*k,z-side*.199,.54,.012,.012,trim)
   box(x,1.786,z-side*.199,.147,.072,.012,gold)
  }
 }
 for(let k=0;k<4;k++){
  box(-10.062-k*1.24,2.273,1.958,.788,.024,.102,white)
  box(-10.062-k*1.24,.024,1.94,.022,.008,1.47,steel)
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
 // The controls are a visual representation of an idle driving desk.
 box(-16.121,1.375,1.61,.694,.287,2.241,trim,.065)
 box(-15.884,1.407,1.61,.422,.127,2.163,black,.038)
 for(const [j,title,lines] of [
  [0,'TRACTION',['MOTOR     0 kN','CURRENT    0 A','CONVERTER  IDLE','AUXILIARY  ON']],
  [1,'VANDE BHARAT   /   CAB 01',['SPEED       0 km/h','ARRIVAL    PLATFORM','BRAKE      APPLIED','DOORS      CLOSED']],
  [2,'TRAIN STATUS',['B1    B2    B3    B4','AC       STANDBY','BATTERY    110 V','COMM       READY']]
 ] as const){
  const z=1.61+(1-j)*.493
  box(-16.065,1.604,z,.113,.292,.448,black,.017)
  display(-16.005,1.608,z,.399,.247,title,[...lines]).rotation.z=.12
  for(let k=-3;k<=3;k++){
   const a=z+k*.052
   box(-15.92,1.522,a,.065,.037,.037,steel,.004)
   box(-15.92,1.543,a,.051,.012,.029,k===0?on:k===2?gold:rubber)
  }
  for(let k=-2;k<3;k++)dial(-15.826,1.531,z+k*.076,.019,.053,k===-1?gold:k===2?red:trim)
 }
 for(const s of [-1,1]){
  const z=1.61+s*.837
  box(-15.901,1.531,z,.289,.083,.198,trim,.013)
  box(-15.89,1.577,z,.211,.014,.033,rubber)
  dial(-15.87,1.642,z,.017,.138,steel)
  box(-15.87,1.725,z,.068,.062,.157,black,.029)
  dial(-15.851,1.496,z+s*.168,.048,.055,gold)
  dial(-15.851,1.548,z+s*.168,.037,.049,red)
 }
 batchStatic(room,room.children.slice())
 return (t:number)=>{
  doors[0].position.z=2.323-.972*T.MathUtils.smoothstep(t,26.49,27.27)
  doors[1].position.z=1.61-1.015*T.MathUtils.smoothstep(t,28.23,28.98)
 }
}
