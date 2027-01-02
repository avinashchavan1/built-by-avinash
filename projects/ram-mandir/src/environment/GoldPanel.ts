import * as T from 'three'

// Repoussé relief. Coordinates run from hinge to seam and sill to lintel.
// The depth field is part of the mesh, including the small chased grooves.
export function goldPanel(side:number){
 const n=204,stride=n+1
 const geo=new T.PlaneGeometry(1.39,1.48,n,n)
 const p=geo.attributes.position,heights=new Float32Array(p.count)
 const colors=new Float32Array(3*p.count)
 function boss(x:number,y:number,w:number,h:number,depth:number,add=false,angle=0){
  const c=Math.cos(angle),s=Math.sin(angle),r=Math.max(w,h)
  for(let v=Math.max(0,Math.floor(n*(y-r)));v<=Math.min(n,n*(y+r));v++){
   for(let u=Math.max(0,Math.floor(n*(x-r)));u<=Math.min(n,n*(x+r));u++){
    const dx=u/n-x,dy=v/n-y,d=1-((c*dx+s*dy)/w)**2-((c*dy-s*dx)/h)**2
    if(d<=0)continue
    const i=v*stride+u
    heights[i]=add?heights[i]+depth*d*d:Math.max(heights[i],depth*Math.sqrt(d))
   }
  }
 }
 function line(points:number[][],width:number,depth:number,raised=false){
  const path=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)))
  const steps=Math.ceil(path.getLength()*n*1.5)
  for(let k=0;k<=steps;k++){
   const {x,y}=path.getPoint(k/steps)
   boss(x,y,width,width,raised?depth/(width*n*1.6):depth,raised)
  }
 }
 function flower(x:number,y:number,r:number){
  for(let j=0;j<12;j++){
   const a=Math.PI*j/6
   boss(x+.61*r*Math.cos(a),y+.61*r*Math.sin(a),.44*r,.16*r,.049,false,a)
  }
  boss(x,y,.3*r,.3*r,.072)
 }
 for(const [x,y,r,dir] of [[.794,.603,.205,-1],[.787,.156,.135,1],[.39,.804,.151,1],[.114,.854,.081,-1]]){
  const spiral=[]
  for(let j=0;j<62;j++){
   const a=dir*(j*.137-1.57),d=r*(1-j/69)
   spiral.push([x+d*Math.cos(a),y+d*Math.sin(a)])
   if(j%3===0&&j<32)boss(x+1.21*d*Math.cos(a),y+1.21*d*Math.sin(a),.048,.017,.041,false,a+dir*.92)
  }
  line(spiral,.029,.064)
  line(spiral,.009,-.013,true)
 }
 line([[.862,.792],[.794,.87],[.744,.939],[.603,.934],[.506,.873],[.397,.831]],.022,.054)
 line([[.761,.931],[.672,.796],[.62,.63],[.471,.521],[.262,.473],[.105,.4]],.016,.042)
 for(let j=0;j<8;j++){
  const t=j/8
  boss(.643-.45*t,.637-.32*t+.102*t*t,.059,.019,.044,false,.42+1.04*t)
 }
 // Diamond-shaped floral cartouche and small chased hammer marks.
 for(const sign of [-1,1]){
  line([[.204,.771],[.204+sign*.154,.61],[.204,.449]],.014,.043)
  for(let j=0;j<7;j++){
   const t=j/6
   boss(.204+sign*.151*t,.765-.155*t,.012,.013,.058)
   boss(.204+sign*.151*t,.455+.155*t,.012,.013,.058)
  }
 }
 flower(.204,.61,.119)
 flower(.565,.878,.077)
 for(const x of [.035,.963]){
  line([[x,0],[x,1]],.027,.028)
  for(let i=0;i<24;i++)boss(x,.022+i*.041,.016,.024,.049,false,.55)
 }
 for(const y of [.033,.968])for(let i=0;i<21;i++)boss(.065+.044*i,y,.023,.02,.044)
 line([[.18,.351],[.091,.278],[.093,.154],[.071,.095]],.012,.04)
 for(const [x,k,h] of [[.182,-.026,.074],[.287,-.052,.06],[.456,.015,.067],[.537,.087,.056]]){
  line([[x,.3],[x+k,.195],[x+k*.7,.092]],.048,h)
  boss(x+k*.7+.012,.085,.06,.031,h)
 }
 boss(.333,.284,.231,.144,.106,false,.18)
 boss(.499,.337,.143,.127,.114)
 boss(.611,.395,.114,.109,.119,false,-.31)
 line([[.668,.412],[.719,.363],[.747,.301],[.852,.31],[.903,.42],[.955,.453]],.039,.086)
 line([[.665,.348],[.727,.321],[.823,.356]],.013,.021,true)
 boss(.525,.374,.087,.102,.048,true,-.39)
 line([[.461,.384],[.491,.414],[.564,.427],[.575,.39],[.526,.302]],.012,-.024,true)
 line([[.621,.408],[.646,.417],[.669,.406]],.009,.014,true)
 boss(.649,.401,.013,.009,-.033,true)
 for(let j=0;j<5;j++){
  const x=.737+j*.017
  line([[x,.313],[x+.002,.302],[x+.008,.288]],.006,-.008,true)
 }
 for(let j=0;j<6;j++){
  const y=.294+.019*j
  boss(.486+.011*j,y,.018,.009,.008,true,-.75)
 }
 for(let i=0;i<4;i++){
  const x=.17+.053*i
  line([[x,.38+i*.011],[x+.015,.308],[x+.087,.201]],.011,.015,true)
  boss(x+.087,.195,.017,.026,.023,true)
 }
 for(let k=0;k<13;k++){
  const t=k/12
  boss(.18+.282*t,.322-.08*Math.sin(Math.PI*t),.011,.013,.013,true)
 }
 const gold=new T.Color(0xf0b349)
 for(let i=0;i<p.count;i++){
  const x=side<0?i%stride:n-i%stride,y=n-Math.floor(i/stride),j=y*stride+x
  const z=heights[j]
  const cavity=(heights[j-2]??z)+(heights[j+2]??z)+(heights[j-2*stride]??z)+(heights[j+2*stride]??z)-4*z
  p.setZ(i,.099+z+.0007*Math.sin(.34*x+.21*y)*Math.cos(.27*y-.15*x))
  gold.clone().multiplyScalar(T.MathUtils.clamp(.63+3*z-6*cavity,.19,1.16)).toArray(colors,3*i)
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}
