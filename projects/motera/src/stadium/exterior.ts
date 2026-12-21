import {district} from '../environment/district'
import * as T from 'three'
import {jersey} from '../players/kit'
import {paint} from '../materials/surface'
export function exterior(scene:T.Scene){
 const pi=Math.PI
 const aggregate=paint(1024,512,c=>{
 c.fillStyle='#efece6';c.fillRect(0,0,1024,512)
 for(let i=0;i<18000;i++){
 c.fillStyle=i%2?'#6d594321':'#ffffff50'
 c.fillRect(Math.random()*1024,Math.random()*512,1+Math.random()*2,Math.random()*5)
 }
 for(let j=0;j<8;j++){
 c.fillStyle='#7263564d';c.fillRect(j*128,0,2,512)
 for(let y=22;y<512;y+=115)c.fillRect(j*128+14,y,4,4)
 }
 const drip=c.createLinearGradient(0,0,0,512)
 drip.addColorStop(0,'#352d2380');drip.addColorStop(.22,'#897d6c00');drip.addColorStop(1,'#69492828')
 c.fillStyle=drip;c.fillRect(0,0,1024,512)
 })
 aggregate.wrapS=T.RepeatWrapping;aggregate.repeat.x=58
 const glazing=paint(512,256,c=>{
 const sky=c.createLinearGradient(0,0,0,256)
 ;['#345064','#7592a4','#d2d8d2','#404b40','#243338'].forEach((col,i)=>sky.addColorStop([0,.44,.62,.69,1][i],col))
 c.fillStyle=sky;c.fillRect(0,0,512,256)
 for(let i=0;i<8;i++){c.fillStyle='#17262e';c.fillRect(i*64,0,5,256);c.fillStyle='#333e4399';c.fillRect(i*64,130+Math.random()*30,64,115)}
 })
 glazing.wrapS=T.RepeatWrapping;glazing.repeat.x=76
 const concrete=new T.MeshStandardMaterial({color:'#d3cfc3',map:aggregate,bumpMap:aggregate,bumpScale:.006,side:T.DoubleSide})
 const glass=new T.MeshStandardMaterial({color:'#8498a6',map:glazing,roughness:.2,side:T.DoubleSide})
 const bronze=new T.MeshStandardMaterial({color:'#df9228',side:T.DoubleSide,roughness:.5})
 const cube=new T.BoxGeometry()
 function put(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
 const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o
 }
 function box(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material=concrete){
 const o=put(cube,m,x,y,z);o.scale.set(w,h,d);return o
 }
 district(scene)
 for(let k=0;k<8;k++){
 put(new T.CylinderGeometry(154,154,8,192,1,true,.04,pi*2-.08),k%2?glass:concrete,0,4+k*8,0)
 put(new T.CylinderGeometry(156,156,1,192,1,true,.04,pi*2-.08),concrete,0,8+k*8,0)
 }
 put(new T.CylinderGeometry(158,158,.8,192,1,true),concrete,0,71,0)
 const tiles=paint(1024,1024,c=>{
 c.fillStyle='#69665e';c.fillRect(0,0,1024,1024)
 for(let y=0;y<1024;y+=128)for(let x=0;x<1024;x+=256){
 c.fillStyle=['#bdb8a8','#b4b1a3','#b9b8ac'][Math.floor(Math.random()*3)]
 c.fillRect(x,y,254,126)
 }
 })
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping;tiles.repeat.set(12,7)
 box(0,9.65,183,118,.7,65,new T.MeshStandardMaterial({map:tiles}))
 box(0,39,153,13,50,1,glass)
 for(let i=0;i<20;i++)box(0,14.7+i*2.15,154,13,.16,2)
 const panels=[false,true].map(back=>{
 const kit=jersey(back)
 const panel=paint(640,880,c=>{
 c.fillStyle='#082257';c.fillRect(0,0,640,880)
 c.strokeStyle='#c4a36b';c.lineWidth=6;c.strokeRect(16,16,608,848)
 c.fillStyle='white';c.font='bold 37px Arial';c.textAlign='center';c.fillText('T E A M   I N D I A',320,785)
 c.beginPath()
 ;[[90,150],[225,99],[412,99],[550,150],[610,336],[500,384],[478,316],[478,665],[162,665],[162,316],[140,384],[30,336]].forEach(([x,y])=>c.lineTo(x,y))
 c.closePath();c.clip();c.fillStyle='#095bbe';c.fillRect(0,0,640,880)
 c.drawImage(kit.image,162,97,316,567)
 })
 return new T.MeshBasicMaterial({map:panel,side:T.DoubleSide})
 })
 for(const s of [-1,1])for(let j=0;j<9;j++){
 put(new T.PlaneGeometry(2.5,3.46),panels[j%2],s*3.85,12,147.5-j*5).rotation.y=-s*pi/2
 }
 const path=paint(512,1024,c=>{
 const g=c.createLinearGradient(0,0,512,0)
 g.addColorStop(0,'#141b26');g.addColorStop(.5,'#55616a');g.addColorStop(1,'#141b26')
 c.fillStyle=g;c.fillRect(0,0,512,1024)
 for(let i=0;i<1024;i+=32){c.fillStyle='#1e293a';c.fillRect(0,i,512,1)}
 for(let x of [40,470]){c.fillStyle='#f5cc86';c.fillRect(x,0,3,1024)}
 })
 put(new T.PlaneGeometry(8,51),new T.MeshBasicMaterial({map:path}),0,10.02,129.5).rotation.x=-pi/2
 for(let i=0;i<40;i++)box(0,9.875-i*.25,215.75+i*.55,118,.25,.56)
 box(0,9.85,124,8,.3,62)
 box(0,14.1,131,8,.25,48)
 for(const s of [-1,1]){
 box(4*s,12,125,.2,4,61,glass)
 for(let i=0;i<10;i++){
 box(3.87*s,12,110+5*i,.12,4,.2)
 box(2*s,13.94,110+5*i,.09,.04,4.8,new T.MeshBasicMaterial({color:0xfff1d3}))
 }
 for(let i=0;i<9;i++)box(s*(5+i*6),14,154,.75,8,5)
 }
 const sign=paint(2048,160,c=>{
 c.fillStyle='#10233a';c.fillRect(0,0,2048,160);c.fillStyle='#ffe6b8'
 c.font='bold 106px Arial';c.textAlign='center';c.fillText('NARENDRA MODI STADIUM',1024,120)
 })
 put(new T.PlaneGeometry(56,4.4),new T.MeshBasicMaterial({map:sign}),0,18.2,161)
}
