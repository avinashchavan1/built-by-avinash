import {crossing} from '../practice/boundary'
import hit from '../../willow.mp3?inline'
import field from '../../field.mp3?inline'
import crowd from '../../stand-reaction.mp3?inline'
import {points,shotNames} from '../practice/captured'
import {bounce,impact,release} from '../practice/delivery'

// User-initiated recordings and local synthesis. Sound events follow the same delivery clock as the ball.
export function ambience(){
 let ctx:AudioContext|undefined,master:GainNode,road:GainNode,breeze:GainNode,noise:AudioBuffer
 let crack:AudioBuffer|undefined,reaction:AudioBuffer|undefined,recording:GainNode,echo:ConvolverNode
 const speech=window.speechSynthesis
 let speaking=false
 function stopVoice(){if(speaking)speech?.cancel();speaking=false}
 function call(index:number){
 const voice=speech?.getVoices().filter(v=>v.localService&&v.lang.startsWith('en')).sort((a,b)=>Number(b.lang==='en-IN')-Number(a.lang==='en-IN'))[0]
 if(!voice||speech.speaking||document.hidden)return
 const line=new SpeechSynthesisUtterance(shotNames[index]+'. '+['No run.','A quick single.','They come back for two.','','Four through cover.'][points[index]])
 line.voice=voice;line.volume=.38;line.rate=1.06
 line.onend=line.onerror=()=>{speaking=false}
 speaking=true;speech.speak(line)
 }
 let on=false,previous=0,previousP=0
 function hiss(bus:AudioNode,cutoff:number){
 const src=ctx!.createBufferSource(),filter=ctx!.createBiquadFilter()
 filter.frequency.value=cutoff;src.buffer=noise;src.loop=true;src.connect(filter).connect(bus);src.start()
 }
 function strike(hz:number,volume:number,pan:number,duration:number){
 const c=ctx!,g=c.createGain(),p=c.createStereoPanner(),o=c.createOscillator()
 p.pan.value=pan;g.connect(p).connect(master);p.connect(echo)
 g.gain.setValueAtTime(volume,c.currentTime);g.gain.exponentialRampToValueAtTime(.00001,c.currentTime+duration)
 o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*.52,c.currentTime+duration)
 o.connect(g);o.start();o.stop(c.currentTime+duration)
 const s=c.createBufferSource();s.buffer=noise;s.connect(g);s.start(0,0,duration)
 }
 return {
 toggle(){
 if(!ctx){
 ctx=new AudioContext()
 noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
 echo=ctx.createConvolver()
 const impulse=ctx.createBuffer(2,ctx.sampleRate*1.8,ctx.sampleRate)
 for(let k=0;k<2;k++){
 const samples=impulse.getChannelData(k)
 for(let j=Math.floor(.056*ctx.sampleRate);j<samples.length;j++)samples[j]=(Math.random()*2-1)*(1-j/samples.length)**4
 }
 echo.buffer=impulse
 const wet=ctx.createGain();wet.gain.value=.29;echo.connect(wet).connect(master)
 recording=ctx.createGain();recording.gain.value=0;recording.connect(master)
 const decode=async (url:string)=>ctx!.decodeAudioData(await (await fetch(url)).arrayBuffer())
 void decode(hit).then(b=>crack=b).catch(()=>{})
 void decode(crowd).then(b=>reaction=b).catch(()=>{})
 void decode(field).then(b=>{
 const src=ctx!.createBufferSource();src.buffer=b;src.loop=true;src.connect(recording);src.start()
 }).catch(()=>{})
 road=ctx.createGain();breeze=ctx.createGain();road.gain.value=breeze.gain.value=0
 road.connect(master);breeze.connect(master);hiss(road,195);hiss(breeze,1150)
 }
 void ctx.resume();on=!on;master.gain.setTargetAtTime(on?.53:0,ctx.currentTime,.05)
 if(!on)stopVoice()
 return on
 },
 update(clock:number,p:number,d:number,pan:number,playing:boolean){
 const t=clock%15,index=Math.floor(clock/15)
 if(!on||!ctx)return
 const now=ctx.currentTime,v=Math.min(1,24/Math.max(1,d))
 recording.gain.setTargetAtTime(p>940&&p<2340||d<156?.22:0,now,.3)
 if(!playing||document.hidden){stopVoice();previous=t;return}
 road.gain.setTargetAtTime(p<840?.23*(1+.18*Math.sin(now*1.8)):.006,now,.2)
 breeze.gain.setTargetAtTime(p<1008&&p>820?.006:.029,now,.16)
 if(t>previous&&t-previous<.2){
 for(let k=.2;k<release-.12;k+=.256)if(previous<k&&t>=k)strike(92,.042*v,pan,.085)
 const cheer=index===0?crossing:impact+.32,voice=index===0?crossing+.25:6.4
 if(previous<cheer&&t>=cheer&&reaction&&points[index]&&d<162){
 const src=ctx.createBufferSource(),level=ctx.createGain(),stereo=ctx.createStereoPanner()
 level.gain.value=points[index]*.06;stereo.pan.value=-pan*.75;src.buffer=reaction
 src.connect(level).connect(stereo).connect(master);src.start()
 }
 if(previous<voice&&t>=voice&&d<162)call(index)
 if(previous<bounce&&t>=bounce)strike(158,.16*v,pan,.08)
 if(previous<impact&&t>=impact){
 if(crack){
 const src=ctx.createBufferSource(),level=ctx.createGain(),stereo=ctx.createStereoPanner()
 level.gain.value=1.48*v;stereo.pan.value=pan;src.buffer=crack
 src.playbackRate.value=[1,1.04,.97,.91,1.09,.94][index]
 src.connect(level).connect(stereo).connect(master);stereo.connect(echo);src.start()
 }else{strike(832,.34*v,pan,.047);strike(318,.28*v,pan,.14)}
 }
 }
 if(p>818&&p<1008&&Math.floor(p/21)!==Math.floor(previousP/21))strike(118,.05,.08,.12)
 previousP=p;previous=t
 },
 mute(){if(document.hidden)stopVoice();if(ctx)master.gain.setTargetAtTime(on&&!document.hidden?.53:0,ctx.currentTime,.05)}
 }
}
