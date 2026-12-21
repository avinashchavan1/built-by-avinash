import {director,duration} from './camera/director'
import {bestSeat,quality} from './booking/layout'
import {Armchair,Users,Focus,Download,Video} from 'lucide-react'
import {rows,columns,pairs,overhead,overviewPitch,overviewFov,screenZ,screenY} from './booking/layout'
import {Pass,createTicket,loadTickets,saveTickets,showDate} from './booking/ticket'
import {Optics} from './ui/optics'
import React,{useState as state,useMemo,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {auditoriumAudio} from './audio/audio'
import {Canvas,useThree,useFrame} from '@react-three/fiber'
import {Environment,Lightformer,Html} from '@react-three/drei'
import {ArrowRight,ChevronLeft,Expand,Volume2,VolumeX,Grid2X2,Box,Play,Pause,RotateCcw,Columns2,Moon,Heart,X,Rotate3D,Check,Ticket,ChevronDown} from 'lucide-react'
import * as T from 'three'
import gsap from 'gsap'
import {room,seats} from './cinema/room'
import './ui/style.css'
import {Comparison} from './booking/Comparison'
import {portraitFlight,entranceCamera,makeFlight,drive,journey,auditorium} from './camera/journey'
type Seat=typeof seats[number]
type Mode='reel'|'compare'|'entry'|'hall'|'view'|'map'|'review'|'pay'|'ticket'
type Studio={audience:boolean,lean:boolean,recording:boolean,preview:React.RefObject<HTMLDivElement|null>,finish:(url:string,ext:string)=>void}
function Cinema({onReady,studio,onHover,video,mode,focus,pick,sound,done,split,quiet}:{onReady:()=>void,studio:Studio,onHover:(seat:Seat|null)=>void,video:React.RefObject<HTMLVideoElement|null>,split?:Seat[],quiet:boolean,sound:boolean,done:()=>void,mode:Mode,focus:Seat|null,pick:(s:Seat)=>void}){
 const model=useMemo(room,[]),{camera,gl,size,invalidate}=useThree(),cam=camera as T.PerspectiveCamera
 const {film,scene,doors,hall,chairs,fabrics,reflection}=model
 // Only static recliners cast shadows. Refresh when the hall comes into view.
 useEffect(()=>{
 gl.shadowMap.autoUpdate=false
 gl.shadowMap.needsUpdate=true
 return ()=>{gl.shadowMap.autoUpdate=true}
 },[gl])
 const sky=useRef<T.HemisphereLight>(null),fill=useRef<T.DirectionalLight>(null),front=useRef<T.PointLight>(null)
 const audioBus=useRef<ReturnType<typeof auditoriumAudio>|null>(null)
 const clipRef=useRef<ReturnType<typeof director>|null>(null),moment=useRef(0)
 const painted=useRef(false)
 useFrame(({gl})=>{
 // Optics renders at priority 1. Reveal the UI and the finished frame together.
 if(!painted.current){painted.current=true;onReady()}
 clipRef.current?.draw(gl.domElement,moment.current)
 },2)
 useEffect(()=>{
 if(mode!=='entry')return
 const id=setInterval(()=>{if(model.lobby.visible&&!document.hidden)invalidate()},1000/18)
 return ()=>clearInterval(id)
 },[mode])
 useFrame(({clock})=>{
 if(model.lobby.visible)model.animateLobby(reflection,clock.elapsedTime)
 model.crowd(studio.audience&&mode!=='hall'&&mode!=='entry',clock.elapsedTime)
 model.beam.time.value=clock.elapsedTime;if(sound)audioBus.current?.update(cam,auditorium(journey.progress))})
 useEffect(()=>{
 if(sound){
 try{audioBus.current??=auditoriumAudio(film.v);audioBus.current.ctx.resume()}catch{}
 }else audioBus.current?.ctx.suspend()
 },[sound])
 useEffect(()=>{
 const values={value:model.dim.value}
 const tween=gsap.to(values,{value:quiet?1:0,duration:2.4,onUpdate:()=>{model.setLighting(values.value)
 if(sky.current)sky.current.intensity=.64-.57*values.value
 if(fill.current)fill.current.intensity=.68-.65*values.value
 if(front.current)front.current.intensity=23-22*values.value
 invalidate()}})
 return ()=>{tween.kill()}
 },[quiet])
 const cue=useRef(true)
 const [blocked,retry]=state(false)
 const prev=useRef(''),busy=useRef(false)
 const selected=React.useContext(Selection)
 useEffect(()=>{
 chairs.forEach((m,i)=>m.material=fabrics[seats[i].taken?1:selected.includes(seats[i])?2:0]);invalidate()
 },[selected])
 const lean=mode==='view'&&studio.lean
 const angleRef=useRef({v:0})
 useEffect(()=>{
 const index=mode==='view'&&focus?seats.indexOf(focus):-1
 const value=angleRef.current
 if(index<0){value.v=0;model.recline(-1,0);return}
 const anim=gsap.to(value,{v:lean?1:0,duration:1.25,ease:'power2.inOut',onUpdate:()=>{model.recline(index,value.v);gl.shadowMap.needsUpdate=true;invalidate()}})
 return ()=>{anim.kill()}
 },[lean,focus,mode])
 const view=mode==='reel'?'reel':mode==='entry'?'entry':mode==='view'&&focus?focus.id:'hall'
 useEffect(()=>{film.v.muted=!sound;if(sound&&film.v.dataset.manual!=='yes')film.v.play().catch(()=>{})},[sound])
 useEffect(()=>{
 const v=film.v
 video.current=v
 let id=0
 function refresh(){if(auditorium(journey.progress)>.014){film.light();invalidate()}id=v.requestVideoFrameCallback(refresh)}
 id=v.requestVideoFrameCallback(refresh)
 v.addEventListener('loadedmetadata',()=>{v.currentTime=95.15})
 const resume=()=>{if(v.paused&&v.dataset.manual!=='yes')v.play().then(()=>retry(false)).catch(()=>retry(true))}
 v.addEventListener('playing',()=>retry(false))
 window.addEventListener('pointerdown',resume)
 window.addEventListener('keydown',resume)
 resume()
 const timer=window.setTimeout(invalidate,650)
 return ()=>{clearTimeout(timer);window.removeEventListener('pointerdown',resume);window.removeEventListener('keydown',resume);v.cancelVideoFrameCallback(id);v.pause()}
 },[])
 React.useLayoutEffect(()=>{
 const aspect=size.width/size.height,flight=makeFlight(aspect),rear=hall.getObjectByName('rear')!
 const prevView=prev.current;prev.current=view
 function render(){
 let p=journey.progress
 flight(cam,doors,p);p=auditorium(p);doors.forEach(d=>reflection.children[model.lobby.children.indexOf(d)].rotation.copy(d.rotation));model.lobby.visible=p<.38;if(!hall.visible&&p>.005)gl.shadowMap.needsUpdate=true;hall.visible=p>.005;reflection.visible=p<.26;rear.visible=p>.39
 if(view==='entry'||view==='reel'){
 if(p<.05)cue.current=true
 if(cue.current&&p>=.135){
 cue.current=false
 if(film.v.readyState>=1&&film.v.dataset.manual!=='yes')film.v.currentTime=95.15
 }
 }
 document.documentElement.style.setProperty('--tour',String(journey.progress))
 document.documentElement.style.setProperty('--intro',String(Math.max(0,1-journey.progress*9)))
 document.documentElement.classList.toggle('moving',journey.progress>.002&&p<1)
 film.v.volume=.84*T.MathUtils.smoothstep(p,.025,.37)
 invalidate()
 }
 if(view==='reel'){
 const subject=selected[0]||focus||bestSeat()||seats[98]
 if(film.v.paused){film.v.dataset.manual="no";film.v.play().catch(()=>{})}
 const output=director(selected.length?selected:[subject])
 clipRef.current=output
 studio.preview.current?.replaceChildren(output.surface)
 const clock={t:0}
 let live=true,rec:ReturnType<typeof output.record>|undefined
 const draw=()=>{
 const t=moment.current=clock.t
 journey.progress=Math.min(1,t/14)
 render()
 if(t>=14){
 const k=T.MathUtils.smootherstep(t,14,17.7)
 cam.position.lerp(new T.Vector3(subject.x,subject.y+1.28,subject.z-.09),k)
 cam.position.y+=1.1*Math.sin(k*Math.PI)
 const d=subject.z-.09-screenZ
 cam.rotation.set(T.MathUtils.lerp(overviewPitch,Math.atan2(screenY-subject.y-1.28,Math.hypot(subject.x,d)),k),k*Math.atan2(subject.x,d),0,'YXZ')
 cam.fov=T.MathUtils.lerp(overviewFov(aspect),99,k);cam.updateProjectionMatrix()
 }
 model.setLighting(T.MathUtils.smoothstep(t,15.6,18.3))
 }
 draw()
 if(studio.recording){
 try{rec=output.record(sound?audioBus.current?.record.stream:undefined,url=>{
 if(live)studio.finish(url,rec?.ext||'webm')
 else if(url)URL.revokeObjectURL(url)
 })}catch{studio.finish('','')}
 }
 const clip=gsap.to(clock,{t:duration,duration,ease:'none',repeat:studio.recording?0:-1,onUpdate:draw,onComplete:()=>rec?.stop()})
 return ()=>{live=false;clip.kill();rec?.stop();clipRef.current=null;output.surface.remove();model.setLighting(0)}
 }
 if(view==='entry'){
 busy.current=false
 drive(p=>{if(p>=.9999)done()},render)
 render()
 return ()=>{gsap.killTweensOf(journey)}
 }
 journey.progress=journey.target=1
 let eye=view!=='hall'&&focus
 if(prevView==='entry'&&!eye){render();cam.rotation.y=0;return}
 let dest=eye?{x:eye.x,y:eye.y+1.28-(lean?.085:0),z:eye.z-.09+(lean?.138:0)}:overhead
 const yaw=eye?Math.atan2(eye.x,dest.z-screenZ):0
 const pitch=eye?Math.atan2(screenY-dest.y,Math.hypot(eye.x,dest.z-screenZ))+(lean?.062:0):overviewPitch
 const fov=eye?Math.min(122,Math.max(59,2*Math.atan(.91/aspect)*180/Math.PI)):overviewFov(aspect)
 cam.rotation.y=yaw+Math.atan2(Math.sin(cam.rotation.y-yaw),Math.cos(cam.rotation.y-yaw))
 busy.current=true
 const tl=gsap.timeline({defaults:{duration:1.3,ease:'power2.inOut'},onUpdate:()=>{cam.updateProjectionMatrix();invalidate()},onComplete:()=>{busy.current=false}})
 tl.to(cam.position,dest,0).to(cam.rotation,{y:yaw,x:pitch,z:0},0).to(cam,{fov},0)
 return ()=>{tl.kill()}
 },[view,size.width,size.height,lean,studio.recording])
 useEffect(()=>{
 const el=gl.domElement,ray=new T.Raycaster()
 let drag=false,x=0,y=0,total=0,hover=-1
 function hit(e:PointerEvent){
 let r=el.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-2*(e.clientY-r.top)/r.height),cam)
 return chairs.indexOf(ray.intersectObjects(chairs,false)[0]?.object as T.Mesh)
 }
 function down(e:PointerEvent){if(mode==='reel'||mode==='compare'||busy.current)return;drag=true;el.setPointerCapture(e.pointerId);x=e.clientX;y=e.clientY;total=0}
 function move(e:PointerEvent){
 if(busy.current)return
 if(drag&&mode!=='entry'){
 highlight(-1)
 let dx=e.clientX-x,dy=e.clientY-y;total+=Math.abs(dx)+Math.abs(dy);x=e.clientX;y=e.clientY
 cam.rotation.y=(cam.rotation.y+dx*.005)%(Math.PI*2);cam.rotation.x=T.MathUtils.clamp(cam.rotation.x+dy*.005,-1.52,1.52);invalidate();return}
 if(mode!=='hall')return
 highlight(hit(e))
 }
 function highlight(i:number){
 if(i===hover)return
 onHover(seats[i]??null)
 if(hover>=0)chairs[hover].material=fabrics[seats[hover].taken?1:selected.includes(seats[hover])?2:0]
 hover=i;el.style.cursor=i<0?'grab':seats[i].taken?'not-allowed':'pointer'
 if(i>=0&&!seats[i].taken&&!selected.includes(seats[i]))chairs[i].material=fabrics[3];invalidate()
 }
 function up(e:PointerEvent){if(!drag)return;drag=false;if(total>5||mode!=='hall')return;let a=seats[hit(e)];if(a&&!a.taken)pick(a)}
 function wheel(e:WheelEvent){if(mode!=='view'||busy.current)return;cam.fov=T.MathUtils.clamp(cam.fov+e.deltaY*.048,38,144);cam.updateProjectionMatrix();invalidate()}
 el.onpointerleave=()=>highlight(-1);el.onpointercancel=()=>{drag=false;highlight(-1)}
 el.onpointerdown=down;el.onpointermove=move;el.onpointerup=up;el.onwheel=wheel
 return ()=>{highlight(-1);el.onpointerleave=el.onpointercancel=el.onpointerdown=el.onpointermove=el.onpointerup=el.onwheel=null;el.style.cursor=''}
 },[mode,selected,onHover])
 return <>{blocked&&<Html fullscreen style={{pointerEvents:'none'}}><button style={{pointerEvents:'auto',margin:'120px auto'}} onClick={()=>film.v.play().catch(()=>retry(true))}>Play trailer</button></Html>}<Optics pair={split}/><primitive object={scene}/><Environment resolution={64}><Lightformer intensity={3} color="#ffe4be" position={[0,4,4]} scale={[10,4,1]}/><Lightformer intensity={2} position={[0,3,-12]} scale={[12,5,1]}/></Environment>
 <hemisphereLight ref={sky} intensity={.64} color="#ffe9e0" groundColor="#ad7970"/>
 <directionalLight ref={fill} position={[3,8,5]} intensity={.68} color="#ffe2be" castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-bias={-.00025} shadow-normalBias={.035} target-position={[0,0,-5]}/>
 <pointLight ref={front} position={[0,3,3]} intensity={23} color="#ffd292"/></>
}
const Selection=React.createContext<Seat[]>([])
const money=(n:number)=>'₹'+n.toLocaleString('en-IN')
function App(){
 const [ready,setReady]=state(false)
 const camera=useMemo(()=>entranceCamera(window.innerWidth/Math.max(1,window.innerHeight)),[])
 const [mode,set]=state<Mode>('entry'),[focus,look]=state<Seat|null>(null),[chosen,select]=state<Seat[]>([]),[sound,mute]=state(false),[expanded,expand]=state(false)
 const [tickets,book]=state(()=>{
 const past=loadTickets(),today=showDate()
 for(const b of past)if(b.date===today)for(const a of seats)if(b.seats.includes(a.id))a.taken=true
 return past
 })
 const [audience,populate]=state(false),[lean,recline]=state(false),[recording,record]=state(false)
 const [result,saveFilm]=state({url:'',ext:'',error:false})
 const preview=useRef<HTMLDivElement>(null)
 useEffect(()=>()=>{if(result.url)URL.revokeObjectURL(result.url)},[result.url])
 function finish(url:string,ext:string){saveFilm({url,ext,error:!url});record(false)}
 function openReel(){pause(false);saveFilm({url:'',ext:'',error:false});record(false);set('reel')}
 const [history,showHistory]=state(false),[saved,persist]=state(true)
 const [hovered,setHovered]=state<Seat|null>(null)
 const [combos,snacks]=state(0)
 const [folded,fold]=state(false)
 const [quiet,dim]=state(false),[split,compare]=state<Seat[]>([])
 function compareViews(){
 const first=focus&&!focus.taken?focus:chosen[0]||seats.find(a=>a.id==='C9'&&!a.taken)||seats.find(a=>!a.taken)
 if(!first)return
 const second=chosen.find(a=>a!==first)||seats.find(a=>a!==first&&!a.taken&&a.id==='H10')||seats.find(a=>a!==first&&!a.taken)
 if(second){fold(false);compare([first,second]);set('compare')}
 }
 const video=useRef<HTMLVideoElement|null>(null),[paused,pause]=state(false)
 function playback(restart=false){
 const v=video.current;if(!v)return
 if(restart)v.currentTime=0
 if(v.paused||restart){v.dataset.manual='no';v.play().then(()=>pause(false)).catch(()=>pause(true))}
 else {v.dataset.manual='yes';v.pause();pause(true)}
 }
 function reset(){if(paused)playback();journey.progress=journey.target=0;set('entry')}
 useEffect(()=>{
 if(history||(mode!=='entry'&&mode!=='hall'))return
 let y=0
 function scroll(delta:number){
 if(mode==='hall'&&delta>=0)return
 if(mode==='hall'){journey.progress=journey.target=Math.max(0,1+delta/4700);set('entry');return}
 journey.run((journey.playing?journey.progress:journey.target)+delta/4700)
 }
 function wheel(e:WheelEvent){if(!e.ctrlKey){e.preventDefault();scroll(e.deltaY*(e.deltaMode?32:1))}}
 function start(e:TouchEvent){y=e.touches[0].clientY}
 function move(e:TouchEvent){if(mode==='entry'){let n=e.touches[0].clientY;scroll(2.3*(y-n));y=n}}
 function key(e:KeyboardEvent){if(e.key==='ArrowDown')scroll(230);if(e.key==='ArrowUp')scroll(-230);if(e.key==='Escape'&&mode==='entry')journey.run(0)}
 window.addEventListener('wheel',wheel,{passive:false});window.addEventListener('touchstart',start);window.addEventListener('touchmove',move);window.addEventListener('keydown',key)
 return ()=>{window.removeEventListener('wheel',wheel);window.removeEventListener('touchstart',start);window.removeEventListener('touchmove',move);window.removeEventListener('keydown',key)}
 },[mode,history])
 const audio=useRef<AudioContext|null>(null)
 function ding(){if(!sound)return;const a=audio.current!,o=a.createOscillator(),g=a.createGain();o.frequency.value=440;g.gain.value=.045;g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+.32);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+.35)}
 const ids=chosen.map(s=>s.id).join(', '),total=(chosen.length?combos*350:0)+chosen.reduce((n,s)=>n+s.price,0)
 const toggle=(a:Seat)=>select(chosen.includes(a)?chosen.filter(b=>b!==a):[...chosen,a])
 function pick(a:Seat){recline(false);look(a);set('view')}
 function pair(){
 const a=pairs()[0];if(a){select([a,seats[seats.indexOf(a)+1]]);look(a);set('map')}}
 function confirmBooking(){
 if(!chosen.length||chosen.some(s=>s.taken))return
 const next=[createTicket(chosen.map(s=>s.id),combos,total),...tickets]
 persist(saveTickets(next));book(next)
 chosen.forEach(a=>a.taken=true);set('ticket')
 }
 function back(){if(history){showHistory(false);return}if(mode==='reel'){record(false);reset();return}if(quiet){dim(false);return}if(mode==='compare'){set('map');return}if(mode==='hall'){reset();return}if(mode==='ticket'){snacks(0);select([]);look(null);reset()}else set(mode==='pay'?'review':mode==='review'?'map':'hall')}
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&(history||mode!=='entry'))back()
 if((mode==='view'||mode==='compare')&&e.code==='Space'&&e.target===document.body){e.preventDefault();playback()}
 };window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[mode,quiet,history])
 const reel=mode==='reel',entry=mode==='entry',map=mode==='map',view=mode==='view',hall=mode==='hall'
 const grid=useRef<HTMLDivElement>(null)
 useEffect(()=>{
 const node=grid.current
 if(!map||!node)return
 const selected=node.querySelector<HTMLElement>('[aria-pressed=true]')
 node.scrollLeft=selected?selected.offsetLeft+selected.offsetWidth/2-node.clientWidth/2:(node.scrollWidth-node.clientWidth)/2
 if(selected)node.scrollTop=selected.offsetTop-node.clientHeight/2
 },[map])
 const action=<button className="primary" disabled={!chosen.length} onClick={()=>set('review')}>{chosen.length?money(total)+' · Continue':'Select seats'} <ArrowRight/></button>
 return <main data-ready={ready} className={(entry?"entry ":"")+(reel?'reel ':'')+(expanded?'wide ':'')+(view?'seated ':'')+(quiet?'quiet ':'')+(mode==='compare'?'comparing'+(folded?' folded':''):'')} onClickCapture={e=>{if(quiet&&e.target instanceof HTMLCanvasElement)dim(false);else ding()}}>
 <Selection.Provider value={chosen}><div className="stage"><Canvas shadows frameloop="demand" dpr={[1,1.6]} camera={camera} gl={{antialias:true,toneMapping:T.NoToneMapping}}><Cinema onReady={()=>setReady(true)} studio={{audience,lean,recording,preview,finish}} onHover={setHovered} video={video} split={mode==='compare'?split:undefined} quiet={quiet} sound={sound} done={()=>set('hall')} mode={mode} focus={focus} pick={pick}/></Canvas></div></Selection.Provider>
 {reel?<><div className="filmOutput" ref={preview}/>{result.url&&<video className="replay" src={result.url} muted playsInline autoPlay controls loop/>}<div className="studio">
 <small>Director mode &nbsp; / &nbsp; 9 × 16</small>
 {recording?<button onClick={()=>record(false)}><span className="redDot"/>Recording · Cancel</button>:<>
 {result.error&&<p>Recording unavailable. Try Chrome with hardware acceleration enabled.</p>}
 {result.url&&<a className="primary" href={result.url} download={'Aurelle-Reel.'+result.ext}><Download/>Save {result.ext.toUpperCase()}</a>}
 <button onClick={()=>{saveFilm({url:'',ext:'',error:false});record(true)}}><Video/>{result.url?'Record again':'Record 22s'}</button>
 <button aria-label="Reel audio" aria-pressed={sound} onClick={()=>{audio.current??=new AudioContext();mute(!sound)}}>{sound?<Volume2/>:<VolumeX/>}</button></>}
 </div><button className="endClip" aria-label="Close reel" onClick={back}><X/></button></>:<>
 {quiet&&<button className="wake" aria-label="Show controls" onClick={()=>dim(false)}>Show controls</button>}
 <div className="shade"/>
 <header><div className="brand"><svg width="37" height="36" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M2 35L20 3L38 35H32L20 14L8 35Z M14 35L20 24L26 35Z"/></svg>AURELLE</div><div className="tools">
 {(view||mode==='compare')&&<><button aria-label={paused?'Play trailer':'Pause trailer'} onClick={()=>playback()}>{paused?<Play/>:<Pause/>}</button><button className="restart" aria-label="Restart trailer" onClick={()=>playback(true)}><RotateCcw/></button></>}
 {entry&&tickets.length>0&&<button aria-label="My tickets" title="My tickets" onClick={()=>showHistory(true)}><Ticket/></button>}
 {entry&&<button className="preview" aria-label="Watch reel" onClick={openReel}><Play/>Watch reel</button>}
 {(view||hall)&&<button aria-label="Director mode" title="Director mode" onClick={openReel}><Video/></button>}
 {view&&<button className="cinema" aria-label="Cinema mode" onClick={()=>dim(true)}><Moon/>Cinema mode</button>}
 <button aria-label="Toggle sound"  onClick={()=>{audio.current??=new AudioContext();mute(!sound)}}>{sound?<Volume2/>:<VolumeX/>}</button>
 <button aria-label="Fullscreen" onClick={()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>expand(!expanded))}}><Expand/></button></div></header>
 {history||mode==='ticket'?<Pass items={tickets} fresh={!history} saved={saved} close={back}/>:entry?<><button className="door" aria-label="Start tour" onClick={()=>journey.run(1,true)}/><footer className="intro"><button title="Scroll or click to enter" onClick={()=>journey.run(1,true)}>Enter cinema <ChevronDown/></button></footer><aside><button onClick={()=>journey.run(0,true)}>Lounge</button><button className="chapter" onClick={()=>journey.run(5/15,true)}>Doors</button><button className="chapter" onClick={()=>journey.run(.56,true)}>Flyover</button><button onClick={()=>journey.run(1)}>Skip to seats <ArrowRight/></button></aside><div className="progress"/></>:mode==='compare'?
 <Comparison pair={split} chosen={chosen} total={total} folded={folded} fold={fold} update={compare} toggle={toggle} preview={pick} leave={back} checkout={()=>set('review')}/>
 :hall||view?<><button className="back" onClick={back}><ChevronLeft/>{view?'All seats':'Lobby'}</button>
 <div className="experience">
 {hall&&bestSeat()&&<button onClick={()=>pick(bestSeat()!)}><Focus/>Best view · {bestSeat()!.id}</button>}
 {view&&focus&&<>
 <button aria-pressed={audience} onClick={()=>populate(!audience)}><Users/>Audience</button>
 <button aria-pressed={lean} onClick={()=>recline(!lean)}><Armchair/>{lean?'Sit upright':'Recline'}</button>
 <details><summary>{quality(focus).score}/100 · View</summary><p>{quality(focus).distance} m from screen<br/>{quality(focus).span}° screen width<br/>{quality(focus).angle}° off centre<br/>{quality(focus).balance} sound position</p><small>Estimate based on room geometry</small></details>
 </>}
 </div>
 <footer><p className="hint">{hall&&hovered?<><strong>{hovered.id}</strong> · {hovered.taken?'Unavailable':money(hovered.price)+(chosen.includes(hovered)?' · Selected':'')}</>:<><Rotate3D/> Drag to look around {hall?' · Click a seat to preview':''}</>}</p>
 <div className="dock">{view&&focus?<><strong>{focus.id} · {money(focus.price)}</strong><button className="primary" onClick={()=>toggle(focus)}>{chosen.includes(focus)?'Remove seat':'Add seat'}</button></>:<button disabled={!pairs().length} onClick={pair}><Heart/>Best pair</button>}
 {seats.filter(s=>!s.taken).length>1&&<button onClick={compareViews}><Columns2/>Compare</button>}
 <button onClick={()=>set('map')}><Grid2X2/>Seat map</button>{chosen.length>0&&action}</div></footer></>:
 <section><article className={map?"wideMap":""} key={mode}><button className="close" aria-label="Close" onClick={back}>{map?<X/>:<ChevronLeft/>}</button>
 <small>AURELLE &nbsp; / &nbsp; SCREEN 01</small>
 <h2>{map?'Choose your seats':mode==='review'?'Review booking':'Checkout'}</h2>
 <p>Avengers: Doomsday &nbsp; · &nbsp; Today, 7:30 PM &nbsp; · &nbsp; English</p>
 {map?<><div className="screen">SCREEN</div>
 <div className="seatGrid" ref={grid}>{Array.from({length:rows.length},(_,r)=><div className="row" key={r}><span>{rows[r]}</span>{seats.slice(columns*r,(r+1)*columns).map((a,i)=><button key={a.id} aria-label={a.id} aria-pressed={chosen.includes(a)} disabled={a.taken} onClick={()=>{look(a);toggle(a)}}>{i+1}</button>)}<span>{money(seats[r*columns].price)}</span></div>)}</div>
 <p className="legend">Available <i/> Selected <i/> Taken</p>
 <div className="line"><button disabled={!pairs().length} onClick={pair}><Heart/>Best pair</button>{seats.filter(s=>!s.taken).length>1&&<button onClick={compareViews}><Columns2/>Compare</button>}<button onClick={()=>focus?pick(focus):set('hall')}><Box/>{focus?'Preview '+focus.id:'3D view'}</button></div>
 <div className="line"><strong>{chosen.length} selected</strong>{action}</div></>:<>
 <div className="summary">{chosen.map(a=><div className="line" key={a.id}>Recliner {a.id}<span>{money(a.price)}</span></div>)}{mode==='review'&&<div className="line snack"><span>Popcorn + cola · ₹350</span><button aria-label="Remove combo" disabled={!combos} onClick={()=>snacks(combos-1)}>−</button>{combos}<button aria-label="Add combo" disabled={combos>=10} onClick={()=>snacks(combos+1)}>+</button></div>}
 {combos>0&&<div className="line">{combos} × Lounge combo<span>{money(350*combos)}</span></div>}<div className="line"><b>Total</b><b>{money(total)}</b></div></div>
 {mode==='review'?<button className="primary" onClick={()=>set('pay')}><Ticket/>Continue to checkout</button>:<>
 <div className="guest"><Ticket/><div><strong>Collector’s ticket</strong><p>No charge. This keepsake does not grant cinema entry.</p></div></div>
 <button className="primary" onClick={confirmBooking}><Check/>Confirm booking</button></>}
 </>}
 </article></section>}
 </>}
 </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
