import {landscape} from '../environment/landscape'
import {letters} from './letters'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import type {createPrimitives} from '../core/primitives'
import type {buildExterior} from '../train/exterior'
import type {createEngine} from '../core/engine'
import type {buildInterior} from '../train/interior'

type M=T.Material

export function buildPlatform({mat, texture, rand, mesh, rod, black,
    box, steel, led, white, path, lamp,
    roomLamps, sign}: ReturnType<typeof createPrimitives>,
  {slate, rubber, yellow, startOutside, outdoors, trainObjects,
    stationStart}: ReturnType<typeof buildExterior>,
  {scene, renderer, skyDome}: ReturnType<typeof createEngine>,
  {interiorLights}: ReturnType<typeof buildInterior>){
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
 const stationNames:{start:T.Group,arrival:T.Group}[]=[]
 function nameBoard(x:number,z:number){
  const w=3.286,h=1.561,y=1.956
  box(x,y,z,.35,h*.992,w*.996,deepBlue,.174).scale.x=.489
  for(const side of [-1,1]){
  const board=new T.Group();board.position.set(x+.094*side,y,z);board.rotation.y=side*Math.PI/2;scene.add(board)
  board.add(new T.Mesh(new RoundedBoxGeometry(w-.084,h-.085,.285,4,.142),yellow));board.children[0].scale.z=.147
  const start=new T.Group(),arrival=new T.Group()
  arrival.visible=false;board.add(start,arrival);stationNames.push({start,arrival})
  for(let j=0;j<3;j++)letters(start,11+j,0,.451-j*.411,.023,w-.237,.226,.009,deepBlue)
  letters(arrival,17,0,.286,.023,1.05,.47,.009,deepBlue)
  letters(arrival,18,0,-.275,.023,1.93,.321,.009,deepBlue)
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
 return {
    ambient, horizon, mirrorExclusions, shade, station, stationNames,
    stationOffsets, sun, yardDetail
 }
}
