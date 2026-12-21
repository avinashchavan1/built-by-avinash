import {retrieve,ropeTime,returnTime} from './boundary'
import {approach,gait,tracked} from './captured'
import {Vector3 as V,MathUtils} from 'three'
const {clamp}=MathUtils
export const release=3.25,bounce=release+.43,impact=bounce+.165,ballLength=15,period=6*ballLength
export const step=(x:number,a:number,b:number)=>MathUtils.smoothstep(x,a,b)
const v=(x:number,y:number,z:number)=>new V(x,y,z)
// Target fielder, pickup point, flight time and follow-through across the body.
export const plays=[
 [5,45,59,retrieve,.32],[3,-23,7,1.27,-.43],[9,6,54,2.24,.06],
 [4,17,5,1.15,.59],[8,-47,13,2.08,-.58],[10,38,-27,1.82,.77]
]
export function bat(t:number,delivery=0){
 const d=t-impact
 const lift=step(d,-.97,-.26),swing=step(d,-.24,0),finish=step(d,0,.39),reset=step(d,1.55,2.65)
 const practice=step(d,3.12,4.24)*(1-step(d,4.48,5.26))
 const guard=step(d,6.02,7.04)*(1-step(d,7.4,8.3))
 const grip=v(.125-.055*practice,.78+.25*practice-.023*guard,-9.28+.19*practice+.07*guard)
 grip.lerp(v(.175,1.04,-9.36),lift).lerp(v(.123,1.04,-8.89),swing).lerp(v(.46,1.58,-8.99),finish).lerp(v(.125,.78,-9.28),reset)
 // A cubic through contact retains angular speed as the blade passes the ball.
 const x=clamp((d+.24)/.24,0,1),u=clamp(d/.39,0,1)
 const angle=-.17-1.67*practice+.14*guard+(-1.74*lift+2.48*swing+2.05*finish+15*(.24*x*x*(x-1)+.39*u*(u-1)**2))*(1-reset)
 const capture=tracked(delivery%2?'cut':'drive',d)
 // Preserve the contact point when retargeting a monocular grip estimate.
 const free=capture.blend*step(Math.abs(d),.04,.23)
 const target=capture.grip.clone().add(v(.46,.84,-9.31))
 grip.lerp(target,.46*free)
 // Hold the blade in front of the helmet through the upward arc.
 const clear=step(d,.055,.18)*(1-step(d,1.65,2.56))
 grip.z+=Math.max(0,-8.57-grip.z)*clear
 grip.y=Math.max(.758,grip.y)
 const direction=v(plays[delivery][4]*finish*(1-reset),-Math.cos(angle),Math.sin(angle)).normalize()
 const point=grip.clone().addScaledVector(direction,.59).add(v(0,.032,.052))
 return {grip,direction,point}
}
function runUp(t:number){
 const d=t-release
 const leap=Math.sin(Math.PI*clamp((d+.54)/.36,0,1))
 const follow=step(d,0,.48)
 const run=Math.min(0,d+.37)
 const z=9.32-6.1*Math.min(d,0)-4.8*(1-Math.exp(-Math.max(0,d)*1.35))
 const phase=run*12.2+Math.PI*.55
 const gather=step(d,-.66,-.24)
 const y=.945+(-.036*Math.cos(phase*2))*(1-gather)+leap*.21-.105*follow+.098*step(d,.6,1.3)
 const pelvis=v(-.91,y,z)
 const lean=.14-.21*gather+.27*step(d,-.18,0)+.47*follow-.56*step(d,.5,1.35)
 const chest=pelvis.clone().add(v(.07*follow,.535*Math.cos(lean),-.535*Math.sin(lean)))
 const armAngle=-.24+2.42*step(d,-.43,-.045)+1.94*step(d,-.066,.066)+2.11*step(d,.066,.32)
 const shoulder=chest.clone().add(v(-.201,0,0))
 const wrist=shoulder.clone().add(v(-.085+.63*follow,-.69*Math.cos(armAngle),.69*Math.sin(armAngle)).normalize().multiplyScalar(.684))
 wrist.lerp(shoulder.clone().add(v(-.07,-.46,-.34*Math.cos(phase))),1-gather)
 wrist.lerp(shoulder.clone().add(v(.19,-.6,-.18)),step(d,.35,1))
 const running=1-step(d,-.95,-.52)
 const stride=approach(gait(pelvis,Math.PI,t*1.86),pelvis,t)
 const capture=tracked('bowling',d)
 pelvis.y+=running*(stride.hip.y-pelvis.y)*.6
 chest.lerp(stride.chest,.82*running)
 wrist.lerp(stride.hands[1],running)
 chest.lerp(capture.chest.clone().add(pelvis),.48*capture.blend*step(Math.abs(d),.04,.25))
 wrist.lerp(capture.right.clone().add(pelvis),.72*capture.blend*step(Math.abs(d),.055,.22))
 // Protect the torso when side-view tracking swaps wrists during the gather.
 const protect=step(d,-1.18,-.79)*(1-step(d,-.26,-.08))
 wrist.x-=Math.max(0,wrist.x-chest.x+.22)*protect
 wrist.z-=Math.max(0,wrist.z-chest.z+.12)*protect
 return {pelvis,chest,wrist,phase,gather,follow,leap,lean,running,stride,capture}
}
// A wide return lane avoids the umpire and the standing batter. Match
// the first running pose at the seam instead of teleporting back to the mark.
const startPose=runUp(0)
export function bowler(t:number){
 const B=runUp(t)
 const turn=step(t,4.85,5.68),turnBack=step(t,13.72,14.84)
 const yaw=pi*(1-turn+turnBack)
 const recovery=turn*(1-step(t,14.57,15))
 const distance=step(t,5.08,14.65)
 const phase=distance*2*pi*12.5
 const hip=v(-.91-1.21*Math.sin(distance*pi)**.65,.94+.03*Math.cos(phase*2),4.52+(startPose.pelvis.z-4.52)*distance)
 const trunk=hip.clone().add(v(Math.sin(yaw)*.06,.525,Math.cos(yaw)*.06))
 const walkPose=gait(hip,yaw,distance*16)
 hip.y=walkPose.hip.y
 trunk.lerp(walkPose.chest,.7)
 const right=trunk.clone().add(v(.24*Math.cos(yaw)+.24*Math.sin(yaw)*Math.cos(phase),-.57,-.24*Math.sin(yaw)+.24*Math.cos(yaw)*Math.cos(phase)))
 right.lerp(walkPose.hands[1],.88)
 const seam=step(t,14.57,15)
 for(const k of ['pelvis','chest','wrist'] as const){
 B[k].lerp(k==='pelvis'?hip:k==='chest'?trunk:right,turn).lerp(startPose[k],seam)
 }
 return {...B,walkPose,yaw,recovery,returnPhase:phase,seam,turn}
}
const pi=Math.PI
export const start=bowler(release).wrist.clone().add(v(0,.053,-.038))
export const end=bat(impact).point
const lengths=[0,-.42,.48,-.24,.69,-.57].map(d=>v(-.12+d*.11,.036,-4.3+d))
function arc(from:V,to:V,t:number,duration:number){
 const u=t/duration
 const p=from.clone().lerp(to,u)
 p.y+=4.905*t*(duration-t)
 return p
}
export function ballAt(t:number,delivery=0){
 if(t<release)return bowler(t).wrist.clone().add(v(0,.053,-.038))
 const ground=lengths[delivery]
 if(t<bounce)return arc(start,ground,t-release,bounce-release)
 if(t<impact)return arc(ground,end,t-bounce,impact-bounce)
 const [,x,z,travel]=plays[delivery]
 const meet=impact+travel
 const pickup=v(x,.82,z),throwPoint=v(x+.17,1.69,z-.13)
 if(t<meet){
 if(delivery===0){
 // Solve for the rope on the ray from the bat to the pickup. Let the
 // horizontal speed fall as the drive skips, then runs over grass.
 const ray=v(x-end.x,0,z-end.z).normalize()
 const b=end.dot(ray),distance=Math.sqrt(b*b+72**2-end.x**2-end.z**2)-b
 const h=t-impact,u=h/ropeTime
 const p=end.clone().addScaledVector(ray,distance*u*(1.38-.38*u))
 const hops=[0,.95,1.48,1.77,1.93,2.02]
 p.y=.036
 for(let i=1;i<hops.length;i++)if(h<=hops[i]){
 p.y+=4.905*(h-hops[i-1])*(hops[i]-h)+(i===1?(end.y-.036)*(1-h/hops[i]):0)
 break
 }
 if(h>ropeTime){
 const progress=step(h,ropeTime,travel)
 const rest=distance+(h-ropeTime)*distance*.62/ropeTime
 p.copy(end).addScaledVector(ray,rest).lerp(pickup,progress)
 p.y=.036+(.82-.036)*step(h,ropeTime+.11,travel)
 }
 // A final skip clears the low rope. Settle at the fielder's feet.
 const skip=(h-ropeTime)/.115
 p.y+=.066*Math.max(0,1-skip*skip)
 return p
 }
 const skip=travel*.78
 const pitch=v(end.x+(x-end.x)*.78,.036,end.z+(z-end.z)*.78)
 return t<impact+skip?arc(end,pitch,t-impact,skip):arc(pitch,pickup,t-impact-skip,travel-skip)
 }
 if(t<meet+.57)return pickup.lerp(throwPoint,step(t,meet,meet+.57))
 const caught=returnTime(delivery)
 const hand=(when:number)=>bowler(when).wrist.clone().add(v(0,.053,-.038))
 if(t<caught)return arc(throwPoint,hand(caught),t-meet-.57,caught-meet-.57)
 return hand(t)
}
