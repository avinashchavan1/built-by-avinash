import {skinLight} from '../materials/portrait'
import * as T from 'three'
import anatomy from '../../athletic.json'

const V=T.Vector3
type Segment={a:T.Vector3,b:T.Vector3,front?:T.Vector3}
const up=new V(0,1,0)
function bind({a,b,front}:Segment){
 const direction=b.clone().sub(a),len=direction.length()
 direction.normalize()
 const side=front&&direction.clone().cross(front).normalize()
 const rot=side?new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side,direction,side.clone().cross(direction))):new T.Quaternion().setFromUnitVectors(up,direction)
 return new T.Matrix4().compose(a,rot,new V(1,len,1)).invert()
}
const rest:Segment[]=[{a:new V(0,.1,0),b:new V(0,.62,0)}]
for(const s of [-1,1]){
 const hip=new V(s*.113,.095,-.008),knee=new V(s*.157,-.342,.028),ankle=new V(s*.201,-.785,.017)
 const shoulder=new V(s*.194,.574,.019),elbow=new V(s*.366,.377,.017),wrist=new V(s*.503,.247,.21)
 rest.push({a:hip,b:knee,front:new V(0,0,1)},{a:knee,b:ankle,front:new V(0,0,1)},{a:shoulder,b:elbow,front:new V(s*.32,0,1)},{a:elbow,b:wrist,front:new V(s*.32,0,1)})
}
const inverses=rest.map(bind)
// Preserve the bind-pose roll between adjacent limb segments. This avoids
// collapsing the elbow when the forearm points along the torso normal.
const relative=[3,7].map(i=>{
 const q=(n:number)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(inverses[n]))
 return q(i).invert().multiply(q(i+1))
})
export function alignForearm(i:number,upper:T.Group,lower:T.Group){
 const goal=up.clone().applyQuaternion(lower.quaternion)
 const base=upper.quaternion.clone().multiply(relative[i])
 lower.quaternion.setFromUnitVectors(up.clone().applyQuaternion(base),goal).multiply(base)
}
const cached=new Map<string,T.BufferGeometry>()
function surface(part:'leg'|'arm',gloves:boolean){
 const key=part+gloves
 if(cached.has(key))return cached.get(key)!
 const {p,f}=anatomy[part],positions=[],joints=[],weights=[],colors=[],uv=[],indices=[]
 const curl:number[]=[]
 const arm=part==='arm',hidden=new Set<number>()
 for(let i=0;i<p.length;i+=3){
 const v=new V(p[i],p[i+1],p[i+2]),k=(v.x<0?1:5)+(arm?2:0)
 const {a,b}=rest[k],tip=rest[k+1].b
 const axis=b.clone().sub(a).normalize()
 const d=v.clone().sub(b).dot(axis)
 const fore=tip.clone().sub(b),dist=v.clone().sub(b).dot(fore)/fore.lengthSq()
 let lower=arm?T.MathUtils.smoothstep(d+.05*dist,-.052,.045):T.MathUtils.smoothstep(d,-.083,.081)
 const pelvis=arm?0:T.MathUtils.smoothstep(v.y,-.008,.137)
 if(arm&&gloves&&dist>1.03)hidden.add(i/3)
 const center=d<0?a.clone().lerp(b,1+d/a.distanceTo(b)):b.clone().lerp(tip,dist)
 const ripple=Math.sin(v.y*125+v.x*28+v.z*36)
 if(!arm){
 // Thicken the anatomical legs into loose uniform trousers, including
 // creases over the knee and at the ankle. Pin the waist to the torso.
 const radial=v.clone().sub(center);radial.y=0
 const fullness=.009+.003*ripple+.008*T.MathUtils.smoothstep(-v.y,.52,.78)
 v.addScaledVector(radial.normalize(),fullness*(1-pelvis))
 v.z*=1.05
 const cuff=T.MathUtils.smoothstep(-v.y,.716,.79)
 v.z=T.MathUtils.lerp(v.z,T.MathUtils.clamp(v.z,-.037,.059),cuff)
 v.y=Math.max(-.78,v.y)
 }else if(dist<1)v.lerp(center,-.08)
 // Wrap the bowling fingers around the seam in forearm bind space.
 // A continuous bend preserves the width of each digit and the knuckles.
 if(arm&&!gloves){
 const hand=inverses[k+1],local=v.clone().applyMatrix4(hand)
 const length=fore.length(),along=(local.y-1)*length
 const fold=k===7?T.MathUtils.smoothstep(along,.092,.205):0
 const radius=.046,angle=(along-.098)/radius
 if(fold>0){
 const x=local.x-.01-.30*(along-.098)
 local.x=.056-(radius-x)*Math.cos(angle)
 local.y=1+(.098+(radius-x)*Math.sin(angle))/length
 local.z=T.MathUtils.lerp(local.z,-.009,.37*fold)
 local.applyMatrix4(hand.clone().invert()).sub(v).multiplyScalar(Math.min(1,fold*3))
 curl.push(...local.toArray())
 }else curl.push(0,0,0)
 }
 const light=arm?.86+.08*Math.sin(v.y*15):.86+.098*ripple
 colors.push(light,light,light);uv.push(arm?v.x*4:Math.sign(v.x)*(v.x-center.x),arm?v.y*3:v.y)
 positions.push(...v.toArray());joints.push(0,k,k+1,0)
 weights.push(pelvis,(1-pelvis)*(1-lower),(1-pelvis)*lower,0)
 }
 for(let i=0;i<f.length;i+=3)if(!hidden.has(f[i])&&!hidden.has(f[i+1])&&!hidden.has(f[i+2]))indices.push(f[i],f[i+1],f[i+2])
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 if(curl.length){
 geo.morphTargetsRelative=true
 geo.morphAttributes.position=[new T.Float32BufferAttribute(curl,3)]
 }
 geo.computeVertexNormals();cached.set(key,geo)
 return geo
}
export function dress(parent:T.Group,segments:T.Group[],skin:T.MeshStandardMaterial,pants:T.MeshStandardMaterial,gloves:boolean){
 const bones=segments.map(()=>{const b=new T.Bone();b.matrixAutoUpdate=false;parent.add(b);return b})
 let grip:number[]|undefined
 const skeleton=new T.Skeleton(bones,inverses)
 for(const part of ['leg','arm'] as const){
 const mat=(part==='leg'?pants:skin).clone();mat.vertexColors=true
 if(part==='arm')skinLight(mat)
 if(part==='leg'&&pants.color.b>pants.color.r){
 // UVs are measured from the thigh centre in the bind pose so the
 // white side tape follows the skinned trousers as the player turns.
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec2 tailoring;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntailoring=vec2(uv.x,position.z);')
 shader.fragmentShader='varying vec2 tailoring;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float tape=abs(tailoring.y);
 float edge=min(tape,abs(tape-.023));
 float aa=clamp(fwidth(tape)*.52,.0006,.009);
 float stripe=(1.-smoothstep(.006-aa,.006+aa,edge))*smoothstep(.028,.052,tailoring.x);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.915,.95),stripe*.94);
 `)
 }
 }
 const body=new T.SkinnedMesh(surface(part,gloves),mat)
 if(part==="arm")grip=body.morphTargetInfluences
 body.frustumCulled=false;body.bind(skeleton,new T.Matrix4());parent.add(body)
 }
 return (closure:number)=>{
 if(grip)grip[0]=closure
 segments.forEach((o,i)=>{o.updateMatrix();bones[i].matrix.copy(o.matrix);bones[i].matrixWorldNeedsUpdate=true})
 }
}
