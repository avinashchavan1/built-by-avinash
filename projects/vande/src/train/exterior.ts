import {drivingCab} from './cab'
import {batchStatic} from '../core/batches'
import {platformFinish} from '../materials/finish'
import {letters} from '../station/letters'
import * as T from 'three'
import type {createPrimitives} from '../core/primitives'
import type {createEngine} from '../core/engine'
import type {buildInterior} from './interior'

type M=T.Material

export function buildExterior({mat, texture, mesh, black, white, box,
    steel, path, rod, wall, led, sign}: ReturnType<typeof createPrimitives>,
  {scene, renderer, camera}: ReturnType<typeof createEngine>,
  {startBay, brushed, roundedRect, gasket}: ReturnType<typeof buildInterior>){
 const enamel=new T.MeshPhysicalMaterial({color:0xec5700,roughness:.32,metalness:.07,clearcoat:.73,clearcoatRoughness:.113}),navy=mat('#141b23',.25,.27),glass=mat('#0c161a',.11,.32),yellow=mat('#ffbc23'),slate=mat('#465767',.42,.44)
 const inside=new T.Group()
 for(const o of scene.children.slice(startBay))if(!(o instanceof T.Light))inside.add(o)
 scene.add(inside)
 const outdoors=new T.Group()
 scene.add(outdoors)
 const graphiteRoof=mat('#484843',.41,.45)
 const startOutside=scene.children.length
 // The crew entrance, equipment compartment, and orange passenger plug are distinct.
 const bronze=mat('#9a886e',.29,.54),skirt=mat('#252629',.49,.22),rubber=mat('#0c1014',.52,.12)
 const roofPaint=enamel.clone()
 roofPaint.roughness=.365;roofPaint.clearcoat=.55
 const brightTrim=mat('#bac2c6',.185,.92),satinSteel=mat('#929ba1',.37,.84)
 const seal=mat('#111419',.59,.04),paneTint=mat('#0a1216',.15,.27)
 satinSteel.roughnessMap=brushed;satinSteel.roughness=.53
 brightTrim.roughnessMap=brushed;brightTrim.roughness=.245
 const finish=platformFinish(renderer,scene,camera)
 const joint=-14.18
 function sideOpening(panel:T.Shape){
  const cut=new T.Path()
  roundedRect(cut,-.641,.809,1.282,.652,.039)
  panel.holes.push(cut)
 }
 function polygon(points:number[][],z:number,m:M){
  const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  if((m===bronze||m===rubber)&&points[0][0]<0&&points[1][0]>0)sideOpening(s)
  return mesh(new T.ShapeGeometry(s),m,0,0,z)
 }
 function stripe(x:number,end:number,y:number,h:number,lean:number,z:number,m:M){
  polygon([[x,y],[end,y],[end+lean,y+h],[x+lean,y+h]],z,m)
 }
 function outline(w:number,h:number,r:number){
  const shape=new T.Shape()
  const a=w/2-r,b=h/2-r
  shape.moveTo(-a,-h/2)
  shape.lineTo(a,-h/2);shape.absarc(a,-b,r,-Math.PI/2,0,false)
  shape.lineTo(w/2,b);shape.absarc(a,b,r,0,Math.PI/2,false)
  shape.lineTo(-a,h/2);shape.absarc(-a,b,r,Math.PI/2,Math.PI,false)
  shape.lineTo(-w/2,-b);shape.absarc(-a,-b,r,Math.PI,1.5*Math.PI,false)
  shape.closePath()
  return shape
 }
 function roundedWindow(x:number,y:number,z:number,w:number,h:number,r:number,m:M){
  const shape=outline(w,h,r)
  const trim=m===rubber||m===black||m===slate
  const geometry=new T.ExtrudeGeometry(shape,{depth:trim?.009:.005,bevelEnabled:true,bevelSegments:3,bevelThickness:.0018,bevelSize:.0022,curveSegments:6})
  mesh(geometry,m,x,y,z-(trim?.009:.005))
 }
 function flag(x:number,y:number,z:number){
  for(const [i,m] of [mat('#ef781c'),white,mat('#118342')].entries())box(x,y+.05-i*.05,z,.222,.05,.006,m)
  const chakra=mesh(new T.RingGeometry(.015,.021,24),navy,x,y,z+.004)
  for(let j=0;j<12;j++)box(x,y,chakra.position.z,.04,.001,.001,navy).rotation.z=j*Math.PI/12
 }
 const crew=-13.52
 box(-11.55,1.12,-.098,5.27,2.53,.131,navy,.035)
 box(-11.55,1.12,3.342,5.27,2.53,.123,navy,.035)
 const cabRoom=new T.Group();scene.add(cabRoom)
 const cabWalk=drivingCab(cabRoom)
 box(-14.172,1.25,3.398,.052,2.4,.103,skirt,.023)
 box(-2.4,2.691,1.61,23.6,.375,3.70,roofPaint,.18)
 for(const side of [-1,1])box(-2.4,2.5,1.61+side*1.752,23.6,.181,.168,roofPaint,.078)
 box(-2.4,2.375,3.412,23.59,.224,.104,roofPaint,.044)
 box(-2.4,-.143,1.61,23.52,.214,3.604,skirt,.035)
 box(1,-.513,1.61,15.8,.546,2.672,skirt,.084)
 for(let j=0;j<19;j++)box(1.119,2.881,.52+j*.118,15.52,.017,.032,enamel,.007)
 for(const [x,w] of [[-11.565,5.23],[.758,17.214],[20.1,20.72]]){
  if(x===.758){
   const web=new T.Shape()
   roundedRect(web,x-w/2,-.086,w,2.36,.002);sideOpening(web)
   mesh(new T.ShapeGeometry(web),navy,0,0,3.447)
  }else mesh(new T.PlaneGeometry(w,2.36),navy,x,1.094,3.447)
 }
 box(20.1,1.132,1.61,20.725,2.79,3.58,skirt,.095)
 box(20.1,2.549,1.61,20.725,.58,3.69,roofPaint,.229)
 box(20.1,2.36,3.393,20.725,.215,.12,roofPaint,.034)
 box(9.56,1.094,1.61,.394,3.04,3.357,steel)
 for(let i=0;i<12;i++)box(9.383+i*.031,1.094,3.302,.016,2.91,.058,slate)
 // Angled bronze panels around equipment and window ribbons, photos 03, 05 and 07.
 stripe(-13.41,-11.78,-.04,2.30,1.52,3.453,bronze)
 polygon([[-14.179,.457],[-12.113,.457],[-11.895,.785],[-14.179,.785]],3.46,enamel)
 stripe(-14.18,-13.76,-.04,.497,0,3.456,bronze)
 for(let i=0;i<3;i++){
  const x=-11.108+i*.65
  roundedWindow(x,1.442,3.47,.648,1.029,.017,rubber)
  roundedWindow(x,1.442,3.477,.603,.972,.013,glass)
 }
 for(const [first,count] of [[-6.24,7],[12.22,8]]){
  const end=first+2.08*(count-1)
  stripe(first-1.7,end+.28,-.041,2.299,1.34,3.456,bronze)
  stripe(first-1.41,end+.57,.456,.336,.196,3.462,enamel)
  stripe(first-1.035,end+1.04,.791,1.026,0,3.465,rubber)
  for(let i=0;i<count;i++){
  const x=first+i*2.08
  for(const s of [-1,1]){
  const cx=x+s*.517
  if(Math.abs(x)<.01){
   const gasket=outline(1.03,1.007,.028)
   gasket.holes.push(new T.Path(outline(1,.976,.021).getPoints(12)))
   mesh(new T.ExtrudeGeometry(gasket,{depth:.01,bevelEnabled:false}),seal,cx,1.303,3.466)
   mesh(new T.ShapeGeometry(outline(1.002,.977,.022)),glass,cx,1.303,3.481)
  }else{
   roundedWindow(cx,1.303,3.476,1.03,1.007,.028,seal)
   roundedWindow(cx,1.303,3.481,1.002,.971,.022,(i%4===2&&s===1)?paneTint:glass)
  }
  box(cx-.496,1.31,3.485,.007,.931,.004,satinSteel)
  box(cx,1.789,3.483,.973,.009,.008,graphiteRoof)
  }
  box(x,1.306,3.483,.027,.999,.009,black)
  }
  const mid=(first+end)/2
  for(let j=0;j<4;j++)stripe(mid+.14+j*.182,mid+.261+j*.182,1.829,.42,.209,3.475,enamel)
  sign(mid-1.057,2.036,3.479,2.064,.232,'BANGALORE  →  MUMBAI','#13151a','#ffae42')
  sign(first+1.42,.616,3.476,1.736,.239,'INDIAN RAILWAYS','#ee631e','#252527')
  sign(end-1.32,.616,3.476,1.442,.245,'भारतीय रेल','#ee631e','#252527')
 }
 // Inset crew door, handle, grab bars, flag and steps.
 box(crew,1.107,3.475,.798,2.28,.032,black)
 box(crew,1.103,3.497,.721,2.206,.021,navy)
 box(crew,.216,3.514,.721,.465,.019,bronze)
 box(crew,.616,3.514,.721,.333,.019,enamel)
 roundedWindow(crew,1.455,3.515,.409,1.224,.026,slate)
 roundedWindow(crew,1.455,3.523,.361,1.181,.023,black)
 roundedWindow(crew,1.455,3.53,.287,1.111,.015,glass)
 box(crew-.236,.686,3.547,.163,.041,.058,brightTrim,.016)
 box(crew-.296,.66,3.532,.061,.129,.018,satinSteel,.008)
 // The lead coach route remains visible on the approach to the B1 door.
 box(-10.946,2.101,3.476,1.565,.233,.027,graphiteRoof,.016)
 sign(-10.946,2.101,3.492,1.529,.196,'BANGALORE  →  MUMBAI','#11191f','#ffbb48')
 sign(-10.946,.641,3.489,1.531,.171,'VANDE BHARAT SLEEPER','#16191c','#ede7d7')
 sign(crew,2.195,3.528,.788,.096,'PILOT / TRAIN MANAGER','#1a2027','#e8965d')
 flag(-14.036,2.003,3.473)
 for(const s of [-1,1]){
  const x=crew+s*.456
  path([[x,.068,3.47],[x,.104,3.555],[x,.231,3.559],[x,1.364,3.559],[x,1.415,3.476]],.017,brightTrim)
  for(const y of [.078,1.405]){
   box(x,y,3.485,.068,.099,.032,satinSteel,.009)
   for(const yy of [-.035,.035])rod(x,y+yy,3.505,.009,.006,brightTrim).rotation.x=Math.PI/2
  }
  box(crew+s*.34,-.48,3.19,.049,.657,.35,slate)
 }
 for(let j=0;j<3;j++)box(crew,-.254-j*.249,3.19,.709,.036,.367,steel)
 // Raised lobed works badge and a small machined relief.
 for(const [depth,m,r] of [[3.486,enamel,.269],[3.493,white,.257]] as const){
  for(const [u,v] of [[.162,0],[-.162,0],[0,.185],[0,-.185]])
   rod(-12.24+u,1.432+v,depth,.006,r,m).rotation.x=Math.PI/2
 }
 const relief=[[-.328,.091],[-.289,.133],[-.264,.185],[-.153,.204],[-.105,.167],[.216,.144],[.261,.084],[.234,.002],[.272,-.105],[.194,-.105],[.207,-.07],[.135,.006],[.046,-.104],[-.017,-.104],[.015,-.069],[.039,.021],[-.106,.025],[-.137,-.106],[-.206,-.106],[-.176,-.071],[-.17,.027],[-.206,-.003],[-.245,.071],[-.313,.056]]
 polygon(relief.map(([u,v])=>[u-12.24,v+1.432]),3.501,black)
 path([[-12.04,1.561,3.503],[-11.94,1.533,3.503],[-11.931,1.396,3.503],[-11.951,1.376,3.503]],.009,black)
 letters(scene,16,-12.234,1.516,3.506,.365,.054,.005,white)
 letters(scene,16,-12.24,1.223,3.505,.314,.047,.005,bronze)
 const plugGlass:T.MeshStandardMaterial[]=[]
 function plug(x:number,z:number){
  // A recessed glazing unit through the metal shell, with a separate gasket.
  const pane=glass.clone()
  if(x===-8.4){pane.transparent=true;pane.opacity=.69;pane.depthWrite=false}
  plugGlass.push(pane)
  function ring(w:number,h:number,r:number,cy:number,depth:number,offset:number,cutW:number,cutH:number,cutR:number,m:M){
   const body=outline(w,h,r)
   const hole=outline(cutW,cutH,cutR).getPoints(14)
   body.holes.push(new T.Path(hole.map(p=>new T.Vector2(p.x,p.y+1.332-cy))))
   const geo=new T.ExtrudeGeometry(body,{depth,bevelSize:.003,bevelThickness:.003,bevelSegments:3,curveSegments:12})
   mesh(geo,m,x,cy,z+offset)
  }
  ring(1.105,2.185,.027,1.097,.053,-.033,.401,1.285,.182,seal)
  ring(1.055,2.142,.021,1.096,.027,.016,.395,1.281,.181,enamel)
  ring(.399,1.285,.182,1.332,.075,-.028,.328,1.212,.155,rubber)
  roundedWindow(x,1.332,z+.041,.33,1.216,.156,pane)
  box(x,.07,z+.048,1.009,.016,.005,bronze)
 }
 for(const x of [8.711,10.401,28.835]){plug(x,3.486);flag(x-.758,2.01,3.488)}
 flag(-7.624,2.006,3.483)
 sign(-7.626,1.782,3.485,.237,.187,'B1','#122337','#ffffff')
 // Rolled solebar, axle boxes and the return lips of the tread plates.
 const castSteel=mat('#3e494f',.47,.67),axle=mat('#69757c',.33,.78)
 box(-2.38,-.127,3.419,23.534,.136,.082,skirt,.013)
 box(-2.38,-.207,3.401,23.535,.029,.112,castSteel,.008)
 for(let j=0;j<3;j++){
  const y=-.254-j*.249
  box(crew,y-.025,3.371,.71,.057,.016,castSteel)
  box(crew,y+.011,3.378,.719,.014,.019,satinSteel)
 }
 for(let i=0;i<7;i++){
  const x=-13.974+i*.049
  box(x,-.119,3.468,.019,.058,.013,rubber)
 }
 for(const x of [-12.29,6.23,12.33,26.15]){
  box(x,3.056,1.61,2.346,.39,2.339,steel,.06)
  for(let j=0;j<3;j++){
  box(x-.75+.755*j,3.052,2.779,.657,.287,.022,skirt)
  for(let k=0;k<8;k++)box(x-.75+.755*j,2.94+.032*k,2.796,.639,.009,.019,slate)
  }
  for(const s of [-1,1]){
  const q=x+s*1.186
  for(const side of [-1,1]){
  const track=1.61+.871*side
  rod(q,-.493,track,.168,.395,castSteel).rotation.x=Math.PI/2
  rod(q,-.493,track-side*.063,.034,.423,axle).rotation.x=Math.PI/2
  rod(q,-.493,track+side*.087,.012,.325,skirt).rotation.x=Math.PI/2
  }
  rod(q,-.493,1.61,1.932,.083,castSteel).rotation.x=Math.PI/2
  if(x<0){
   rod(q,-.507,2.982,.146,.125,axle).rotation.x=Math.PI/2
   rod(q,-.507,3.059,.025,.072,satinSteel).rotation.x=Math.PI/2
   for(let k=0;k<6;k++){
    const a=k*Math.PI/3
    rod(q+.093*Math.cos(a),-.507+.093*Math.sin(a),3.062,.021,.012,satinSteel).rotation.x=Math.PI/2
   }
   const springX=q-s*.421
   for(let k=0;k<6;k++)mesh(new T.TorusGeometry(.105,.017,6,22),castSteel,springX,-.419+k*.038,2.914).rotation.x=Math.PI/2
   path([[q,-.415,3.027],[springX,-.531,3.087],[springX-s*.383,-.423,3.035],[x,-.359,2.93]],.019,rubber)
  }
  rod(q,-.507,2.692,.119,.347,steel).rotation.x=Math.PI/2
  rod(q,-.507,2.844,.227,.15,slate).rotation.x=Math.PI/2
  box(q,-.35,2.886,.67,.246,.287,slate,.049)
  }
  box(x,-.503,2.879,2.325,.157,.175,slate)
 }
 const vestibuleStart=scene.children.length
 box(-8.4,1.18,1.56,2.24,2.5,.1,wall)
 box(-8.4,-.04,2.44,2.25,.08,1.85,steel)
 box(-9.51,1.17,3.17,.1,2.33,.57,wall)
 box(-8.4,2.315,3.395,1.15,.26,.12,enamel)
 // The lining and both reveals remain in place with the shell out of view.
 box(-8.4,2.429,2.48,2.28,.093,1.92,wall)
 box(-8.4,2.375,2.55,.65,.022,.84,led)
 for(const side of [-1,1]){
  box(-7.35,1.142,2.281+side*.365,.139,2.284,.043,satinSteel,.009)
  box(-7.364,1.145,2.281+side*.394,.127,2.289,.021,gasket)
 }
 box(-7.351,2.284,2.281,.14,.048,.79,satinSteel,.011)
 const door=new T.Group();scene.add(door)
 const firstPanel=scene.children.length
 plug(-8.4,3.51)
 scene.children.slice(firstPanel).forEach(o=>door.add(o))
 for(const s of [-1,1]){
  box(-8.4+s*.558,1.09,3.41,.035,2.18,.095,black)
  rod(-8.4+s*.487,1.06,3.31,1.84,.025,brightTrim)
  box(-8.4,.003,3.42+s*.065,1.08,.015,.028,yellow)
 }
 box(-8.4,-.139,3.59,1.065,.065,.344,satinSteel,.021)
 for(let k=0;k<11;k++)box(-8.4,-.103,3.457+.026*k,1.027,.007,.009,brightTrim)
 box(-8.4,-.137,3.765,1.065,.045,.02,yellow)
 sign(-8.4,1.63,1.618,1.12,.19,'B1    •    AC 3 TIER    →')
 sign(-8.39,1.34,1.618,.88,.155,'BERTHS    01 – 08    →','#ecebe6','#172635')
 box(-7.282,1.22,.945,.045,2.45,1.91,wall)
 box(-7.282,1.22,3.034,.045,2.45,.808,wall)
 for(const side of [-1,1]){
  box(-8.4+side*.847,1.147,3.36,.568,2.316,.09,wall)
  box(-8.4+side*.569,1.122,3.309,.049,2.25,.054,satinSteel,.011)
 }
 box(7.255,1.22,1.65,.05,2.47,3.28,steel)
 box(7.21,1.19,2.29,.069,2.3,.828,wall,.033)
 box(7.16,1.47,2.29,.041,.92,.56,glass,.019)
 sign(7.14,2.158,2.29,.66,.2,'B1   →   B2','#176589','#fff',-Math.PI/2)
 // The threshold and the far bulkhead remain visible from inside the coach.
 const vestibule=scene.children.slice(vestibuleStart)
 // Front cross-sections in metres. The lower cheeks stand proud of the centre panel.
 const profiles=[
  [-.77,2.992,1.411],[-.62,3.119,1.482],[-.53,3.16,1.587],[-.43,3.193,1.643],
  [.15,3.32,1.761],[.38,3.31,1.783],[.86,3.199,1.798],[1.23,3.035,1.808],
  [1.84,2.64,1.77],[2.28,2.19,1.73],[2.55,1.78,1.67],[2.76,1.29,1.49],
  [2.85,.91,1.24],[2.87,.01,.01]]
 function hull(a:number,y:number,d=.001){
  const j=Math.max(1,profiles.findIndex(row=>row[0]>=y))
  const [b,l,w]=profiles[j-1],[h,ll,ww]=profiles[j],r=(y-b)/(h-b)
  const cheek=.128*T.MathUtils.smoothstep(Math.abs(a),.337,.461)*(1-T.MathUtils.smoothstep(y,.24,.92))
   +.038*Math.exp(-((y+.286)**2)/.0025)*T.MathUtils.smoothstep(Math.abs(a),.44,.54)
  const shoulder=T.MathUtils.smoothstep(Math.abs(a),1.17,1.57)
  // Interpolate tangents across stations to keep the specular highlight continuous.
  function fair(column:number,a:number,c:number){
   const prev=profiles[Math.max(j-2,0)],next=profiles[Math.min(j+1,profiles.length-1)]
   const left=(c-prev[column])/(h-prev[0]),right=(next[column]-a)/(next[0]-b)
   return a+(c-a)*r*r*(3-2*r)+(h-b)*r*(1-r)*((1-r)*left-r*right)
  }
  const sideWidth=T.MathUtils.lerp(fair(2,w,ww),1.825,shoulder*(1-T.MathUtils.smoothstep(y,2.24,2.77)))
  return new T.Vector3(joint-(fair(1,l,ll)+cheek+d)*Math.pow(Math.max(0,Math.cos(a)),.72),y,1.61+(sideWidth+d)*Math.sin(a))
 }
 function sheet(material:M,point:(u:number,v:number)=>T.Vector3,n=34){
  const g=new T.PlaneGeometry(1,1,n,n),p=g.attributes.position
  for(let i=0;i<p.count;i++){
  const q=point(p.getX(i)+.5,p.getY(i)+.5);p.setXYZ(i,q.x,q.y,q.z)
  }
  g.computeVertexNormals();material.side=T.DoubleSide;mesh(g,material,0,0,0)
 }
 function panel(m:M,b:number,t:number,width:number,top:number,d:number,rad=.025){
  sheet(m,(u,v)=>hull((2*u-1)*(width+(top-width)*v-rad*Math.pow(Math.abs(2*v-1),14)),b+(t-b)*v,d))
 }
 const graphite=mat('#101519',.195,.31),smoke=mat('#142128',.135,.29)
 // Split all three skins along the same opening so no paint sits behind the glass.
 const bottom=1.446,top=2.314
 function cabOpening(v:number){return .506+.184*v-.025*Math.pow(Math.abs(2*v-1),14)}
 function surround(m:M,b:number,t:number,a:number,c:number,d:number,n:number){
  const width=(y:number)=>a+(c-a)*(y-b)/(t-b)
  for(const [lo,hi] of [[b,bottom],[top,t]]){
   sheet(m,(u,v)=>{
    const y=lo+(hi-lo)*v
    return hull((2*u-1)*width(y),y,d)
   },n)
  }
  for(const side of [-1,1])sheet(m,(u,v)=>{
   const y=bottom+(top-bottom)*v
   return hull(side*T.MathUtils.lerp(cabOpening(v),width(y),u),y,d)
  },64)
 }
 surround(enamel,-.526,2.87,Math.PI/2,Math.PI/2,.001,96)
 panel(graphite,-.751,-.523,1.57,1.57,.039,0)
 panel(bronze,.727,1.167,.464,.537,.017)
 surround(graphite,1.091,2.855,.533,.961,.026,68)
 surround(seal,1.382,2.375,.541,.737,.038,60)
 const laminate=smoke.clone()
 laminate.transparent=true;laminate.opacity=.52;laminate.depthWrite=false
 panel(laminate,bottom,top,.506,.69,.049)
 laminate.forceSinglePass=true
 const cabTrim=mat('#536367',.68),consoleGrey=mat('#313d43',.61)
 for(const side of [-1,1]){
  sheet(consoleGrey,(u,v)=>hull(side*T.MathUtils.lerp(cabOpening(v),1.57,u),bottom+(top-bottom)*v,-.029))
  sheet(seal,(u,v)=>hull(side*cabOpening(v),bottom+(top-bottom)*v,-.03+.079*u))
 }
 box(-16.125,1.29,1.61,1.01,.188,2.29,consoleGrey,.047)
 box(-15.29,2.406,1.61,1.132,.078,1.854,cabTrim,.031)
 for(const side of [-1,1]){
  // Rake the lining away from the taper of the upper windscreen pillars.
  const lining=box(-15.156,1.756,1.61+side*1.236,1.62,1.246,.072,consoleGrey,.019)
  const sideVertices=lining.geometry.attributes.position
  for(let k=0;k<sideVertices.count;k++){
   const x=sideVertices.getX(k),y=sideVertices.getY(k)
   sideVertices.setX(k,x+Math.max(0,-x)*y*.91)
  }
  lining.geometry.computeVertexNormals()
  box(-15.143,1.789,1.61+side*1.193,1.192,.68,.03,black,.014)
  box(-15.156,1.802,1.61+side*1.171,1.105,.584,.02,cabTrim,.009)
  const z=1.61+side*.571
  box(-14.964,1.359,z,.203,.835,.499,consoleGrey,.086)
  box(-14.996,1.806,z,.201,.294,.386,seal,.065)
  box(-16.137,1.529,z,.266,.207,.559,black,.037).rotation.z=.196
  box(-15.52,2.352,z,.598,.018,.041,led)
  for(let j=0;j<3;j++)box(-16.279,1.543,z+(j-1)*.135,.009,.025,.069,satinSteel)
 }
 for(const y of [bottom,top])path(Array.from({length:41},(_,i)=>hull((i/20-1)*cabOpening(y===top?1:0),y,.052).toArray()),.016,seal)

 panel(black,2.407,2.612,.52,.58,.044)
 panel(glass,2.629,2.796,.28,.355,.035)
 for(const s of [-1,1]){
  const q=hull(s*.382,2.527,.066)
  const lens=mesh(new T.SphereGeometry(.084,24,14),smoke,q.x,q.y,q.z)
  lens.scale.x=.35;lens.rotation.z=-.94
  path(Array.from({length:24},(_,i)=>hull(s*(.508+.196*i/23),1.432+.898*i/23,.066).toArray()),.012,rubber)
 }
 sheet(graphite,(u,v)=>hull((u-.5)*1.94,-.762+.054*v,.05))
 box(joint-2.43,-.687,1.61,.75,.143,1.73,skirt,.05)
 const matrixText=texture(512,c=>{
  c.fillStyle='#14191b';c.fillRect(0,0,512,512);c.scale(1,5)
  c.fillStyle='#ffc342';c.font='bold 89px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('MUMBAI',256,53,488)
 })
 sheet(new T.MeshBasicMaterial({map:matrixText,toneMapped:false}),(u,v)=>hull((u-.5)*.581,2.418+v*.168,.078))
 for(const s of [-1,1]){
  sheet(bronze,(u,v)=>hull(s*(.984+u*.586),-.524+v*(1.549+.104*u),.016))
  sheet(skirt,(u,v)=>hull(s*(1.023+u*.547),-.526+v*(.321+.151*u),.03))
  sheet(graphite,(u,v)=>hull(s*(.971+.599*u),1.009-.35*u*u+v*(.213+1.03*Math.sin(u*1.57)+.35*u*u),.029))
  for(const [m,inset] of [[rubber,0],[smoke,.029]] as const){
  sheet(m,(u,v)=>hull(s*(1.149+inset+(.366-2*inset)*u+.043*v),1.233+inset+.038*u+v*(.139+.627*Math.sin(u*1.565)-2*inset),.049+inset))
  }
  sheet(enamel,(u,v)=>hull(s*(1.04+.53*u),1.01-.557*u*u+.331*v*(.13+.87*Math.sin(u*1.57)),.049))
  for(const [d,m,inset] of [[.025,seal,0],[.042,graphite,.026]] as const){
  sheet(m,(u,v)=>{
  const a=.478+inset+.551*u-2*inset*u+.099*v
  return hull(s*a,.829+.116*u+inset+(.271+.07*Math.sin(Math.PI*u)-2*inset)*v,.027+d)
  })
  }
  for(const [a,r] of [[.724,.062],[.842,.046],[.591,.018]]){
  const q=hull(s*a,1.015,.071)
  const rim=mesh(new T.TorusGeometry(r*1.064,.007,8,32),brightTrim,q.x-.013,q.y,q.z+s*.016)
  rim.rotation.y=-s*.91
  for(const [size,m] of [[r*1.31,skirt],[r,a>.8?smoke:led]] as const){
  const bulb=mesh(new T.SphereGeometry(size,24,16),m,q.x-(m===led?.014:0),q.y,q.z)
  bulb.scale.x=.31;bulb.rotation.y=s*.65
  }}
  for(const a of [.233,.263]){
  const points=Array.from({length:9},(_,i)=>hull(s*(a+.154*i/8),1.34+.81*i/8,.072).toArray())
  path(points,.009,black)
  }
  path([1.48,1.79,2.08,2.26].map((y,i)=>hull(s*(.301+i*.039),y,.089).toArray()),.013,seal)
  const pivot=hull(s*.24,1.339,.079)
  rod(pivot.x,pivot.y,pivot.z,.063,.031,graphite).rotation.z=Math.PI/2
  const horn=mesh(new T.CylinderGeometry(.079,.025,.283,32),graphite,joint-.938,2.932,1.61+s*.655);horn.rotation.z=Math.PI/2
  rod(joint-1.086,2.932,1.61+s*.655,.019,.079,rubber).rotation.z=Math.PI/2
  rod(joint-.855,2.843,1.61+s*.655,.196,.036,steel)
 }
 sheet(seal,(u,v)=>hull((u-.5)*.004,-.511+1.605*v,.028),58)
 for(const [id,y,w,h] of [[14,.341,.99,.215],[15,.149,.644,.078]]){
  const o=letters(scene,id,0,0,0,w,h,.005,white)
  const g=o.geometry.clone(),p=g.attributes.position
  for(let i=0;i<p.count;i++){
  const q=hull(1.406+p.getX(i)*.246,y+p.getY(i)*h,.065+p.getZ(i)*.004)
  p.setXYZ(i,q.x,q.y,q.z)
  }
  g.computeVertexNormals();o.geometry=g;o.scale.setScalar(1)
 }
 for(const s of [-1,1]){
  path(Array.from({length:18},(_,i)=>hull(s*(1.031+.155*i/17),.919-.968*i/17,.047).toArray()),.007,black)
  path(Array.from({length:20},(_,i)=>hull(s*(.461+.076*i/19),.731+.355*i/19,.026).toArray()),.005,black)
 }
 // Cab patches are double-sided. Keep those settings off the exterior-facing window skins.
 const windowFacing=new Map<M,M>()
 for(const obj of scene.children.slice(startOutside)){
  if(!(obj instanceof T.Mesh)||obj.position.z<3.4||obj.geometry.type!=='PlaneGeometry'&&obj.geometry.type!=='ShapeGeometry')continue
  const material=obj.material as M
  if(material.side===T.DoubleSide){
  if(!windowFacing.has(material)){const face=material.clone();face.side=T.FrontSide;windowFacing.set(material,face)}
  obj.material=windowFacing.get(material)!
  }
 }
 // The train shades the track independently of the platform canopy.
 const underbody=texture(128,c=>{
  const falloff=c.createLinearGradient(0,0,0,128)
  for(const [t,a] of [[0,0],[.16,.72],[.5,.92],[.84,.72],[1,0]])falloff.addColorStop(t,'rgba(8,10,12,'+a+')')
  c.fillStyle=falloff;c.fillRect(0,0,128,128)
 })
 const occlusion=new T.MeshBasicMaterial({map:underbody,transparent:true,depthWrite:false})
 mesh(new T.PlaneGeometry(46.875,3.649),occlusion,6.981,-.884,1.61).rotation.x=-Math.PI/2
 const trainObjects=batchStatic(scene,scene.children.slice(startOutside).filter(o=>!vestibule.includes(o)))
 trainObjects.push(...vestibule)
 const stationStart=scene.children.length-startOutside
 const coatings=[
  ...plugGlass.map(pane=>[pane,.231,.61] as const),
  [laminate,.336,.7],[glass,.249,.56],[smoke,.157,.84],[paneTint,.24,.72],[graphite,.108,1.22],[enamel,.066,1.17],
  [roofPaint,.045,1.58],[navy,.119,1.23],[bronze,.108,1.61],[brightTrim,.29,.87],[satinSteel,.16,2.31]
 ] as const
 for(const [source,weight,lod] of coatings){
  finish.coat(source,weight,lod)
  const clone=windowFacing.get(source)
  if(clone instanceof T.MeshStandardMaterial)finish.coat(clone,weight,lod)
 }
 return {
    brightTrim, cabRoom, cabWalk, coatings, door, enamel,
    finish, inside, laminate, outdoors, roofPaint, rubber,
    satinSteel, slate, startOutside, stationStart, trainObjects, vestibule,
    windowFacing, yellow
 }
}
