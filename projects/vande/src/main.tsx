import {headTurn} from './camera/head-turn'
import {nearest,type ScrollFilm} from './playback/scroll-film'
import {preloadFilm,type Film} from './playback/film'
import {end,routeLength,departure,sample,stops,walkPace} from './camera/layout'
import {entrance} from './station/entrance'
import {crowd} from './passengers/people'
import * as T from 'three'
import './ui/style.css'
import {createEngine} from './core/engine'
import {createPrimitives} from './core/primitives'
import {buildInterior} from './train/interior'
import {buildExterior} from './train/exterior'
import {buildPlatform} from './station/platform'
import {createControls} from './ui/controls'

const loader=document.getElementById('load')!
function progress(value:number,text:string){
 loader.querySelector('progress')!.value=value
 loader.querySelector('p')!.textContent=text
}
let film:Film|undefined,showingFilm=false,filmFrame=0
let ready=false
progress(14,'Building the station and coach…')

// Construction order sets the scene ranges used by batching and mirror visibility.
const engine=createEngine()
const primitives=createPrimitives(engine)
const interior=buildInterior(primitives, engine)
const exterior=buildExterior(primitives, engine, interior)
const platform=buildPlatform(primitives, exterior, engine, interior)
const controls=createControls(leaveFilm, resize)

const {scene, renderer, camera, skyDome, distanceFog, composer}=engine
const {mat, grain, white, led, pattern, roomLamps}=primitives
const {alloy, corridorMeshes, doorLite, lining, smokedGlass, corridorWhite,
    corridorFloor, corridorTint, cabinChrome, cabinSteel, baySurfaces, rail,
    satin, windowGlass, interiorLights, spill, bayLights, threeTier,
    twoTier, partition, neighbours, fixedBay}=interior
const {inside, finish, coatings, enamel, roofPaint, brightTrim,
    satinSteel, windowFacing, laminate, cabWalk, door, outdoors,
    trainObjects, cabRoom, vestibule}=exterior
const {station, horizon, stationOffsets, stationNames, sun, ambient,
    yardDetail, mirrorExclusions, shade}=platform
const {lampSwitch, shadeSwitch, cabVisit, origin, extras, audio,
    options, play, nav, slider, info, next,
    skip, closeOptions}=controls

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
 return ({0:'Restart ↺',2:'Fountain',5:'Enter station',8:'Platform 5',11:'Board train',13:t<1.58?'Board train':'Enter aisle',16:'Walk to bay',17:'Window',18:'Side berth',19:'Settle in',20:'Depart',21:'City',23:'Fields',26:'Dusk',28:'Night',30:'Morning',32:'Mumbai arrival',36:'Vestibule',38:'Cab',40:'Console'} as Record<number,string>)[stage]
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
const turnView=headTurn(renderer,scene,camera)
let stagedPose=NaN,stagedYaw=0,stagedPitch=0
function draw(stage=false){
 turnView.cancel()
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
 laminate.opacity=.52-.34*inCab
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
  // Swap while the shared station is out of sight. Works in reverse too.
  for(const {start,arrival} of stationNames){
   start.visible=travel<routeLength/2;arrival.visible=!start.visible
  }
  travelOffset=offset
 }
 movePeople(t,offset)
 if(alternate){
 const amount=T.MathUtils.smoothstep(t,6.42,7)*(1-T.MathUtils.smoothstep(t,7,8))
 camera.position.y-=.042*amount;camera.rotateX(-.206*amount);p.fov+=amount*Math.min(30,123-p.fov)
 }
 // Match object-fit:cover when a wide monitor crops the master vertically.
 const crop=film&&controls.qualityIndex===2?Math.min(1,16/9/camera.aspect):1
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
 scene.environmentIntensity=(.22+outside*.43)*cabinPower+inCab*.23
 ambient.intensity=ambient.intensity*cabinPower+inCab*.54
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


 finish.update(mirrorExclusions,inside,t>3?0:T.MathUtils.smoothstep(t,-1.86,-1.22),stage&&t>=1.55)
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
 if(t>=-5.65&&!alternate&&controls.qualityIndex===2){
  stagedPose=t;stagedYaw=yaw;stagedPitch=pitch
 }
 if(stage){
  if(t>=1.55&&t<26)turnView.prepare(()=>!frame&&!showingFilm&&stagedPose===t&&normalView())
  return
 }
 clearTimeout(settle)
 if(!showingFilm&&!frame&&controls.qualityIndex!==1)settle=window.setTimeout(()=>{
  if(frame)return
  renderScale=renderRatio();resolution(renderScale)
  if(controls.qualityIndex!==2&&(t>=-5.65||reduced))composer.render()
  else renderer.render(scene,camera)
 },180)
}
let entryState:boolean|undefined
function statusUI(alternate:boolean){
 const opening=t===origin&&!playing
 if(entryState!==opening){
  entryState=opening
  document.body.classList.toggle('at-entry',opening)
  if(opening)options.prepend(play)
  else nav.prepend(play)
 }
 slider.value=String(t-origin)
 const i=Math.round(t)-origin
 const titleKey=i+':'+alternate
 if(titleKey!==lastTitle){
  lastTitle=titleKey
  const label=alternate&&(i===15||i===16)?'AC 2 Tier':stageNames[i]??stops[i].name
  info.innerHTML='<small>BANGALORE &nbsp; → &nbsp; MUMBAI</small><strong>'+label+'</strong>'
 }
 const target=following()
 setLabel(next,opening?'Enter ↓':nextTitle(target)+(target?' ↓':''))
 setLabel(skip,t<6.98?'View bay ↘':t>=23?'← Berth':'← Platform')
 const playText=opening?'Play journey':playing?'Ⅱ':'▶'
 if(play.textContent!==playText){play.textContent=playText;play.setAttribute('aria-label',playing?'Pause journey':'Play journey')}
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
  // Avoid reconfiguring the media clock for every fractional camera step.
  const rate=Math.round(walkPace(t)*100)/100
  if(Math.abs(video.playbackRate-rate)>.005)video.playbackRate=rate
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
 return controls.qualityIndex===2&&camera.aspect>=1.3&&
  !(showTwo&&t>6.42)&&!lampOn&&!blindDown&&lampLevel<.0004&&blindLevel<.0004&&
  Math.abs(yaw)+Math.abs(pitch)+Math.abs(lookX)+Math.abs(lookY)<.001
}
function scrollTick(track:ScrollFilm,dt:number){
 if(turnView.ready)turnView.cancel()
 const cursor=scrollCursor??nearest(track.poses,t)
 const target=nearest(track.poses,goal)
 const distance=target-cursor,dir=Math.sign(distance)
 // A wheel gesture moves the target. Integrate motion in source-frame
 // coordinates so the original camera easing through the door is preserved.
 const limit=walkPace(t)*(120+72*T.MathUtils.smoothstep(Math.abs(distance),120,510))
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
 if(controls.qualityIndex!==0||ms>100||ms<5)return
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
 const rotateOnly=(t===goal||!!centreTime&&turnView.ready)&&stagedPose===t&&!showTwo&&controls.qualityIndex===2&&
  !lampOn&&!blindDown&&lampLevel===0&&blindLevel===0
 // Keep the same maximum movement per frame on a slow device.
 const travelDt=playing?dt:Math.min(dt,.07/Math.max(1.27*walkPace(t),Math.abs(velocity)))
 const steps=Math.max(1,Math.ceil(travelDt*120)),h=travelDt/steps
 for(let k=0;!rotateOnly&&k<steps;k++){
  const delta=goal-t
  const turn=Math.max(1-T.MathUtils.smoothstep(Math.abs(t-2.48),.05,.9),T.MathUtils.smoothstep(t,7.87,8.54)*(1-T.MathUtils.smoothstep(t,9,9.65)))
  const limit=(playing ? .395 : 1.27)*(1-.31*turn)*walkPace(t)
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
 if(track&&!track.failed&&controls.qualityIndex===2&&camera.aspect>=1.3)track.request(nearest(track.poses,t),Math.sign(goal-t))
 if(rotateOnly){
  hideScroll()
  // A pure head turn leaves all world transforms, lighting and shadows intact.
  camera.rotation.y+=yaw-stagedYaw;camera.rotation.x+=pitch-stagedPitch
  stagedYaw=yaw;stagedPitch=pitch
  if(turnView.ready){turnView.render();return}
  if(t<3)finish.update(mirrorExclusions,inside,T.MathUtils.smoothstep(t,-1.86,-1.22))
  scene.matrixWorldAutoUpdate=false
  try{renderView()}finally{scene.matrixWorldAutoUpdate=true}
 }else draw()
}
function go(value:number,auto=false){
 if(!ready)return
 closeOptions()
 clearTimeout(settle)
 leaveFilm(!!film?.scroll&&!film.scroll.failed&&normalView()&&!auto&&!reduced)
 clearTimeout(wheelIdle)
 if(!centreTime&&!reduced&&controls.qualityIndex===2&&film?.scroll&&(yaw||pitch)){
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
 closeOptions()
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
 if(e.key==='Escape'&&options.matches(':popover-open'))return
 if(e.key.startsWith('Arrow')){e.preventDefault();go(Math.round(playing?t:goal)+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))}
 if(e.key==='Escape')go(origin)
 if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();(play as HTMLElement).click()}
}
function renderRatio(){
 const size=Math.max(innerWidth,innerHeight),native=window.devicePixelRatio||1
 if(controls.qualityIndex===1)return Math.min(1,960/size)
 if(controls.qualityIndex===2)return (3840+.001)/size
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
 if(controls.qualityIndex!==2||t<3||t>26||exportTime!==undefined){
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
 if(film?.scroll&&!reduced&&controls.qualityIndex===2&&camera.aspect>=1.3){
  turnView.warm()
  draw()
 }else if(film&&camera.aspect>16/9)draw()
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
 document.body.classList.add('journey-ready')
 loader.classList.add('ready')
 setTimeout(()=>loader.remove(),500)
}
load().catch(error=>{console.error(error);progress(0,'Could not load the journey. Check the connection and reload.')})
