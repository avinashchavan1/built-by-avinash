import {blossom} from './Blossom'
import * as T from 'three'
import {sculpt,install,tau,sides,ivory,gold} from './Sculpt'

export function mandap(root:T.Group){
 const {put,petal,curve,flower,disc,finish}=sculpt()
 const green=0x314c36,ochre=0xb66c28,black=0x4c3b35
 // The inlay follows the concentric lotus and vine rings in 04_07.
 for(const [r,c] of [[3.36,black],[3.31,ivory],[3.25,black],[3.22,0xf4e9d5],[2.37,black],[2.32,ochre],[2.28,black],[2.22,ivory],[1.02,black],[.98,ochre],[.89,ivory]]){
  put(new T.CylinderGeometry(r,r,.0015,128),c,0,(3.4-r)*.006,0)
 }
 // Flat, fitted stone tesserae with curved edges and scroll tendrils.
 function lobe(tip:number){
  const path=new T.Shape()
  path.moveTo(0,-1)
  path.bezierCurveTo(-.45,-.62,-1,.02,-1,.42)
  path.bezierCurveTo(-1,.8,-.59,tip,0,1)
  path.bezierCurveTo(.59,tip,1,.8,1,.42)
  path.bezierCurveTo(1,.02,.45,-.62,0,-1)
  return new T.ShapeGeometry(path,7).rotateX(-Math.PI/2).rotateY(Math.PI)
 }
 const roundLeaf=lobe(1.04),leaf=lobe(.64)
 const rose=0xae6853,bronze=0x9c7744
 for(let i=0;i<24;i++){
  const a=i*tau/24
  const x=Math.sin(a),z=Math.cos(a)
  function tile(g:T.BufferGeometry,c:number,r:number,w:number,h:number,level:number,u=0){
   put(g,c,r*x+u*z,level,r*z-u*x,w,1,h,0,a)
  }
  tile(roundLeaf,bronze,1.47,.225,.58,.018)
  tile(roundLeaf,black,1.46,.208,.545,.0195)
  tile(leaf,rose,1.42,.168,.475,.021)
  tile(leaf,ivory,1.425,.11,.4,.0225)
  tile(leaf,green,1.43,.085,.367,.024)
  tile(leaf,ochre,1.47,.036,.253,.0255)
  tile(leaf,black,.556,.067,.34,.026)
  tile(leaf,bronze,.536,.047,.314,.0275)
  for(const side of sides){
   const points:Array<[number,number,number]>=[]
   for(let j=0;j<=24;j++){
    const b=j*.274-1.57,r=.247-.0083*j
    const u=2.821+r*Math.sin(b),v=side*(.238+r*Math.cos(b))
    points.push([u*x+v*z,.012,u*z-v*x])
   }
   // Flatten the scrolls to keep them flush with the polished marble.
   const vine=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),24,.021,5)
   put(vine,green,0,.013,0,1,.075,1)
   tile(leaf,rose,2.61,.089,.159,.017,side*.119)
   tile(leaf,green,3.085,.069,.108,.017,side*.168)
   tile(roundLeaf,ochre,2.13,.039,.079,.02,side*.054)
  }
  tile(leaf,bronze,2.774,.101,.229,.018)
  tile(leaf,rose,2.78,.075,.184,.0195)
  tile(leaf,black,2.05,.033,.157,.018)
  for(let j=-1;j<=1;j++)tile(roundLeaf,black,.938,.021,.032,.024,j*.063)
 }
 put(disc,ochre,0,.032,0,.242,.01,.242)
 const inlay=finish()
 install(root,inlay,0,5.135,-19)
 install(root,inlay,0,5.135,-28.8,0,.67)
 // Blossom collars and low lamps at each column base, from 04_09.
 const bloom=blossom()
 const palette=[0xffbe08,0xfff4d6,0x9a204f,0xda6e8e,0x658732,0xf6c432]
 function collar(){
  const count=40
 for(let i=0;i<count;i++){
  const a=i*tau/count,x=Math.sin(a),z=Math.cos(a)
  put(petal,green,x*.583,1.47,z*.583,.168,.181,.222,0,a)
  put(petal,green,x*.839,.041,z*.839,.154,.042,.211,0,a)
  for(let j=0;j<5;j++){
   const r=.726+.058*Math.sin(i*3.7+j*1.3)
   const color=palette[Math.floor(i*10/count+j*.28)%6]
   const y=1.342+j*.081+.074*Math.cos(i*1.73)+.047*Math.sin(i*.61)
   put(bloom,color,x*r,y,z*r,.09,.086,.114,i+j,a)
   put(petal,j%2?0xffc942:color,x*(r+.07),y,z*(r+.07),.025,.026,.027)
   if(j===0)put(petal,green,x*r,y-.079,z*r,.051,.147+.075*Math.sin(i),.031,.42,a,-.37)
  }
  if(i%4===0){
   put(disc,gold,x*.871,.07,z*.871,.072,.071,.072)
   put(petal,0xfff4ca,x*.871,.146,z*.871,.038,.081,.038)
   for(let j=0;j<7;j++)put(petal,j%2?0x508045:green,x*.742,1.42-.069*j,z*.742,.038,.084,.038,j%2?.6:-.6,a,-.28)
  }
 }
  return finish()
 }
 const flowers=collar()
 function dress(x:number,z:number,k=1){
  install(root,flowers,x,5.126,z,x*.72+z*.46,k)
 }
 for(const s of sides){
  for(let i=0;i<6;i++)dress(s*3.6,-6-4*i)
  for(let i=0;i<4;i++)dress(s*(2.18+i*1.7),-33.5,.85)
 }
 for(let i=-44;i<=44;i++){
  const x=i*.079
  const y=1.69*Math.sqrt(Math.max(0,1-(x/3.54)**2))
  put(petal,green,x,y,0,.14,.157,.124)
  flower(x,y+.07,.093,.103,palette[Math.floor((i+44)/4)%6],gold,6)
  for(let j=0;j<4;j++){
   const t=i*2.4+j*.94
   put(bloom,palette[Math.floor((i+44)/5+j*.64)%6],x+.052*Math.cos(t),y-.04*j+.076*Math.sin(t),.123+.07*Math.cos(t),.097,.085,.094,t,.2*j)
  }
  if(i%10===0){
   for(let j=0;j<10;j++)put(petal,palette[(j+2)%6],x,y-.06*j,.093,.043,.071,.047)
  }
 }
 const toran=finish()
 for(const z of [-5,-15,-25,-33])install(root,toran,0,9.53,z+.64)
}
