import {nearest,type ScrollFilm} from './scroll-film'
import {preloadFilm,type Film} from './film'
import {ambience} from './ambience'
import {drivingCab} from './cab'
import {landscape} from './landscape'
import {end,routeLength} from './layout'
const loader=document.getElementById('load')!
function progress(value:number,text:string){
 loader.querySelector('progress')!.value=value
 loader.querySelector('p')!.textContent=text
}
let film:Film|undefined,showingFilm=false,filmFrame=0
let ready=false
progress(14,'Building the station and coach…')
import {batchStatic} from './batches'
import {cushion} from './upholstery'
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js'
import {platformFinish} from './finish'
import {letters} from './letters'
import {entrance} from './entrance'
import {crowd} from './people'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {departure,approach,sample,entranceCamera,stops,berths} from './layout'
import './style.css'
// Omit physically zero contributions from finite-range cabin lights.
// Keep a single shader variant as fittings cross the view frustum.
T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin
 .replace(/(getPointLightInfo[^;]+;[\s\S]*?)(RE_Direct\( directLight,)/,'$1if (directLight.visible) $2')
 .replace('RE_Direct_RectArea( rectAreaLight,','if (dot(rectAreaLight.color, vec3(1.)) > 0.0) RE_Direct_RectArea( rectAreaLight,')
// Reject pixels outside a point light's finite radius before normalizing
// directions and evaluating attenuation. The contribution there is zero.
T.ShaderChunk.lights_pars_begin=T.ShaderChunk.lights_pars_begin.replace(
 'vec3 lVector = pointLight.position - geometryPosition;',`
 vec3 lVector = pointLight.position - geometryPosition;
 if (pointLight.distance > 0.0 && dot(lVector,lVector) >= pointLight.distance * pointLight.distance) {
  light.visible=false;
  light.color=vec3(0.0);
  light.direction=vec3(0.0);
  return;
 }`)
const scene=new T.Scene(),camera=entranceCamera(innerWidth/innerHeight),renderer=new T.WebGLRenderer({antialias:true})
// Early depth rejection before shading coach fittings and the world outside.
renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id)
document.body.append(renderer.domElement)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.045
scene.environment=new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.025).texture
scene.environmentIntensity=.18
// Overcast daylight above the open platform end.
const skyDome=new T.Mesh(new T.SphereGeometry(104,32,18),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray;
 float hash(vec2 p){return fract(sin(dot(p,vec2(45.13,73.47)))*47897.1);}
 float noise(vec2 p){
 vec2 a=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(a),hash(a+vec2(1,0)),u.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),u.x),u.y);
 }
 void main(){
 vec3 r=normalize(ray);vec2 p=r.xz/max(.13,r.y+.08)*1.62;
 float clouds=0.,a=.48;
 for(int i=0;i<6;i++){clouds+=a*noise(p);p=p*2.07+vec2(4.,6.);a*=.52;}
 vec3 c=mix(vec3(.715,.773,.845),vec3(.246,.393,.56),smoothstep(.04,.72,r.y));
 gl_FragColor=vec4(mix(c,vec3(.89,.91,.94),smoothstep(.28,.82,clouds)*smoothstep(0.,.32,r.y)),1.);
 #include <colorspace_fragment>
 }`
}))
scene.add(skyDome)
const distanceFog=new T.FogExp2(0xd3dce6,.016);scene.fog=distanceFog
const composer=new EffectComposer(renderer),ao=new GTAOPass(scene,camera)
ao.updateGtaoMaterial({radius:.29,thickness:.22,samples:16})
ao.blendIntensity=1.5
composer.addPass(new RenderPass(scene,camera));composer.addPass(ao);composer.addPass(new OutputPass())
function texture(n:number,paint:(c:CanvasRenderingContext2D)=>void,repeat=1){
 const a=document.createElement('canvas');a.width=a.height=n;paint(a.getContext('2d')!)
 const t=new T.CanvasTexture(a);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t
}
let seed=1
function rand(){return (seed=seed*16807%2147483647)/2147483647}
const grain=texture(256,c=>{for(let i=0;i<65536;i++){let v=185+rand()*70;c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(i%256,i>>8,1,1)}},6)
const dots=texture(128,c=>{c.fillStyle='#624f4b';c.fillRect(0,0,128,128);for(let x of [32,96]){c.fillStyle='#241e21';c.beginPath();c.arc(x,x,12,0,7);c.fill()}},62)
function mat(color:string,roughness=.45,metalness=0,map?:T.Texture){return new T.MeshStandardMaterial({color,roughness,metalness,map:map??null,bumpMap:map===grain?grain:null,bumpScale:.00065})}
const steel=mat('#c0c2c2',.43,.65),chrome=mat('#eeeeee',.16,.93),black=mat('#1e232a',.32,.3),wall=mat('#e4e3dc'),white=mat('#faf9f3'),pattern=mat('#ffffff',.19,.1,dots),grey=mat('#a1a2a3',.37,0,grain),orange=mat('#ffac19',.32,0,grain),sand=mat('#b78558'),led=new T.MeshBasicMaterial({color:new T.Color(6,5,4)})
type M=T.Material
function mesh(g:T.BufferGeometry,m:M,x:number,y:number,z:number){const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o}
function box(x:number,y:number,z:number,w:number,h:number,d:number,m:M,r=0){return mesh(r?new RoundedBoxGeometry(w,h,d,r<.027?1:3,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function rod(x:number,y:number,z:number,h:number,r=.012,m:M=chrome){return mesh(new T.CylinderGeometry(r,r,h,24),m,x,y,z)}
function path(points:number[][],r:number,m:M){mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),28,r,9),m,0,0,0)}
const roomLamps:T.PointLight[]=[]
function lamp(x:number,y:number,z:number,p:number,color=0xfff2df){let l=new T.PointLight(color,p,2.8,1.6);l.position.set(x,y,z);scene.add(l);roomLamps.push(l)}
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
const enamel=new T.MeshPhysicalMaterial({color:0xec5700,roughness:.32,metalness:.07,clearcoat:.73,clearcoatRoughness:.113}),navy=mat('#141b23',.25,.27),glass=mat('#0c161a',.11,.32),yellow=mat('#ffbc23'),slate=mat('#465767',.42,.44)
const inside=new T.Group()
for(const o of scene.children.slice(startBay))if(!(o instanceof T.Light))inside.add(o)
scene.add(inside)
const outdoors=new T.Group()
scene.add(outdoors)
const graphiteRoof=mat('#484843',.41,.45)
const startOutside=scene.children.length
function sign(x:number,y:number,z:number,w:number,h:number,text:string,bg='#12283f',fg='#fff',angle=0){
 const tex=texture(1024,c=>{
 c.fillStyle=bg;c.fillRect(0,0,1024,1024)
 c.scale(1,w/h);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
 c.font='bold '+Math.floor(1024*h/w*.63)+'px Arial';c.fillText(text,512,512*h/w,955)
 })
 const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false}),x,y,z);o.rotation.y=angle;return o
}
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
 sign(mid-.742,2.036,3.478,1.263,.293,'DHARWAD','#13151a','#ffae42')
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
box(-15.881,1.29,1.61,1.505,.188,2.29,consoleGrey,.073)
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
 c.fillStyle='#ffc342';c.font='bold 85px Arial';c.textAlign='center';c.fillText('Dharwad',256,82)
})
sheet(new T.MeshBasicMaterial({map:matrixText,toneMapped:false}),(u,v)=>hull((u-.5)*.392,2.428+v*.119,.062))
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
// KSR Bengaluru, platform 5. The train is on the left of the approach, as in station photo 02.
const roofSteel=mat('#7f898a',.65,.36),soot=mat('#373937',.84),post=mat('#315450',.6,.26)
const cobalt=mat('#4287a3',.57,.25),deepBlue=mat('#25558b'),ochre=mat('#ecac2c',.46,.18)
const rust=mat('#765042',.84),railHead=mat('#b1b4b8',.35,.74),concrete=mat('#8c8881',.88),edge=mat('#ac8a7b',.89)
const packing=mat('#a77650',.83),tape=mat('#cba074',.46),rope=mat('#e1cfb6',.8)
const stationBatches=new Map<M,T.Matrix4[]>()
function block(x:number,y:number,z:number,w:number,h:number,d:number,m:M,ax=0,ay=0,az=0){
 const batch=stationBatches.get(m)??[]
 batch.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(ax,ay,az)),new T.Vector3(w,h,d)))
 stationBatches.set(m,batch)
}
function beam(x:number,z1:number,y1:number,z2:number,y2:number,r:number,m:M){
 block(x,(y1+y2)/2,(z1+z2)/2,r,r,Math.hypot(y2-y1,z2-z1),m,-Math.atan2(y2-y1,z2-z1))
}
const paving=texture(1024,c=>{
 c.fillStyle='#b1a69c';c.fillRect(0,0,1024,1024)
 for(let i=0;i<400;i++){
 const x=rand()*1024,y=rand()*1024,r=rand()*78+5
 const f=c.createRadialGradient(x,y,0,x,y,r)
 f.addColorStop(0,rand()<.5?'#755c4933':'#f5eed522');f.addColorStop(1,'#978c7700')
 c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r)
 }
 for(let i=0;i<215000;i++){
 const r=.25+rand()**4*3.1
 c.fillStyle=rand()<.6?'#382e2355':'#f7e8d877';c.fillRect(rand()*1024,rand()*1024,r,r*.75)
 }
 for(let j=0;j<3;j++){
 c.strokeStyle='#564d4740';c.lineWidth=2;c.beginPath();let y=rand()*1024
 for(let x=0;x<=1024;x+=6){c.lineTo(x,y);y+=rand()*9-4.5}
 c.stroke()
 }
})
paving.repeat.set(18,2)
const deck=mat('#d2cfcd',.89,0,paving);deck.bumpMap=paving;deck.bumpScale=.006
// Broad skylight falloff under the canopy and contact shadows below stationary objects.
const deckGeo=new T.BoxGeometry(108,.786,11.96,432,1,96)
const positions=deckGeo.attributes.position,colours=[]
for(let i=0;i<positions.count;i++){
 const x=positions.getX(i),z=positions.getZ(i)+9.63
 const shelter=T.MathUtils.smoothstep(x,-17.8,-11.6)*(1-.3*T.MathUtils.smoothstep(Math.abs(z-9.78),2,5.8))
 const dist=(cx:number,cz:number,w:number,d:number)=>Math.exp(-(((x-cx)/w)**2+((z-cz)/d)**2))
 let light=1-.51*shelter
 for(let j=0;j<10;j++)light*=1-.56*dist(-15.5+6.88*j,9.78,1.25,1.44)
 light*=1-.54*dist(-25.89,9.11,1.47,.714)-.25*dist(-24.51,10.018,.365,2.46)
 light*=1-.47*dist(-8,11.75,1.34,.737)
 light*=1-.21*T.MathUtils.smoothstep(x,-19,-16)*Math.exp(-Math.abs(z-3.65))
 colours.push(light,light,light*(1+.081*shelter))
}
deckGeo.setAttribute('color',new T.Float32BufferAttribute(colours,3));deck.vertexColors=true
mesh(deckGeo,deck,0,-.677,9.63)
for(let i=-60;i<60;i++){
 const x=.9*i+.45
 block(x,-.274,4.125,.892,.014,.089,ochre)
 for(let n=0;n<6;n++)block(x-.375+n*.15,-.274,3.968,.071,.017,.054,concrete)
 block(x,-.29,3.835,.895,.022,.375,edge)
 block(x,-.29,15.42,.895,.022,.375,edge)
 block(x,-.548,3.648,.894,.51,.043,concrete)
}
for(let i=-18;i<18;i++)block(i*3,-.281,9.63,.008,.003,11.18,concrete)
const rock=texture(512,c=>{
 c.fillStyle='#413932';c.fillRect(0,0,512,512)
 for(let n=0;n<14500;n++){
 const x=rand()*512,y=rand()*512
 c.fillStyle='hsl(25 7% '+(21+rand()*39)+'%)'
 c.beginPath();c.moveTo(x,y);c.lineTo(x-2+rand()*6,y-3-rand()*6);c.lineTo(x+3+rand()*8,y-4);c.lineTo(x+4,y+2);c.fill()
 }
})
rock.repeat.set(31,13)
const ballast=mat('#ddd',.92,0,rock);ballast.bumpMap=rock;ballast.bumpScale=.013
block(0,-1.214,7,125,.208,53,ballast)
for(const z of [1.61,-4.42,-9.95]){
 for(const s of [-1,1]){
 const rail=z+s*.871
 block(0,-.912,rail,114,.049,.067,railHead)
 block(0,-.975,rail,114,.094,.024,rust)
 block(0,-1.022,rail,114,.032,.142,rust)
 }
 for(let i=-86;i<88;i++){
 const x=i*.628
 block(x,-1.097,z,.227,.123,2.778,concrete)
 if(z===1.61||z===17.68)for(const side of [-1,1])block(x,-1.014,z+side*.871,.16,.057,.316,soot)
 }
 block(9,5.52,z,95,.017,.017,soot)
 for(let i=-2;i<4;i++){
 const x=i*16+1.1,mast=z-2.61
 block(x,2.895,mast,.135,7.989,.157,roofSteel)
 for(const side of [-1,1])block(x,2.93,mast+.097*side,.215,8.061,.032,roofSteel)
 for(let j=0;j<13;j++)block(x-.069,-.65+j*.586,mast,.005,.285,.086,soot)
 beam(x,mast,5.934,z+.41,5.875,.048,slate)
 beam(x,mast,6.52,z+.185,5.87,.044,slate)
 beam(x,mast,6.34,z-.11,5.537,.03,soot)
 block(x,5.705,z,.021,.37,.021,soot)
 for(let j=0;j<6;j++)block(x,6.464-.017*j,mast+.26+j*.056,.109,.132,.019,rubber)
 for(let j=0;j<8;j++){
 const a=j/8,b=(j+1)/8
 const y=(u:number)=>6.83-2.05*u*(1-u)
 block(x+16*a+1,(y(a)+y(b))/2,z,2.012,.016,.016,soot,0,0,Math.atan2(y(b)-y(a),2))
 block(x+16*a,(y(a)+5.52)/2,z,.01,y(a)-5.52,.01,soot)
 }
 }
}
for(const x of [-11,-9,6,8,12,14,24,26])for(const z of [.86,2.38])rod(x,-.509,z,.2,.39,black).rotation.x=Math.PI/2
// Ballast margins, service fence and adjacent red coaching stock in the wide reference.
const herbs=[mat('#51653c'),mat('#6a8143'),mat('#374d31')]
for(const z of [-1.37]){
 block(0,-1.04,z,102,.18,1.71,herbs[0])
 for(let k=0;k<4100;k++)block(rand()*100-50,-.928+rand()*.055,z+rand()*1.65-.825,.022,.09+rand()*.18,.016,herbs[k%3],rand()-.5,0,rand()-.5)
 for(let i=-20;i<21;i++)block(i*2.5,-.414,z,.071,1.192,.071,soot)
 for(const y of [-.54,.076])block(0,y,z,104,.053,.057,soot)
}
const indianRed=mat('#a63d35',.46),coachGrey=mat('#adaeab',.62),tint=mat('#192d33',.27,.36)
for(const [z,s] of [[-9.95,1]]){
 for(let j=-2;j<3;j++){
 const x=20.6*j+3
 box(x,1.032,z,20.28,2.546,3.38,coachGrey,.12)
 box(x,2.331,z,20.31,.551,3.332,steel,.25)
 block(x,1.236,z+s*1.692,20.21,1.56,.022,indianRed)
 block(x,-.44,z,18.84,.443,2.56,black)
 for(let k=-5;k<=5;k++){
 const cx=x+1.437*k
 block(cx,1.25,z+s*1.717,1.145,.854,.045,rubber)
 block(cx,1.25,z+s*1.751,1.078,.79,.027,tint)
 block(cx,1.25,z+s*1.773,.021,.796,.017,slate)
 }
 for(const k of [-1,1]){
 block(x+8.91*k,.985,z+s*1.718,1.041,2.225,.043,indianRed)
 block(x+8.91*k,1.378,z+s*1.754,.48,.831,.035,tint)
 block(x+7.342*k,-.566,z,3.27,.58,2.82,soot)
 }
 }
}
// Butterfly canopy, with open triangular braces and a low gutter along the middle.
// A cross-platform walkway and lattice girders in the far distance.
for(const x of [23.1,26.4]){
 block(x,6.31,6,.164,.217,41,soot)
 block(x,8.072,6,.121,.135,41,roofSteel)
 for(let k=0;k<40;k++){
 block(x,7.2,k-14,.069,1.8,.064,roofSteel)
 beam(x,k-14,6.48,k-13,7.961,.049,slate)
 }
 for(const z of [-6.87,-1.52,9.83,20.2])block(x,2.866,z,.273,6.86,.25,roofSteel)
}
block(24.75,6.322,6,3.26,.24,41,concrete)
block(24.75,8.15,6,3.61,.18,41,post)
const canopyX=-15.5,axis=9.78
for(const s of [-1,1]){
 const z=axis+s*3.081
 block(15.6,4.956,z,62.2,.083,6.32,roofSteel,-s*.224)
 for(let i=0;i<520;i++)block(canopyX+i*.12,4.904,z,.038,.047,6.315,slate,-s*.224)
 for(let j=0;j<4;j++)block(15.6,4.127+j*.376,axis+s*(.33+1.667*j),62.22,.091,.088,soot)
 block(15.6,5.255,axis+s*5.971,62.24,.156,.127,roofSteel)
 block(15.6,5.319,axis+s*6.31,62.23,.059,.951,slate,s*.849)
}
block(15.6,4.252,axis,62.24,.211,.359,roofSteel)
const glowTex=texture(128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fffee3ff');g.addColorStop(.14,'#fffdc5a3');g.addColorStop(.4,'#fff6a834');g.addColorStop(1,'#fff4bd00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
const halo=new T.SpriteMaterial({map:glowTex,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
// Parallel service lines and equipment beyond the open carriage windows.
for(const x of [-18.4,-11.4,-6.2,-2.86,2.25,6.57,15.6]){
 block(x,-.241,-2.495,.568,1.493,.362,roofSteel)
 block(x,.53,-2.495,.61,.072,.411,steel)
 for(let i=0;i<6;i++)block(x,.267+i*.033,-2.303,.383,.014,.013,soot)
 block(x,-.032,-2.292,.111,.146,.011,ochre)
}
const numeralGreen='#154334'
for(let i=0;i<10;i++){
 const x=canopyX+i*6.88
 block(x,.012,axis,.936,.593,1.31,rust)
 block(x,.292,axis,1.023,.103,1.399,concrete)
 for(const s of [-1,1]){
 block(x,.354,axis,.592,.032,.598,post)
 for(const a of [-1,1])block(x+.247*a,.392,axis+.238*s,.052,.059,.052,steel)
 block(x+.143*s,2.223,axis,.06,3.992,.382,post)
 block(x,2.223,axis+.147*s,.318,3.99,.055,post)
 for(let k=0;k<4;k++)block(x,1.05+k*.93,axis,.39,.059,.431,slate)
 beam(x,axis,3.011,axis+s*1.523,4.102,.146,post)
 beam(x,axis,3.927,axis+s*6.125,5.313,.091,roofSteel)
 for(let j=0;j<3;j++){
 const a=axis+s*(.585+j*2.522),y=4.198+j*.574
 beam(x,a-.361,y,a,y-.559,.067,steel)
 beam(x,a+.361,y,a,y-.559,.067,steel)
 block(x,y-.544,a,.152,.084,.145,soot)
 }
 }
 if(i%2===0){
 const z=4.334,y=4.183,bg=i===0?numeralGreen:'#f5c342',fg=i===0?'#fff':'#211f1a'
 block(x,y,z,.064,.713,.681,post)
 sign(x-.034,y,z,.672,.705,'5',bg,fg,-Math.PI/2)
 sign(x+.034,y,z,.672,.705,'5',bg,fg,Math.PI/2)
 for(const k of [-1,1])block(x,4.799,z+.181*k,.018,.582,.018,black)
 }
 for(const z of [6.2,12.81]){
 block(x,4.26,z,.024,.785,.024,slate)
 block(x,3.893,z,.457,.103,.257,slate)
 block(x,3.832,z,.366,.043,.196,led)
 block(x-.235,3.885,z,.018,.083,.202,led)
 const glow=new T.Sprite(halo);glow.position.set(x-.29,3.86,z);glow.scale.setScalar(1.21);scene.add(glow)
 }
 if(i%2===1){
 block(x,2.375,axis,.392,.404,.447,white)
 for(let k=0;k<3;k++){
 const z=10.551+.58*k
 block(x,.211,z,.483,.978,.476,k?post:cobalt)
 block(x,.696,z,.523,.085,.512,slate)
 }
 }
}
function nameBoard(x:number,z:number){
 const w=3.286,h=1.561,y=1.956
 box(x,y,z,.35,h*.992,w*.996,deepBlue,.174).scale.x=.489
 for(const side of [-1,1]){
 const board=new T.Group();board.position.set(x+.094*side,y,z);board.rotation.y=side*Math.PI/2;scene.add(board)
 board.add(new T.Mesh(new RoundedBoxGeometry(w-.084,h-.085,.285,4,.142),yellow));board.children[0].scale.z=.147
 for(let j=0;j<3;j++)letters(board,11+j,0,.451-j*.411,.023,w-.237,.226,.009,deepBlue)
 }
 for(const side of [-1,1]){
 const tip=z+side*2.083
 rod(x,.001,tip,.566,.099,rubber)
 rod(x,.944,tip,1.335,.099,ochre)
 path([[x,1.594,tip],[x,1.832,tip-side*.037],[x,1.955,tip-side*.154],[x,1.984,z+side*1.615]],.099,ochre)
 }
}
nameBoard(-17.98,11.53);nameBoard(38.41,10.018)
function parcel(x:number,y:number,z:number,w:number,h:number,d:number,m:M=packing){
 box(x,y+h/2,z,w,h,d,m,.032)
 for(const k of [-1,1]){
 block(x,y+h/2,z+d*.304*k,w+.004,h+.005,.063,tape)
 block(x+w*.3*k,y+h/2,z,.019,h+.009,d+.013,rope)
 }
 block(x-.01,y+h+.006,z,.21,.004,.139,white)
}
function trolley(x:number,z:number){
 block(x,.081,z,2.1,.082,1.116,cobalt)
 block(x,.13,z,2.09,.018,1.096,steel)
 for(const k of [-1,1]){
 for(const s of [-1,1]){
 block(x+k*1.019,.562,z+s*.535,.044,.926,.044,cobalt)
 rod(x+k*.774,-.11,z+s*.431,.091,.17,rubber).rotation.x=Math.PI/2
 rod(x+k*.774,-.11,z+s*.478,.014,.074,slate).rotation.x=Math.PI/2
 }
 block(x+k*1.019,1.018,z,.044,.048,1.11,cobalt)
 }
 parcel(x-.445,.139,z,.695,.47,.826)
}
trolley(-25.94,9.075);trolley(3.22,12.11)
for(const x of [-13.984,-1.37,12.766]){
 for(let j=0;j<3;j++)parcel(x+j*.643,-.274,10.156,.628,.536,.886,j===2?packing:white)
 parcel(x+.645,.271,10.156,.633,.582,.822)
}
lamp(2.65,2.21,2.28,.78,0xf0f8ff)
lamp(-8.42,2.14,2.43,1.05)
const unitBlock=new T.BoxGeometry()
for(const [material,matrices] of stationBatches){
 const cells=new Map<string,T.Matrix4[]>()
 for(const matrix of matrices){
  const [x,y,z]=matrix.elements.slice(12,15)
  const key=matrices.length<90?'all':Math.floor(x/18)+':'+(z<0?-1:z>15?1:0)+':'+(y<0?-1:y>3?1:0)
  if(!cells.has(key))cells.set(key,[])
  cells.get(key)!.push(matrix)
 }
 for(const cell of cells.values()){
  const batch=new T.InstancedMesh(unitBlock,material,cell.length)
  cell.forEach((matrix,i)=>batch.setMatrixAt(i,matrix))
  batch.computeBoundingBox()
  scene.add(batch)
 }
}
const shade=texture(128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#130f0bef');g.addColorStop(.48,'#130f0b66');g.addColorStop(1,'#130f0b00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
scene.children.slice(startOutside).forEach(o=>outdoors.add(o))
// Cabin emitters and structure cannot contribute to the outward-facing
// side mirror. Keep that render on the same lighting program throughout.
const mirrorExclusions=[...trainObjects,interiorLights,...roomLamps.filter(l=>l.position.x>=-8)]
const station=outdoors.children.slice(stationStart)
// Keep the lighting program stable when station geometry enters view.
for(const light of roomLamps)if(light.parent===outdoors)scene.add(light)
const stationOffsets=station.map(o=>o.position.x)
// From inside the coach only the strip of the yard seen through windows
// contributes. Reject the roof, distant tracks and below-floor detail early.
const yardDetail=station.filter(o=>{
 if(o instanceof T.InstancedMesh){
  const b=o.boundingBox!
  return b.min.y>3.5||b.min.z>17||b.max.x< -27||b.min.x>24
 }
 return o instanceof T.Group
})
const ambient=new T.HemisphereLight(0xfff6e3,0xb2b4bb,1.7)
const sun=new T.DirectionalLight(0xffebca,2.23);sun.position.set(-10,8,3)
scene.add(sun,ambient)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
sun.position.set(-19,12,-1)
sun.target.position.set(-12,0,4);scene.add(sun.target)
Object.assign(sun.shadow.camera,{left:-17,right:17,bottom:-12,top:12,near:.2,far:45})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.018
sun.castShadow=true
sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
outdoors.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=o.position.y<5.35&&o.position.y>-.24&&o!==skyDome;o.receiveShadow=true}})

const horizon=landscape(scene)
const nav=document.createElement('nav')
document.body.append(nav)
nav.innerHTML='<button id="play" aria-label="Play journey">▶</button><input hidden aria-label="Journey" type="range" min="0" max="40" value="0" step=".001"><button id="next">Board train ↓</button>'
const slider=nav.querySelector('input')!,play=nav.querySelector<HTMLButtonElement>('#play')!,next=nav.querySelector<HTMLButtonElement>('#next')!
const info=document.createElement('aside');document.body.append(info)
const skip=document.createElement('button');document.body.append(skip);skip.className='skip'
const origin=-1-approach
slider.max=String(end-origin)
const sound=document.createElement('button');sound.textContent='Sound off'
sound.setAttribute('aria-label','Toggle ambience');sound.setAttribute('aria-pressed','false')
const audio=ambience(sound)
const quality=document.createElement('button')
const mode=['Auto','Eco','4K']
let qualityIndex=import.meta.env.MODE==='public-live'&&innerWidth<800?0:2
quality.textContent=mode[qualityIndex]
quality.title='4K locks the long edge at 3840 pixels. Click for Auto or Eco.'
quality.onclick=()=>{
 leaveFilm()
 qualityIndex=(qualityIndex+1)%3;quality.textContent=mode[qualityIndex]
 resize()
}
nav.insertBefore(sound,next);nav.append(quality)
const extras=document.createElement('div');extras.id='extras';document.body.append(extras)
const lampSwitch=document.createElement('button'),shadeSwitch=document.createElement('button'),cabVisit=document.createElement('button')
cabVisit.textContent='Walk to cab'
extras.append(lampSwitch,shadeSwitch,cabVisit)
let lampOn=false,blindDown=false,blindLevel=0,lampLevel=0
lampSwitch.onclick=()=>{leaveFilm();lampOn=!lampOn;animate()}
shadeSwitch.onclick=()=>{leaveFilm();blindDown=!blindDown;animate()}
cabVisit.onclick=()=>go(end)
const reading=new T.PointLight(0xffc584,0,1.46);reading.position.set(.728,1.181,3.058);scene.add(reading)
const blind=new T.Mesh(new T.BoxGeometry(1,.75,.022),mat('#8f8b7b',.8,0,grain))
blind.scale.x=1.323;blind.position.z=3.147
const hem=new T.Mesh(new T.BoxGeometry(1.335,.022,.036),alloy)
hem.position.z=3.145;inside.add(blind,hem)
const ride=new T.Group();inside.add(ride)
const cup=new T.Mesh(new T.CylinderGeometry(.047,.033,.108,32),mat('#ecddbd'))
cup.position.set(.446,.809,3.166);ride.add(cup)
const tea=new T.Mesh(new T.CylinderGeometry(.043,.043,.003,28),mat('#874421',.22))
tea.position.set(.446,.864,3.166);ride.add(tea)
const cupBand=new T.Mesh(new T.CylinderGeometry(.045,.041,.032,32),mat('#ae5522'))
cupBand.position.set(.446,.822,3.166);ride.add(cupBand)
const saucer=new T.Mesh(new T.CylinderGeometry(.082,.073,.014,32),white)
saucer.position.set(.446,.758,3.166);ride.add(saucer)
const whiteLight=led.color.clone()
const toStation=(d:number)=>d<routeLength/2?d:d-routeLength
const chapters=[2,5,8,13,16,17,18,19,20,21,23,26,28,30,32,36,38,40]
const stageNames=['KSR Bengaluru','Forecourt','I ♥ KSR Bengaluru','Main entrance','Portico','Concourse','To Platform 5','Platform approach','KSR Bengaluru · Platform 5','Vande Bharat Sleeper','Platform 5','Coach B1','Vestibule','Corridor','Aisle','Berths 01 – 08','AC 3 Tier','Window']
function following(){return chapters.find(stage=>stage>t-origin+.035)??0}
function nextTitle(stage:number){
 return ({0:'Restart ↺',2:'Fountain',5:'Enter station',8:'Platform 5',11:'Board train',13:t<1.58?'Board train':'Enter aisle',16:'Walk to bay',17:'Window',18:'Side berth',19:'Settle in',20:'Depart',21:'City',23:'Fields',26:'Dusk',28:'Night',30:'Morning',32:'Arrival',36:'Vestibule',38:'Cab',40:'Console'} as Record<number,string>)[stage]
}
let t=origin,goal=origin,playing=false,last=0,frame=0,yaw=0,pitch=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
// Capture the modelled station for the curved cab and filtered environment lighting.
let probeReady=false
function capturePlatform(){
 const set=new T.Scene()
 set.background=new T.Color('#cddbea')
 set.add(new T.HemisphereLight(0xfff7eb,0x999fa6,1.8))
 const key=new T.DirectionalLight(0xffefd2,1.46);key.position.set(-7,8,-8);set.add(key)
 for(const obj of station){
 if(!(obj instanceof T.Mesh))continue
 const reflection=obj.clone()
 reflection.castShadow=false;reflection.receiveShadow=false
 set.add(reflection)
 }
 const target=new T.WebGLCubeRenderTarget(512,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const probe=new T.CubeCamera(.08,82,target)
 probe.position.set(-16.97,1.32,1.91)
 probe.update(renderer,set)
 const generator=new T.PMREMGenerator(renderer)
 const texture=generator.fromCubemap(target.texture).texture
 generator.dispose();finish.cube.value=target.texture
 for(const [material] of coatings){
 material.envMap=texture;material.envMapIntensity=(material===enamel||material===roofPaint) ? .39 : (material===brightTrim||material===satinSteel) ? 1.12 : .52;material.needsUpdate=true
 }
 for(const [source,face] of windowFacing){
 if(source instanceof T.MeshStandardMaterial&&face instanceof T.MeshStandardMaterial){
 face.envMap=source.envMap;face.envMapIntensity=source.envMapIntensity;face.needsUpdate=true
 }
}
probeReady=true
}

let shadowTime=0,travelOffset=0
let corridorReady=false
function reflectCabin(){
 const set=new T.Scene()
 set.background=new T.Color(0x474654)
 for(const part of corridorMeshes){const copy=part.clone();copy.visible=true;set.add(copy)}
 set.add(new T.HemisphereLight(0xeaeaff,0x9b8872,.65))
 const target=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType})
 const cam=new T.CubeCamera(.04,12,target)
 cam.position.set(-4.11,1.46,2.26);cam.update(renderer,set)
 const gen=new T.PMREMGenerator(renderer)
 const env=gen.fromCubemap(target.texture).texture
 for(const m of [doorLite,lining,smokedGlass,corridorWhite,corridorFloor,corridorTint,cabinChrome,cabinSteel]){
 m.envMap=env;m.envMapIntensity=m===smokedGlass?1.2:m===cabinChrome?1.54:m===corridorTint?1.48:.62;m.needsUpdate=true
 }
 // Capture the actual berth edges, lamp strips and brown wall panels for
 // the different reflection angles of the rolled rail and the satin sheet.
 set.clear()
 set.background=new T.Color(0x9faaa8)
 set.add(new T.HemisphereLight(0xfffaf2,0x99969a,1.1))
 for(const part of baySurfaces){const copy=part.clone();copy.visible=true;set.add(copy)}
 cam.position.set(0,1.494,1.23);cam.update(renderer,set)
 const bayEnv=gen.fromCubemap(target.texture).texture
 for(const m of [rail,alloy,satin,pattern,windowGlass]){
  m.envMap=bayEnv;m.envMapIntensity=m===rail?1.34:m===pattern?.43:m===alloy?.86:.79
  m.needsUpdate=true
 }
 gen.dispose();target.dispose();corridorReady=true
}
const tiers=document.createElement('button')
tiers.className='tierChoice';document.body.append(tiers)
let showTwo=false
tiers.onclick=()=>{leaveFilm();showTwo=!showTwo;draw()}
const entry=entrance(scene,draw)
let preparing=false
let lastTitle='',settle=0
function setLabel(control:HTMLElement,value:string){if(control.textContent!==value)control.textContent=value}
let exportTime:number|undefined,waterOffset=0
function hideScroll(){
 if(film?.scroll)film.scroll.layer.hidden=true
 scrollCursor=undefined
 scrollSpeed=0
}
let stagedPose=NaN,stagedYaw=0,stagedPitch=0
function draw(stage=false){
 if(!stage)hideScroll()
 stagedPose=NaN
 if(film&&!showingFilm)film.video.hidden=true
 entry(t,exportTime??performance.now()*.001+waterOffset)
 const alternate=showTwo&&t>6.42
 const travel=departure(t),offset=toStation(travel)
 const speed=Math.max(0,(departure(t+.01)-departure(t-.01))/.867)
 const night=T.MathUtils.smoothstep(t,16.45,19)*(1-T.MathUtils.smoothstep(t,19.74,21.5))
 const returnWalk=T.MathUtils.smoothstep(t,23,24.35)
 const inCab=T.MathUtils.smoothstep(t,26,28.3)
 cabWalk(t)
 extras.hidden=t<9||t>23.6
 extras.style.display=extras.hidden?'none':'flex'
 cabVisit.hidden=t<22.96
 setLabel(lampSwitch,lampOn?'Lamp off':'Lamp on')
 setLabel(shadeSwitch,blindDown?'Raise blind':'Lower blind')
 const drop=(1-returnWalk)*T.MathUtils.smoothstep(t,8.53,9)*(.39*night+blindLevel*(.94-.39*night))
 blind.visible=hem.visible=drop>.001;blind.scale.y=drop;blind.position.y=1.501-.375*drop
 hem.position.y=1.501-.75*drop
 ride.visible=t>3
 reading.intensity=(.067*night+.415*lampLevel)*(1-returnWalk)
 led.color.copy(whiteLight).multiplyScalar(1-night*.975)
 if(!preparing)audio(t,speed)
 const cabinPower=1-.955*night

 // Attach the cabin lighting only once the vestibule is in view.
 interiorLights.visible=t>2.48&&t<26.92
 const lit=T.MathUtils.smoothstep(t,2.48,2.89)*cabinPower*(1-T.MathUtils.smoothstep(t,26,26.92))
 for(const lamp of interiorLights.children){
  if(!(lamp instanceof T.RectAreaLight))continue
  lamp.userData.power??=lamp.intensity
  lamp.intensity=lamp.userData.power*lit
 }
 for(const l of roomLamps){
  if(l.position.x< -8)continue
  l.userData.power??=l.intensity
  l.visible=t>2.48&&t<26.92;l.intensity=l.userData.power*lit
 }
 spill.opacity=.26*lit
 bayLights[0].color.set(alternate?0xd2e1ff:0xfff6e7)
 bayLights[0].intensity=(alternate?15:10)*lit
 pattern.color.set(alternate?0xdce5ff:0xfff5f0)
 const hideChoice=t<6.82||t>8.36
 if(tiers.hidden!==hideChoice)tiers.hidden=hideChoice
 setLabel(tiers,alternate?'View 3-tier':'View 2-tier')
 threeTier.forEach(o=>o.visible=t>2.94&&!alternate)
 twoTier.forEach(o=>o.visible=alternate)
 partition.position.z=-1.11*T.MathUtils.smoothstep(t,3.19,3.65)


 if(!probeReady)capturePlatform()
 if(!corridorReady)reflectCabin()
 const p=sample(t-origin,camera.aspect)
 camera.position.copy(p.position);skyDome.position.copy(camera.position)
 camera.rotation.set(p.tilt+pitch,-p.heading+yaw,0,'YXZ')
 const {glow}=horizon(t,travel,camera)
 skyDome.visible=t<=2.8
 if(!reduced){
  camera.position.y+=speed*.005*Math.sin(travel*.35)
  camera.rotateZ(speed*.0028*Math.cos(travel*.14))
 }
 if(offset!==travelOffset){
  station.forEach((o,j)=>{if(!(o instanceof T.Light))o.position.x=stationOffsets[j]+offset})
  travelOffset=offset
 }
 movePeople(t,offset)
 if(alternate){
 const amount=T.MathUtils.smoothstep(t,6.42,7)*(1-T.MathUtils.smoothstep(t,7,8))
 camera.position.y-=.042*amount;camera.rotateX(-.206*amount);p.fov+=amount*Math.min(30,123-p.fov)
 }
 // Match object-fit:cover when a wide monitor crops the master vertically.
 const crop=film&&qualityIndex===2?Math.min(1,16/9/camera.aspect):1
 camera.fov=crop===1?p.fov:T.MathUtils.radToDeg(2*Math.atan(crop*Math.tan(T.MathUtils.degToRad(p.fov)*.5)))
 camera.updateProjectionMatrix()
 door.position.x=-1.18*T.MathUtils.smoothstep(t,.58,1.05)*(1-T.MathUtils.smoothstep(t,3.05,3.74))
 distanceFog.density=.016-.006*T.MathUtils.smoothstep(t,-3,-1)*(1-T.MathUtils.smoothstep(t,2,3))
 const court=t< -4.7
 if(court!==sun.userData.court){
 sun.userData.court=court
 if(court){sun.position.set(4,18,47);sun.target.position.set(-7,0,30)}
 else {sun.position.set(-19,12,-1);sun.target.position.set(-12,0,4)}
 sun.shadow.needsUpdate=true
 }
 if(!preparing&&t<2.3&&(exportTime!==undefined||!frame||performance.now()-shadowTime>180)){
  sun.shadow.needsUpdate=true;shadowTime=performance.now()
 }
 const outside=1-T.MathUtils.smoothstep(t,1.82,2.95)
 ambient.intensity=.195+outside*.99;sun.intensity=outside*(court?1.76:1.05)
 scene.environmentIntensity=(.22+outside*.43)*cabinPower+inCab*.11
 ambient.intensity=ambient.intensity*cabinPower+inCab*.43
 ambient.color.set(0xfff6e3).lerp(new T.Color(0xffac73),glow).lerp(new T.Color(0x596dbc),night)
 distanceFog.color.set(0xd3dce6).lerp(new T.Color(0xf1a366),glow).lerp(new T.Color(0x141c39),night)
 distanceFog.density+=.004*glow+.004*night
 if(t>10){
  sun.intensity=1.32*T.MathUtils.smoothstep(t,10,11.5)*(1-night)*(1-.61*glow)
  sun.color.set(0xffefcc).lerp(new T.Color(0xffaa5a),glow)
 }else sun.color.set(0xffebca)
 outdoors.visible=t> -6.4;inside.visible=t>1.26
 neighbours.visible=t>2.95&&t<24.23
 // The opaque vestibule hides the berth banks until the sightline opens.
 const bayInSight=t>2.94&&t<25.2
 for(const o of fixedBay)o.visible=bayInSight
 for(const o of corridorMeshes)if(!(o instanceof T.Light))o.visible=t<10||t>23.05&&t<27.9
 const aboard=t>3.14
 for(const o of station)if(!(o instanceof T.Light))o.visible=Math.abs(offset)<138
 for(const o of yardDetail)o.visible=(!aboard||t>8.16&&t<24.8||t>28.5)&&Math.abs(offset)<138

 for(const o of trainObjects)o.visible=!aboard||t>27.95
 cabRoom.visible=!aboard||t>23.12
 for(const o of vestibule)o.visible=true
 door.visible=true


 finish.update(mirrorExclusions,inside,t>3?0:T.MathUtils.smoothstep(t,-1.86,-1.22))
 if(exportTime!==undefined){ renderer.render(scene,camera);return }
 if(preparing){
  renderer.setScissorTest(true)
  renderer.setScissor(0,0,2,2)
  renderView()
  renderer.setScissorTest(false)
  return
 }
 statusUI(alternate)
 renderView()
 if(t>=-5.65&&!alternate&&qualityIndex===2){
  stagedPose=t;stagedYaw=yaw;stagedPitch=pitch
 }
 if(stage)return
 clearTimeout(settle)
 if(!showingFilm&&!frame&&qualityIndex!==1)settle=window.setTimeout(()=>{
  if(frame)return
  renderScale=renderRatio();resolution(renderScale)
  if(qualityIndex!==2&&(t>=-5.65||reduced))composer.render()
  else renderer.render(scene,camera)
 },180)
}
function statusUI(alternate:boolean){
 slider.value=String(t-origin)
 const i=Math.round(t)-origin
 const titleKey=i+':'+alternate
 if(titleKey!==lastTitle){
  lastTitle=titleKey
  const label=alternate&&(i===15||i===16)?'AC 2 Tier':stageNames[i]??stops[i].name
  info.innerHTML='<small>VANDE BHARAT &nbsp; / &nbsp; SLEEPER</small><strong>'+label+'</strong>'
 }
 const target=following()
 setLabel(next,nextTitle(target)+(target?' ↓':''))
 setLabel(skip,t<6.98?'View bay ↘':t>=23?'← Berth':'← Platform')
 if(play.textContent!==(playing?'Ⅱ':'▶')){play.textContent=playing?'Ⅱ':'▶';play.setAttribute('aria-label',playing?'Pause journey':'Play journey')}
}
function leaveFilm(hold=false){
 if(!film||!showingFilm)return
 cancelAnimationFrame(filmFrame)
 showingFilm=false
 film.video.pause()
 t=goal=film.position();velocity=0;playing=false
 if(!hold){
  waterOffset=film.video.currentTime-performance.now()*.001
  draw()
  film.video.hidden=true
  if(film.scroll&&!film.scroll.failed)film.scroll.request(nearest(film.scroll.poses,t),0)
 }
}
function playFilm(source:Film){
 const video=source.video
 cancelAnimationFrame(frame);frame=0;clearTimeout(settle)
 source.seek(t)
 playing=showingFilm=true;goal=end;velocity=0
 statusUI(false)
 const liveFallback=()=>{
  if(!showingFilm)return
  leaveFilm();film=undefined;go(end,true)
 }
 video.onerror=liveFallback
 video.onended=()=>{leaveFilm();go(end)}
 video.onplaying=()=>{if(showingFilm){hideScroll();video.hidden=false}}
 function sync(){
  if(!showingFilm)return
  t=source.position()
  if(source.scroll&&!source.scroll.failed)source.scroll.request(nearest(source.scroll.poses,t),1)
  recordedUI()
  filmFrame=requestAnimationFrame(sync)
 }
 void video.play().catch(liveFallback)
 sync()
}
function recordedUI(){
  statusUI(false)
  tiers.hidden=t<6.82||t>8.36
  extras.hidden=t<9||t>23.6;extras.style.display=extras.hidden?'none':'flex'
  cabVisit.hidden=t<22.96
  audio(t,Math.max(0,(departure(t+.01)-departure(t-.01))/.867))
  setLabel(lampSwitch,'Lamp on');setLabel(shadeSwitch,'Lower blind')
}
let scrollCursor:number|undefined,scrollSpeed=0
let centreTime=0,centreYaw=0,centrePitch=0
function normalView(){
 return qualityIndex===2&&camera.aspect>=1.3&&
  !(showTwo&&t>6.42)&&!lampOn&&!blindDown&&lampLevel<.0004&&blindLevel<.0004&&
  Math.abs(yaw)+Math.abs(pitch)+Math.abs(lookX)+Math.abs(lookY)<.001
}
function scrollTick(track:ScrollFilm,dt:number){
 const cursor=scrollCursor??nearest(track.poses,t)
 const target=nearest(track.poses,goal)
 const distance=target-cursor,dir=Math.sign(distance)
 // A wheel gesture moves the target. Integrate motion in source-frame
 // coordinates so the original camera easing through the door is preserved.
 const limit=120+72*T.MathUtils.smoothstep(Math.abs(distance),120,510)
 // Reverse on the next present. Ramping through zero used to repeat a
 // single sample over several refreshes even with a fully decoded cache.
 const prior=dir*scrollSpeed>0?Math.abs(scrollSpeed):120
 const speed=dir*T.MathUtils.clamp(limit,prior-dt*1600,prior+dt*1600)
 const delta=dir*Math.max(1,Math.abs(speed)*Math.min(dt,.022))
 const nextCursor=distance===0||dir*delta>=Math.abs(distance)?target:T.MathUtils.clamp(cursor+delta,0,track.poses.length-1)
 const i=Math.round(nextCursor)
 const presented=track.present(i,dir)
 if(presented){
  if(film&&!film.video.hidden)film.video.hidden=true
  scrollCursor=nextCursor
  scrollSpeed=nextCursor===target?0:speed
  velocity=0
  t=nextCursor===target?goal:track.poses[i]
  recordedUI()
 }
 frame=presented&&nextCursor===target?0:requestAnimationFrame(tick)
 if(!frame&&t>=-5.65){
  // Warm the matching interactive camera behind the held master at rest.
  clearTimeout(settle)
  settle=window.setTimeout(()=>{
   if(!frame&&!showingFilm&&!track.layer.hidden&&normalView())draw(true)
  },140)
 }
 // Return to the moving water and koi when resting in the forecourt.
 if(!frame&&t< -5.65){
  waterOffset=i/120-performance.now()*.001
  draw()
 }
}
let velocity=0,lookX=0,lookY=0
let renderScale=1,frameCost=17,samples=0,fastFrames=0
function resolution(ratio:number){
 if(Math.abs(renderer.getPixelRatio()-ratio)>.013)renderer.setPixelRatio(ratio)
}
function adapt(ms:number){
 if(qualityIndex!==0||ms>100||ms<5)return
 if(ms<10)fastFrames++
 frameCost+=(ms-frameCost)*.085
 if(++samples<72)return
 samples=0
 const size=Math.max(innerWidth,innerHeight)
 const floor=Math.min(renderRatio(),Math.max(Math.min(1,1120/size),renderRatio()*.78))
 const budget=fastFrames>12?11.8:19
 const next=frameCost>budget?Math.max(floor,renderScale*.86):
  frameCost<budget*.79?Math.min(renderRatio(),renderScale*1.15):renderScale
 if(Math.abs(next-renderScale)>.04){renderScale=next;resolution(next)}

}
function animate(){
 if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
}
function tick(now:number){
 if(t!==goal)adapt(now-last)
 const dt=T.MathUtils.clamp((now-last)*.001,0,.055);last=now
 const track=film?.scroll
 const blend=reduced?1:1-Math.exp(-dt*22)
 blindLevel+=(Number(blindDown)-blindLevel)*(reduced?1:1-Math.exp(-dt*5))
 lampLevel+=(Number(lampOn)-lampLevel)*blend
 if(centreTime){
  // End a look with a finite ease, so travel rejoins the warm master
  // without spending several expensive renders on subpixel tail motion.
  const amount=1-T.MathUtils.smoothstep(now-centreTime,0,165)
  yaw=centreYaw*amount;pitch=centrePitch*amount
  if(!amount)centreTime=0
 }else{
  yaw+=(lookX-yaw)*blend;pitch+=(lookY-pitch)*blend
 }
 if(track&&!track.failed&&!playing&&!reduced&&normalView()&&!(showTwo&&goal>6.42)){
  centreTime=0;yaw=pitch=0;lampLevel=blindLevel=0
  scrollTick(track,dt)
  return
 }
 // Integrate short steps so trackpad bursts and dropped frames have the same
 // damping. Use a slower turn rate when stepping across the gap and turning.
 const rotateOnly=t===goal&&stagedPose===t&&!showTwo&&qualityIndex===2&&
  !lampOn&&!blindDown&&lampLevel===0&&blindLevel===0
 const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps
 for(let k=0;k<steps;k++){
  const delta=goal-t
  const turn=Math.max(1-T.MathUtils.smoothstep(Math.abs(t-2.48),.05,.9),T.MathUtils.smoothstep(t,7.87,8.54)*(1-T.MathUtils.smoothstep(t,9,9.65)))
  const limit=(playing ? .395 : 1.27)*(1-.31*turn)
  const desired=T.MathUtils.clamp(delta*6,-limit,limit)
  velocity+=(desired-velocity)*(1-Math.exp(-h*(playing?9:18)))
  t=T.MathUtils.clamp(t+velocity*h,origin,end)
 }
 if((Math.abs(t-goal)<.0015&&Math.abs(velocity)<.023)||reduced&&!playing){
  t=goal;velocity=0;playing=false
 }
 if(t===goal){velocity=0;playing=false}
 if(t===goal&&Math.abs(yaw-lookX)+Math.abs(pitch-lookY)+Math.abs(Number(blindDown)-blindLevel)+Math.abs(Number(lampOn)-lampLevel)<.0004){
  yaw=lookX;pitch=lookY;frame=0
  if(track&&!track.failed&&!reduced&&normalView()){
   scrollTick(track,dt)
   return
  }
 }else frame=requestAnimationFrame(tick)
 if(track&&!track.failed&&qualityIndex===2&&camera.aspect>=1.3)track.request(nearest(track.poses,t),Math.sign(goal-t))
 if(rotateOnly){
  hideScroll()
  // A pure head turn leaves all world transforms, lighting and shadows intact.
  camera.rotation.y+=yaw-stagedYaw;camera.rotation.x+=pitch-stagedPitch
  stagedYaw=yaw;stagedPitch=pitch
  if(t<3)finish.update(mirrorExclusions,inside,T.MathUtils.smoothstep(t,-1.86,-1.22))
  scene.matrixWorldAutoUpdate=false
  try{renderView()}finally{scene.matrixWorldAutoUpdate=true}
 }else draw()
}
function go(value:number,auto=false){
 if(!ready)return
 clearTimeout(settle)
 leaveFilm(!!film?.scroll&&!film.scroll.failed&&normalView()&&!auto&&!reduced)
 clearTimeout(wheelIdle)
 if(!centreTime&&!reduced&&qualityIndex===2&&film?.scroll&&(yaw||pitch)){
  centreYaw=yaw;centrePitch=pitch;centreTime=performance.now()
 }
 playing=auto;goal=T.MathUtils.clamp(value,origin,end);lookX=lookY=0
 if(goal===t)velocity=0
 animate()
}
slider.oninput=()=>{
 const value=Number(slider.value)
 leaveFilm();hideScroll();t=value+origin;go(t)
}
next.onclick=()=>go(following()+origin)
skip.onclick=()=>go(t<6.98||t>=23?7:-1)
play.onclick=()=>{
 if(!ready)return
 clearTimeout(wheelIdle)
 if(showingFilm){leaveFilm();return}
 // A customised view stays live. The recording follows the standard camera.
 if(!playing&&t<end&&film&&normalView()&&!showTwo){
  playFilm(film);return
 }
 go(playing?t:t===end?origin:end,!playing)
}
const el=renderer.domElement
let x=0,y=0,dragLength=0,touchForward=false
el.onpointerdown=e=>{leaveFilm();dragLength=0;touchForward=false;x=e.clientX;y=e.clientY;el.setPointerCapture(e.pointerId)}
el.onpointermove=e=>{
 if(!el.hasPointerCapture(e.pointerId))return
 const dx=e.clientX-x,dy=e.clientY-y;dragLength+=Math.hypot(dx,dy);x=e.clientX;y=e.clientY
 if(e.pointerType==='touch'&&Math.abs(dy)>Math.abs(dx)){
  const reverse=(goal-t)*dy>0
  touchForward=dy<0;go((playing||reverse?t:goal)-dy/290)
 }
 else {centreTime=0;lookX=T.MathUtils.clamp(lookX+dx*.004,-.88,.88);lookY=T.MathUtils.clamp(lookY+dy*.004,-.65,.65);animate()}
}
// A stopped visitor can tap the doorway itself, including on touch screens.
el.onpointerup=e=>{
 if(e.pointerType==='touch'&&touchForward&&dragLength>6&&atBoardingDoor(goal)){go(4);return}
 if(dragLength>6||playing||e.button!==0||!el.hasPointerCapture(e.pointerId))return
 if(t>=.45&&t<4)go(4)
 else if(t>=4&&t<6)go(7)
 else if(t>=26.25&&t<30)go(end)
}
// Start before the threshold so a short Retina wheel delta cannot strand
// the camera outside. Wheel distances arrive in CSS units.
function atBoardingDoor(position:number){return position>=1.55&&position<3.65}
let wheelIdle=0
window.onwheel=e=>{
 if(!e.deltaY||e.ctrlKey)return
 const delta=T.MathUtils.clamp(e.deltaY*(e.deltaMode?18:1)/540,-.55,.55)
 const reverse=(goal-t)*delta<0
 go((playing||reverse?t:goal)+delta)
 clearTimeout(wheelIdle)
 // Only complete a forward approach that ends on the threshold.
 if(delta>0&&atBoardingDoor(goal))wheelIdle=window.setTimeout(()=>{
  if(!playing&&atBoardingDoor(goal))go(4)
 },280)
}
window.onkeydown=e=>{
 if(e.key.startsWith('Arrow')){e.preventDefault();go(Math.round(playing?t:goal)+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))}
 if(e.key==='Escape')go(origin)
 if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();(play as HTMLElement).click()}
}
function renderRatio(){
 const size=Math.max(innerWidth,innerHeight),native=window.devicePixelRatio||1
 if(qualityIndex===1)return Math.min(1,960/size)
 if(qualityIndex===2)return (3840+.001)/size
 return Math.min(native,2,2560/size)
}
function resize(){
 camera.aspect=innerWidth/innerHeight
 renderScale=renderRatio();renderer.setPixelRatio(renderScale);renderer.setSize(innerWidth,innerHeight);// Keep the post-process attachments at native size only for settled AO.
 composer.setPixelRatio(Math.min(renderScale,1920/Math.max(innerWidth,innerHeight)))
 composer.setSize(innerWidth,innerHeight);draw()
}
let movePeople=(_t:number,_travel:number)=>{}
window.onresize=resize;resize()
function waterClock(){
 if(!showingFilm&&scrollCursor===undefined&&exportTime===undefined&&ready&&!frame&&!document.hidden&&!reduced&&t< -5.65){entry(t,performance.now()*.001+waterOffset);renderer.render(scene,camera)}
 setTimeout(waterClock,52)
}
waterClock()
// Warm all view-dependent lighting and mirror programs without presenting
// intermediate poses, mutating input state, or waiting for a camera cut.
// Seed depth from rigid, opaque front faces only. Cutouts, glass, moving
// characters and custom vertex shaders still use their own normal pass.
const depthOnly=new T.MeshBasicMaterial({colorWrite:false})
function renderView(){
 if(qualityIndex!==2||t<3||t>26||exportTime!==undefined){
  renderer.render(scene,camera)
  return
 }
 const mask=camera.layers.mask,shadow=renderer.shadowMap.enabled
 try{
  scene.overrideMaterial=depthOnly
  camera.layers.set(9)
  renderer.shadowMap.enabled=false
  renderer.render(scene,camera)
 }finally{
  renderer.shadowMap.enabled=shadow
  scene.overrideMaterial=null
  camera.layers.mask=mask
 }
 renderer.autoClear=false
 const update=scene.matrixWorldAutoUpdate
 scene.matrixWorldAutoUpdate=false
 try{renderer.render(scene,camera)}finally{
  scene.matrixWorldAutoUpdate=update
  renderer.autoClear=true
 }
}
async function prepareJourney(){
 scene.traverse(o=>{
  if(!(o instanceof T.Mesh)||o instanceof T.SkinnedMesh||o.morphTargetInfluences)return
  const m=o.material
  if(m instanceof T.MeshStandardMaterial&&m.side===T.FrontSide&&!m.transparent&&m.depthWrite&&
     !m.alphaTest&&!m.alphaHash&&!m.displacementMap&&!m.polygonOffset&&!(m instanceof T.MeshPhysicalMaterial&&m.transmission)&&
     m.onBeforeCompile===T.Material.prototype.onBeforeCompile)o.layers.enable(9)
 })
 const start=t
 preparing=true
 try{
  const positions=[-6.395,-3.8,-1.898,-1.842,-1.305,-1,.67,1.29,1.69,2.37,2.51,3.03,3.51,4.26,5.68,6.98,8.54,9,10.26,11.32,14.8,15.96,18.72,22.48,26.91,29.14,31]
  for(const [i,stop] of positions.entries()){
   t=stop;draw()
   progress(38+25*(i+1)/positions.length,i<8?'Preparing platform and boarding…':i<14?'Preparing the sleeper coach…':'Preparing the overnight journey…')
   if(i%3===0)await new Promise(requestAnimationFrame)
  }
 }finally{
  preparing=false;t=start;sun.shadow.needsUpdate=true;draw()
  last=performance.now()
 }
}
async function load(){
 progress(36,'Loading passengers and materials…')
 const [update]=await Promise.all([crowd(scene,shade),entry.ready])
 movePeople=update
 await prepareJourney()
 // Wait for the last warm-up draw to clear the GPU queue.
 const gl=renderer.getContext() as WebGL2RenderingContext
 const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 if(fence){
  gl.flush()
  while(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)await new Promise(requestAnimationFrame)
  gl.deleteSync(fence)
 }
 if(import.meta.env.MODE!=='master'&&import.meta.env.MODE!=='public-live'&&!new URLSearchParams(location.search).has('live')){
  film=await preloadFilm(loader,progress)
 }
 if(film&&camera.aspect>16/9)draw()
 renderer.domElement.dataset.playback=film?'preloaded':'live'
 progress(100,film?'4K journey ready':'Live 3D ready')
 await new Promise(requestAnimationFrame)
 if(import.meta.env.MODE==='master'){
  clearTimeout(settle)
  Object.assign(window,{capturePose:(position:number,seconds:number)=>{
   exportTime=seconds;t=position;draw()
  }})
 }
 ready=true;renderer.domElement.dataset.ready='true'
 loader.classList.add('ready')
 setTimeout(()=>loader.remove(),500)
}
load().catch(error=>{console.error(error);progress(0,'Could not load the journey. Check the connection and reload.')})
