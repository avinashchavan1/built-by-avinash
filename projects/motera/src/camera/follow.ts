import {MathUtils,PerspectiveCamera,Vector3} from 'three'
import {ballAt,ballLength,bowler,impact,plays,release,step} from '../practice/delivery'
import {returnTime} from '../practice/boundary'

const mix=MathUtils.lerp
export function replaySpeed(t:number){
 const delivery=step(t,release-.51,release-.045)*(1-step(t,impact+.25,impact+.8))
 const strike=step(t,impact-.24,impact-.055)*(1-step(t,impact+.045,impact+.24))
 return mix(mix(1,.42,delivery),.085,strike)
}

// Use the same clock for the lens, skeletons and the traced seam. No
// accumulated easing state, so a seek lands on the same frame as playback.
export function followCamera(cam:PerspectiveCamera,clock:number,weight:number,aspect:number){
 const t=clock%ballLength,i=Math.floor(clock/ballLength)%plays.length
 const h=t-impact,meet=impact+plays[i][3],caught=returnTime(i)
 const flight=step(t,release-.43,release+.1)*(1-step(t,caught-.1,caught+.53))
 const strike=step(h,-.39,-.04)*(1-step(h,.06,.66))
 const chase=step(h,.01,.82)*(1-step(t,meet+.5,caught-.3))
 const back=step(t,meet+.32,meet+1)*(1-step(t,caught-.64,caught+.32))
 const wide=step(t,release-.69,release)*(1-step(h,-.35,-.035))
 const run=bowler(t).chest
 const ball=ballAt(t,i)
 const centre=run.clone().lerp(ball,flight)
 // Smooth the camera carriage across changes of direction at the blade,
 // the first skip and the return throw. The aim stays locked to the ball.
 const rail=new Vector3()
 const span=.045+.08*chase
 for(let j=-3;j<=3;j++){
 const when=MathUtils.clamp(t+j*span/3,release,caught)
 rail.addScaledVector(ballAt(when,i),(4-Math.abs(j))/16)
 }
 rail.lerp(run,1-flight)
 const cut=plays[i][1]<0
 const field=step(t,meet-1,meet-.27)*(1-step(t,meet+.47,meet+.98))
 const offset=new Vector3(-3.65,1.04,-2.6)
 offset.lerp(new Vector3(-5.1,1.95,3.2),step(t,release-.95,release+.21))
 offset.lerp(new Vector3(-2.84,1.05,2.17),strike)
 offset.lerp(new Vector3(cut?-2.5:-5.2,2.25,cut?-5.7:-3.65),chase)
 offset.lerp(new Vector3(-7.2,4.3,-2.4),back)
 offset.lerp(new Vector3(-3.65,1.04,-2.6),step(t,caught-.52,caught+.54))
 const eye=rail.add(offset)
 eye.y+=Math.sin(weight*Math.PI)*5
 centre.y+=mix(-.28,.14,flight)+strike*.18+.53*field
 centre.z-=wide*.63
 const lens=new PerspectiveCamera()
 lens.position.copy(eye);lens.lookAt(centre)
 cam.position.lerp(eye,weight);cam.quaternion.slerp(lens.quaternion,weight)
 cam.fov=mix(cam.fov,(34+wide*6+strike*5-6*chase+9*field)*Math.max(1,1.02/aspect),weight)
}

// A spectator's lens can rotate and change focal length, never leave the seat.
// Sample both sides of the current time to soften abrupt changes at the
// bounce, bat and catches without introducing lag or state after seeking.
export function seatLens(cam:PerspectiveCamera,clock:number,weight:number,aspect:number){
 const t=clock%ballLength,i=Math.floor(clock/ballLength)%plays.length
 const caught=returnTime(i)
 const aim=new Vector3()
 for(let j=-3;j<=3;j++){
 const tick=MathUtils.clamp(t+j*.014,0,ballLength)
 const moving=step(tick,release-.48,release)*(1-step(tick,caught,caught+.45))
 const point=ballAt(tick,i)
 if(moving<1)point.lerp(bowler(tick).chest,1-moving)
 aim.addScaledVector(point,(4-Math.abs(j))/16)
 }
 const field=step(t,release-.8,release)*(1-step(t,caught,caught+.64))
 const feet=step(t,impact-.18,impact)*(1-step(t,impact,impact+.28))
 aim.y+=mix(-.25,.24,field)+feet*.12
 const angle=cam.quaternion.clone()
 cam.lookAt(aim)
 cam.quaternion.slerp(angle,1-step(weight,0,.83))
 // Frame about five metres vertically during flight. Ease wider while
 // the bowler is walking back, and preserve room on portrait screens.
 const span=mix(8.8,5.2,field)*Math.max(1,.67/aspect)
 const focal=2*Math.tan(cam.fov*Math.PI/360)*cam.position.distanceTo(aim)/span
 cam.zoom=Math.exp(mix(Math.log(cam.zoom),Math.log(Math.max(1,focal)),step(weight,.12,1)))
}
