import * as T from 'three'

// Dimensions in the local frame of the sculpture. The artist's reference
// 02_06 places the eyes just below mid-height between the crown and chin.
const sq=(x:number)=>x*x
const gaussian=(x:number,width:number)=>Math.exp(-sq(x/width))
// Cubic sections at equal intervals from the inner to outer canthus,
// or from the centre of the mouth to the corner. Values are in mm
// in the portrait frame. The eyelid and lip sections meet at the ends.
function profile(knots:number[]){
 return (t:number)=>{
  const u=T.MathUtils.clamp(t,0,1)*(knots.length-1)
  const i=Math.min(knots.length-2,Math.floor(u)),a=u-i
  const b=knots[i],c=knots[i+1]
  const m=(c-knots[Math.max(0,i-1)])*.5
  const n=(knots[Math.min(knots.length-1,i+2)]-b)*.5
  return .001*(b+(m+(3*(c-b)-2*m-n+(2*(b-c)+m+n)*a)*a)*a)
 }
}
const upperLid=profile([-2,9,20,27,30,28,23,16,11])
const lowerLid=profile([-2,-8,-12,-13,-12,-9,-4,4,11])
const brow=profile([60,68,74,78,79,76,70,63,56])
const seam=profile([-153,-152,-150,-149,-148,-147,-146,-144,-141])
const upperLip=profile([-128,-126,-124,-123,-125,-128,-132,-136,-139])
const lowerLip=profile([-178,-178,-177,-175,-172,-167,-160,-151,-141])
const smoothJaw=(y:number)=>T.MathUtils.smoothstep(-y,.17,.33)
function jaw(y:number){
 const lower=Math.max(0,-y/.382)
 return .28*Math.sqrt(Math.max(0,1-sq(y/.382)))*(1-.144*lower**1.7)
}
function relief(x:number,y:number){
 const u=Math.sqrt(x*x+.000009)
 const mound=(px:number,py:number,w:number,h:number)=>gaussian(u-px,w)*gaussian(y-py,h)
 const smooth=T.MathUtils.smoothstep
 const t=(u-.043)/.12
 const edge=smooth(t,-.045,.072)*(1-smooth(t,.91,1.042))
 const top=upperLid(t),bottom=lowerLid(t)
 const ridge=brow((u-.031)/.154)
 const aperture=edge*smooth(y-bottom,0,.004)*(1-smooth(y-top,-.004,0))
 const span=gaussian(u-.106,.079)
 // Broad zygomatic plane, jaw and chin. Let the cheek reach under
 // the socket, then turn in at the outer corners of the mouth.
 let depth=.047*mound(.163,-.062,.105,.077)+.04*mound(.145,-.178,.143,.145)
 depth+=.051*mound(0,-.153,.138,.12)+.085*mound(0,-.254,.143,.092)
 depth+=.017*mound(.108,-.111,.042,.066)
 depth-=.008*mound(.068-.31*(y+.096),-.127,.015,.045)
 depth+=.007*mound(.066,-.018,.053,.022)
 depth+=.01*mound(.107,-.065,.054,.042)
 // The tip and wings join along a scalloped lower edge.
 const base=-.098+.014*sq(u/.067)-.007*gaussian(u-.039,.016)
 const nose=smooth(y-base,-.017,.022)
 depth+=.046*mound(0,-.004,.038,.124)
 depth+=nose*(.033*mound(0,-.063,.033,.037)+.024*mound(.043,-.077,.024,.03))
 depth-=.002*mound(.061,-.087,.008,.018)+.004*mound(0,-.116,.015,.014)
 const q=u/.084
 const line=seam(q),high=upperLip(q),low=lowerLip(q)
 const width=1-smooth(q,.875,1.084)
 const roll=(a:number,b:number)=>Math.sin(Math.PI*smooth(y,a,b))
 depth+=width*(.0043*roll(line-.008,high+.016)+.0028*roll(low-.012,line+.007))
 depth-=width*(.002*gaussian(y-line,.003)+.0015*gaussian(y-low,.004))
 depth-=.005*mound(.083,-.14,.007,.014)+.001*mound(0,-.196,.071,.014)
 depth+=.006*mound(.063,-.187,.029,.027)
 // The iris is recessed below the lid with a bevel on its lower edge.
 const iris=Math.hypot(u-.103,y-.021)
 const pupil=1-smooth(iris,.01,.015)
 depth-=.018*mound(.109,.018,.084,.051)
 depth+=span*(.018*gaussian(y-ridge,.032)+.003*gaussian(y-ridge,.004))
 depth+=.014*span*gaussian(y-.015,.032)
 depth+=edge*(.0045*gaussian(y-top-.006,.011)+.003*gaussian(y-bottom+.007,.008))
 depth-=edge*(.003*gaussian(y-top-.018,.005)+.0026*gaussian(y-top,.0045))
 depth+=aperture*(.003*gaussian(iris,.027)-.0011*gaussian(iris-.023,.0036)-.0017*pupil)
 let shade=1-.61*width*gaussian(y-line,.004)-.63*mound(.034,-.094,.015,.006)
 shade-=.55*span*gaussian(y-ridge,.004)+.51*edge*gaussian(y-top,.005)
 shade-=.33*edge*gaussian(y-bottom,.006)
 shade-=.38*span*gaussian(y-.023,.043)+.36*mound(.082,-.145,.009,.012)
 shade*=1-aperture*(.14+.17*gaussian(iris,.021)+.62*pupil+.33*gaussian(iris-.024,.003))
 shade*=1-.14*gaussian(y-.153,.117)+.81*gaussian(y+.189,.096)
 shade*=1-.16*width*gaussian(y-line-.012,.011)-.49*mound(0,-.198,.062,.015)
 const occlusion=.23*aperture+.31*pupil+.21*aperture*smooth(y,.012,.03)+.28*edge*gaussian(y-top,.005)+.33*span*gaussian(y-ridge,.004)
   +.49*width*gaussian(y-line,.0035)+.18*mound(0,-.195,.07,.018)
 return {depth,shade:Math.max(.035,shade),aperture,occlusion}
}
// Concentrate rows along the fine lid and lip sections. Equal spacing in
// the cumulative density keeps the poles unchanged and avoids seam splits.
function portraitRows(count:number){
 const density=(y:number)=>1+1.35*gaussian(y-.013,.034)+.98*gaussian(y+.15,.035)+.55*gaussian(y+.034,.22)
 const steps=4096
 const height=(i:number)=>.382*Math.sin(Math.PI*(.5-i/steps))
 const sum=[0]
 for(let i=1;i<=steps;i++)sum[i]=sum[i-1]+density(height(i))
 let cursor=1
 return Array.from({length:count+1},(_,i)=>{
  const wanted=sum[steps]*i/count
  while(cursor<steps&&sum[cursor]<wanted)cursor++
  return height(cursor-1+(wanted-sum[cursor-1])/(sum[cursor]-sum[cursor-1]))
 })
}
export function carvedFace(){
 const geo=new T.SphereGeometry(1,420,368,1.5*Math.PI)
 const pos=geo.attributes.position
 const rows=portraitRows(geo.parameters.heightSegments)
 const colors=new Float32Array(pos.count*3)
 const polish=new Float32Array(pos.count*2)
 const base=new T.Color(0x3f3b39)
 for(let i=0;i<pos.count;i++){
  // Allocate short edges to the portrait and larger faces to the back.
  const y=rows[Math.floor(i/(geo.parameters.widthSegments+1))]

  const angle=Math.atan2(pos.getX(i),pos.getZ(i))
  const theta=angle-.91*Math.sin(angle)+.124*Math.sin(2*angle)
  const x=jaw(y)*Math.sin(theta)
  const z=.293*Math.cos(theta)*Math.sqrt(Math.max(0,1-sq(y/.382)))
  const jawY=y*(y<0?1-.135*y/.38+.046*smoothJaw(y):1)
  if(z<=0){pos.setXYZ(i,x,jawY,z);base.toArray(colors,3*i);continue}
  const weight=T.MathUtils.smoothstep(z,0,.151)
  const {depth,shade,aperture,occlusion}=relief(x,y)
  polish[2*i]=aperture*weight
  polish[2*i+1]=weight*occlusion
  pos.setXYZ(i,x,jawY,z+weight*depth)
  base.clone().multiplyScalar(1+weight*(shade-1)).toArray(colors,3*i)
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const material=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.684,clearcoat:.012,clearcoatRoughness:.57})
 geo.setAttribute('polish',new T.BufferAttribute(polish,2))
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 polish; varying vec2 sheen; varying vec3 basaltPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sheen=polish; basaltPoint=position;')
  shader.fragmentShader='varying vec2 sheen; varying vec3 basaltPoint;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor-=.131*sheen.x;').replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 cell=fract(floor(basaltPoint*465.)*vec3(.1031,.11369,.13787));
   cell+=dot(cell,cell.yzx+19.19);
   float grain=fract((cell.x+cell.y)*cell.z)-.5;
   diffuseColor.rgb*=1.+.083*grain*(1.-smoothstep(.001,.007,length(fwidth(basaltPoint))));
   `).replace('#include <opaque_fragment>','outgoingLight *= 1.-sheen.y;\n #include <opaque_fragment>')
 }
 const head=new T.Mesh(geo,material)
 head.name='Black stone portrait'
 head.castShadow=true
 head.position.y=2.91
 return head
}
