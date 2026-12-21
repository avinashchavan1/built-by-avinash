import * as T from 'three'
import {paint} from '../materials/art'
export function print(frame:number){
 const img=new Image()
 const t=paint(536,804,c=>{c.fillStyle='#100d0c';c.fillRect(0,0,536,804)
 img.onload=()=>{
 c.drawImage(img,0,0,536,804)
 let shade=c.createLinearGradient(0,0,0,804)
 shade.addColorStop(0,'#070709b0');shade.addColorStop(.33,'#0000');shade.addColorStop(.58,'#13090816');shade.addColorStop(.84,'#031009ee');shade.addColorStop(1,'#050306')
 c.fillStyle=shade;c.fillRect(0,0,536,804)
 c.textAlign='center';c.fillStyle='#fff4dc';c.font='16px Arial';c.fillText('M A R V E L    S T U D I O S',268,54)
 c.font='bold 49px Georgia';c.fillText('AVENGERS',268,571);c.font='bold 72px Georgia';c.fillText('DOOMSDAY',268,642,494)
 c.fillStyle='#addabc';c.font='21px Georgia';c.fillText('D E C E M B E R   1 8',268,677)
 c.fillStyle='#e3c9a1';c.font='14px Arial';c.fillText('N O W   S H O W I N G',268,755);t.needsUpdate=true
 }})
 img.src=frame===6?'./6.jpg':'./94.jpg'
 return t
}
export function projection(){
 const v=document.createElement('video')
 v.muted=true;v.playsInline=true;v.loop=true;v.preload='auto';const media=document.getElementById?.('reel')
 if(media){
 const text=media.textContent||'',parts:Uint8Array<ArrayBuffer>[]=[]
 for(let i=0;i<text.length;i+=65536){
 const chars=atob(text.slice(i,i+65536)),part=new Uint8Array(chars.length)
 for(let j=0;j<part.length;j++)part[j]=chars.charCodeAt(j)
 parts.push(part)
 }
 media.remove()
 v.src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
 }else v.src='./trailer.mp4'
 const texture=new T.VideoTexture(v);texture.colorSpace=T.SRGBColorSpace
 const spill=new T.PointLight('#8c9dbb',172,30,1.65);spill.position.set(0,3.1,-22.8)
 const sample=document.createElement('canvas');sample.width=40;sample.height=18
 const rays=new T.CanvasTexture(sample);rays.generateMipmaps=false;rays.minFilter=T.LinearFilter
 const ctx=sample.getContext('2d',{willReadFrequently:true})!
 let last=-1
 function light(){
 if(v.readyState<2||Math.abs(v.currentTime-last)<.065)return
 last=v.currentTime;ctx.drawImage(v,0,0,40,18);rays.needsUpdate=true
 let data=ctx.getImageData(0,0,40,18).data,r=0,g=0,b=0
 for(let i=0;i<data.length;i+=4){r+=data[i];g+=data[i+1];b+=data[i+2]}
 spill.color.lerp(new T.Color(.03+r/85500,.025+g/85500,.035+b/85500),.45)
 }
 return {v,texture,spill,light,rays}
}
