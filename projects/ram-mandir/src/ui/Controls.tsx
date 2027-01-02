import {useEffect,useState} from 'react'
import type {Destination} from '../camera/JourneyCamera'
import {Play,Pause,ArrowRight,ArrowLeft,Maximize,Minimize,RotateCcw,Volume2,VolumeX,Menu,X} from 'lucide-react'
import {stops,end} from '../location'

let audio:AudioContext|undefined
function chime(){
 if(!audio)return
 const ctx=audio
 for(const [i,hz] of [293.66,587,879,1244,1635,2331].entries()){
  const oscillator=ctx.createOscillator(),gain=ctx.createGain()
  oscillator.frequency.value=hz
  oscillator.connect(gain).connect(ctx.destination)
  gain.gain.setValueAtTime(.064/(1+i),ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(.00001,ctx.currentTime+6-i*.65)
  oscillator.start()
  oscillator.stop(ctx.currentTime+6)
 }
}
export function Controls({step,onSelect,playing}:{step:number,playing:boolean,onSelect:(index:Destination)=>void}){
 const [hidden,hide]=useState(false),[menu,show]=useState(false),[sound,muteToggle]=useState(false),[full,setFull]=useState(false)
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(e.key==='Escape')show(false)
   if(e.key==='h')hide(h=>!h)
  }
  function change(){setFull(!!document.fullscreenElement)}
  document.addEventListener('fullscreenchange',change)
  window.addEventListener('keydown',key)
  return ()=>{window.removeEventListener('keydown',key);document.removeEventListener('fullscreenchange',change)}
 },[])
 useEffect(()=>{if(sound)chime()},[step,sound])
 function visit(i:Destination){show(false);onSelect(i)}
 const playbackLabel=playing?'Pause':step===0?'Begin journey':step===end?'Replay':'Play'
 if(hidden)return null
 return <>
 <header><button onClick={()=>{if(playing)onSelect("pause");show(!menu)}} aria-label="Chapters">{menu?<X/>:<Menu/>}</button>
 <span>AYODHYA</span>
 <button aria-label={sound?'Mute bells':'Enable bells'} onClick={()=>{
 audio??=new AudioContext()
 if(sound)audio.suspend();else audio.resume()
 muteToggle(!sound)
 }}>{sound?<Volume2/>:<VolumeX/>}</button>
 {document.fullscreenEnabled&&<button aria-label="Fullscreen" onClick={()=>full?document.exitFullscreen():document.documentElement.requestFullscreen()}>{full?<Minimize/>:<Maximize/>}</button>}</header>
 {menu&&<nav>{stops.map((s,i)=><button key={s.id} aria-current={i===step} onClick={()=>visit(i)}>{s.name}</button>)}</nav>}
 <footer className={step===0?"opening":step>=10&&step<=12?"shrine":undefined}><section><small>{step===0?'श्री राम जन्मभूमि मंदिर': 'AYODHYA   /   '+String(step+1).padStart(2,'0')+' OF '+stops.length}</small>
 <h1 aria-live="polite">{stops[step].name}</h1></section>
 <aside>{step>0&&<button aria-label="Previous" onClick={()=>visit(step-1)}><ArrowLeft/></button>}
 {step>0&&step<end&&!playing&&<button aria-label="Next" onClick={()=>visit(step+1)}><ArrowRight/></button>}
 <button className={playing||(step>0&&step<end)?'next subtle':'next'} aria-label={playbackLabel} aria-keyshortcuts="Space" title="Play or pause (Space)" onClick={()=>visit(playing?'pause':'play')}>
 <span>{playbackLabel}</span>
 {playing?<Pause/>:step===end?<RotateCcw/>:<Play/>}</button></aside>
 <div>{stops.map((s,i)=><button key={s.id} aria-label={s.name} onClick={()=>visit(i)} aria-current={i<=step}/>)}</div></footer>
 </>
}
