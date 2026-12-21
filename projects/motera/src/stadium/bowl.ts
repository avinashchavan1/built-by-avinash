import {seatDetails} from './detail'
import * as T from 'three'
import {seats,standForBay} from '../booking/layout'
export function bowl(scene:T.Scene){
 const detail=seatDetails(scene)
 const dummy=new T.Object3D(),color=new T.Color()
 // A single folded shell per distant chair. Retain moulded geometry nearby.
 const geo=new T.BufferGeometry()
 const pos:number[]=[],shades:number[]=[],idx:number[]=[]
 function strip(y:number,z:number,w:number,light:number){
 pos.push(-w,y,z,w,y,z)
 for(let i=0;i<6;i++)shades.push(light)
 }
 strip(.375,-.214,.232,.91);strip(.38,.176,.232,.55);strip(.82,.235,.23,1)
 strip(.015,0,.054,.035);strip(.38,0,.054,.06)
 idx.push(0,2,1,1,2,3,2,4,3,3,4,5,6,8,7,7,8,9)
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 const chairs=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),160000)
 const steps=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),14000)
 let stepCount=0
 const concrete=new T.MeshLambertMaterial({color:0xb8ae9f,side:T.DoubleSide})
 let count=0
 function part(a:number,r:number,y:number,w:number,h:number,d:number,tint:string,lean=0){
 dummy.position.set(Math.sin(a)*r,y,Math.cos(a)*r)
 dummy.rotation.set(lean,a,0,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix()
 steps.setMatrixAt(stepCount,dummy.matrix);steps.setColorAt(stepCount++,color.set(tint))
 }
 function chair(a:number,r:number,y:number,tint:string,block:number,bay:number,row:number,number:number){
 detail.record(a,r,y,tint,count,block,bay,row,number)
 dummy.position.set(Math.sin(a)*r,y,Math.cos(a)*r)
 dummy.rotation.set(0,a,0);dummy.scale.setScalar(1);dummy.updateMatrix()
 chairs.setMatrixAt(count,dummy.matrix);chairs.setColorAt(count++,color.set(tint))
 }
 for(const upper of [false,true]){
 const bays=upper?72:48,rise=upper?.55:.42,images=upper?52:48
 for(let i=0;i<images;i++){
 const r=(upper?112:80)+i*.8,y=(upper?31:2.3)+i*rise
 const gap=!upper&&i>=18&&i<29?.044:0
 const arc=Math.PI*2-gap*2
 const base=new T.Mesh(new T.RingGeometry(r,r+.805,384,1,-Math.PI/2+gap,arc),concrete)
 base.rotation.x=-Math.PI/2;base.position.y=y;scene.add(base)
 const riser=new T.Mesh(new T.CylinderGeometry(r,r,rise+.01,384,1,true,gap,arc),concrete)
 riser.position.y=y-rise/2;scene.add(riser)
 const per=Math.floor(2*Math.PI*r/bays/.53)-2
 for(let b=0;b<bays;b++){
 const angle=b*2*Math.PI/bays,block=standForBay(upper,b)
 if(upper||b||i<18||i>=29)part(angle,r+.57,y+rise/4,1.12,rise/2,.4,'#cdc6b9')
 for(let j=0;j<per;j++){
 const a=angle+(.64+(j+.5)*((r+.4)*2*Math.PI/bays-1.28)/per)/(r+.4)
 if(Math.cos(a)>Math.cos(gap))continue
 if(upper&&i>7&&i<13&&Math.abs(j-per/2)<3){
 part(a,r+.4,y+.008,.57,.016,.8,'#3d454c')
 part(a,r-.014,y-.265,.57,.54,.028,'#172029')
 continue
 }
 const v=Math.abs((a*10/Math.PI+1)%2-1)*37+i
 let tint=upper?(v>32&&v<47?(v<41?'#ff9d0c':'#f66023'):'#15357c'):'#ef501c'
 const shadow=upper?i>30+18*Math.cos(a-.65):i>42-4*Math.cos(a)
 if(shadow)tint='#'+new T.Color(tint).multiplyScalar(.43).getHexString()
 chair(a,r+.4,y,tint,block,b,i,per-j)
 }
 }
 }
 }
 for(const s of seats.filter(s=>s.section==='North Corporate Box')){
 chair(s.theta,Math.hypot(s.position[0],s.position[2]),25,'#283d63',7,0,'ABC'.indexOf(s.row),s.number)
 }
 const deck=new T.Mesh(new T.RingGeometry(108,118,32,1,-Math.PI/2+2.86,.1),concrete)
 deck.rotation.x=-Math.PI/2;deck.position.y=25;scene.add(deck)
 steps.count=stepCount;chairs.count=count;scene.add(chairs,steps);return (cam:T.Camera)=>detail.update(cam,chairs)
}
