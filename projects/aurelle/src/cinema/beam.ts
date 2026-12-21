import * as T from 'three'
import {screenWidth,screenHeight,screenY,screenZ} from '../booking/layout'
import {paint} from '../materials/art'

export function projectorBeam(frame:T.Texture, tint:T.Color){
 const group=new T.Group()
 const lens=new T.Vector3(0,6.65,-.33),end=new T.Vector3(0,screenY,screenZ+.025)
 const aperture=.075, extent=new T.Vector2(screenWidth/2,screenHeight/2)
 const vertices:number[]=[],faces:number[]=[0,1,2,0,2,3,4,6,5,4,7,6]
 for(const p of [lens,end]){
  const w=p===lens?aperture:extent.x,h=p===lens?aperture:extent.y
  for(const [x,y] of [[-w,-h],[w,-h],[w,h],[-w,h]])vertices.push(x,y+p.y,p.z)
 }
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  faces.push(i,i+4,j+4,i,j+4,j)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(faces)
 const time={value:0}
 const params={transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}
 const material=new T.ShaderMaterial({...params,side:T.BackSide,
 uniforms:{frame:{value:frame},lens:{value:lens},endPoint:{value:end},extent:{value:extent},opening:{value:aperture}},
 vertexShader:`varying vec3 exitPoint;
 void main(){exitPoint=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec3 exitPoint;
 uniform sampler2D frame;
 uniform vec3 lens,endPoint;
 uniform vec2 extent;
 uniform float opening;
 float depthAt(vec3 p){return (p.z-lens.z)/(endPoint.z-lens.z);}
 vec2 offsetAt(vec3 p,float t){return p.xy-mix(lens.xy,endPoint.xy,t);}
 vec2 radiusAt(float t){return mix(vec2(opening),extent,t);}
 vec4 planes(vec3 p,float t){
  vec2 r=radiusAt(t),q=offsetAt(p,t);
  return vec4(r-q,r+q);
 }
 void main(){
  // Clip the camera ray to the six faces of the projection volume.
  float a=depthAt(cameraPosition), b=depthAt(exitPoint);
  vec4 f=planes(cameraPosition,a),g=max(planes(exitPoint,b),vec4(0.));
  vec4 k=max(-f,vec4(0.))/max(g-f,vec4(.000001));
  float enter=max(max(k.x,k.y),max(k.z,k.w));
  if(a<0.) enter=max(enter,-a/max(b-a,.000001));
  if(a>1.) enter=max(enter,(a-1.)/max(a-b,.000001));
  vec3 start=mix(cameraPosition,exitPoint,clamp(enter,0.,1.));
  float t0=depthAt(start);
  float d0=.14+t0,d1=.14+b;
  vec3 light=vec3(0.);
  // Integrate in inverse depth to resolve the narrow end near the lens.
  for(int i=0;i<12;i++){
   float u=(float(i)+.5)/12.;
   float s=u*d0/mix(d1,d0,u);
   float t=mix(t0,b,s);
   vec2 q=offsetAt(mix(start,exitPoint,s),t)/radiusAt(t);
   float edge=1.-smoothstep(.76,1.,max(abs(q.x),abs(q.y)));
   vec3 film=texture2D(frame,.5+.5*q).rgb;
   light+=edge*(.15+film*.86);
  }
  float scatter=1.-exp(-.009*distance(start,exitPoint)/(d0*d1));
  float fade=1.-smoothstep(.84,1.,b);
  gl_FragColor=vec4(light*vec3(.77,.89,1.)*(scatter*fade/12.),1.);
 }`})
 const cone=new T.Mesh(geo,material);cone.name='Projection volume';cone.raycast=()=>{}
 group.add(cone)
 const flare=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#f5fcff');g.addColorStop(.075,'#bfddff9a');g.addColorStop(.35,'#81b9ff26');g.addColorStop(1,'#5183ff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const glow=new T.Sprite(new T.SpriteMaterial({...params,map:flare}))
 glow.position.copy(lens);glow.scale.setScalar(2.35);group.add(glow)
 const points:number[]=[]
 let seed=4861
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<760;i++){
  const t=.05+.86*Math.sqrt(random())
  points.push((random()-.5)*1.86*extent.x*t,T.MathUtils.lerp(lens.y,end.y,t)+(random()-.5)*1.7*extent.y*t,T.MathUtils.lerp(lens.z,end.z,t))
 }
 const dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.Float32BufferAttribute(points,3))
 group.add(new T.Points(dust,new T.ShaderMaterial({...params,uniforms:{time,tint:{value:tint}},
 vertexShader:`uniform float time;
 varying float alpha;
 void main(){
  vec3 p=position;
  float phi=p.x*13.+p.z*7.;
  p.xy+=vec2(.11*sin(phi+time*.24),.09*cos(phi+time*.38));
  vec4 eye=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=clamp(26./max(.1,-eye.z),1.4,4.);
  alpha=(.24+.15*sin(phi+time*.83))*smoothstep(1.,5.,-eye.z);
 }`,
 fragmentShader:`uniform vec3 tint;
 varying float alpha;
 void main(){gl_FragColor=vec4(vec3(.42,.49,.58)+.3*tint,alpha*(1.-smoothstep(0.,.5,length(gl_PointCoord-.5))));}`
 })))
 return {group,time}
}
