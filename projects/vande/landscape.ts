import {vegetation} from './vegetation'
import * as T from 'three'
import {routeLength} from './layout'
const {smoothstep}=T.MathUtils
const V=T.Vector3
// All distances in metres along the two sides of the right of way.
export function landscape(scene:T.Scene){
 const land=new T.Group();scene.add(land)
 let seed=13231
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const box=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,1),round=new T.CylinderGeometry(1,1,1,10)
 const solid=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial()
 const soil=new Uint8Array(256*256*4)
 for(let i=0;i<soil.length;i+=4){
  const value=140+rand()*92+18*Math.sin((i/4%256)*.39)+11*Math.sin(Math.floor(i/1024)*.123)
  soil.set([value,value,value,255],i)
 }
 const grain=new T.DataTexture(soil,256,256)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(1,7)
 grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true
 const crop=new T.MeshLambertMaterial({map:grain})
 const lamps:T.InstancedMesh[]=[],platformSide:T.InstancedMesh[]=[]
 const template=new T.Object3D()
 const cells=new Map<string,{geo:T.BufferGeometry,mat:T.Material,list:[T.Matrix4,T.Color][]}>()
 function part(x:number,y:number,z:number,w:number,h:number,d:number,color:number,g:T.BufferGeometry=box,angle=0,mat:T.Material=solid){
  const id=g.uuid+mat.uuid+Math.floor(x/40)+":"+Math.sign(z)
  if(!cells.has(id))cells.set(id,{geo:g,mat,list:[]})
  template.position.set(-x,y,z);template.scale.set(w,h,d);template.rotation.set(0,angle,0);template.updateMatrix()
  cells.get(id)!.list.push([template.matrix.clone(),new T.Color(color).multiplyScalar(.78+rand()*.29)])
 }
 const trees=[vegetation('canopy',63),vegetation('canopy',988),vegetation('palm',418)]
 const grass=vegetation('grass',82)
 const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Keep the back of each folded leaf translucent in direct light.
 foliage.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight += 0.33 * diffuseColor.rgb * max(hemisphereLights[0].skyColor, directionalLights[0].color);\n#include <opaque_fragment>')
 }
 const stone=new T.MeshLambertMaterial({map:grain})
 function tree(x:number,z:number,h:number){
  const palm=rand()<.23
  const w=h*(palm?.94:.78+rand()*.51)
  part(x,-1.15,z,w,h*(palm?1.52:1),w,rand()<.48?0xe4eda9:0xa9c5b7,trees[palm?2:rand()<.5?1:0],rand()*6.28,foliage)
 }
 function house(x:number,z:number,n:number){
  const h=3*n,w=5+rand()*4,d=5.9,s=Math.sign(z)
  const face=z-s*d/2,c=[0xd29872,0xd1c9bb,0xdaad74,0x82a5a3,0xa89387,0xcdc3a1][Math.floor(rand()*6)]
  part(x,h/2-1.13,z,w,h+.26,d,c,box,0,stone)
  // Deep parapets, inset stairwell, rooftop storage and drain risers.
  part(x+w*.27,h-.13,z,2.12,1.62,2.5,0xbfb5a1)
  part(x+w*.27,h+.71,z,2.33,.14,2.72,0x776f66)
  for(const e of [-1,1]){
   part(x+e*(w*.5-.16),h/2-.97,face-s*.13,.115,h,.115,0x938572,round)
   part(x+e*(w*.5-.15),h-.55,z,.25,.64,d,c)
   for(let j=0;j<n;j++){
    const y=j*3+.57
    for(let i=-1;i<=1;i++){
     const a=z+i*1.84
     part(x+e*w*.5,y,a,.05,1.41,1.08,0x263a44)
     part(x+e*(w*.5+.12),y+.77,a,.43,.102,1.26,0xd6c7ad)
     part(x+e*(w*.5+.045),y,a,.04,1.41,.05,0x928879)
    }
   }
  }
  part(x,h-.92,z,w+.39,.23,d+.46,0xe3ddd1)
  part(x,h-.56,face,w,.56,.18,c)
  part(x-1.14,h-.18,z,.72,1.51,.72,0x22292b,round)
  for(let i=0;i<5;i++)part(x-1.14,h-.69+i*.28,z,.745,.055,.745,0x343838,round)
  if(n===1){
   part(x+.12,-.17,face-s*.06,.93,1.96,.12,0x403329)
   part(x,-1.08,face-s*.6,2.52,.18,1.25,0x908678)
  }
  for(let j=0;j<n;j++){
   const y=.44+j*3
   part(x,y-1.28,face,w,.13,.16,0xe9dcc4)
   for(let k=-1;k<2;k++){
    if(n===1&&k===0)continue
    const a=x+k*w*.31
    part(a,y-.74,face-s*.11,1.46,.095,.34,0xb3ad99)
    for(const e of [-1,1])part(a+e*.67,y,face-s*.08,.087,1.53,.19,0xc6bcaa)
    part(a,y+.12,face-s*.103,1.29,.045,.048,0xb3ad99)
    if(k===1&&rand()<.48){
     part(a,y-.99,face-s*.264,.84,.412,.42,0xcdc7b9)
     for(let l=0;l<5;l++)part(a+.16,y-1.125+l*.061,face-s*.48,.39,.025,.021,0x544f49)
    }
    part(a,y,face,1.31,1.52,.15,0x283c46)
    part(a,y+.86,face-s*.18,1.68,.115,.71,0xc9bea5)
    part(a,y,face-s*.088,.046,1.51,.054,0x94968f)
    if(rand()<.38)part(a+.29,y,face-s*.088,.52,1.34,.021,0xffbc61,box,0,lit)
   }
   if(n>2){
    part(x,y-1,face-s*.5,2.7,.15,1.18,0xe4e0d2)
    for(let l=0;l<3;l++)part(x,y-.72+l*.29,face-s*1.03,2.66,.045,.04,0x404445)
    for(let a=-5;a<=5;a++)part(x+a*.255,y-.52,face-s*1.03,.032,.85,.04,0x404445)
    if(rand()<.48){
     part(x-.9,y-.78,face-s*.73,.35,.32,.32,0x93503c)
     part(x-.9,y-.53,face-s*.73,.29,.29,.31,0x35582d,leaf)
    }
   }
  }
 }
 for(const side of [-1,1]){
  const near=side===1?8:-6
  for(let j=0;j<29;j++){
   const x=j*20-70
   part(x,-1.38,side*37,20.03,.39,78,0x757149)
   for(let row=0;row<4;row++){
    const z=near+side*(5.1+row*10.2)
    const ochre=rand()<.35
    part(x,-1.173,z,19.99,.078,10.19,ochre?0xba9b44:rand()<.55?0x789545:0x9baf40,box,0,crop)
    part(x,-1.109,z+side*5,20,.14,.21,0x746038)
    for(let k=0;k<15;k++)part(x-9.4+k*1.33,-1.137,z,.25,.049,9.85,ochre?0x978040:0x66763a)
   }
   for(let i=0;i<3;i++)part(x+rand()*22,-4,side*(55+rand()*18),17+rand()*13,8+rand()*7,17,0x526849,leaf)
  }
  for(let x=-44;x<routeLength+60;x+=2.7){
   const town=x<101||x>363
   if(town&&Math.abs(x)%10<2.7)house(x,side*(30+rand()*11),2+Math.floor(rand()*5))
   if((x>60&&x<119||x>351&&x<366)&&x%10<2.7)house(x,side*(15+rand()*6),1+Math.floor(rand()*3))
   if(rand()<.39)tree(x,side*(22+rand()*21),4+rand()*7)
   if(x>62&&x<360&&rand()<.32)tree(x,near+side*(3+rand()*12),3+rand()*5)
   if(x>124&&x<354&&rand()<.048)house(x,side*(24+rand()*5),1)
   if(x<56||x>366)continue
   part(x,-1.15,near+side*1.18,2.83,.35+.58*rand(),2.64,0xf3dd91,grass,.03,foliage)
  }
  // Drainage verge and wire boundary between the embankment and fields.
  for(let x=60;x<360;x+=4){
   const z=near+side*3
   part(x,-.56,z,.093,1.34,.103,0x837d6e)
   for(let n=0;n<3;n++)part(x+2,-.17-n*.32,z,4,.016,.018,0x564733)
   part(x,-1.14,z+side*1.12,4.2,.51+rand()*.43,2.42,0xc6df88,grass,0,foliage)
   if(rand()<.15)tree(x,z+side*rand()*5,3.9+rand()*2)
  }
  for(let x=52;x<372;x+=24){
   const z=1.61+3.31*side
   part(x,2.45,z,.144,7.43,.177,0x5e6061)
   part(x,5.42,z-side*1.45,.095,.106,3.22,0x484e55)
   part(x,5.21,z-side*2.91,.105,.47,.105,0x403d37,round)
   part(x,.78,z,.215,.38,.2,0xe8b032)
   part(x,5.91,z,24,.024,.025,0x282e32)
  }
 }
 // Rails ahead of the cab continue beyond the station.
 for(const z of [.74,2.48])part(240,-.92,z,580,.14,.076,0x8e8882)
 for(let x=52;x<373;x+=.64)part(x,-1.061,1.61,.215,.142,2.78,0x736f62)
 for(const {geo,mat,list} of cells.values()){
  const group=new T.InstancedMesh(geo,mat,list.length)
  list.forEach(([m,c],i)=>{group.setMatrixAt(i,m);group.setColorAt(i,c)})
  land.add(group)
  if(mat===foliage&&list[0][0].elements[14]>0)platformSide.push(group)
  if(mat===lit)lamps.push(group)
 }
 const skyUniforms={top:{value:new T.Color()},rim:{value:new T.Color()},phase:{value:0},dark:{value:0}}
 const sky=new T.Mesh(new T.SphereGeometry(96,40,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:skyUniforms,
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}',
  fragmentShader:`varying vec3 v; uniform vec3 top,rim;uniform float phase,dark;
  float hash(vec2 p){return fract(sin(dot(p,vec2(21.31,72.07)))*43358.3);}
  float noise(vec2 p){vec2 f=fract(p),a=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
  void main(){vec3 d=normalize(v);float y=max(d.y,0.);
   vec2 q=vec2(d.x, d.y*3.)*4.+vec2(.18*phase,0.);
   float cloud=noise(q)*.6+noise(q*2.6)*.28+noise(q*7.)*.12;
   vec3 c=mix(rim,top,smoothstep(.01,.58,y+.16*(cloud-.45)));
   float a=distance(d,normalize(vec3(.05,.19-.17*sin(phase),1.)));
   c+=vec3(1.,.67,.38)*(3.*(1.-smoothstep(.024,.03,a))+.33*exp(-a*8.))*(1.-dark);
   c+=.12*(1.-dark)*smoothstep(.39,.8,cloud);
   c+=dark*.72*step(.998,hash(floor(d.xy*360.)))*smoothstep(.07,.25,y);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }))
 scene.add(sky)
 const day=new T.Color(0x699ed0),skyline=new T.Color(0xffebbc),sunset=new T.Color(0xfe8246),deep=new T.Color(0x09112c)
 return (t:number,d:number,cam:T.Camera)=>{
  const dark=smoothstep(t,16.55,19.15)*(1-smoothstep(t,19.72,21.33))
  const glow=smoothstep(t,14.78,16.76)*(1-smoothstep(t,20.73,21.88))
  skyUniforms.top.value.copy(day).lerp(new T.Color(0x675082),glow).lerp(deep,dark)
  skyUniforms.rim.value.copy(skyline).lerp(sunset,glow).lerp(new T.Color(0x17284b),dark)
  skyUniforms.dark.value=dark;skyUniforms.phase.value=(t-15)*.81
  sky.position.copy(cam.position);sky.visible=t>2.8
  land.position.x=d;land.visible=t> -4.7
  for(const group of platformSide)group.visible=t<3.6||t>6.2&&t<24.85||t>28.65
  lit.color.setScalar(smoothstep(glow,.15,.56));lamps.forEach(l=>l.visible=glow>.15)
  return {dark,glow}
 }
}
