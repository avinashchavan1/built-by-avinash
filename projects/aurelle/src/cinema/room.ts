import {kernel} from './popcorn'
import {lobbyLife,audience} from './atmosphere'
import {projectorBeam} from './beam'
import {foyer} from './foyer'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {hide,recliner,accent} from '../materials/upholstery'
import {print,projection} from './projection'
import {glow,lettering,paint,panel,stone,weave} from '../materials/art'
import {seats,rows,columns,screenZ,screenY,screenWidth,screenHeight} from '../booking/layout'
export {seats}
export function room(){
 const scene=new T.Group(),lobby=new T.Group(),hall=new T.Group(),doors:T.Group[]=[],chairs:T.Mesh[]=[]
 scene.add(lobby,hall)
 const basic=(v:string|T.Texture)=>new T.MeshBasicMaterial(typeof v==='string'?{color:v}:{map:v,transparent:true})
 const pbr=(color:string,map?:T.Texture,metalness=0)=>new T.MeshStandardMaterial({color,map:map||null,metalness,roughness:metalness?.32:.83})
 const gold=pbr('#edb369',undefined,.68),dark=pbr('#201618'),edge=basic('#b97839'),lit=basic('#ffe6af'),white=basic('#fffbee'),wood=pbr('#fff7e9',stone()),leather=basic(panel()),light=basic(glow())
 lit.color.multiplyScalar(1.85);white.color.multiplyScalar(2.15)
 light.blending=T.AdditiveBlending;light.depthWrite=false
 const grain=paint(512,512,c=>{c.fillStyle='#bcbcbc';c.fillRect(0,0,512,512)},38)
 const carpet=pbr('#eeeaff',weave()),wall=pbr('#1b2337',grain)
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 function put(g:T.Group,m:T.Material,x:number,y:number,z:number,w:number,h:number,d=0){
 const a=new T.Mesh(d?cube:plane,m);a.position.set(x,y,z);a.scale.set(w,h,d||1);g.add(a);return a}
 const floor=(g:T.Group,m:T.Material,x:number,y:number,z:number,w:number,d:number)=>{let a=put(g,m,x,y,z,w,d);a.rotation.x=-Math.PI/2;a.receiveShadow=true;return a}
 const lamp=(g:T.Group,x:number,y:number,z:number,w:number,h:number)=>put(g,light,x,y,z,w,h)
 for(let s of [-1,1]){
 put(lobby,wood,s*5.7,2.5,0,8.6,5)
 put(lobby,dark,s*1.55,1.49,.1,.3,3,.25)
 for(let x of [1.405,1.51,1.69,2.95,4.6,5.75])put(lobby,x===1.69?lit:edge,s*x,1.5,.24,.018,3,.04)
 lamp(lobby,s*1.7,1.55,.26,.52,5.6)
 for(let x of [5.16]){
 put(lobby,dark,s*x,1.68,.13,.24,1.26,.22)
 for(let dx of [-.084,.084])put(lobby,gold,s*x+dx,1.68,.27,.032,1.28,.06)
 put(lobby,white,s*x,1.68,.28,.112,1.06,.08)
 lamp(lobby,s*x,1.68,.34,1.45,4.7);lamp(lobby,s*x,1.68,.35,.45,2.2)
 }
 const number=paint(256,640,c=>{
 let g=c.createLinearGradient(0,0,0,640);g.addColorStop(0,'#563415');g.addColorStop(.53,'#c98c3e');g.addColorStop(1,'#5f3e1e');c.fillStyle=g;c.fillRect(0,0,256,640)
 c.fillStyle='#19130e';c.fillRect(0,0,256,72)
 c.fillStyle='#fff1bd';c.font='19px Arial';c.textAlign='center';c.fillText('N O W   S H O W I N G',128,43)
 c.shadowColor='#603513';c.shadowBlur=13;c.shadowOffsetX=5;c.font='300px Arial';c.fillText('1',120,422)
 c.font='18px Arial';c.fillText('S C R E E N',128,510)
 })
 if(s<0){put(lobby,gold,s*2.31,1.54,.11,1.09,2.67,.13);put(lobby,basic(number),s*2.31,1.54,.18,1.02,2.6)}
 else{for(let i=0;i<10;i++)put(lobby,gold,1.82+i*.107,1.5,.07,.021,3,.095)}
 put(lobby,dark,s*3.77,1.62,.1,1.43,2.11,.18)
 put(lobby,edge,s*3.77,1.62,.2,1.31,1.96,.02)
 put(lobby,basic(print(s<0?6:94)),s*3.77,1.62,.22,1.24,1.87)
 put(lobby,lit,4.75*s,.09,.1,6.1,.018,.05);lamp(lobby,4.75*s,.09,.16,10,.35)
 const door=new T.Group();door.position.x=1.4*s;doors.push(door);lobby.add(door)
 put(door,dark,-s*.7,1.45,0,1.397,2.9,.16)
 put(door,leather,-s*.7,1.45,.082,1.395,2.89)
 for(let y of [.97,1.81])put(door,gold,-s*1.255,y,.15,.065,.064,.2)
 put(door,gold,-s*1.255,1.39,.235,.055,1.05,.06)
 put(door,lit,-s*1.265,1.39,.267,.009,1.04)
 }
 put(lobby,dark,0,3.98,.11,3.4,2.16,.24)
 for(let y of [2.93,3.02,3.61,3.67])put(lobby,edge,0,y,.24,3.4,.015,.03)
 put(lobby,basic(lettering('S C R E E N    0 1',102)),0,3.31,.26,2.13,.42)
 lamp(lobby,0,3.31,.28,3,.95)
 const brass=pbr('#e7b779',undefined,.88);brass.roughness=.2
 const rope=pbr('#79111b',grain);const rail=pbr('#321f18',grain)
 for(const side of [-1,1]){
 for(let j=28;j<38;j++){
 const x=side*(1.74+.104*j)
 if(Math.abs(Math.abs(x)-3.77)>.72)put(lobby,rail,x,2.35,.038,.052,4.7,.07)
 }
 for(const z of [.93,2.37,3.81]){
 const x=side*(1.84+z*.135)
 const stand=new T.Mesh(new T.LatheGeometry([[0,0],[.19,.008],[.19,.021],[.15,.039],[.093,.06],[.047,.097],[.028,.15],[.028,.79],[.044,.81],[.044,.84],[.03,.85],[.03,.87],[0,.87]].map(a=>new T.Vector2(...a)),32),brass)
 stand.position.set(x,0,z);lobby.add(stand)
 let cap=new T.Mesh(new T.SphereGeometry(.069,28,20),brass);cap.position.set(x,.905,z);lobby.add(cap)
 if(z<3){let chain=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(x,.82,z),new T.Vector3(x+side*.097,.18,z+.72),new T.Vector3(x+side*.194,.82,z+1.44)),36,.034,12),rope);lobby.add(chain)}
 }
 }
 const ceiling=pbr('#9c7853',grain,.22)
 put(lobby,ceiling,0,3.94,9,20,.18,18)
 put(lobby,dark,0,3.835,1.63,9.52,.035,3.2)
 const bulb=new T.SphereGeometry(.106,20,14)
 for(let i=-7;i<=7;i++){
 put(lobby,gold,i*.65,3.41,1.7,.021,.023,2.94)
 for(let j=0;j<4;j++){
 let x=i*.65,z=.38+j*.74
 if(i%2===0)put(lobby,brass,x,3.61,z,.021,.44,.021)
 if((i+j)%2===0)continue
 let globe=new T.Mesh(bulb,white);globe.position.set(x,3.56,z);lobby.add(globe)
 put(lobby,brass,x,3.73,z,.036,.17,.036)
 lamp(lobby,x,3.56,z+.11,.91,.91)
 }}
 for(let j=0;j<5;j++)put(lobby,brass,0,3.41,.23+j*.72,9.13,.024,.024)
 // lounge
 // The concession counter faces the entrance aisle. Local +Z faces the guest.
 const bar=new T.Group()
 bar.position.set(-6.45,0,6.12);bar.rotation.y=Math.PI/2;lobby.add(bar)
 const jade=pbr('#17403a',grain,.2),cream=pbr('#fff0cd'),wine=pbr('#80152a')
 put(bar,wood,0,1.97,0,13,3.94,.22)
 put(bar,jade,0,1.88,.13,5.94,3.7,.12)
 put(bar,dark,0,.45,1.12,5.6,.9,.8)
 put(bar,jade,0,.54,1.51,5.62,.82,.07)
 put(bar,lit,0,.12,1.54,5.56,.023,.02)
 lamp(bar,0,.12,1.58,8,.62)
 put(bar,gold,0,.96,1.12,5.74,.055,1)
 put(bar,wood,0,1.035,1.12,5.8,.103,1.04)
 put(bar,gold,0,3.21,.52,6.08,.125,1.29)
 put(bar,lit,0,3.14,1.08,5.98,.021,.02)
 for(const x of [-2.88,-1.68,1.68,2.88])put(bar,gold,x,1.61,.21,.044,3.17,.055)
 const menu=paint(1536,782,c=>{
 const bg=c.createRadialGradient(769,42,0,769,42,970)
 bg.addColorStop(0,'#245149');bg.addColorStop(1,'#061a18')
 c.fillStyle=bg;c.fillRect(0,0,1536,782)
 c.strokeStyle='#bc9762';c.lineWidth=3;c.strokeRect(23,23,1490,736)
 c.fillStyle='#dcb782';c.textAlign='center';c.font='38px Arial';c.fillText('A U R E L L E   /   L O U N G E',768,154)
 c.fillStyle='#fff0d4';c.font='italic 166px Georgia';c.fillText('Intermission',768,367)
 c.fillStyle='#e7ceab';c.font='56px Georgia';c.fillText('Butter popcorn   +   chilled cola',768,512)
 c.font='42px Arial';c.fillText('₹350     ·     Order at checkout',768,642)
 },12)
 put(bar,basic(menu),0,2.196,.23,3.05,1.55)
 const cylinder=(x:number,y:number,z:number,r:number,b:number,h:number,m:T.Material)=>{
 const mesh=new T.Mesh(new T.CylinderGeometry(r,b,h,32),m)
 mesh.position.set(x,y,z);bar.add(mesh);return mesh
 }
 const shadow=basic(paint(128,128,c=>{
 const gradient=c.createRadialGradient(64,64,26,64,64,64)
 gradient.addColorStop(0,'#240900cc');gradient.addColorStop(1,'#24090000')
 c.fillStyle=gradient;c.fillRect(0,0,128,128)
 }))
 shadow.depthWrite=false
 const corn=new T.InstancedMesh(kernel(),new T.MeshStandardMaterial({vertexColors:true,roughness:.88}),600)
 const matrix=new T.Matrix4(),seed=T.MathUtils.seededRandom
 let n=0
 for(let sign of [-1,1]){
 const x=sign*2.24
 cylinder(x,2.83,.86,.012,.012,.62,gold)
 cylinder(x,2.52,.86,.073,.073,.17,gold)
 const globe=new T.Mesh(bulb,white);globe.scale.setScalar(1.74);globe.position.set(x,2.29,.86);bar.add(globe)
 lamp(bar,x,2.29,1.06,1.83,1.83)
 for(let j=0;j<3;j++){
 const a=sign<0?[-2.48,-2.12,-.19][j]:.46+j*.71,z=sign<0?1.05:1.24
 floor(bar,shadow,a,1.088,z,.42,.42)
 cylinder(a,1.23,z,.155,.117,.28,wine)
 cylinder(a,1.358,z,.159,.155,.025,cream)
 cylinder(a,1.219,z,.138,.135,.024,gold)
 for(let k=0;k<100;k++){
 const r=.137*Math.sqrt(seed()),angle=seed()*6.283
 corn.setMatrixAt(n,matrix.makeScale(.018+seed()*.012,.023,.026).setPosition(a+r*Math.cos(angle),1.425-r*r*3.4+.014*seed(),z+r*Math.sin(angle)))
 corn.setColorAt(n++,new T.Color().setHSL(.11,.72,.53+.41*seed()))
 }
 const b=sign<0?[-2.48,-2.12,-.19][j]:a-sign*.289,drinkZ=sign<0?1.415:z
 floor(bar,shadow,b,1.088,drinkZ,.24,.24)
 cylinder(b,1.201,drinkZ,.082,.058,.225,jade)
 cylinder(b,1.32,drinkZ,.087,.084,.019,cream)
 cylinder(b,1.39,drinkZ,.006,.006,.15,cream).rotation.z=.19
 }}
 bar.add(corn)
 const wash=new T.PointLight('#ffdcad',5.6,4)
 wash.position.set(-4.4,2.85,6.18);scene.add(wash)
 const ground=foyer(lobby,{gold,brass,jade,dark,lit,white,wood,wine,cream,rail})
 const islandLight=new T.PointLight('#ffe1ae',13,6)
 islandLight.position.set(3.74,2.94,7.64);scene.add(islandLight)
 const animateLobby=lobbyLife(lobby,bar,gold,lit,wine),crowd=audience(hall)
 const reflection=lobby.clone();reflection.traverse(o=>{if(o instanceof T.Light)o.visible=false});reflection.scale.y=-1;scene.add(reflection)
 const marble=stone(true);marble.wrapS=marble.wrapT=T.RepeatWrapping;marble.repeat.set(3,1.5)
 const tile=basic(marble);tile.opacity=.68;tile.depthWrite=false
 floor(scene,tile,0,0,9,20,18).renderOrder=3
 ground(scene)
 for(let s of [-1,1])floor(scene,dark,s*3.32,.002,2.12,.067,4.24)
 const film=projection();hall.add(film.spill)
 const screen=basic(film.texture);screen.transparent=false;put(hall,screen,0,screenY,screenZ,screenWidth,screenHeight)
 const velvet=pbr('#080912',grain),smoke=pbr('#121526',grain)
 velvet.roughness=1;velvet.envMapIntensity=.09;smoke.envMapIntensity=.24
 put(hall,velvet,0,3.5,-26.16,28,14,.14)
 // Recessed projection surround with black velvet masking.
 for(const sign of [-1,1]){
 put(hall,velvet,sign*10.467,screenY,-25.99,.13,8.97,.17)
 put(hall,velvet,0,screenY+sign*4.42,-25.99,20.81,.13,.17)
 }
 const baffle=new RoundedBoxGeometry(.976,13.09,.161,2,.045)
 const speakerFace=pbr('#141720',paint(256,384,c=>{
 c.fillStyle='#969798';c.fillRect(0,0,256,384)
 for(let j=0;j<96;j++)for(let i=0;i<64;i++){
 c.fillStyle='#090909';c.fillRect(4*i+2*(j%2),4*j,2,2)}
 },25))
 const casing=new RoundedBoxGeometry(.47,.68,.39,2,.039)
 const inlay=pbr('#956839',undefined,.56)

 const exit=basic(lettering('E X I T',171));exit.color.set('#62ffbb')
 for(let side of [-1,1]){
 const x=side*9.18
 put(hall,wall,x,-2.09,-25.89,1.7,1.42,.121)
 put(hall,exit,x,-1.39,-25.78,.49,.12)
 for(let j of [-1,1]){put(hall,dark,x+j*.42,-2.16,-25.79,.806,1.17,.068);put(hall,gold,x+j*.42,-2.2,-25.739,.58,.023,.04)}
 for(let j=0;j<48;j++){let xx=side*(10.53+j*.045);put(hall,wall,xx,3.1,-25.93+.035*Math.cos(j),.05,10.14,.046)}
 }
 floor(hall,smoke,0,-2.8,-22.62,26,6.81)
 put(hall,velvet,0,10.1,-13,26,.2,26)
 for(let i=0;i<13;i++){
 let z=-1-i*2
 for(let s of [-1,1]){
 let side=new T.Group();side.position.set(s*12.72,0,z);side.rotation.y=-s*Math.PI/2;hall.add(side)
 put(side,velvet,0,3.5,0,2.01,13.4,.18)
 for(let j=0;j<2;j++){
 const x=j-.5,z=.15+.08*((j+i)%2)
 const pad=new T.Mesh(baffle,(i+j)%2?smoke:wall)
 pad.position.set(x,3.5,z);side.add(pad)
 if(i%2===0&&j===1){
 put(side,velvet,x,2.37,z+.087,.204,1.22,.024)
 put(side,gold,x,2.37,z+.105,.165,1.02,.048)
 for(const sign of [-1,1])put(side,inlay,x,2.37+sign*.506,z+.14,.154,.117,.085)
 put(side,lit,x,2.37,z+.135,.08,.88,.04)
 lamp(side,x,2.37,z+.17,1.48,2.8)
 }

 }
 if(i%2){
 const cabinet=new T.Mesh(casing,velvet)
 cabinet.position.set(0,2.68,.46);side.add(cabinet)
 put(side,speakerFace,0,2.68,.654,.411,.612,.014)
 put(side,inlay,0,2.419,.664,.061,.021,.004)
 }
 }
 if(i%2)put(hall,smoke,0,9.93,z,26,.16,.26)
 else for(const x of [-6.22,6.22]){
 const down=new T.Mesh(new T.CylinderGeometry(.14,.108,.052,24),inlay)
 down.position.set(x,9.98,z);hall.add(down)
 const inset=new T.Mesh(new T.CircleGeometry(.087,24),lit)
 inset.rotation.x=Math.PI/2;inset.position.set(x,9.951,z);hall.add(inset)
 }
 }
 const trimStep=pbr("#847a68",undefined,.6)
 for(let r=0;r<rows.length;r++){
 let {y,z}=seats[r*columns]
 const rowSign=basic(lettering(rows[r],146))
 for(const sign of [-1,1]){
 const plaque=put(hall,rowSign,sign*6.22,y+.018,z-.38,.94,.19)
 plaque.rotation.x=-Math.PI/2
 }
 const step=put(hall,wall,0,y-.17,z,25.4,.34,1.72);step.receiveShadow=true
 for(let x of [-11.94,-6.22,6.22,11.94]){
 floor(hall,carpet,x,y+.006,z,1.23,1.72)
 for(let k=0;k<2;k++){
 const h=y+.015+.152*k,t=z-.81+.86*k
 if(k)put(hall,carpet,x,h-.08,t+.395,1.22,.15,.84)
 floor(hall,trimStep,x,h,t,1.16,.06)
 for(let v of [-.52,.52])floor(hall,lit,x+v,h+.004,t,.086,.039)
 }
 }}
 floor(hall,wall,0,0,-1.075,25.4,2.15)
 for(let s of [-1,1])put(hall,wall,s*7.1,4.9,0,11.2,10.2,.12)
 put(hall,wall,0,6.45,0,3,7.1,.12)
 put(hall,basic(lettering('A U R E L L E')),0,3.8,-.1,3,.6).rotation.y=Math.PI
 put(hall,dark,0,1.4,-.025,3.2,3,.14).name='rear'
 const projector=new T.Mesh(new T.BoxGeometry(.74,.37,.24),dark);projector.position.set(0,6.65,-.18);hall.add(projector)
 const lens=new T.Mesh(new T.CircleGeometry(.085,32),new T.MeshBasicMaterial({color:'#f1faff'}));lens.position.set(0,6.65,-.31);lens.rotation.y=Math.PI;hall.add(lens)
 const beam=projectorBeam(film.rays,film.spill.color);hall.add(beam.group)
 const geo=recliner(),fabrics=hide()
 const ao=basic(paint(128,128,c=>{let g=c.createRadialGradient(64,64,20,64,64,64);g.addColorStop(0,'#000f');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)}));ao.depthWrite=false
 const trim=pbr('#c89462',undefined,.48)
 const badge=paint(2048,2048,c=>{
 c.font='bold 43px Georgia';c.textAlign='center';c.fillStyle='#ffe1a1'
 seats.forEach((a,i)=>c.fillText(a.id,(i%16+.5)*128,Math.floor(i/16)*128+79))
 })
 function repeated(geometry:T.BufferGeometry,material:T.Material,x:number,y:number,z:number,angle=0,each=1){
 const inst=new T.InstancedMesh(geometry,material,seats.length/each);let n=0
 seats.forEach((a,i)=>{if(i%each!==0)return;inst.setMatrixAt(n++,new T.Matrix4().makeRotationX(angle).setPosition(a.x+x,a.y+y,a.z+z))})
 inst.receiveShadow=true;hall.add(inst);return inst
 }
 const moving:T.InstancedMesh[]=[]
 const black=pbr('#181921',grain),burgundy=pbr('#801b39',grain)
 moving.push(repeated(new RoundedBoxGeometry(.46,.205,.092,2,.044),black,0,1.022,.094,.18))
 moving.push(repeated(new RoundedBoxGeometry(.39,.27,.156,2,.075),burgundy,0,.727,.016,.22))
 moving.push(repeated(new RoundedBoxGeometry(.194,.269,.155,2,.072),pbr('#ece2d5',grain),.092,.727,.006,.22))
 repeated(new RoundedBoxGeometry(.5,.032,.28,2,.015),black,.31,.795,-.355)
 repeated(new T.CylinderGeometry(.026,.026,.17,12),gold,.454,.73,-.35)
 repeated(new T.CylinderGeometry(.052,.052,.012,24),dark,.455,.817,-.34)
 for(let x of [-.455,.455]){
 repeated(new RoundedBoxGeometry(.184,.684,1.058,2,.04),pbr('#4e3030',grain),x,.382,0)
 repeated(cube.clone().scale(.017,.40,.012),lit,x,.326,-.53)
 }
 repeated(new T.CylinderGeometry(.016,.022,.24,12),gold,.557,.838,.16,0,2)
 const silk=basic(paint(256,128,c=>{
 const g=c.createLinearGradient(0,0,0,128)
 g.addColorStop(0,'#af7439');g.addColorStop(.22,'#ffe0a3');g.addColorStop(.55,'#fffad9');g.addColorStop(1,'#d59b58')
 c.fillStyle=g;c.fillRect(0,0,256,128)
 },15));silk.transparent=false
 repeated(new T.CylinderGeometry(.066,.075,.198,24),silk,.557,.996,.16,0,2)
 const welt=pbr('#44271e',undefined,.12)
 // The badge sits in a shallow leather escutcheon, pitched with the backrest.
 moving.push(repeated(new RoundedBoxGeometry(.178,.082,.019,2,.009),welt,0,1.15,.532,.14))
 moving.push(repeated(new RoundedBoxGeometry(.171,.075,.018,2,.008),black,0,1.15,.536,.14))
 const control=paint(256,512,c=>{
 c.fillStyle='#1a1717';c.fillRect(0,0,256,512)
 c.strokeStyle='#b79565';c.lineWidth=6;c.strokeRect(7,7,242,498)
 for(let i=0;i<3;i++){c.beginPath();c.arc(128,103+i*147,49,0,7);c.stroke()
 c.fillStyle='#fff4de';c.font='46px Arial';c.textAlign='center';c.fillText(['+','−','☼'][i],128,119+i*147)}
 })
 const buttons=basic(control);buttons.transparent=false
 repeated(plane.clone().scale(.085,.167,1).rotateY(Math.PI),buttons,-.455,.59,-.534)
 const word=basic(lettering('A U R E L L E',90))
 moving.push(repeated(plane.clone().scale(.354,.069,1).rotateY(Math.PI),word,0,1.032,.042,.18))
 for(let y of [.898,1.093])repeated(new T.TorusGeometry(.069,.004,6,24),gold,.557,y,.16,Math.PI/2,2)
 for(let y of [.123,.378])repeated(new T.CylinderGeometry(.003,.003,.65,6).rotateZ(Math.PI/2),welt,0,y,-.555)
 const seamPoints=Array.from({length:64},(_,i)=>{
 const angle=2*Math.PI*i/64
 const exp=(v:number)=>Math.sign(v)*Math.pow(Math.abs(v),.31)
 const x=.417*exp(Math.cos(angle)), y=.469*exp(Math.sin(angle))
 return new T.Vector3(x,y,.067+.034*(x/.417)**2-.018*(1-(y/.469)**2))})
 moving.push(repeated(new T.TubeGeometry(new T.CatmullRomCurve3(seamPoints,true),90,.0038,5,true),welt,0,.812,.365,.14))
 const tag=basic(badge);tag.depthWrite=false;tag.opacity=.91
 const ring=new T.TorusGeometry(.054,.009,6,20)
 repeated(ring,gold,.455,.819,-.34,Math.PI/2)
 repeated(cube.clone().scale(.8,.014,.02),trim,0,.31,.495)
 repeated(plane.clone().scale(1.65,1.56,1),ao,0,.009,0,-Math.PI/2)
 for(let a of seats){
 let chair=new T.Mesh(geo,fabrics[+a.taken]);chair.position.set(a.x,a.y,a.z);chair.castShadow=chair.receiveShadow=true;chair.userData.id=a.id;hall.add(chair);chairs.push(chair)
 const index=chairs.length-1,plate=put(hall,tag,a.x,a.y+1.15,a.z+.549,.155,.155)
 plate.rotation.x=.14;plate.geometry=plane.clone()
 const uv=plate.geometry.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)+index%16)/16,(uv.getY(j)+15-Math.floor(index/16))/16)
 }
 const dim={value:0}
 // Only the guest's chair deforms. Keep the other 179 on shared geometry.
 const flex=geo.clone(),rest=geo.attributes.position,pos=flex.attributes.position
 const bases=moving.map(m=>m.instanceMatrix.array.slice())
 let previous=-1,amount=-1
 function recline(index:number,v:number){
 if(previous===index&&v===amount)return
 if(previous>=0&&index!==previous)chairs[previous].geometry=geo
 for(const [j,inst] of moving.entries()){
 if(previous>=0&&previous!==index)inst.setMatrixAt(previous,new T.Matrix4().fromArray(bases[j],16*previous))
 if(index>=0){
 const a=seats[index],pivot=new T.Vector3(a.x,a.y+.52,a.z+.16)
 const transform=new T.Matrix4().makeTranslation(pivot).multiply(new T.Matrix4().makeRotationX(v*.235)).multiply(new T.Matrix4().makeTranslation(pivot.negate()))
 inst.setMatrixAt(index,transform.multiply(new T.Matrix4().fromArray(bases[j],16*index)))
 }
 inst.instanceMatrix.needsUpdate=true
 }
 previous=index;amount=v
 if(index<0)return
 chairs[index].geometry=flex
 for(let k=0;k<pos.count;k++){
 const y=rest.getY(k),z=rest.getZ(k),foot=k>=220&&k<764,back=k>=1308&&y>.5
 const py=foot?.433:.52,pz=foot?-.47:.16,theta=foot?1.13*v:back?.235*v:0
 pos.setY(k,py+(y-py)*Math.cos(theta)-(z-pz)*Math.sin(theta))
 pos.setZ(k,pz+(z-pz)*Math.cos(theta)+(y-py)*Math.sin(theta))
 }
 pos.needsUpdate=true;flex.computeVertexNormals();flex.computeBoundingSphere()
 }
 // A moving front of darkness travels from the screen to the rear row.
 for(const m of [silk,lit,buttons]){
 m.onBeforeCompile=shader=>{
 shader.uniforms.wave=dim
 shader.vertexShader='varying float floorZ;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 floorZ=(vec4(mvPosition.xyz,0.)*viewMatrix).z+cameraPosition.z;
 `)
 shader.fragmentShader='uniform float wave; varying float floorZ;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 float rowT=clamp((floorZ+18.6)/16.,0.,1.);
 outgoingLight*=1.-.985*smoothstep(0.,.22,wave-.78*rowT);
 #include <opaque_fragment>
 `)
 }
 }
 for(const m of [...fabrics,wood,wall,dark,black,burgundy,smoke,velvet,carpet,welt,speakerFace])accent(m,dim)
 const lampBase=lit.color.clone(),bulbBase=white.color.clone()
 const setLighting=(v:number)=>{
 dim.value=v
 silk.color.setScalar(1)
 lit.color.copy(lampBase)
 white.color.copy(bulbBase).multiplyScalar(1-.99*v)
 light.opacity=1-.98*v
 fabrics[2].emissiveIntensity=.36*(1-v)
 }
 return {animateLobby,crowd,recline,beam,setLighting,dim,lobby,film,scene,doors,reflection,hall,chairs,fabrics}
}
