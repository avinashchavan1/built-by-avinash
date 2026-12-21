import * as T from 'three'
export function paint(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void,noise=0){
 const a=document.createElement('canvas');a.width=w;a.height=h
 const c=a.getContext('2d')!;draw(c)
 if(noise){let im=c.getImageData(0,0,w,h),d=im.data
 for(let i=0;i<d.length;i+=4){let n=(Math.random()-.5)*noise;for(let j=0;j<3;j++)d[i+j]+=n}c.putImageData(im,0,0)}
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
export function lettering(s:string,size=110){
 return paint(1024,200,c=>{c.textAlign='center';c.font=size+'px Georgia';c.shadowBlur=22;c.shadowColor='#f6953c';c.fillStyle='#ffe1a1';c.fillText(s,512,100+size*.34)})
}
export function glow(){
 return paint(256,256,c=>{let g=c.createRadialGradient(128,128,0,128,128,128)
 ;['#ffbd68cc','#ff982d44','#ff751019','#ff751006','#ffa23000'].forEach((s,i)=>g.addColorStop(i/4,s));c.fillStyle=g;c.fillRect(0,0,256,256)})
}
export function panel(){
 return paint(768,1536,c=>{
 const g=c.createLinearGradient(0,0,0,1536)
 ;['#100e0c','#443934','#1d1918','#131314','#191517','#352926','#100f0f'].forEach((v,i)=>g.addColorStop(i/6,v))
 c.fillStyle=g;c.fillRect(0,0,768,1536)
 c.strokeStyle='#c19655';c.lineWidth=3
 for(let b of [8,36,62])c.strokeRect(b,b,768-b*2,1536-b*2)
 c.lineWidth=2
 for(let j=0;j<3;j++)for(let k=0;k<5;k++)if((j+k)%3!==0){
 let x=65+j*194,y=64+k*254;c.strokeRect(x,y,120,375)
 c.strokeRect(x+35,y+90,258,163)}
 },7)
}
export function stone(tiles=false){
 const n=1536
 return paint(n,n,c=>{
 c.fillStyle='#b79e80';c.fillRect(0,0,n,n)
 for(let i=0;i<2800;i++){
 let x=Math.random()*n,y=Math.random()*n,r=4+Math.random()*130
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%2?'#644c3717':'#ffeedc22');g.addColorStop(1,'#fff0')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<140;i++){
 let x=Math.random()*n,y=Math.random()*n
 c.strokeStyle=i%3?'#fff8e922':'#42250024';c.lineWidth=.3+Math.random()*2
 c.beginPath();c.moveTo(x,y)
 for(let j=0;j<35;j++){x+=Math.random()*18-5;y+=Math.random()*20-9;c.lineTo(x,y)}
 c.stroke()}
 const d=tiles?128:384
 for(let x=0;x<n;x+=d)for(let y=0;y<n;y+=d){
 c.fillStyle=tiles?((x+y)/d%2?'#fffae6bb':'#69401f44'):'#00000005';c.fillRect(x,y,d,d)
 c.strokeStyle='#311c0c77';c.lineWidth=1.5;c.strokeRect(x,y,d,d)}
 },9)
}
export function weave(){
 return paint(512,512,c=>{
 c.fillStyle='#142039';c.fillRect(0,0,512,512);c.lineWidth=3
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)for(let r=33;r<94;r+=13){
 c.strokeStyle=r===85?'#977143':'#435174';c.beginPath();c.arc(i*102,j*102,r,0,7);c.stroke()}
 },39)
}
