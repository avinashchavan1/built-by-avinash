import {returnTime} from './boundary'
import {ballTracking} from '../camera/tracking'
import {people} from '../players/people'
import {gait,tracked,runs,keeper} from './captured'
import * as T from 'three'
import {cricketer,willow} from '../players/athlete'
import {ballAt,bat,bowler,impact,release,step,plays,ballLength} from './delivery'
import {paint} from '../materials/surface'
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const pi=Math.PI
export function match(){
 const stage=new T.Scene()
 const crew=people(stage)
 stage.add(new T.HemisphereLight(0xfff4e7,0xb7c8da,1.85))
 const sun=new T.DirectionalLight(0xffefd7,2.75);sun.position.set(-240,390,270);stage.add(sun)
 const fill=new T.DirectionalLight(0xdce7ff,1.26);fill.position.set(3,2,-5);stage.add(fill)
 const group=new T.Group();stage.add(group)
 const striker=cricketer(group,18,true),fast=cricketer(group,93),blade=willow(group),spare=willow(group)
 const field=[[1.72,10.6],[-12,-13],[13,-17],[-23,7],[17,5],[45,59],[-27,-29],[0,-15],[-47,13],[6,54],[38,-27],[.16,13.4],[-21,-8.7]]
 const support=field.map((_,i)=>cricketer(group,[45,7,22,33,63,8,12,1,11,35,16,2,4][i],!i||i===7,i>10))
 const ball=new T.Mesh(new T.SphereGeometry(.036,24,18),new T.MeshStandardMaterial({color:0xe41022,roughness:.32}))
 // Contact shadows follow the actual limbs, grille, ball and bat at pitch level.
 sun.castShadow=false
 Object.assign(sun.shadow.camera,{left:-23,right:23,top:26,bottom:-26,near:440,far:610})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.011;sun.shadow.bias=-.00004
 group.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true}})
 ball.castShadow=true
 const catcher=new T.Mesh(new T.PlaneGeometry(54,68),new T.ShadowMaterial({color:0x101824,opacity:.54,depthWrite:false}))
 catcher.rotation.x=-pi/2;catcher.position.y=.006;catcher.receiveShadow=true;stage.add(catcher)
 const seam=new T.Mesh(new T.TorusGeometry(.036,.00065,6,64),new T.MeshStandardMaterial({color:'#a29579'}))
 for(let k=-2;k<=2;k++){
 const row=seam.clone()
 row.position.z=k*.00145
 row.scale.setScalar(Math.sqrt(1-(row.position.z/.036)**2))
 ball.add(row)
 }
 stage.add(ball)
 const trace=ballTracking(stage,ball)
 const map=paint(64,64,c=>{
 const g=c.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#0b1320cc');g.addColorStop(.68,'#0b132098');g.addColorStop(1,'#0b132000')
 c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-pi/2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),256)
 shadows.frustumCulled=false;stage.add(shadows)
 const dummy=new T.Object3D()
 function shadow(a:T.Vector3,b:T.Vector3,width:number){
 const proj=(p:T.Vector3)=>v(p.x-sun.position.x/sun.position.y*Math.max(0,p.y-.09),.008,p.z-sun.position.z/sun.position.y*Math.max(0,p.y-.09))
 const from=proj(a),to=proj(b)
 dummy.position.copy(from).lerp(to,.5);dummy.rotation.y=Math.atan2(from.x-to.x,from.z-to.z)
 dummy.scale.set(width,1,from.distanceTo(to)+width*.55);dummy.updateMatrix()
 shadows.setMatrixAt(shadows.count++,dummy.matrix)
 }
 function cast(hip:T.Vector3,chest:T.Vector3,feet:T.Vector3[],hands:T.Vector3[]){
 shadow(hip,chest,.49)
 shadow(chest,chest.clone().add(v(0,.29,0)),.265)
 for(let i=0;i<2;i++){
 shadow(hip,feet[i],.215);shadow(chest,hands[i],.136);shadow(feet[i],feet[i].clone().add(v(0,0,.07)),.294)
 }
 }
 function lighting(near:boolean,gold:boolean){
 sun.color.setHex(gold?0xffb16b:0xffefd7)
 sun.position.set(-240,gold?159:390,270).setLength(530)
 sun.castShadow=near
 catcher.visible=near
 shadows.material.opacity=near?.18:1
 }
 function update(clock:number){
 crew(clock)

 const delivery=Math.floor(clock/ballLength)%plays.length,t=clock%ballLength
 const [receiver,,,travel]=plays[delivery]
 shadows.count=0
 const d=t-release,h=t-impact,B=bowler(t)
 const {pelvis,chest,wrist,phase,gather,follow,leap}=B
 const feet=[],hands=[]
 for(let i=0;i<2;i++){
 const s=2*i-1,cycle=phase+i*pi
 const ankle=v(pelvis.x-.11*s,.095+.43*Math.max(0,-Math.cos(cycle))**2,pelvis.z+.49*Math.sin(cycle))
 const launch=v(-.91-.12*s,.095+leap*(i?.42:.2),pelvis.z+s*.35)
 launch.lerp(v(-.91-.13*s,.095+(i?.46*step(d,-.09,.28):0),i?9.79:8.8),step(d,-.23,-.025))
 const walk=v(pelvis.x-.15*s,.095+.25*Math.max(0,-Math.cos(phase+i*pi+d*10))**2*(1-step(d,.56,1.32)),pelvis.z+s*(.41*Math.cos(d*10)*(1-step(d,.56,1.32))+.15))
 launch.lerp(walk,step(d,.015,.28))
 feet.push(ankle.lerp(launch,gather))
 }
 const left=chest.clone().add(v(.24,-.23+.12*Math.sin(phase),.39*Math.cos(phase)))
 left.lerp(chest.clone().add(v(.24,.48,-.31)),step(d,-.59,-.28))
 left.lerp(chest.clone().add(v(.11,-.51,-.26)),step(d,-.27,-.02))
 left.lerp(chest.clone().add(v(.32,-.46,.38)),step(d,-.05,.35))
 left.lerp(chest.clone().add(v(.31,-.6,-.1)),step(d,.36,1.14))
 const base=bowler(0),cap=B.capture
 const blend=(i:number,key:'feet'|'hands'|'knees'|'elbows',initial:T.Vector3)=>{
 const target=key==='hands'?cap.left:cap[key][i]
 return initial.lerp(B.stride[key][i],B.running)
 .lerp(target.clone().add(pelvis),cap.blend*(key==='feet'?.37*step(Math.abs(d),.04,.17):.81))
 .lerp(B.walkPose[key][i],B.turn).lerp(base.stride[key][i],B.seam)
 }
 for(let i=0;i<2;i++){
 blend(i,'feet',feet[i]);feet[i].y=Math.max(.094,feet[i].y)
 }
 blend(0,'hands',left)
 const brace=step(d,-1.03,-.68)*(1-step(d,-.08,.21))
 left.z-=Math.max(0,left.z-chest.z+.24)*brace
 left.x+=Math.max(0,chest.x+.16-left.x)*brace
 const hints={elbows:[0,1].map(i=>blend(i,'elbows',chest.clone())),knees:[0,1].map(i=>blend(i,'knees',pelvis.clone())),weight:Math.max(B.running,cap.blend,B.turn)}
 hands.push(left,wrist)
 const runYaw=pi+.15*Math.sin(phase)*(1-gather)+.28*follow
 const settleYaw=runYaw+(pi+.15*Math.sin(base.phase)-runYaw)*B.seam
 fast.frame(pelvis,chest,settleYaw+(B.yaw-settleYaw)*B.recovery,pi-.47*step(h,.04,.68)*(1-B.seam)+(B.yaw-pi)*B.recovery,.04+.11*follow*(1-B.seam),feet,hands,gather>.91&&B.turn<.1,hints)
 cast(pelvis,chest,feet,hands)
 const stride=step(h,-.41,-.025)*(1-step(h,1.5,2.6)),finish=step(h,.02,.42)*(1-step(h,1.6,2.6))
 const {direction,grip}=bat(t,delivery)
 const arc=plays[delivery][4]
 const rehearsal=step(h,3.1,4.24)*(1-step(h,4.5,5.36))
 const settle=(1-stride)*(1-finish)*Math.sin(2*pi*10*t/ballLength)*.011
 const hip=v(.46+.45*settle,.865-.091*stride+.105*finish+settle,-9.31+.115*stride)
 const torso=hip.clone().add(v(-.12+.12*finish-.025*rehearsal,.5+settle*.35,.046+.136*stride+settle+.052*rehearsal))
 const shoes=[v(.43,.094,-9.55),v(.5-(.1+.12*arc)*stride,.094+.127*Math.sin(pi*stride),-9.05+.36*stride)]
 const gloves=[grip.clone().addScaledVector(direction,.056),grip.clone().addScaledVector(direction,-.056)]
 const stroke=tracked(delivery%2?'cut':'drive',h)
 const absolute=(pt:T.Vector3)=>pt.clone().add(hip)
 torso.lerp(absolute(stroke.chest),stroke.blend*.45)
 const count=runs[delivery],elapsed=t-4.15
 const running=count>0&&elapsed>0&&elapsed<4*count
 const flip=(runs.slice(0,delivery).reduce((a,b)=>a+b,0)+(elapsed>=4*count?count:0))%2
 const batters=flip?[support[0],striker]:[striker,support[0]]
 const bats=flip?[spare,blade]:[blade,spare]
 const strikeYaw=-1.28+.37*stride+(.58+.37*arc)*finish-.19*rehearsal
 if(!running){
 batters[0].frame(hip,torso,strikeYaw,.04+arc*1.21*finish,.15+.27*stride-.51*finish+.14*rehearsal,shoes,gloves,false,{elbows:stroke.elbows.map(absolute),knees:stroke.knees.map(absolute),weight:.47*stroke.blend})
 bats[0](grip,direction);cast(hip,torso,shoes,gloves);shadow(grip,grip.clone().addScaledVector(direction,.72),.11)
 }
 const ballPos=ballAt(t,delivery)
 const caught=returnTime(delivery)
 const hold=1-step(t,release-.14,release)+step(t,caught,caught+.23)
 ballPos.lerp(fast.gripPoint(),hold)
 ball.position.copy(ballPos);ball.rotation.set(t*39,t*16,.3)
 ball.visible=true
 if(ball.visible)shadow(ballPos,ballPos,.12)
 for(const [i,[x,z]] of field.entries()){
 const response=step(h,.09+i*.023,.65+i*.031)*(1-step(t,8.3,10.3))
 const walk=step(h,.13+i*.04,1.75)*(1-step(h,2.6,4.1))
 const baseAngle=Math.atan2(-x,-9-z)
 const breath=Math.sin(2*pi*t*(6+Math.floor(i/3))/ballLength+i*2.3)
 const deep=i===5&&delivery===0
 const pursuit=deep?step(h,.14,travel-.14)*(1-step(h,travel+1.12,travel+4.6)):0
 const chasing=(i===4||i===5)&&i!==receiver
 const angle=chasing?T.MathUtils.lerp(baseAngle,h>2.6?Math.atan2(1,.6)-pi:Math.atan2(1,.6),Math.sin(pi*walk)):baseAngle
 const drift=chasing?walk*3.1:0
 const ready=step(d,-.9,.1)*(1-step(h,.05,.4))
 const lateral=(i===7?-.21:Math.sin(i*3.14+.8)*.09)*ready
 const pickup=i===receiver?step(h,travel-.46,travel)*(1-step(h,travel,travel+.53)):0
 const bend=(i>10?.01:i===7?.26:i===0?.045:.13)*(1-step(h,.15,.73)+step(t,12.4,14.7))+.21*pickup
 const p=v(x+drift+lateral,.94-bend+.012*Math.sin(t*3+i)-ready*.028,z+drift*.6)
 const normal=v(Math.sin(angle),0,Math.cos(angle)),side=v(normal.z,0,-normal.x)
 if(i===5){
 p.x-=7*(1-pursuit);p.z-=4*(1-pursuit)
 p.x+=.32*pursuit;p.z+=.24*pursuit
 }
 const top=p.clone().add(v(0,.53-bend*.46,0)).addScaledVector(normal,bend*1.4)
 const feet=[],hands=[]
 for(const s of [-1,1]){
 const stride=chasing?Math.sin(walk*15)*s*Math.sin(Math.PI*walk):0
 const foot=p.clone().add(v(-lateral,0,0)).addScaledVector(side,s*(.18+bend*.49)).add(v(.29*stride,0,.18*stride))
 foot.y=.094+(chasing?.18*Math.max(0,-s*Math.cos(walk*15))*Math.sin(pi*walk):0)
 feet.push(foot)
 hands.push(top.clone().addScaledVector(side,s*(i===7?.063:.28)).addScaledVector(normal,.18+bend+.11*stride+.018*s*breath).add(v(0,-.56+bend*.26,0)))
 }
 // Match the covering fielders’ steps to the displacement of the chase.
 if(chasing){
 const returning=h>2.6
 const weight=Math.sin(pi*walk)
 const pose=gait(p,Math.atan2(1,.6)+(returning?pi:0),1.32*(returning?2-walk:walk))
 for(let j=0;j<2;j++){
 feet[j].lerp(pose.feet[j],weight)
 hands[j].lerp(pose.hands[j],weight)
 }
 top.lerp(pose.chest,weight)
 p.lerp(pose.hip,weight)
 }
 if(deep){
 const out=h<travel+1.12,angle=Math.atan2(7,4)+(out?0:pi)
 const pose=gait(p,angle,2.6*pursuit)
 const weight=Math.sin(pi*pursuit)
 for(let j=0;j<2;j++){
 feet[j].lerp(pose.feet[j],weight)
 hands[j].lerp(pose.hands[j],weight)
 }
 top.lerp(pose.chest,weight)
 p.lerp(pose.hip,weight)
 }
 if(i===receiver){
 const fielding=step(h,travel-.42,travel)*(1-step(h,travel+.57,travel+1.04))
 const reach=v(x,.82,z).lerp(v(x+.17,1.69,z-.13),step(h,travel,travel+.57))
 hands[1].lerp(reach,fielding)
 hands[0].lerp(reach.clone().add(v(-.09,0,0)),pickup)
 }
 if(i===11)hands[0].addScaledVector(normal,.36*response).y+=.42*response
 if(!i){
 const down=v(.19,-.98,.06).normalize()
 if(!running)bats[1](hands[0],down)
 else{
 const phase=elapsed/4,leg=Math.min(1,phase),back=Math.max(0,phase-1)
 const progress=step(leg,0,1)-step(back,0,1)
 const weight=step(elapsed,0,.48)*(1-step(elapsed,count*4-.48,count*4))
 for(const j of [0,1]){
 const role=elapsed<2?j:(j+count)%2
 const u=j?1-progress:progress
 const root=v(.46+1.26*u,0,-9.31+19.91*u)
 root.x+=(j?1.05:-.64)*Math.sin(pi*u)
 const yaw=-pi*(j+(j?-1:1)*step(phase,.94,1.06))
 const pose=gait(root,yaw,5.8*(step(leg,0,1)+step(back,0,1)))
 const mix=(a:T.Vector3,b:T.Vector3)=>a.clone().lerp(b,weight)
 const pair=(a:T.Vector3[],b:T.Vector3[])=>a.map((q,k)=>mix(q,b[k]))
 const hips=mix(role?p:hip,pose.hip),body=mix(role?top:torso,pose.chest)
 const boots=pair(role?feet:shoes,pose.feet),mitts=pair(role?hands:gloves,pose.hands)
 const heading=T.MathUtils.lerp(role?angle:strikeYaw,yaw,weight)
 batters[j].frame(hips,body,heading,T.MathUtils.lerp(role?angle:.04,yaw,weight),.14,boots,mitts,false,{...pose,weight})
 bats[j](mix(role?hands[0]:grip,pose.hands[0]),mix(role?down:direction,v(-.25*Math.cos(yaw),-.44,-.86*Math.cos(yaw))).normalize())
 cast(hips,body,boots,mitts)
 }
 continue
 }
 }
 if(i===7){
 const catchPose=keeper(h),w=catchPose.weight
 const world=(q:T.Vector3)=>q.clone().add(p)
 top.lerp(world(catchPose.chest),w*.74)
 for(let j=0;j<2;j++)hands[j].lerp(world(catchPose.hands[j]),w*.89)
 support[i].frame(p,top,angle,angle,.19,feet,hands,false,{weight:w*.68,knees:catchPose.knees.map(world),elbows:catchPose.elbows.map(world)})
 cast(p,top,feet,hands)
 continue
 }
 const chaseYaw=deep?(h<travel+1.12?3.44:.29)*Math.sin(pi*pursuit)**2:0
 const track=Math.atan2(ballPos.x-p.x,ballPos.z-p.z)-angle-chaseYaw
 const turn=Math.atan2(Math.sin(track),Math.cos(track))
 ;(i?support[i]:batters[1]).frame(p,top,angle+chaseYaw+.07*response,angle+chaseYaw+Math.min(.85,Math.max(-.85,turn))*response+.02*breath,.13-.17*response+.012*breath,feet,hands)
 cast(p,top,feet,hands)
 }
 // At release the ball is still beside his head. Keep his eyes on
 // the striker until the delivery has travelled down the wicket.
 fast.perform(clock,v(.2,1,-9.31).lerp(ballPos,step(d,.16,.42)*(1-step(t,caught-.8,caught))))
 striker.perform(clock,ballPos,striker===batters[0])
 for(const player of support)player.perform(clock,ballPos,player===batters[0])
 shadows.instanceMatrix.needsUpdate=true
 }
 return {stage,update,lighting,trace}
}
