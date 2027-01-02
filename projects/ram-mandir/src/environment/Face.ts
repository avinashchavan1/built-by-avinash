import * as T from 'three'
import {carvedFace as basePortrait} from './PortraitBase'
import fit from './stone-fit.json'

// The fit contains depth corrections in 10-micron steps and surface normals.
// Every view uses this same closed mesh with fresh vertex normals.
export function carvedFace(){
 const head=basePortrait()
 const geo=head.geometry,p=geo.attributes.position
 const [x,y,z]=fit.axis
 for(const row of fit.runs){
  for(let k=1;k<row.length;k++){
   const i=row[0]+k-1,d=row[k]*.00001
   p.setXYZ(i,p.getX(i)+x*d,p.getY(i)+y*d,p.getZ(i)+z*d)
  }
 }
 geo.computeVertexNormals()
 // Keep the reference fit, but rotate it with the final sculpted relief.
 const rest=geo.attributes.normal.array.slice()
 // The two canthi have different heights and widths in the sculpture.
 // Local sections in millimetres, ordered from inner corner to outer.
 const left=[[20,-2],[46,12],[75,24],[105,27],[137,19],[156,-7]]
 const right=[[61,2],[77,22],[105,31],[131,30],[157,12],[178,1]]
 const mouth=[[-67,-157],[-36,-163],[1,-166],[39,-160],[67,-154],[88,-152]]
 function section(knots:number[][],x:number){
  const j=knots.findIndex(([u])=>u>x)
  if(j<1)return -1000
  const [a,b]=knots[j-1],[c,d]=knots[j],t=(x-a)/(c-a)
  const prev=knots[Math.max(0,j-2)],next=knots[Math.min(j+1,knots.length-1)]
  const m=(d-prev[1])/(c-prev[0])*(c-a),n=(next[1]-b)/(next[0]-a)*(c-a)
  return b+t*(m+t*(3*(d-b)-2*m-n+t*(2*(b-d)+m+n)))
 }
 // Lower edges recede toward the outer corners. The narrow bevel across
 // the bottom lip turns into the cheek before reaching the mouth corners.
 const leftLower=[[21,-3],[48,-15],[79,-21],[109,-20],[139,-16],[156,-7]]
 const rightLower=[[61,2],[79,-10],[109,-15],[134,-11],[157,-5],[178,1]]
 const lowerLip=[[-67,-157],[-43,-176],[-9,-185],[16,-184],[51,-174],[72,-162],[88,-152]]
 const bevel=new Float32Array(p.count*2)
 const bell=(t:number)=>Math.exp(-t*t)
 for(let i=0;i<p.count;i++){
  if(p.getZ(i)<.2)continue
  const x=p.getX(i)*1000,y=p.getY(i)*1000
  const lid=y-section(x<0?left:right,Math.abs(x))
  const seam=y-section(mouth,x)
  const r=Math.hypot(x<0?x+106:x-110,y-(x<0?14:19))
  const iris=(1-T.MathUtils.smoothstep(lid,-5,0))*bell((r-21)/(x<0?2.7:2.5))
  const lower=y-section(x<0?leftLower:rightLower,Math.abs(x))
  const lip=y-section(lowerLip,x)
  const soft=bell(x/62)
  // Bevel the outer lid into the temple and ease the lower lip into
  // the cheek. The reflected band should taper off at both corners.
  const lidEnd=bell((Math.abs(x)-(x<0?148:164))/19)
  const lipEnd=bell((x+53)/14)+bell((x-68)/14)
  const groove=(x<0?.648-.105*lidEnd:.56-.14*lidEnd)*bell(lid/2.39)+(.554-.133*lipEnd)*bell(seam/2.26)+(x<0?.55:.46)*iris+.13*bell(lower/2.7)+.21*soft*bell(lip/1.7)
  const edge=.009*bell((lid-5)/3.4)+.007*bell((lip-3)/3.4)*soft+.006*bell((lower+3)/4)
  bevel[2*i]=groove
  bevel[2*i+1]=edge
  // Broad lower lid and a shallow turn at the corners of the smile.
  const corner=bell((x-66)/21)+bell((x+53)/17)
  p.setY(i,p.getY(i)+.00088*corner*bell(seam/12)-(x<0?.00022:.00014)*bell(lower/9)+(x<0?.00021:.00009)*lidEnd*bell(lid/10))
  const irisDome=(x<0?.00084:.00059)*bell(r/19)*T.MathUtils.smoothstep(-lid,0,6)*T.MathUtils.smoothstep(lower,0,6)
  const lipRoll=.00072*bell((seam-6)/6.8)*bell(x/52)-.00032*corner*bell((seam-2)/6)
  // A low padded ridge blends the lower lid into the cheek. Taper the
  // smile before the dimple to avoid a pinched point at either end.
  const cushion=(x<0?.00061:.00039)*bell((lower+7)/8)*bell((Math.abs(x)-108)/43)
  const dimple=.00057*corner*bell((seam+6)/11)
  p.setZ(i,p.getZ(i)+cushion+dimple+irisDome+lipRoll-.00112*groove+.004*edge+.00206*soft*bell((lip-6)/9)+.00172*bell((lower+4)/8)-.00039*lipEnd*bell(seam/8))
 }
 geo.computeVertexNormals()
 const normals=geo.attributes.normal
 const from=new T.Vector3(),to=new T.Vector3(),fitted=new T.Vector3()
 const turn=new T.Quaternion()
 for(const row of fit.facets){
  for(let j=1;j<row.length;j+=3){
   const i=row[0]+(j-1)/3
   from.fromArray(rest,3*i).normalize()
   to.fromBufferAttribute(normals,i).normalize()
   // Preserve broad measured planes. Only the fine engraved edges carry
   // a partial extra turn since the fit already includes their shading.
   const amount=p.getX(i)>0&&p.getY(i)>-.085?.021+bevel[i*2]*.112:Math.min(.15,.034+bevel[i*2]*.16)*(p.getY(i) < -.10 ? .36 : 1)
   to.lerpVectors(from,to,amount).normalize()
   turn.setFromUnitVectors(from,to)
   fitted.fromArray(row,j).normalize().applyQuaternion(turn)
   normals.setXYZ(i,fitted.x,fitted.y,fitted.z)
  }
 }
 // The edge of the measured area falls under the earring in 02_06.
 // Bridge that edge on each latitude, retaining the eyelid and the
 // rounded falloff toward the temple when viewed from the other side.
 const pitch=geo.parameters.widthSegments+1
 const aNormal=new T.Vector3(),bNormal=new T.Vector3()
 for(let row=0;row<p.count;row+=pitch){
  const y=p.getY(row)
  if(y<-.181||y>.166)continue
  let start=-1,end=-1
  const inner=-.134-.045*bell(y/.031)
  for(let i=row;i<row+pitch;i++){
   if(p.getZ(i)<.1)continue
   if(start<0&&p.getX(i)>-.24)start=i
   if(p.getX(i)>inner){end=i;break}
  }
  if(start<0||end<=start)continue
  aNormal.fromBufferAttribute(normals,start)
  bNormal.fromBufferAttribute(normals,end)
  const strength=T.MathUtils.smoothstep(y,-.181,-.086)*(1-T.MathUtils.smoothstep(y,-.047,-.008))
  for(let i=start+1;i<end;i++){
   const t=T.MathUtils.smoothstep(p.getX(i),p.getX(start),p.getX(end))
   fitted.lerpVectors(aNormal,bNormal,t).normalize()
   from.fromBufferAttribute(normals,i).lerp(fitted,strength).normalize()
   normals.setXYZ(i,from.x,from.y,from.z)
  }
 }
 // Relax only the transitions behind the brow ornament and at the
 // outer cheek. Never blur the incised eyelid, lip or pupil boundaries.
 const feather:number[]=[],weights:number[]=[]
 for(let i=pitch+1;i<p.count-pitch-1;i++){
  if(p.getZ(i)<.16)continue
  const x=p.getX(i),y=p.getY(i)
  const brow=bell((x+.027)/.038)*T.MathUtils.smoothstep(y,.049,.073)
  const cheek=bell((x+.184)/.029)*bell((y+.054)/.112)*(1-T.MathUtils.smoothstep(x,-.17,-.149))
  const w=Math.max(brow,cheek)
  if(w>.04){feather.push(i);weights.push(w)}
 }
 const scratch=new Float32Array(feather.length*3)
 for(let pass=0;pass<16;pass++){
  for(let j=0;j<feather.length;j++){
   const i=feather[j]
   fitted.set(0,0,0)
   for(const d of [-1,1,-pitch,pitch])fitted.add(from.fromBufferAttribute(normals,i+d))
   from.fromBufferAttribute(normals,i).lerp(fitted.normalize(),weights[j]*.68).normalize().toArray(scratch,3*j)
  }
  for(let j=0;j<feather.length;j++)normals.setXYZ(feather[j],scratch[3*j],scratch[3*j+1],scratch[3*j+2])
 }
 // Ease fine tool marks inside each eye and across the lip planes.
 // Weight neighbouring facets by their angle to keep the silhouette
 // of the upper lid and the central notch of the mouth sharp.
 const polish=normals.array.slice()
 for(let i=pitch+1;i<p.count-pitch-1;i++){
  if(p.getZ(i)<.2)continue
  const x=p.getX(i),y=p.getY(i)
  const eye=bell((Math.abs(x)-.103)/.066)*bell((y-.007)/.033)
  const lips=bell(x/.073)*bell((y+.16)/.031)
  const weight=Math.max(eye,lips)
  if(weight<.025)continue
  from.fromArray(polish,i*3)
  fitted.copy(from)
  for(const d of [-1,1,-pitch,pitch]){
   to.fromArray(polish,(i+d)*3)
   fitted.addScaledVector(to,T.MathUtils.smoothstep(from.dot(to),.91,.999))
  }
  from.lerp(fitted.normalize(),weight*.64).normalize()
  normals.setXYZ(i,from.x,from.y,from.z)
 }
 geo.setAttribute('bevel',new T.BufferAttribute(bevel,2))
 const mat=head.material
 mat.toneMapped=false
 const base=mat.onBeforeCompile
 mat.onBeforeCompile=(shader,renderer)=>{
  base.call(mat,shader,renderer)
  shader.vertexShader='attribute vec2 bevel; varying vec2 incision; varying vec3 localNormal; varying vec3 localView;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   incision=bevel; localNormal=normal;
   localView=transpose(mat3(modelMatrix))*(cameraPosition-(modelMatrix*vec4(position,1.)).xyz);
  `)
  shader.fragmentShader='varying vec2 incision; varying vec3 localNormal; varying vec3 localView;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 n=normalize(localNormal);
   vec3 key=normalize(vec3(${fit.key.join(',')}));
   vec3 h=normalize(key+normalize(localView));
   float diffuse=dot(n,key);
   // The broad overhead return is fixed in the stone frame. Only the
   // polished portion tracks the viewer, so cheek planes remain legible
   // through a side view instead of switching from bright to black.
   vec3 overhead=normalize(key+normalize(vec3(${fit.axis.join(',')})-basaltPoint/5.505));
   float soft=pow(max(0.,dot(n,overhead)),18.);
   float moving=pow(max(0.,dot(n,h)),18.);
   float gloss=mix(soft,moving,.22+.14*sheen.x);
   // The low marble floor bounces light under the jaw and the alar rims.
   float bounce=max(0.,dot(n,normalize(vec3(.15,-.72,.52))));
   float value=(25.+24.*diffuse+68.*gloss+11.*bounce)/255.;
   float recess=clamp(1.-.18*sheen.y,.3,1.);
   // Narrow cuts occlude the key light, while the shadow softens along the lip.
   vec2 socket=(abs(basaltPoint.xy)-vec2(.104,0.))/vec2(.077,.044);
   float shade=exp(-dot(socket,socket));
   value=value*(1.-incision.x*.285)+incision.y;
   value-=shade*(.017-.005*sign(basaltPoint.x));
   // Warm diffuse return from the gold neckline beneath the jaw.
   value+=.031*(1.-smoothstep(-.32,-.25,basaltPoint.y));
   value-=.002*exp(-pow(abs((basaltPoint.y+.243)/.036),2.));
   value-=.00925*exp(-pow(abs((basaltPoint.y+.16)/.033),2.))*exp(-pow(abs(basaltPoint.x/.097),2.));
   vec3 stone=pow((vec3(value*recess)*vec3(1.093,1.,.954)+.055)/1.055,vec3(2.4));
   // A narrow reflection from the upper opening moves over the carved
   // eye and lower lip as the visitor steps towards the sanctum.
   vec3 ray=reflect(-normalize(localView),n);
   float polish=shade*.38+sheen.x*.53+.11*exp(-pow(abs((basaltPoint.y+.173)/.014),2.));
   float glint=pow(max(0.,dot(ray,normalize(vec3(-.36,.58,.74)))),95.);
   stone+=vec3(.026,.023,.019)*glint*polish;
   float under=1.-smoothstep(-.33,-.238,basaltPoint.y);
   stone+=vec3(.008,.002,.0004)*under;
   // Roll the underside of the chin into the dark neck.
   float turn=abs(basaltPoint.x);
   float throat=smoothstep(.245,.349,-basaltPoint.y+.094*smoothstep(.075,.214,turn));
   // Match the neck finish through the shadow beneath the jaw.
   float rim=1.-abs(dot(n,normalize(localView)));
   stone=mix(stone,vec3(.011,.0075,.0064)*(1.-.27*rim*rim),throat*.97);
   vec2 reflection=(basaltPoint.xy-vec2(.024,-.296))/vec2(.013,.009);
   stone+=vec3(.06,.029,.005)*exp(-dot(reflection,reflection));
   outgoingLight=mix(stone,outgoingLight,.017);
   outgoingLight*=1.+.055*grain;
   #include <opaque_fragment>
  `)
 }
 return head
}
