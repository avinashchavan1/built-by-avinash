import * as T from 'three'
import {gait} from '../practice/captured'

// One instanced draw for the distant concourse and boundary crew.
export function people(scene:T.Scene){
 const mesh=new T.InstancedMesh(new T.CapsuleGeometry(.5,1,4,8),new T.MeshStandardMaterial(),1024)
 scene.add(mesh);mesh.frustumCulled=false
 const obj=new T.Object3D(),up=new T.Vector3(0,1,0),V=T.Vector3
 const dark='#202737',skin='#995e40'
 function part(a:T.Vector3,b:T.Vector3,width:number,color:string){
 obj.position.copy(a).lerp(b,.5)
 obj.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
 obj.scale.set(width,Math.max(.01,a.distanceTo(b)*.61),width*.84)
 obj.updateMatrix()
 mesh.setColorAt(mesh.count,new T.Color(color))
 mesh.setMatrixAt(mesh.count++,obj.matrix)
 }
 return (time:number)=>{
 mesh.count=0
 for(let i=0;i<44;i++){
 const phase=i*2.4+time*Math.PI/45
 const inside=i<16,guard=i>=16&&i<20,photo=inside&&i%3===0
 const walking=!inside&&!guard
 const x=inside?74*Math.sin(phase-time*Math.PI/45):(i%2?1:-1)*(guard?3+(i%4)*2:10+i%11*3)
 const z=inside?74*Math.cos(i*2.4):guard?159:183+19*Math.sin(phase)
 const y=inside?0:10
 const yaw=inside?Math.atan2(-x,-z):guard?0:Math.PI*(1-Math.tanh(Math.cos(phase)*10))*.5
 const facing=new V(Math.sin(yaw),0,Math.cos(yaw)),side=new V(facing.z,0,-facing.x)
 const at=(h:number,l=0,d=0)=>new V(x,y+h,z).addScaledVector(side,l).addScaledVector(facing,d)
 const step=walking?gait(at(0),yaw,z*.73,true):null
 const color=photo?'#e6dfcc':guard?'#d9ee43':inside?'#338c82':['#0d68be','#ef743c','#ede6df','#4171a7'][i%4]
 const hip=step?step.hip.add(new V(0,y,0)):at(.94)
 const neck=hip.clone().add(new V(0,.55,0))
 part(hip,neck,.386,color)
 part(at(1.52),at(1.78),.195,skin);part(at(1.71),at(1.82),.222,dark)
 for(const j of [0,1]){
 const s=j*2-1
 const foot=step?step.feet[j].add(new V(0,y,0)):at(.08,s*.15)
 const knee=step?step.knees[j].add(new V(0,y,0)):at(.49,s*.13,.05)
 part(hip.clone().addScaledVector(side,s*.09),knee,.156,dark);part(knee,foot,.116,dark)
 part(foot,foot.clone().addScaledVector(facing,.15),.126,dark)
 const hand=step?step.hands[j].add(new V(0,y,0)):photo?at(1.57,s*.09,.23):at(.88,s*.24,.1)
 const elbow=step?step.elbows[j].add(new V(0,y,0)):at(1.19,s*.28,photo?.16:0)
 part(at(1.42,s*.182),elbow,.117,color);part(elbow,hand,.084,skin)
 }
 if(photo)part(at(1.62,0,.12),at(1.62,0,.51),.17,dark)
 }
 mesh.instanceMatrix.needsUpdate=mesh.instanceColor!.needsUpdate=true
 }
}
