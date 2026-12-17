import {PerspectiveCamera,Vector3} from 'three'
// Preserve the trailer's stereo mix. Add early reflections from the side walls.
export function auditoriumAudio(video:HTMLVideoElement){
 const ctx=new AudioContext()
 const mix=ctx.createGain(),record=ctx.createMediaStreamDestination()
 mix.connect(ctx.destination);mix.connect(record)
 const input=ctx.createMediaElementSource(video)
 const wall=ctx.createBiquadFilter(),pan=ctx.createStereoPanner()
 wall.type='lowpass';wall.Q.value=-.5
 input.connect(wall).connect(pan).connect(mix)
 for(const [time,level,side] of [[.026,.062,-.86],[.041,.048,.84],[.076,.025,.25]]){
 const delay=ctx.createDelay(),gain=ctx.createGain(),spread=ctx.createStereoPanner()
 delay.delayTime.value=time;gain.gain.value=level;spread.pan.value=side
 wall.connect(delay).connect(gain).connect(spread).connect(mix)
 }
 const screen=new Vector3()
 // Filtered room tone, distant overlapping syllables and rear fan.
 const buffer=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;noise.start()
 const foyer=ctx.createGain(),fan=ctx.createGain(),rear=ctx.createStereoPanner()
 foyer.connect(mix);fan.connect(rear).connect(mix)
 foyer.gain.value=fan.gain.value=0
 function filter(hz:number,level:number,target:AudioNode){
 const band=ctx.createBiquadFilter(),g=ctx.createGain()
 band.type='bandpass';band.frequency.value=hz;band.Q.value=1.8;g.gain.value=level
 noise.connect(band).connect(g).connect(target)
 }
 filter(185,.12,fan);filter(1620,.013,fan)
 filter(520,.122,foyer);filter(1540,.04,foyer)
 for(let i=0;i<14;i++){
 const src=ctx.createOscillator(),g=ctx.createGain(),side=ctx.createStereoPanner(),band=ctx.createBiquadFilter()
 src.type='triangle';src.frequency.value=98+Math.random()*147;side.pan.value=Math.random()*2-1
 band.frequency.value=590;band.type='lowpass'
 g.gain.value=0
 src.connect(band).connect(g).connect(side).connect(foyer)
 const env=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate),data=env.getChannelData(0)
 for(let k=0;k<28;k++){
 const start=Math.floor(Math.random()*(data.length-14000)),len=4500+Math.floor(Math.random()*9400)
 for(let j=0;j<len;j++)data[start+j]+=.003*Math.sin(Math.PI*j/len)**2
 }
 const pulse=ctx.createBufferSource();pulse.buffer=env;pulse.loop=true;pulse.connect(g.gain)
 const pitch=ctx.createGain();pitch.gain.value=3000;pulse.connect(pitch).connect(src.frequency)
 pulse.start();src.start()
 }
 return {ctx,record,update:(cam:PerspectiveCamera,progress:number)=>{
 screen.set(0,3.1,-26).applyMatrix4(cam.matrixWorldInverse).normalize()
 const inside=Math.min(1,progress/.34)
 foyer.gain.setTargetAtTime((1-inside)**2,ctx.currentTime,.12)
 fan.gain.setTargetAtTime(inside*(.4+.6*Math.exp(cam.position.z*.1)),ctx.currentTime,.15)
 rear.pan.setTargetAtTime(-screen.x*.85,ctx.currentTime,.1)
 pan.pan.setTargetAtTime(screen.x*.65,ctx.currentTime,.075)
 wall.frequency.setTargetAtTime(450+18600*Math.min(1,progress/.36)**2,ctx.currentTime,.075)
 }}
}
