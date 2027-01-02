import * as T from 'three'

// An illustrative low-rise neighbourhood beyond the enclosure. Separate
// instancing keeps distant buildings out of the floor and shadow passes.
export function neighbourhood(){
 const city=new T.Group()
 city.name='Ayodhya neighbourhood'
 let seed=2183
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const walls=[0xc9ac90,0xcebaac,0xbd9885,0xcab7a0,0xb7b4a7,0xdec6aa,0xb78367,0xb7bbc0,0xd7b894,0xc9c5b5]
 const box=new T.BoxGeometry(),tank=new T.CylinderGeometry(1,1,1,8),spire=new T.CylinderGeometry(.13,1,1,10)
 const shapes=new Map<T.BufferGeometry,number[][]>()
 function part(c:number,x:number,y:number,z:number,w:number,h:number,d:number,g:T.BufferGeometry=box){
  if(!shapes.has(g))shapes.set(g,[])
  shapes.get(g)!.push([c,x,y,z,w,h,d])
 }
 for(let i=-16;i<=16;i++)for(let j=-16;j<=16;j++){
  const x=i*12+(i%4)*1.4+random()*2,z=j*12-8+random()*3
  if((Math.abs(x)<78&&z<67&&z> -85)||Math.hypot(x,z+10)>198)continue
  if(Math.abs(x)<80&&z<71&&z> -88)continue
  const w=6.25+random()*5.3,d=6.4+random()*5.25
  const distance=Math.hypot(x,z+8)
  const floors=1+Math.floor(random()*(distance<113?1.95:2.8))+(random()<.115?1:0),h=floors*3.05
  const c=walls[Math.floor(random()*walls.length)]
  part(c,x,h/2-.15,z,w,h+.3,d)
  part(0xbdafa3,x,h,z,w+.45,.18,d+.45)
  const near=Math.hypot(x,z+8)<129
  // Parapets catch direct light and enclose a lower, weathered roof terrace.
  if(near){
   for(const side of [-1,1]){
    part(c,x+side*(w-.16)/2,h+.39,z,.17,.67,d)
    part(c,x,h+.39,z+side*(d-.16)/2,w,.67,.17)
   }
   part(0x968778,x,h+.105,z,w-.44,.04,d-.44)
   if(random()<.39){
    const ax=x+w*.24,az=z-d*.18
    part(0x554d43,ax,h+1.78,az,.075,3.58,.075)
    for(let k=0;k<3;k++)part(0x6e6558,ax,h+3.48-k*.21,az,1.08-.19*k,.055,.06)
   }
   if(random()<.24){
    for(let k=0;k<3;k++)part(0x424f58,x-w*.25+k*1.1,h+.57,z+d*.2,1.04,.13,1.94)
   }
  }
  if(random()<.76)part(c,x+w*.23,h+.96,z+d*.21,w*.36,1.86,d*.38)
  if(random()<.37)part(0xb47650,x-w*.14,h+.31,z+d*.12,w*.57,.29,d*.53)
  if(random()<.68)part(random()<.54?0x524c4b:0xb6adb0,x-w*.27,h+.84,z-d*.19,.83,1.51,.83,tank)
  if(random()<.038){
   part(0xdba977,x,h+3,z,2.34,6,2.34,spire)
   part(0xdf8a35,x,h+6.44,z,.34,1.35,.34,spire)
  }
  if(Math.hypot(x,z)>161)continue
  // Recesses, shades and balcony fronts face the precinct.
  for(let axis=0;axis<2;axis++){
   const side=-Math.sign(axis?x:z)||1
   const front=(color:number,u:number,y:number,r:number,width:number,height:number,depth:number)=>{
    if(axis)part(color,x+side*(w/2+r),y,z+u,depth,height,width)
    else part(color,x+u,y,z+side*(d/2+r),width,height,depth)
   }
   const shutters=[0x725249,0x445657,0x425458,0x806248][Math.floor(random()*4)]
   const balcony=near&&random()<.64
   const bays=w<8?2:3
   for(let level=0;level<floors;level++){
    for(let k=0;k<bays;k++){
     const u=(k-(bays-1)/2)*2.12,y=level*3.05+1.43
     const shop=near&&level===0
     front(shop?shutters:0x403536,u,y,.025,shop?1.93:1.19,shop?2.42:1.69,.096)
     if(shop&&Math.abs(i+j)%3===0){
      for(let slat=1;slat<=4;slat++)front(0x907967,u,.36+slat*.423,.092,1.86,.031,.042)
     }
     if(near&&!shop){
      front(0xbda98b,u,y,.102,.065,1.67,.076)
      front(0xd9cab5,u,y-.89,.117,1.43,.116,.33)
     }
    }
    if(near&&level===0)front(random()<.5?0x804634:0x376563,0,2.48,.53,5.96,.22,1.22)
    front(0xe2d1bd,0,level*3.05+2.53,.24,6.53,.135,.71)
    if(level>0&&balcony){
     front(c,0,level*3.05+.04,.54,6.52,.23,1.14)
     front(0x715b48,0,level*3.05+1.07,1.02,6.52,.105,.124)
     for(let k=-5;k<=5;k++)front(0x867061,k*.63,level*3.05+.57,1.02,.094,.95,.094)
     if(random()<.43)front(random()<.6?0x9b4329:0x39697a,random()*4-2,level*3.05+.73,1.14,1.77,.79,.048)
    }
   }
  }
 }
 // Lamps mark the streets beyond the perimeter. The same twilight
 // control drives the window lights and the temple exterior.
 for(const side of [-1,1])for(let j=-5;j<=5;j++){
  for(const [x,z] of [[side*70.5,j*11-9],[j*12,side===1?61:-78]]){
   part(0x645749,x,2.21,z,.056,4.86,.056,tank)
   part(0x52463d,x,4.68,z,.34,.13,.34,tank)
   part(0xffdb8d,x,4.49,z,.19,.31,.19,tank)
  }
 }
 // Map a street's longitudinal and transverse axes into the city batches.
 const tyreX=tank.clone().rotateZ(Math.PI/2),tyreZ=tank.clone().rotateX(Math.PI/2)
 for(const side of [-1,1])for(const vertical of [true,false]){
  const centre=vertical?side*73:side>0?63:-80
  function street(c:number,u:number,v:number,y:number,l:number,w:number,h:number,g:T.BufferGeometry=box){
   if(vertical)part(c,centre+side*v,y,u-8,w,h,l,g)
   else part(c,u,y,centre+side*v,l,h,w,g)
  }
  street(0x716e69,0,0,-.047,146,6,.152)
  street(0xbdac99,0,-3.71,.062,140,1.62,.117)
  for(let i=-69;i<=69;i++){
   if(Math.abs(i)<5)continue
   street(i%2?0x524940:0xe1cdb2,i,-2.92,.116,1,.22,.182)
   if(i%6===0)street(0xc4b59e,i,0,.035,2.32,.086,.008)
  }
  for(let i=-4;i<=4;i++)street(0xd4c8b5,i*.61,0,.039,.31,5.1,.009)
  for(let i=-63;i<=63;i+=6){
   if(Math.abs(i)<7||random()<.39)continue
   const u=i+random()-.5,v=random()>.38?1.62:-1.52,dir=v>0?1:-1
   const auto=random()<.61
   const paint=auto?0x306441:[0xe1d9c9,0x8e4339,0x445364,0xd3d0c9][Math.floor(random()*4)]
   const length=auto?2.64:3.91,width=auto?1.33:1.67
   street(0x484443,u,v,.046,length+.29,width+.23,.011)
   street(paint,u,v,.605,length,width,.625)
   street(0x343b3d,u-dir*.12,v,1.157,length-.85,width-.11,.49)
   street(auto?0xe9ad39:paint,u-dir*.12,v,1.48,length-.92,width-.17,.169)
   for(const s of [-1,1]){
    street(paint,u-dir*.3,v+s*(width/2-.05),1.15,.12,.06,.53)
    street(0xffdb8d,u+dir*length/2,v+s*.43,.621,.052,.245,.16)
    street(0xa73824,u-dir*length/2,v+s*.47,.633,.052,.18,.22)
    for(const a of [-1,1]){
     if(auto&&a===1&&s<0)continue
     street(0x2f2a28,u+dir*a*(length/2-.52),v+(auto&&a===1?0:s*width*.47),.312,.274,.178,.274,vertical?tyreX:tyreZ)
    }
   }
  }
 }
 const dusk={value:0}
 city.userData.dusk=dusk
 const mat=new T.MeshLambertMaterial({color:0xffffff})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.dusk=dusk
  shader.vertexShader='attribute float room; varying float lightLevel; varying vec3 plaster;\n'+shader.vertexShader.replace('#include <project_vertex>', 'lightLevel=room; plaster=(instanceMatrix*vec4(transformed,1.)).xyz;\n #include <project_vertex>')
  shader.fragmentShader='uniform float dusk; varying float lightLevel; varying vec3 plaster;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float haze=smoothstep(75.,265.,gl_FragCoord.z/gl_FragCoord.w);
   float storey=fract(plaster.y/3.05);
   float patina=sin(plaster.x*7.7+plaster.z*3.11)*sin(plaster.x*.53+plaster.z*1.93);
   float grime=smoothstep(.72,.98,storey)*(.16+.115*patina);
   outgoingLight*=(.73+.23*smoothstep(0.,8.,plaster.y))*(1.-grime+.042*patina);
   vec3 air=mix(vec3(.69,.699,.71),vec3(.093,.066,.096),dusk);
   outgoingLight=mix(outgoingLight,air*min(1.,.36+length(outgoingLight)),haze*.48);
   float lit=smoothstep(.38,.93,dusk);
   outgoingLight+=vec3(1.,.56,.223)*lightLevel*lit;
   #include <opaque_fragment>
  `)
 }
 const node=new T.Object3D(),color=new T.Color()
 // Distant districts behind the camera should not submit their windows
 // and balconies on every frame of the orbit.
 for(const [shape,items] of shapes){
  const blocks=new Map<string,number[][]>()
  for(const item of items){
   const key=shape===box?Math.floor(item[1]/78)+','+Math.floor(item[3]/78):'all'
   if(!blocks.has(key))blocks.set(key,[])
   blocks.get(key)!.push(item)
  }
  for(const list of blocks.values()){
  const g=shape.clone()
  const mesh=new T.InstancedMesh(g,mat,list.length)
  const rooms=new Float32Array(list.length)
  list.forEach(([c,x,y,z,w,h,d],i)=>{
   rooms[i]=c===0xffdb8d?2.8:c===0x403536&&random()<.39?.28+random()*.76:0
   node.position.set(x,y,z);node.scale.set(w,h,d);node.updateMatrix()
   mesh.setMatrixAt(i,node.matrix)
   mesh.setColorAt(i,color.setHex(c))
  })
  g.setAttribute("room",new T.InstancedBufferAttribute(rooms,1))
  city.add(mesh)
  }
 }
 return city
}
