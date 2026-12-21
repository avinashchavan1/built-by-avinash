import {batchStatic} from '../core/batches'
import {cushion} from '../materials/upholstery'
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js'
import * as T from 'three'
import {berths} from '../camera/layout'
import type {createPrimitives} from '../core/primitives'
import type {createEngine} from '../core/engine'

type M=T.Material

export function buildInterior({texture, mesh, mat, rand, orange, grey,
    pattern, dots, steel, box, grain, wall,
    black, rod, led, lamp, white, chrome,
    path, sand, roomLamps, sign}: ReturnType<typeof createPrimitives>,
  {scene}: ReturnType<typeof createEngine>){
 function label(x:number,y:number,z:number,n:number,reverse=false){
  const map=texture(256,c=>{c.fillStyle='#222831';c.fillRect(0,0,256,256);c.fillStyle='white';c.font='bold 168px Arial';c.textAlign='center';c.fillText(String(n).padStart(2,'0'),128,187)})
  const o=mesh(new T.PlaneGeometry(.049,.049),mat('#ffffff',.4,0,map),x,y,z);o.name=berths[n-1];if(reverse)o.rotation.y=Math.PI
 }
 // A fine leather grain rides over the larger, shallow creases of the vinyl.
 const hide=texture(512,c=>{
  c.fillStyle='#888';c.fillRect(0,0,512,512)
  for(let i=0;i<29000;i++){
  const x=rand()*512,y=rand()*512
  c.fillStyle='hsl(0 0% '+(36+rand()*29)+'%)'
  c.beginPath();c.ellipse(x,y,1+rand()*3,1+rand(),rand()*3,0,Math.PI*2);c.fill()
  }
 },5)
 hide.colorSpace=T.NoColorSpace
 for(const m of [orange,grey]){m.bumpMap=hide;m.bumpScale=.00039;m.roughnessMap=hide;m.roughness=m===grey?.914:.727}
 const brushed=texture(256,c=>{
  for(let i=0;i<256;i++){c.fillStyle='hsl(0 0% '+(62+rand()*19)+'%)';c.fillRect(0,i,256,1)}
 },4)
 pattern.bumpMap=dots;pattern.bumpScale=.00094;pattern.roughness=.31;pattern.metalness=.21
 brushed.colorSpace=T.NoColorSpace;steel.roughnessMap=brushed;steel.roughness=.59
 RectAreaLightUniformsLib.init()
 const interiorLights=new T.Group();scene.add(interiorLights)
 function softLight(x:number,y:number,z:number,w:number,h:number,color:number,power:number,aim:T.Vector3){
  const emitter=new T.RectAreaLight(color,power,w,h)
  emitter.position.set(x,y,z);emitter.lookAt(aim);interiorLights.add(emitter)
  return emitter
 }
 const bayLights=[
  softLight(0,2.405,1,.096,1.49,0xfff7e7,10,new T.Vector3(0,0,1)),
  softLight(0,1.14,.013,1.2,.656,0xcde5f3,2.05,new T.Vector3(0,1.14,1))
 ]
 const welts=[mat('#726e6a',.52),mat('#cb760b',.46)]
 const alloy=mat('#a8a9a8',.44,.75),rail=mat('#dfdfdd',.185,.95)
 alloy.roughnessMap=brushed
 const startBay=scene.children.length
 box(0,-.04,1.635,2.08,.08,3.27,mat('#8c999f',.6,0,grain))
 box(0,2.49,1.635,2.08,.08,3.27,wall)

 for(const sign of [-1,1])box(sign*.85,1.13,3.32,.38,.8,.1,wall)
 box(0,.37,3.32,2.08,.76,.1,wall)
 box(0,1.99,3.32,2.08,.95,.1,wall)
 const windowGlass=new T.MeshPhysicalMaterial({color:0x819da6,metalness:.62,roughness:.09,transparent:true,opacity:.187,depthWrite:false,clearcoat:1})
 function aperture(x:number,y:number,z:number,width:number,w:number,h:number,paneMaterial:M){
  const panel=new T.Shape()
  roundedRect(panel,-width/2,-h/2-.018,width,h+.036,.001)
  const hole=new T.Path()
  roundedRect(hole,-w/2,-h/2,w,h,.112);panel.holes.push(hole)
  mesh(new T.ExtrudeGeometry(panel,{depth:.094,bevelEnabled:false}),wall,x,y,z-.049)
  function surround(border:number,depth:number,forward:number,material:M){
   const ring=new T.Shape(),inside=new T.Path()
   roundedRect(ring,-w/2-.004,-h/2-.004,w+.008,h+.008,.114)
   roundedRect(inside,-w/2+border,-h/2+border,w-2*border,h-2*border,.112-border)
   ring.holes.push(inside)
   mesh(new T.ExtrudeGeometry(ring,{depth,bevelSize:.002,bevelThickness:.002,bevelSegments:3}),material,x,y,z+forward-depth)
  }
  surround(.014,.069,.057,alloy)
  surround(.027,.042,.052,black)
  const bottom=y-h/2,top=y+h/2
  box(x,(bottom-.018)/2,z,width,bottom-.018,.098,wall)
  box(x,(2.468+top)/2,z,width,2.432-top,.098,wall)
  box(x,y,z+.018,w,h,.008,paneMaterial)
 }
 aperture(0,1.157,-.055,2.08,1.335,.788,windowGlass)
 for(const s of [-1,1]){
  box(s*.662,1.13,3.232,.078,.79,.083,black,.032)
  box(0,1.13+s*.368,3.232,1.354,.067,.083,black,.032)
 }
 // A tunnel through the coach shell joins the inner seal to the two outer lights.
 for(const s of [-1,1]){
  box(s*.648,1.13,3.36,.046,.75,.187,alloy,.012)
  box(0,1.13+s*.354,3.36,1.324,.043,.187,alloy,.012)
  box(s*.648,1.13,3.441,.034,.727,.029,black,.011)
 }
 box(0,1.13,3.283,1.27,.711,.005,windowGlass)
 box(0,1.534,3.197,1.375,.057,.092,alloy,.019)
 box(0,.735,3.183,1.371,.039,.113,alloy,.019)
 for(const s of [-1,1]){
  box(s*.838,1.1,3.247,.116,.201,.05,alloy,.025)
  rod(s*.838,1.133,3.214,.024,.038,rail).rotation.x=Math.PI/2
  rod(s*.838,1.133,3.2,.011,.026,led).rotation.x=Math.PI/2
 }
 lamp(0,1.277,2.988,.29,0xfff8ea)
 // Fold-down tray with rounded cup recesses and a stainless support.
 const tray=new T.Shape()
 roundedRect(tray,-.28,-.157,.56,.314,.055)
 for(const s of [-1,1]){
  const hole=new T.Path();hole.absarc(.184*s,0,.049,0,2*Math.PI,true);tray.holes.push(hole)
  rod(.184*s,.698,.174,.016,.049,black)
  mesh(new T.TorusGeometry(.05,.003,8,36),rail,.184*s,.72,.174).rotation.x=Math.PI/2
 }
 mesh(new T.ExtrudeGeometry(tray,{depth:.036,bevelSize:.005,bevelThickness:.005,bevelSegments:3}),white,0,.679,.174).rotation.x=-Math.PI/2
 box(0,.615,.06,.51,.18,.085,wall,.04)
 for(const sign of [-1,1]){
  box(.2*sign,.298,.015,.096,.122,.035,black,.013)

 }
 box(0,.052,.01,1.95,.105,.04,steel)
 box(0,.558,.114,.48,.015,.015,chrome,.007)

 path([[-.243,.644,.104],[-.223,.596,.227],[.223,.596,.227],[.243,.644,.104]],.01,chrome)
 box(0,1.91,.14,.76,.42,.29,steel,.044)
 box(0,1.91,.28,.68,.32,.024,alloy,.01)
 for(const s of [-1,1]){
  box(s*.358,1.91,.30,.034,.381,.045,alloy,.009)
  box(0,1.91+s*.175,.30,.71,.032,.045,alloy,.009)
 }
 box(0,1.823,.302,.186,.103,.023,white,.01)
 for(let i=-14;i<=14;i++)box(i*.04,2.448,1,.008,.009,2,white,.004)
 for(let i=-1;i<=1;i++){
  if(i){
   box(i*.23,2.435,1,.15,.035,1.54,alloy,.015)
   box(i*.23,2.413,1,.077,.016,1.46,led,.007)
   for(const s of [-1,1])box(i*.23+s*.049,2.414,1,.007,.009,1.451,rail,.004)
  }else{
   // The vent slots are openings through the diffuser with a dark return behind them.
   const plate=new T.Shape()
   roundedRect(plate,-.074,-.763,.148,1.526,.024)
   for(let col=-2;col<=2;col++)for(let j=0;j<42;j++){
    const slot=new T.Path()
    roundedRect(slot,col*.024-.005,j*.035-.731,.01,.026,.003)
    plate.holes.push(slot)
   }
   const g=new T.ExtrudeGeometry(plate,{depth:.005,bevelEnabled:false,curveSegments:2})
   mesh(g,alloy,0,2.414,1).rotation.x=-Math.PI/2
   box(0,2.434,1,.146,.013,1.528,black,.006)
  }
 }
 lamp(0,2.199,1.25,.43,0xfff5e8);lamp(0,2.15,2.53,1.04,0xfff5ec)
 function bed(x:number,y:number,z:number,side:boolean,n:number,two=false){
  const w=side?1.92:.64,d=side?.6:1.84,m=y>.8&&y<1.5?orange:grey
  const frame=box(x,y-.05,z,w,.194,d,alloy,.093)
  frame.scale.y=.333
  box(x,y-.014,z,w-.003,.158,d-.003,black,.077).scale.y=.082
  box(x,y-.081,z,w-.054,.012,d-.054,y>.8&&!two?sand:alloy,.006)
  cushion(scene,x,y+.016,z,w-.008,d-.008,m,welts[m===orange?1:0])
  if(side)label(side?-.78:x,y-.05,z+(side?-1:1)*(d/2+.002),n,side)
 }
 for(const s of [-1,1]){
  box(s*1.014,1.22,.96,.052,2.44,1.92,steel,.02)
  box(s*.979,1.38,.96,.021,2.1,1.86,pattern,.01)
  box(s*.926,.203,.95,.12,.406,1.79,steel,.02)
  lamp(s*.828,1.566,.125,.26,0xeaf3ff)
   path([[.35*s,1.871,.24],[.35*s,2.042,.26],[.35*s,2.065,.36],[.35*s,2.065,1.24],[.35*s,2.042,1.34],[.35*s,1.871,1.36]],.015,rail)
  for(const z of [.24,1.36]){
   box(.35*s,1.875,z,.049,.052,.068,alloy,.01)
   rod(.323*s,1.87,z,.013,.01,rail).rotation.z=Math.PI/2
  }
  box(s*1.01,1.215,2.959,.07,2.43,.65,pattern,.03)
  box(s*1.01,1.215,2.64,.08,2.43,.08,steel,.035)
  box(s*.944,.98,2.96,.06,.93,.58,grey,.03)
  box(s*.94,1.96,2.96,.065,.84,.58,pattern,.032)
  rod(s*.74,1.95,2.666,.88,.014)
 }
 bed(0,.47,2.955,true,7);bed(0,1.59,2.955,true,8)
 box(0,.2,3.15,1.9,.4,.2,steel)
 box(0,1.78,2.665,1.51,.036,.036,chrome,.018)
 box(0,2.422,2.29,1.65,.04,.12,led,.017)
 for(const s of [-1,1]){
  box(0,2.423,2.29+s*.155,2.05,.041,.068,steel)
  for(let j=0;j<3;j++)box(0,2.4,2.29+s*(.138+.017*j),2.03,.003,.008,black)
  }
 const satin=mat('#999693',.48,.68),trim=mat('#454755',.41,.32)
 satin.roughnessMap=brushed
 const stepLight=new T.MeshBasicMaterial({color:new T.Color(5,2.9,1.24)})
 // Shared contact glow for the recessed LED strips. The long area source
 // still casts their light onto the facing panels and brushed handrail.
 const floorSpill=texture(128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffbf84ed');g.addColorStop(.52,'#ffab556e');g.addColorStop(1,'#ff922900')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const spill=new T.MeshBasicMaterial({map:floorSpill,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 function footlight(x:number,z:number,width:number,two=false){
  const light=mesh(new T.PlaneGeometry(width*1.92,.52),spill,x,.002,z+(two?.05:-.048))
  light.rotation.x=-Math.PI/2
 }
 function roundedRect(p:T.Path,x:number,y:number,w:number,h:number,r:number){
  p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r);p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y)
 }
 function bayFittings(two:boolean){
  const start=scene.children.length
  for(const s of [-1,1]){
  const levels=two?[.47,1.882]:[.47,1.146,1.882]
  const panelHeight=two?1.912:1.151
  for(const [j,y] of levels.entries()){
  bed(s*.665,y,.96,false,(s<0?1:4)+j,two)
  const lightY=two&&j===0?1.332:y+.41
  box(s*.832,lightY,.039,.14,.249,.058,satin,.029)
  box(s*.832,lightY-.003,.069,.116,.195,.008,trim,.004)
  rod(s*.832,lightY+.036,.076,.026,.043,rail).rotation.x=Math.PI/2
  rod(s*.832,lightY+.036,.093,.012,.032,led).rotation.x=Math.PI/2
  for(let k=-1;k<=1;k++)box(s*.832,lightY-.041+.011*k,.076,.064,.004,.005,steel)
  for(const end of [-1,1])box(s*.947,y+.261,.587+end*.154,.044,.162,.022,black,.008)
  box(s*.941,y+.216,.587,.053,.107,.319,black,.019)
  box(s*.903,y+.309,.587,.063,.014,.322,black,.006)
  for(let k=0;k<6;k++)box(s*.909,y+.22,.481+.041*k,.006,.065,.015,trim,.003)
  }
  if(!two){
  for(const z of [.56,1.582]){
   box(s*.344,1.462,z,.012,.726,.023,rail,.005)
   for(const y of [1.106,1.829]){
    box(s*.34,y,z,.014,.048,.04,alloy,.005)
    rod(s*.33,y,z,.009,.009,rail).rotation.z=Math.PI/2
   }
  }
  path([[1.02*s,1.408,1.951],[.837*s,1.41,1.951],[.784*s,1.475,1.951],[.776*s,1.692,1.951],[.71*s,1.819,1.93]],.022,black)
  box(s*.856,1.802,1.926,.362,.108,.052,satin,.025)
  }else{
  box(s*.665,.363,.96,.629,.043,1.824,orange,.021)
  box(s*.665,.319,.96,.636,.047,1.826,steel,.021)
  }
  // Four through-openings with radiused corners and bent, projecting tread lips.
  const shape=new T.Shape()
  roundedRect(shape,-.265,0,.53,panelHeight,.068)
  const pitch=two?.432:.256
  const cx=s*.773
  for(let j=0;j<4;j++){
  const y=(two?.114:.083)+pitch*j,h=two?.26:.163
  const hole=new T.Path()
  roundedRect(hole,-.196,y,.392,h,.044);shape.holes.push(hole)
  box(cx,y-.008,1.94,.296,.021,.108,alloy,.009)
  for(let i=0;i<4;i++)box(cx,y+.003,1.931+i*.016,.258,.004,.006,trim,.002)
  const lip=box(cx,y-.047,1.992,.286,.088,.022,steel,.011)
  const corners=lip.geometry.attributes.position
  for(let k=0;k<corners.count;k++)corners.setX(k,corners.getX(k)*(.914+1.96*corners.getY(k)))
  lip.geometry.computeVertexNormals();lip.rotation.x=-.175
  }
  mesh(new T.ExtrudeGeometry(shape,{depth:.039,bevelThickness:.004,bevelSize:.006,bevelSegments:3}),satin,cx,0,1.894)
  box(s*.514,panelHeight/2,1.907,.023,panelHeight-.085,.073,trim,.011)
  box(s*.999,1.206,1.911,.082,2.412,.076,steel,.034)
  if(two){
  sign(cx,1.817,1.94,.053,.083,s<0?'01':'03','#174895')
  box(cx,.04,1.948,.514,.046,.014,stepLight)
  footlight(cx,1.963,.502,true)
  }else{
  box(cx,1.109,1.954,.262,.1,.048,satin,.014).rotation.x=-.16
  }
  }
  return scene.children.slice(start)
 }
 const threeTier=batchStatic(scene,bayFittings(false))
 const fixedBay=batchStatic(scene,scene.children.slice(startBay).filter(o=>o instanceof T.Mesh&&!threeTier.includes(o)))
 const baySurfaces=[...fixedBay,...threeTier]
 // The three neighbouring bays share the detailed bay's meshes and materials.
 const neighbours=new T.Group()
 scene.add(neighbours)
 for(const o of scene.children.slice(startBay)){
  if(!(o instanceof T.Mesh)||o.name)continue
  o.updateMatrix()
  // Neighbour bays are only seen obliquely down the aisle. Keep their
  // silhouette and ladder, omit close-up fabric, grille and joint details.
  if(o.geometry.type==='TubeGeometry'&&o.geometry.parameters.radius<.004)continue
  if(o.geometry.attributes.position.count>6000&&o.geometry.type==='ExtrudeGeometry')continue
  const copies=new T.InstancedMesh(o.geometry,o.material,3)
  ;[1,2,3].forEach((n,i)=>copies.setMatrixAt(i,new T.Matrix4().makeTranslation(n*2.08,0,0).multiply(o.matrix)))
  neighbours.add(copies)
 }
 const twoTier=batchStatic(scene,bayFittings(true))
 const corridorStart=scene.children.length
 const corridorWhite=mat('#e1dbcf',.34,.105),gasket=mat('#22232e',.32,.39)
 const smokedGlass=mat('#454151',.126,.38)
 const chip=texture(512,c=>{
  c.fillStyle='#797880';c.fillRect(0,0,512,512)
  for(let i=0;i<32000;i++){
  c.fillStyle=i%2?'#38374870':'#dedcd67a';c.fillRect(rand()*512,rand()*512,rand()*2,rand()*3)
  }
 },3)
 chip.repeat.set(10,2.5)
 const corridorFloor=mat('#e4dee0',.64,.03,chip)
 corridorFloor.bumpMap=chip;corridorFloor.bumpScale=.0013;corridorFloor.roughnessMap=brushed
 corridorWhite.roughnessMap=brushed;corridorWhite.roughness=.477
 corridorWhite.bumpMap=hide;corridorWhite.bumpScale=.00009
 const coolStrip=new T.MeshBasicMaterial({map:texture(128,c=>{
  c.translate(64,64);c.scale(.59,1.47);c.translate(-64,-64)
  const g=c.createRadialGradient(64,64,0,64,64,72)
  g.addColorStop(0,'#a4ffff');g.addColorStop(.18,'#60e7ff');g.addColorStop(.46,'#7976fc');g.addColorStop(1,'#5456cd')
  c.fillStyle=g;c.fillRect(-64,-64,256,256)
 }),toneMapped:false})
 const redPlate=mat('#af2735')

 const doorLite=new T.MeshPhysicalMaterial({color:0x493f43,transparent:true,opacity:.57,depthWrite:false,metalness:.38,roughness:.129,clearcoat:.65})
 const corridorTint=new T.MeshPhysicalMaterial({color:0x8295a2,transparent:true,opacity:.36,depthWrite:false,roughness:.068,metalness:.78,clearcoat:.7})
 const fabric=mat('#675d57',.8,0,grain)
 // The left skin catches light from the door-side kick plates.
 softLight(-4.16,.186,2.649,6.11,.043,0xffc38c,3.85,new T.Vector3(-4.16,.57,1.8))
 const leftWall=1.785,rightWall=2.795
 box(-4.16,-.036,2.473,6.24,.072,1.594,corridorFloor)
 box(-4.16,2.395,2.29,6.24,.109,1.147,corridorWhite)

 // Return the jamb to the side wall. The outer shell can be culled while
 // looking down the passage, including at oblique angles in reverse.
 box(-1.066,1.218,3.055,.062,2.45,.449,corridorWhite)
 box(-1.067,2.389,2.945,.065,.164,.763,corridorWhite)
 box(-4.16,1.183,2.89,6.24,2.366,.121,gasket)
 for(const s of [-1,1]){
  box(-4.16,2.336,2.29+s*.305,6.24,.009,.008,trim)
  box(-4.16,.106,2.29+s*.491,6.24,.199,.032,steel,.013)
 }

 for(let j=0;j<4;j++){
  const x=-6.5+1.56*j
  aperture(x,1.066,1.729,1.56,1.217,.646,corridorTint)
  box(x,1.439,1.807,1.358,.045,.065,corridorWhite,.011)
  box(x,1.413,1.806,1.304,.007,.043,trim)
  box(x,.726,1.798,1.261,.021,.094,steel,.01)
  for(const s of [-1,1]){
   box(x+.556*s,.699,1.799,.078,.071,.026,steel,.012)
   rod(x+.556*s,.699,1.819,.026,.024,chrome).rotation.x=Math.PI/2
  }
  box(x,1.636,leftWall,1.558,.006,.009,trim)
  box(x+.779,1.171,leftWall,.006,2.334,.012,steel)
  for(const s of [-1,1]){
  box(x+s*.155,1.515,1.793,.178,.05,.009,redPlate,.004)
  sign(x+s*.155,1.515,1.799,.166,.035,s<0?'EMERGENCY':'WINDOW','#a72a30')
  rod(x,1.519,1.798,.031,.013,chrome).rotation.x=Math.PI/2
  }
  path([[x-.567,.699,1.8],[x-.53,.699,1.861],[x-.413,.699,1.873],[x+.422,.699,1.873],[x+.54,.699,1.861],[x+.569,.699,1.8]],.014,chrome)
  // Flush compartment doors face the glazing, with dark reveals and recessed vents.
  box(x,1.162,rightWall,1.528,2.316,.066,corridorWhite,.027)
  box(x-.17,1.133,2.757,.966,2.229,.039,gasket,.019)
  const doorSkin=new T.Shape()
  roundedRect(doorSkin,-.455,-1.083,.91,2.166,.018)
  const lite=new T.Path()
  roundedRect(lite,-.248,.094,.496,.63,.071)
  doorSkin.holes.push(lite)
  mesh(new T.ExtrudeGeometry(doorSkin,{depth:.032,bevelSize:.003,bevelThickness:.003,bevelSegments:3}),corridorWhite,x-.17,1.133,2.711)
  const sealRing=new T.Shape(),pane=new T.Path()
  roundedRect(sealRing,-.252,-.319,.504,.638,.074)
  roundedRect(pane,-.236,-.303,.472,.606,.059)
  sealRing.holes.push(pane)
  mesh(new T.ExtrudeGeometry(sealRing,{depth:.018,bevelSize:.002,bevelThickness:.002,bevelSegments:3}),gasket,x-.17,1.542,2.704)
  // Pleats are behind the tinted inspection light, inside the door recess.
  const curtain=new T.PlaneGeometry(.481,.616,90,5),cp=curtain.attributes.position
  for(let k=0;k<cp.count;k++)cp.setZ(k,.004*Math.cos(cp.getX(k)*168+cp.getY(k)))
  curtain.computeVertexNormals();mesh(curtain,fabric,x-.17,1.542,2.731).rotation.y=Math.PI
  const doorPane=new T.Shape()
  roundedRect(doorPane,-.238,-.306,.476,.612,.063)
  mesh(new T.ShapeGeometry(doorPane),doorLite,x-.17,1.542,2.715).rotation.y=Math.PI
  box(x-.633,1.146,2.701,.027,2.254,.027,gasket,.01)
  box(x,2.256,2.699,1.545,.082,.116,corridorWhite,.012)
  box(x,2.202,2.721,1.539,.017,.05,trim)
  box(x-.561,1.034,2.69,.053,.414,.031,steel,.014)
  rod(x-.561,.846,2.663,.052,.029,chrome).rotation.x=Math.PI/2
  box(x-.561,.842,2.634,.006,.019,.004,gasket)
  for(const h of [.93,1.196])rod(x-.561,h,2.664,.056,.023,chrome).rotation.x=Math.PI/2
  path([[x-.561,.914,2.681],[x-.561,.946,2.613],[x-.561,1.178,2.613],[x-.561,1.209,2.681]],.015,chrome)
  box(x-.17,.326,2.709,.444,.238,.015,steel,.006)
  for(let k=0;k<9;k++)box(x-.17,.229+.022*k,2.698,.4,.009,.007,trim)
  for(const s of [-1,1])sign(x-.17+s*.213,2.011,2.708,.069,.098,String(j*2+(s<0?1:2)).padStart(2,'0'),'#334080').rotation.y=Math.PI
  for(const s of [-1,1]){
  box(x+.338,1.147+s*.681,2.717,.033,.109,.046,steel,.014)
  rod(x-.561,1.011+s*.128,2.664,.029,.019,chrome).rotation.x=Math.PI/2
 }
 box(x,.052,2.711,.907,.078,.031,steel,.009)
  box(x,.058,2.691,.878,.043,.013,stepLight,.006)
  footlight(x,2.686,.847)
  box(x,2.315,2.29,.741,.045,.243,steel,.018)
  for(const s of [-1,1]){
   box(x,2.308,2.29+s*.133,.698,.015,.021,stepLight,.007)
  }
  box(x+.779,2.338,2.29,.005,.007,1.051,trim)
  box(x+.537,2.335,2.29,.314,.011,.181,corridorWhite,.005)
  for(let k=-5;k<=5;k++)box(x+.536+.023*k,2.328,2.29,.01,.007,.098,trim,.003)
  for(const s of [-1,1]){
   rod(x+.439,2.328,2.29+.191*s,.023,.013,steel)
   box(x,2.333,2.29+s*.48,1.559,.03,.031,corridorWhite,.011)
  }
  box(x,2.285,2.29,.672,.023,.177,coolStrip,.008)
  for(const s of [-1,1])box(x,2.287,2.29+s*.104,.674,.019,.019,stepLight)
  rod(x+.44,2.321,2.441,.025,.027,redPlate)
  const l=new T.PointLight(0x9787ff,.79,2.53,1.62)
  l.position.set(x,2.128,2.245);roomLamps.push(l);scene.add(l)
 }
 // Cross-passage partition and pocket door clear the luggage before the camera arrives.
 const partitionStart=scene.children.length
 box(-1.099,1.108,2.29,.061,2.207,.993,satin,.029)
 box(-1.136,1.424,2.29,.026,1.142,.517,gasket,.013)
 box(-1.154,1.424,2.29,.016,1.063,.436,smokedGlass,.008)
 box(-1.152,.218,2.29,.036,.043,.829,stepLight)
 const partition=new T.Group()
 scene.children.slice(partitionStart).forEach(o=>partition.add(o));scene.add(partition)
 box(-1.103,2.271,2.29,.106,.124,1.022,satin)

 const corridorMeshes=batchStatic(scene,scene.children.slice(corridorStart))
 const cabinChrome=chrome.clone(),cabinSteel=steel.clone()
 cabinSteel.roughness=.413
 const lining=wall.clone();lining.color.set(0xe4dfd9);lining.roughness=.31;lining.metalness=.08
 for(const m of corridorMeshes)if(m instanceof T.Mesh){
  if(m.material===wall)m.material=lining
  if(m.material===steel)m.material=cabinSteel
  if(m.material===chrome)m.material=cabinChrome
 }
 return {
    alloy, bayLights, baySurfaces, brushed, cabinChrome, cabinSteel,
    corridorFloor, corridorMeshes, corridorTint, corridorWhite, doorLite, fixedBay,
    gasket, interiorLights, lining, neighbours, partition, rail,
    roundedRect, satin, smokedGlass, spill, startBay, threeTier,
    twoTier, windowGlass
 }
}
