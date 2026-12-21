import {returnTime} from '../practice/boundary'
import * as T from 'three'
import {ballAt,ballLength,release,impact,plays,step} from '../practice/delivery'

export const leather={Red:0xe41022,Pink:0xff3282,White:0xfffdf4}
export function ballTracking(stage:T.Scene,ball:T.Mesh<T.SphereGeometry,T.MeshStandardMaterial>){
 const count=18,geo=new T.BufferGeometry(),index:number[]=[],alpha=[]
 const position=new T.BufferAttribute(new Float32Array(count*6),3)
 for(let i=0;i<count;i++){
 const j=2*i,a=(1-i/(count-1))**1.3
 alpha.push(a,a)
 if(i)index.push(j-2,j-1,j,j,j-1,j+1)
 }
 geo.setIndex(index);geo.setAttribute('position',position)
 geo.setAttribute('weight',new T.Float32BufferAttribute(alpha,1))
 const tint=new T.Color()
 const ribbon=new T.Mesh(geo,new T.ShaderMaterial({
 uniforms:{tint:{value:tint}},transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`attribute float weight;varying float fade;
 void main(){fade=weight;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 tint;varying float fade;
 void main(){
 gl_FragColor=vec4(mix(vec3(1.),tint,fade*.72),.48*fade);
 #include <colorspace_fragment>
 }`
 }))
 ribbon.frustumCulled=false;stage.add(ribbon)
 const ray=new T.Vector3(),side=ray.clone(),last=ray.clone()
 return (cam:T.PerspectiveCamera,clock:number)=>{
 const t=clock%ballLength,d=Math.floor(clock/ballLength)%plays.length
 const colour=leather[(cam.userData.leather||'Red') as keyof typeof leather]
 ball.material.color.setHex(colour)

 tint.copy(ball.material.color)
 const distance=cam.position.distanceTo(ball.position)
 const pickup=impact+plays[d][3]
 const start=t<pickup?release:pickup+.57,end=t<pickup?pickup:returnTime(d)
 const flying=step(t,start,start+.047)*(1-step(t,end-.09,end))
 const aid=cam.userData.assist!==false&&!cam.userData.picking
 // Tracking affects only the ribbon. The ball always has its model radius.
 ribbon.visible=aid&&flying>0&&distance<180
 if(!ribbon.visible)return
 last.copy(ball.position)
 for(let i=0;i<count;i++){
 const f=i/(count-1)
 const p=ballAt(Math.max(start,t-(.001+.06*f)),d)
 ray.subVectors(cam.position,p)
 side.subVectors(p,last).cross(ray).normalize().multiplyScalar(.012*flying*(1-.93*f))
 position.setXYZ(i*2,p.x+side.x,p.y+side.y,p.z+side.z)
 position.setXYZ(i*2+1,p.x-side.x,p.y-side.y,p.z-side.z)
 last.copy(p)
 }
 position.needsUpdate=true
 }
}
