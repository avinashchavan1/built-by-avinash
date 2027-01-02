import * as T from 'three'
import {build} from 'esbuild'
import {writeFileSync} from 'node:fs'
import {createRequire} from "node:module"
const sharp=createRequire(import.meta.url)("../../../launch-kit/node_modules/sharp")

// Offline shape-from-shading fit. Constrain the signed depth correction
// by the sculpted prior. No reference pixels or albedo are exported.
const bundle=await build({stdin:{contents:"export * from './src/environment/PortraitBase';export * from './src/camera/layout'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {entranceCamera,placeCamera,carvedFace}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const camera=entranceCamera(1.6)
placeCamera(camera,11)
camera.updateMatrixWorld()
const local=new T.Matrix4().makeRotationFromEuler(new T.Euler(.296,-.154,0))
local.scale(new T.Vector3(.752,.752,.752))
local.setPosition(-.012*.752,8.734,-39.05+.006*.752)
const transform=camera.matrixWorldInverse.clone().multiply(local)
const geo=carvedFace().geometry
const attr=geo.attributes.position
const n=attr.count,w=geo.parameters.widthSegments+1
const ref=await sharp('private/ram_mandir_3d_reference/02_Ram_Lalla_and_Ram_Darbar/02_06_ram_lalla_closeup_face_crown_arch.jpg')
 .extract({left:570,top:482,width:370,height:395}).greyscale().sharpen({sigma:1,m1:.27,m2:.53}).raw().toBuffer()
const data=()=>new Float64Array(n)
const X=data(),Y=data(),Z=data(),D=data(),G=data(),M=data(),V=data(),weight=data(),I=data()
const active=[],mid=new T.Vector3(),screen=new T.Vector3()
const fade=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
for(let i=0;i<n;i++){
 mid.fromBufferAttribute(attr,i)
 if(mid.z<.05)continue
 mid.applyMatrix4(transform)
 X[i]=mid.x*1000/.752;Y[i]=mid.y*1000/.752;Z[i]=mid.z*1000/.752
 screen.copy(mid).applyMatrix4(camera.projectionMatrix)
 const x=((screen.x+1)*960-694)*555/490-.75,y=((1-screen.y)*600-382)*593/522-.75
 const u=Math.floor(x/1.5),v=Math.floor(y/1.5)
 const tx=x/1.5-u,ty=y/1.5-v
 const sample=(row)=>ref[row*370+u]*(1-tx)+ref[row*370+u+1]*tx
 const rank=sample(v)*(1-ty)+sample(v+1)*ty
 if(x<105||x>433||y<126||y>480||attr.getZ(i)<.147)continue
 let m=fade(x,106,123)*(1-fade(x,367,430))*fade(y,129,183)*(1-fade(y,444,480))
 m*=1-(1-fade(Math.abs(x-217),28,53))*(1-fade(y,240,258))
 m*=1-fade(y,390,468)*(1-fade(x,137,169))
 m*=fade(attr.getZ(i),.147,.184)
 if(m<=0)continue
 // Glints on gemstones and the recessed pupils do not describe surface slope.
 const orbit=Math.min(Math.hypot((x-160)/40,(y-263)/24),Math.hypot((x-300)/45,(y-260)/24))
 m*=.99+.01*fade(orbit,.7,1.3)
 m*=.95+.05*fade(Math.abs(x-220),1,20)
 active.push(i);weight[i]=m
 I[i]=Math.max(15,Math.min(119,rank))
}
// A broad key and a polished lobe. The runtime evaluates the same
// reflectance function with the viewer's current half vector.
const light=new T.Vector3(-.425,.53,.78).normalize()
const half=light.clone().add(new T.Vector3(0,0,1)).normalize()
console.log(active.length,light.toArray(),half.toArray(),light.clone().transformDirection(transform.clone().invert()).toArray())
for(let iter=0;iter<540;iter++){
 G.fill(0)
 let error=0,total=0
 for(const i of active){
  const r=i+1,l=i-1,b=i+w,t=i-w
  const ax=X[r]-X[l],ay=Y[r]-Y[l],az=Z[r]-Z[l]+D[r]-D[l]
  const bx=X[t]-X[b],by=Y[t]-Y[b],bz=Z[t]-Z[b]+D[t]-D[b]
  let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx
  const len=Math.sqrt(x*x+y*y+z*z)
  if(z<.12*len||len<.01)continue
  x/=len;y/=len;z/=len
  const a=x*light.x+y*light.y+z*light.z,h=Math.max(0,x*half.x+y*half.y+z*half.z)
  const h2=h*h,h4=h2*h2,h8=h4*h4,h16=h8*h8
  const spec=47*h16*h2
  const lum=26+30*Math.max(a,0)+spec
  const residual=lum-I[i]
  const wt=weight[i]
  error+=wt*Math.abs(residual);total+=wt
  const f=wt*residual/len
  const key=a>0?30:0,gloss=47*18*h16*h
  const p=f*(key*(light.x-x*a)+gloss*(half.x-x*h))
  const q=f*(key*(light.y-y*a)+gloss*(half.y-y*h))
  const dx=q*bx-p*by,dy=p*ay-q*ax
  G[r]+=dx;G[l]-=dx;G[t]+=dy;G[b]-=dy
  // Curvature regularisation suppresses false folds from highlights.
  const lap=4*D[i]-D[l]-D[r]-D[t]-D[b]
  const smooth=lap*(iter<180?360:210)
  G[i]+=4*smooth+D[i]*(.36+28*(1-wt))
  for(const j of [l,r,t,b]){
   G[j]-=smooth
   const slope=D[i]-D[j]
   const dist=Math.max(1,Math.sqrt((X[i]-X[j])**2+(Y[i]-Y[j])**2))
   G[i]+=slope*(53+5800*(slope/dist)**4)
  }
 }
 if(iter%100===0)console.log(iter,(error/total).toFixed(2))
 const step=.003+.075*(1-iter/540)**2
 for(const i of active){
  M[i]=.86*M[i]+.14*G[i]
  V[i]=.97*V[i]+.03*G[i]*G[i]
  D[i]=Math.max(-10,Math.min(10,D[i]-step*M[i]/(Math.sqrt(V[i])+.001)))
 }
}
for(let k=0;k<7;k++){
 for(const i of active)G[i]=.6*D[i]+.1*(D[i+1]+D[i-1]+D[i+w]+D[i-w])
 for(const i of active)D[i]=G[i]
}
const axis=new T.Vector3(0,0,1).transformDirection(transform.clone().invert()).toArray()
const runs=[]
for(const i of active){
 const d=Math.round(D[i]*100*weight[i])
 if(!d)continue
 let run=runs.at(-1)
 if(!run||run[0]+run.length-1!==i){run=[i];runs.push(run)}
 run.push(d)
}
// Estimate the shading normals for sub-facet chisel marks. Keep the
// correction inside a cone around the actual surface normal and diffuse
// the change across neighbours. Only unit vectors leave the fitting tool.
for(const row of runs)for(let k=1;k<row.length;k++){
 const i=row[0]+k-1,d=row[k]*.00001
 attr.setXYZ(i,attr.getX(i)+d*axis[0],attr.getY(i)+d*axis[1],attr.getZ(i)+d*axis[2])
}
// Reproject after solving depth. Even a fraction of a facet matters at
// the eyelid crease, where a highlight borders the deep cut.
for(const i of active){
 mid.fromBufferAttribute(attr,i).applyMatrix4(transform)
 screen.copy(mid).applyMatrix4(camera.projectionMatrix)
 const x=((screen.x+1)*960-694)*370/490-.5,y=((1-screen.y)*600-382)*395/522-.5
 const u=Math.floor(x),v=Math.floor(y)
 const sample=row=>ref[row*370+u]*(1-x+u)+ref[row*370+u+1]*(x-u)
 I[i]=Math.max(13,Math.min(119,sample(v)*(1-y+v)+sample(v+1)*(y-v)))
}
geo.computeVertexNormals()
const inv=transform.clone().invert()
const key=light.clone().transformDirection(inv)
const normal=geo.attributes.normal
const delta=Array.from({length:n},()=>new T.Vector3())
const real=delta.map((_,i)=>new T.Vector3().fromBufferAttribute(normal,i))
const step=delta.map(()=>new T.Vector3())
const view=new T.Vector3(),h=new T.Vector3(),N=new T.Vector3(),grad=new T.Vector3()
const bounce=new T.Vector3(.15,-.72,.52).normalize()
const shading=geo.attributes.polish
let total=0,err=0
for(let pass=0;pass<52;pass++){
 total=0;err=0
 for(const i of active){
  N.copy(real[i]).add(delta[i]).normalize()
  view.set(-X[i],-Y[i],-Z[i]).transformDirection(inv)
  h.copy(view).add(key).normalize()
  const l=N.dot(key),b=N.dot(bounce),a=Math.max(0,N.dot(h))
  const ao=1-.18*shading.getY(i)
  const value=ao*(25+24*l+68*a**18+11*Math.max(0,b))
  // Allow for the small amount of warm light returned by the jewellery.
  const eye=1-fade(Math.abs(attr.getY(i)),.028,.06)
  const residual=I[i]-.4+eye*.8-value
  grad.copy(key).multiplyScalar(24).addScaledVector(h,1224*a**17).addScaledVector(bounce,b>0?11:0)
  grad.addScaledVector(N,-N.dot(grad))
  const limit=(.84+.13*eye)*weight[i]
  const move=step[i].copy(delta[i]).multiplyScalar(.995).addScaledVector(grad,.52*residual/(grad.lengthSq()+180))
  move.multiplyScalar(.96+.02*eye)
  for(const j of [i-1,i+1,i-w,i+w])move.addScaledVector(delta[j],.01-.005*eye)
  move.clampLength(0,limit)
  total+=weight[i];err+=Math.abs(residual)*weight[i]
 }
 for(const i of active)delta[i].copy(step[i])
 if(pass%5===0)console.log('facet fit',pass,err/total)
}
const facets=[]
for(const i of active){
 const d=delta[i]
 if(d.length()<.005)continue
 const N=real[i].clone().add(d).normalize()
 let row=facets.at(-1)
 if(!row||row[0]+(row.length-1)/3!==i){row=[i];facets.push(row)}
 row.push(...N.toArray().map(a=>Math.round(a*1023)))
}
writeFileSync('src/environment/stone-fit.json',JSON.stringify({axis,key:key.toArray(),runs,facets})+'\n')
