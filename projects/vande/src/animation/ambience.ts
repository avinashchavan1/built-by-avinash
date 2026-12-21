// Web Audio synthesis only. A user gesture starts the audio context.
export function ambience(button:HTMLButtonElement){
 let ctx:AudioContext|undefined,bus:GainNode,rail:GainNode,station:GainNode,hum:OscillatorNode,
 enabled=false,phase=0,speed=0
 function start(){
  const ac=ctx=new AudioContext()
  bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination)
  function noise(freq:number,low:number){
   const buf=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate)
   const samples=buf.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   const source=ac.createBufferSource();source.buffer=buf;source.loop=true
   const filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=low
   const gain=ac.createGain();source.connect(filter).connect(gain).connect(bus);source.start()
   return gain
  }
  rail=noise(145,.64);station=noise(729,1.36)
  hum=ac.createOscillator();hum.frequency.value=57
  const level=ac.createGain();level.gain.value=.075;hum.connect(level).connect(rail);hum.start()
  let pulse=0
  setInterval(()=>{
   if(!enabled||document.hidden)return
   const now=ac.currentTime
   if(now<pulse)return
   pulse=now+(speed>.05?.9-speed*.48:12)
   function sound(at:number,f:number,a:number,decay:number){
    const osc=ac.createOscillator(),g=ac.createGain();osc.frequency.value=f
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(a,at+.014);g.gain.exponentialRampToValueAtTime(.0001,at+decay)
    osc.connect(g).connect(bus);osc.start(at);osc.stop(at+decay)
   }
   if(speed>.05){
    sound(now,76,.072*speed,.14);sound(now+.11,96,.045*speed,.13)
   }else if(phase<2||phase>=23){
    ;[523,659,784,659].forEach((f,k)=>sound(now+.21*k,f,.016,.68))
   }
  },70)
 }
 function update(t:number,v:number){
  phase=t;speed=v
  if(!ctx)return
  bus.gain.setTargetAtTime(enabled&&!document.hidden?.29:0,ctx.currentTime,.06)
  station.gain.setTargetAtTime(t<2?.24:t>=22.6?.11:.014,ctx.currentTime,.28)
  rail.gain.setTargetAtTime(.108+speed*.6,ctx.currentTime,.24)
  hum.frequency.setTargetAtTime(54+49*speed,ctx.currentTime,.22)
 }
 button.onclick=()=>{
  if(!ctx)start()
  void ctx!.resume();enabled=!enabled
  button.textContent=enabled?'Mute':'Sound off'
  button.setAttribute('aria-pressed',String(enabled))
  update(phase,speed)
 }
 document.addEventListener('visibilitychange',()=>update(phase,speed))
 return update
}
