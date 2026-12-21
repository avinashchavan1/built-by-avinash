import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import type {createEngine} from './engine'

type M=T.Material

export function createPrimitives({scene}: ReturnType<typeof createEngine>){
 function texture(n:number,paint:(c:CanvasRenderingContext2D)=>void,repeat=1){
  const a=document.createElement('canvas');a.width=a.height=n;paint(a.getContext('2d')!)
  const t=new T.CanvasTexture(a);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t
 }
 let seed=1
 function rand(){return (seed=seed*16807%2147483647)/2147483647}
 const grain=texture(256,c=>{for(let i=0;i<65536;i++){let v=185+rand()*70;c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(i%256,i>>8,1,1)}},6)
 const dots=texture(128,c=>{c.fillStyle='#624f4b';c.fillRect(0,0,128,128);for(let x of [32,96]){c.fillStyle='#241e21';c.beginPath();c.arc(x,x,12,0,7);c.fill()}},62)
 function mat(color:string,roughness=.45,metalness=0,map?:T.Texture){return new T.MeshStandardMaterial({color,roughness,metalness,map:map??null,bumpMap:map===grain?grain:null,bumpScale:.00065})}
 const steel=mat('#c0c2c2',.43,.65),chrome=mat('#eeeeee',.16,.93),black=mat('#1e232a',.32,.3),wall=mat('#e4e3dc'),white=mat('#faf9f3'),pattern=mat('#ffffff',.19,.1,dots),grey=mat('#a1a2a3',.37,0,grain),orange=mat('#ffac19',.32,0,grain),sand=mat('#b78558'),led=new T.MeshBasicMaterial({color:new T.Color(6,5,4)})
 function mesh(g:T.BufferGeometry,m:M,x:number,y:number,z:number){const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o}
 function box(x:number,y:number,z:number,w:number,h:number,d:number,m:M,r=0){return mesh(r?new RoundedBoxGeometry(w,h,d,r<.027?1:3,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
 function rod(x:number,y:number,z:number,h:number,r=.012,m:M=chrome){return mesh(new T.CylinderGeometry(r,r,h,24),m,x,y,z)}
 function path(points:number[][],r:number,m:M){mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),28,r,9),m,0,0,0)}
 const roomLamps:T.PointLight[]=[]
 function lamp(x:number,y:number,z:number,p:number,color=0xfff2df){let l=new T.PointLight(color,p,2.8,1.6);l.position.set(x,y,z);scene.add(l);roomLamps.push(l)}
 function sign(x:number,y:number,z:number,w:number,h:number,text:string,bg='#12283f',fg='#fff',angle=0){
  const tex=texture(1024,c=>{
  c.fillStyle=bg;c.fillRect(0,0,1024,1024)
  c.scale(1,w/h);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
  c.font='bold '+Math.floor(1024*h/w*.63)+'px Arial';c.fillText(text,512,512*h/w,955)
  })
  const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false}),x,y,z);o.rotation.y=angle;return o
 }
 return {
    black, box, chrome, dots, grain, grey,
    lamp, led, mat, mesh, orange, path,
    pattern, rand, rod, roomLamps, sand, sign,
    steel, texture, wall, white
 }
}
