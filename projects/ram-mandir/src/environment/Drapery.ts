import * as T from 'three'
import {tau,sides,sculpt,install,gold,bright} from './Sculpt'

// Rings follow the silhouette of the full standing figure in 02_06.
// The front wrap crosses the hips and gathers into a fan at each ankle.
export function vestments(root:T.Group){
 const silk=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide,sheen:.48,sheenColor:0xffcd71,sheenRoughness:.52})
 silk.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 loom;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloom=uv;')
  shader.fragmentShader='varying vec2 loom;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 thread=loom*vec2(13.,21.);
   vec2 q=abs(fract(thread)-.5);
   float weave=1.-smoothstep(.07,.34,length(fwidth(thread)));
   float brocade=1.-smoothstep(.022,.066,abs(q.x+q.y-.31));
   float gilt=1.-smoothstep(.012,.035,abs(loom.y-.052));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.72,.22),weave*(.21*brocade+.49*gilt));
  `)
 }
 const {put,curve,flower,petal,finish}=sculpt()
 function weave(cols:number,rows:number,point:(u:number,v:number)=>number[]){
  const g=new T.PlaneGeometry(1,1,cols,rows)
  const p=g.attributes.position,colors=new Float32Array(p.count*3)
  const color=new T.Color()
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const k=j*(cols+1)+i
   const [x,y,z,c,tone]=point(i/cols,1-j/rows)
   p.setXYZ(k,x,y,z)
   color.setHex(c).multiplyScalar(tone).toArray(colors,k*3)
  }
  g.computeVertexNormals()
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  root.add(new T.Mesh(g,silk))
 }
 for(const s of sides){
  weave(104,68,(u,v)=>{
   const a=tau*u
   const fold=14*a+3.8*s*Math.sin(v*3.8)+2*Math.cos(a)*v
   const pleat=.019*Math.sin(fold)+.007*Math.cos(fold*2)
   const swell=Math.sin(v*Math.PI)
   const width=.098+.123*swell+.056*v+pleat
   const x=s*(.17+.039*swell-.017*v)+width*Math.sin(a)
   const y=.382+1.222*v-.036*Math.cos(a*2)*swell+.022*Math.cos(a)*(1-v)
   const z=.012+(.14+.094*swell+.099*v+pleat)*Math.cos(a)
   return [x,y,z,v<.034?0xc83714:v<.065?gold:0xffbb08,.89+.21*Math.sin(fold)]
  })
  // Silk hangs from the waist to the ankle. The raised end pulls the
  // folds diagonally across the thigh, with deeper rolls on the bow side.
  weave(82,117,(u,v)=>{
   const t=u+.037*Math.sin(7*v+u*3)*Math.sin(u*Math.PI)
   const wave=Math.sin(Math.PI*t)
   const a=v*(s>0?53:46)+2.2*Math.sin(5*t+v*4)+.44*Math.sin(13*t+9*v)
   const gather=(.024*Math.sin(a)+.011*Math.sin(2*a+.63)+.005*Math.sin(3*a+v))*wave
   const r=.062+(.269+.051*Math.sin(v*3.55)+.046*v)*t
   const y=.419+.91*v+.27*t*t*(1-v)-wave*(.066+.122*Math.sin(Math.PI*v))+.026*s*wave+gather+.022*Math.sin(5*t+v*12)
   const z=.224+.088*v+.121*wave-.104*t*t+gather*1.44+.024*Math.cos(26*t+7*v)*v*v
   const shade=.83+.34*Math.sin(a-.8)+.123*Math.sin(2*a+1.7)+.105*Math.cos(80*t+6*v)+.049*Math.sin(237*t+17*v)
   return [s*r,y,z,v<.025?0xd98609:0xffbe06,shade]
  })
  // The red uttariya widens below the belt, ending in a woven gold fringe.
  weave(36,56,(u,v)=>{
   const fold=Math.cos(31*u-2*v)
   const x=s*(.311+.068*(1-v)+(.133+.114*(1-v))*u+.024*Math.sin(6*v))
   const y=.742+1.597*v+.107*u*(1-v)
   const z=.286+.057*v+.022*fold-.079*u
   const border=u<.07||u>.9||v<.049||v>.96
   return [x,y,z,border?0xe7a136:0xc92617,.87+.23*fold]
  })
  for(let i=0;i<20;i++){
   const u=i/19
   curve(i%2?bright:gold,[[s*(.357+.198*u),.75+.107*u,.21-.048*u],
    [s*(.361+.201*u),.696+.095*u,.208-.041*u]],.004,3)
  }
  for(let i=0;i<17;i++){
   const y=.724+i*.091
   flower(s*(.46-.069*(y-.72)),y,.329+.026*(y-.72),.036,bright,0xb92519,7)
  }
 }
 weave(48,75,(u,v)=>{
  const t=2*u-1,fold=Math.cos(t*15+1.3*Math.sin(6*v))
  return [t*(.06+.011*v),.39+1.21*v+.037*t*t,.27+.151*Math.sin(2.6*v)+.013*fold,
   Math.abs(t)>.77?gold:0xce4e1e,.86+.15*fold]
 })
 for(let j=0;j<13;j++)flower(0,.535+.078*j,.294+.151*Math.sin(2.6*(.045+.07*j)),.033,bright,0xffecae,8)
 // Two narrow lines of gold thread travel down the folded central pleat.
 for(const side of sides)for(let row=0;row<2;row++){
  const path:Array<[number,number,number]>=[]
  for(let j=0;j<=36;j++){
   const v=j/36,t=side*(.62+.16*row)
   path.push([t*(.06+.011*v),.39+1.21*v+.037*t*t,.275+.151*Math.sin(2.6*v)+.013*Math.cos(t*15+1.3*Math.sin(6*v))])
  }
  curve(row?gold:bright,path,.003,60)
 }
 // Embroidered red waist panels, gathered with an ornamental girdle.
 weave(140,32,(u,v)=>{
  const a=tau*u,r=.411+.023*Math.cos(21*a)+.043*(1-v)
  return [r*Math.sin(a),1.241+.388*v+.012*Math.sin(5*a)*(1-v),.039+.874*r*Math.cos(a),
   v<.085||v>.91?gold:0xc21b0e,.85+.24*Math.cos(21*a)]
 })
 for(let i=-28;i<=28;i++){
  const a=i*.045
  for(const y of [1.251,1.279,1.301]){
   put(petal,y===1.279?0xffe3aa:gold,.479*Math.sin(a),y,.06+.407*Math.cos(a),.012,.011,.009,i)
  }
  for(let j=0;j<6;j++)put(petal,j%2?0xffc464:0xffedbb,.476*Math.sin(a),1.328+j*.037,.056+.417*Math.cos(a),.005,.007,.004,i)
 }
 for(let i=-7;i<=7;i++){
  const a=i*.175
  for(let j=0;j<4;j++){
   const x=.46*Math.sin(a),y=1.318+j*.076+.028*Math.sin(5*a),z=.056+.409*Math.cos(a)
   put(petal,bright,x,y,z,.017,.03,.012,j%2?.46:-.46)
   if(j===0)put(petal,0xffedb4,x,y-.041,z,.01,.028,.009)
  }
 }
 install(root,finish(),0,0,0,0,1,silk)
}
