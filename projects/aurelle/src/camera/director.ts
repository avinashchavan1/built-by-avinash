import {createTicket,renderTicket} from '../booking/ticket'
import {type Seat} from '../booking/layout'
import * as T from 'three'
export const duration=22
export function director(guests:Seat[]){
 const surface=document.createElement('canvas')
 surface.width=720;surface.height=1280
 const c=surface.getContext('2d')!
 const art=new Image(),ticket=new Image()
 const booking=createTicket(guests.map(a=>a.id),0,guests.reduce((n,a)=>n+a.price,0))
 const prepare=()=>ticket.src=renderTicket(booking,art.naturalWidth?art:undefined)
 art.onload=art.onerror=prepare;art.src='./6.jpg'
 function draw(source:HTMLCanvasElement,t:number){
 const fade=T.MathUtils.smoothstep(t,18,19.4)
 c.fillStyle='#030609';c.fillRect(0,0,720,1280)
 c.globalAlpha=1-fade*.94
 const w=Math.min(source.width,source.height*9/16),h=w*16/9
 c.drawImage(source,(source.width-w)/2,(source.height-h)/2,w,h,0,0,720,1280)
 c.globalAlpha=1
 if(t<3.2){
 c.save();c.globalAlpha=1-T.MathUtils.smoothstep(t,1.6,3.2);c.fillStyle='#0006';c.fillRect(0,0,720,1280)
 c.textAlign='center';c.shadowBlur=30;c.shadowColor='#feba6a';c.fillStyle='#ffeac2';c.font='58px Georgia';c.fillText('A U R E L L E',360,640)
 c.font='19px Arial';c.fillText('B E N G A L U R U    /    0 1',360,700);c.restore()
 }
 if(fade&&ticket.naturalWidth){
 c.save();c.globalAlpha=fade;c.translate(360,640+(1-fade)*240);c.rotate(.045*Math.sin(t*1.6))
 const w=Math.min(595,1020*ticket.naturalWidth/ticket.naturalHeight),h=w*ticket.naturalHeight/ticket.naturalWidth
 c.drawImage(ticket,-w/2,-h/2,w,h)
 c.beginPath();c.roundRect(-w/2,-h/2,w,h,28);c.clip()
 const x=(t-20.45)*470,g=c.createLinearGradient(x-160,0,x+160,-110)
 for(const [i,color] of ['#ffffff00','#7efff62a','#fff1b17a','#c786ff24','#ffffff00'].entries())g.addColorStop(i/4,color)
 c.fillStyle=g;c.fillRect(-360,-640,720,1280);c.restore()
 c.save();c.globalAlpha=fade;c.textAlign='center';c.font='16px Arial';c.fillStyle='#dedace'
 c.fillText('Guests adapted from HSRD-100 by Digital Reality Lab',360,1192)
 c.fillText('digitalrealitylab.com   ·   CC BY 4.0',360,1216);c.restore()
 }
 }
 function record(audio:MediaStream|undefined,finish:(url:string)=>void){
 const stream=surface.captureStream(30)
 if(audio)for(const track of audio.getAudioTracks())stream.addTrack(track.clone())
 const mime=['video/mp4;codecs=avc1.42001f,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))
 const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6000000})
 const chunks:Blob[]=[]
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 recorder.onstop=()=>{
 stream.getTracks().forEach(track=>track.stop())
 finish(chunks.length?URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType})):'')
 }
 recorder.start(500)
 return {stop:()=>{if(recorder.state!=='inactive')recorder.stop()},ext:recorder.mimeType.includes('mp4')?'mp4':'webm'}
 }
 return {surface,draw,record}
}
