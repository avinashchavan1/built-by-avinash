import {vegetation} from './vegetation'
import * as T from 'three'
import {routeLength} from '../camera/layout'
const {smoothstep}=T.MathUtils
const V=T.Vector3
// All distances in metres along the two sides of the right of way.
export function landscape(scene:T.Scene){
 const land=new T.Group();scene.add(land)
 let seed=13231
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const box=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1,0),leaf=new T.IcosahedronGeometry(1,1),round=new T.CylinderGeometry(1,1,1,10)
 const solid=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial()
 // Four octaves of seamless soil, plaster and crop variation. The
 // coordinates live on the right of way so the grain never follows the eye.
 const soil=new Uint8Array(512*512*4)
 for(let i=0;i<soil.length;i++)soil[i]=rand()*255
 const grain=new T.DataTexture(soil,512,512)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true
 const shadows=document.createElement('canvas');shadows.width=4096;shadows.height=1024
 const ink=shadows.getContext('2d')!
 ink.fillStyle='white';ink.fillRect(0,0,4096,1024)
 ink.scale(4096/640,1024/160);ink.translate(100,80)
 function contact(x:number,z:number,w:number,h:number,strength:number){
  ink.save();ink.translate(x,z);ink.scale(w,h)
  const fade=ink.createRadialGradient(0,0,.08,0,0,1)
  fade.addColorStop(0,'rgba(8,13,25,'+strength+')');fade.addColorStop(1,'rgba(8,13,25,0)')
  ink.fillStyle=fade;ink.fillRect(-1,-1,2,2);ink.restore()
 }
 const shade=new T.CanvasTexture(shadows);shade.flipY=false
 function terrain(wall=false){
  const m=new T.MeshLambertMaterial()
  m.customProgramCacheKey=()=>wall?'limewash':'loam'
  m.onBeforeCompile=shader=>{
   shader.uniforms.noiseMap={value:grain};shader.uniforms.aoField={value:shade}
   shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    site=(instanceMatrix * vec4(position,1.)).xyz;`)
   shader.fragmentShader='varying vec3 site; uniform sampler2D noiseMap,aoField;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 q=${wall?'vec2(site.x+site.z,site.y)':'site.xz'};
    float a=texture2D(noiseMap,q*.0021).r;
    float b=texture2D(noiseMap,q*.012).g;
    float f=texture2D(noiseMap,q*.143).b;
    float grit=texture2D(noiseMap,q*.04).a;
    ${wall?`
     float drip=texture2D(noiseMap,q*vec2(.027,.00064)).r;
     float foot=smoothstep(-1.2,.34,site.y);
     diffuseColor.rgb*= (.59+.41*foot)*(.69+.14*a+.19*drip+.12*b+.15*grit+.09*f);
     diffuseColor.rgb*=.73+.27*smoothstep(.0,.42,mod(2.13-site.y,3.));
    `:`
     float shadow=texture2D(aoField,(vec2(-site.x,site.z)+vec2(100,80))/vec2(640,160)).r;
     float patches=texture2D(noiseMap,q*.00043).r;
     float row=sin(19.*q.x+q.y*2.1+1.7*a);
     diffuseColor.rgb*=shadow*(.19+.42*a+.33*b+.48*grit+.42*f+.09*row);
     diffuseColor.rgb*=mix(vec3(.66,.76,.77),vec3(1.23,1.12,.9),patches);
    `}`)
  }
  return m
 }
 const crop=terrain(),stone=terrain(true)
 const lamps:T.InstancedMesh[]=[],platformSide:T.InstancedMesh[]=[]
 const template=new T.Object3D()
 const cells=new Map<string,{geo:T.BufferGeometry,mat:T.Material,list:[T.Matrix4,T.Color][]}>()
 function part(x:number,y:number,z:number,w:number,h:number,d:number,color:number,g:T.BufferGeometry=box,angle=0,mat:T.Material=solid){
  // The station hall occupies the positive-Z side. Keep its full width
  // clear, including plant canopies, wall caps and the overhead utility run.
  // Part centres use the opposite X sign to the scene.
  if(z>15.2&&z<29&&Math.abs(x-5.65)<5.55+w*.5){rand();return}
  const id=g.uuid+mat.uuid+Math.floor(x/40)+":"+Math.sign(z)
  if(!cells.has(id))cells.set(id,{geo:g,mat,list:[]})
  template.position.set(-x,y,z);template.scale.set(w,h,d);template.rotation.set(0,angle,0);template.updateMatrix()
  cells.get(id)!.list.push([template.matrix.clone(),new T.Color(color).multiplyScalar(.78+rand()*.29)])
 }
 const trees=[vegetation('canopy',63),vegetation('canopy',988),vegetation('palm',418),vegetation('canopy',316),vegetation('canopy',856)]
 const grass=vegetation('grass',82)
 const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 // Keep the back of each folded leaf translucent in direct light.
 foliage.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight += 0.33 * diffuseColor.rgb * max(hemisphereLights[0].skyColor, directionalLights[0].color);\n#include <opaque_fragment>')
 }

 function tree(x:number,z:number,h:number){
  contact(x,z,h*.49,h*.42,.87)
  contact(x+h*.59,z+h*.19,h*.79,h*.53,.84)
  const palm=rand()<.21
  const w=h*(palm?.97:.63+rand()*.81)
  part(x,-1.15,z,w,h*(palm?1.52:1),w,rand()<.48?0xe0d8ae:0x9ebbb4,trees[palm?2:[0,1,3,4][Math.floor(rand()*4)]],rand()*6.28,foliage)
 }
 function house(x:number,z:number,n:number){
  const h=3*n,w=5+rand()*4,d=5.9,s=Math.sign(z)
  contact(x+1,z,w,6.3,.95)
  const face=z-s*d/2,c=[0xbb8e73,0xd1c9bb,0xc1a87d,0x92aaa3,0xada597,0xd1c9b9][Math.floor(rand()*6)]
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
     part(x+e*(w*.5+.055),y-.184,a,.046,.041,1.085,0x9c968b)
     part(x+e*(w*.5+.07),y-.752,a,.206,.104,1.27,0x938979)
    }
   }
  }
  part(x,h-.92,z,w+.39,.23,d+.46,0xe3ddd1)
  part(x,h-.56,face,w,.56,.18,c)
  part(x,h-.255,face,w+.16,.076,.27,0x857d71)
  part(x,h-.47,face+s*d,w,.75,.18,c)
  part(x,h-.47,face-s*.105,w,.09,.04,0xd4cdbd)
  if(n>1){
   part(x+.28,h+.81,z,.041,3.74,.041,0x45423d,round)
   for(let k=-2;k<=2;k++)part(x+.28,h+2.43+k*.084,z,.75-.12*Math.abs(k),.023,.03,0x515152)
   part(x,h+.31,z,.079,.071,3.54,0x746e5e)
  }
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
    part(a,y,face,1.31,1.52,.15,0x162631)
    part(a,y+.54,face-s*.079,1.31,.39,.012,0x111a22)
    if(k===-1)for(let l=0;l<6;l++)part(a,y-.62+l*.22,face-s*.135,1.28,.018,.025,0x61635e)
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
     for(let i=0;i<3;i++)part(x+.88-i*.44,y-.53,face-s*1.065,.39,.53+.21*Math.sin(x+i),.042,[0x754d43,0x556074,0xd1c4ae][i],box,.065,stone)
    }
   }
  }
 }
 for(const side of [-1,1]){
  const near=side===1?8:-6
  for(let j=0;j<29;j++){
   const x=j*20-70
   part(x,-1.38,side*37,20.03,.39,78,0x776855,box,0,crop)
   for(let row=0;row<4;row++){
    const z=near+side*(5.1+row*10.2)
    const ochre=rand()<.35
    part(x,-1.173,z,19.99,.078,10.19,ochre?0xb5985b:rand()<.55?0x697e41:0x8d9946,box,0,crop)
    part(x,-1.109,z+side*5,20,.14,.21,0x746038)
    for(let k=0;k<26;k++){
     const u=x-9.7+k*.76
     const w=.36+rand()*.26,h=.05+rand()*.072
     if(row>0&&x>80&&x<355)part(u,-1.133,z,w,h,9.8,ochre?0xb39b5e:0x6c823c,box,.026,crop)
     else rand()
     if(row<2&&x>76&&x<352)part(u,-1.12,z+rand()*6-3,1.6,.12+rand()*.23,3,ochre?0xf4ca95:0xb4c98c,grass,rand(),foliage)
    }
   }
   // A continuous, ridged skyline replaces intersecting spherical hills.
   if(j===0)for(let k=0;k<3;k++){
    const g=new T.PlaneGeometry(640,29,384,14),p=g.attributes.position
    for(let i=0;i<p.count;i++){
     const u=p.getX(i)+206,v=(p.getY(i)+14.5)/29
     const m=side*7.9+k*81+u
     const h=6+3.2*k+2.2*Math.sin(m*.115)+2.6*Math.cos(m*.039)+.7*Math.sin(m*.41)+rand()*.94
     p.setXYZ(i,-u,-1.35+Math.pow(v,1.42)*h,side*(43+13*k+v*18+2*Math.sin(m*.28)+rand()))
    }
    g.computeVertexNormals()
    const ridge=new T.Mesh(g,new T.MeshLambertMaterial({color:[0x46563b,0x465c56,0x596777][k],side:T.DoubleSide}))
    land.add(ridge)
   }
  }
  for(let x=-44;x<routeLength+60;x+=2.7){
   const town=x<101||x>363
   if(town&&Math.abs(x)%10<2.7)house(x,side*(30+rand()*11),2+Math.floor(rand()*5))
   if((x>60&&x<119||x>351&&x<366)&&x%10<2.7)house(x,side*(15+rand()*6),1+Math.floor(rand()*3))
   if(rand()<.39)tree(x,side*(22+rand()*21),4+rand()*7)
   if(x>62&&x<360&&rand()<.32)tree(x,near+side*(3+rand()*12),3+rand()*5)
   if(x>124&&x<354&&rand()<.048)house(x,side*(24+rand()*5),1)
   if(x<56||x>366)continue
   for(let k=0;k<4;k++)part(x+rand()*2,-1.19,near+side*(rand()*3-.63),1.94,.18+.49*rand(),1.78,rand()<.53?0xc9b081:0x939e68,grass,rand()*4,foliage)
   if(rand()<.45)part(x,-1.14,near+side*(rand()*2),1.85,.41+rand()*.63,1.48,0xb2be83,trees[0],rand()*6,foliage)
  }
  // Drainage verge and wire boundary between the embankment and fields.
  for(let x=60;x<360;x+=4){
   const z=near+side*3
   part(x,-.56,z,.093,1.34,.103,0x837d6e,box,0,stone)
   contact(x,z,.72,.47,.75)
   for(let n=0;n<3;n++)part(x+2,-.17-n*.32,z,4,.016,.018,0x564733)
   part(x,-1.14,z+side*1.12,4.2,.51+rand()*.43,2.42,0xc2b17e,grass,0,foliage)
   if(rand()<.15)tree(x,z+side*rand()*5,3.9+rand()*2)
  }
  for(let x=52;x<534;x+=24){
   const z=1.61+3.31*side
   part(x,2.45,z,.144,7.43,.177,0x5e6061)
   part(x,5.42,z-side*1.45,.095,.106,3.22,0x484e55)
   part(x,5.21,z-side*2.91,.105,.47,.105,0x403d37,round)
   part(x,-.942,z,.53,.56,.57,0x878581,box,0,stone)
   part(x,2.45,z+.104,.244,7.43,.023,0x787973)
   part(x,2.45,z-.104,.244,7.43,.023,0x7d7d79)
   for(let k=0;k<7;k++)part(x,5.07+k*.056,z-side*2.91,.15,.019,.15,0x41332c,round)
   part(x,.78,z,.215,.38,.2,0xd7aa4d)
   for(let k=0;k<3;k++)part(x,.7+k*.068,z-side*.109,.122,.019,.011,0x38393b)
   part(x,5.91,z,24,.024,.025,0x282e32)
  }
 }
 // Low scrub follows the drainage channel. Staggered clusters break up
 // the horizon and screen the building foundations along the railway.
 for(const s of [-1,1]){
  for(let x=62;x<361;x+=1.11){
   const z=s*(s>0?8.4:6.3)
   const h=.32+.16*Math.sin(.58*x)+rand()*.24
   part(x,-1.15,z,1.43,h,1.36,0xeedcaa,grass,rand()*6,foliage)
   if(Math.sin(x*.22)>-.48)part(x,-1.15,z+s*.85,1.38,h*1.7,1.5,0xb4ba74,grass,rand()*6,foliage)
   if(x%3<1.11){
    const q=x+rand()*3
    part(q,-1.18,s*(41+rand()*5),5+rand()*5,1+rand()*4,4,0xa2aa84,trees[1],rand()*6,foliage)
   }
  }
  for(let x=-48;x<490;x+=3.6){
   if(x>100&&x<356)continue
   const z=s*(s>0?18.4:13.7)
   part(x,-.48,z,3.62,1.44,.21,0xa19b8c,box,0,stone)
   part(x,-.45,z,.24,1.73,.36,0x867d6b,box,0,stone)
   part(x,.255,z,3.61,.106,.32,0x615d52)
   if(rand()<.54)part(x,-1.16,z-s*.87,3.28,1.38+rand()*1.75,1.78,0xc5cf96,trees[3],rand()*6,foliage)
   if(Math.abs(x)%18<3.5){
    part(x,2.03,z+s*.36,.132,6.62,.151,0x69675c)
    part(x,4.88,z+s*.36,.102,.11,1.63,0x403f36)
    for(let i=-1;i<=1;i++){
     part(x,5.01,z+s*.36+i*.62,.086,.25,.086,0x3a3024,round)
     part(x+9,5.12,z+s*.36+i*.62,18,.018,.016,0x242527)
    }
   }
  }
 }
 // Signal heads, ladder, relay cabinet and feeder returns beyond the platform.
 for(const x of [470,505]){
  const z=4.24
  part(x,1.23,z,.124,5.22,.124,0x6a6a5d,round)
  part(x,3.5,z,.24,1.62,.495,0x212525)
  for(let k=0;k<3;k++){
   part(x-.13,3.02+.45*k,z,.064,.29,.27,k===2?0xe52e16:0x110e0b,box,0,k===2?new T.MeshBasicMaterial():solid)
   part(x-.25,3.19+.45*k,z,.32,.04,.31,0x1d2424)
  }
  for(const a of [-1,1])part(x+.27,1.31,z+a*.19,.04,4.9,.038,0x444443)
  for(let i=0;i<14;i++)part(x+.27,-.62+i*.3,z,.04,.036,.424,0x505056)
  part(x+1,-.47,z+.63,.49,1.41,.87,0x999e95)
 }
 // Rails ahead of the cab continue beyond the station.
 for(const z of [.74,2.48]){
  part(240,-.92,z,610,.14,.076,0x665048)
  part(240,-.846,z,610,.022,.078,0xbeb9ac)
 }
 for(let x=61;x<360;x+=1.5){
  part(x,-1.155,5.98,1.52,.16,3.78,0x574f47,box,0,crop)
  for(let k=0;k<56;k++){
   const r=.031+rand()*.074
   part(x+rand()*1.5,-1.073,4.21+rand()*3.55,r,.43*r,.78*r,rand()<.41?0x6e6562:0x454341,rock,rand()*6)
  }
 }
 for(let x=450;x<534;x+=.64)part(x,-1.061,1.61,.215,.142,2.78,0x736f62)
 for(let x=450;x<530;x+=5){
  tree(x,18+rand()*5,4+rand()*5)
  tree(x,-12-rand()*7,3+rand()*7)
  part(x,-1.38,0,5.03,.4,52,0x6f694d,box,0,crop)
 }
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
   vec2 q=d.xz/(.115+y)*1.41+vec2(.041*phase,3.17);
   float cloud=0.;float amp=.55;
   for(int i=0;i<6;i++){cloud+=amp*noise(q);q=mat2(1.64,1.22,-1.22,1.64)*q; amp*=.49;}
   vec3 c=mix(rim,top,smoothstep(.0,.77,pow(y,.69)));
   float a=distance(d,normalize(vec3(-.264,.24-.208*sin(phase),1.)));
   float fringe=smoothstep(.32,.68,cloud);
   vec3 vapor=mix(rim*1.3,vec3(.31,.42,.56),smoothstep(.44,.93,cloud));
   c=mix(c,vapor,fringe*smoothstep(.0,.12,y)*.61*(1.-dark));
   c+=vec3(1.,.62,.29)*(6.*(1.-smoothstep(.013,.018,a))+.58*exp(-a*6.)+.32*exp(-a*22.))*(1.-dark);
   c+=dark*.72*step(.998,hash(floor(d.xy*360.)))*smoothstep(.07,.25,y);
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }))
 scene.add(sky)
 const day=new T.Color(0x336ab2),skyline=new T.Color(0xc1d1dc),sunset=new T.Color(0xff9353),deep=new T.Color(0x09112c)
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
