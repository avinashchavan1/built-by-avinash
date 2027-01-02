import * as T from 'three'

// Variable elliptical sweeps are joined in a signed distance field.
// Surface nets produce a single indexed stone skin around all the joints.
export function stoneHand(sections:number[][][]){
 const size=144,plane=size*size,step=.0035
 const origin=new T.Vector3(...(sections[0][0][0]<0?[-.832,1.819,.127]:[.428,2.226,.152]))
 const field=new Float32Array(plane*size).fill(.04)
 for(const [part,path] of sections.entries()){
  const stroke=new Float32Array(field.length).fill(.04)
  for(let j=1;j<path.length;j++){
   const [x,y,z,w,d]=path[j-1],[u,v,b,r,h]=path[j]
   const X=u-x,Y=v-y,Z=b-z
   const extent=Math.max(w,d,r,h)+.013
   const start=(a:number,l:number,o:number)=>Math.max(0,Math.floor((Math.min(a,l)-extent-o)/step))
   const end=(a:number,l:number,o:number)=>Math.min(size-1,Math.ceil((Math.max(a,l)+extent-o)/step))
   const i0=start(x,u,origin.x),i1=end(x,u,origin.x)
   const j0=start(y,v,origin.y),j1=end(y,v,origin.y)
   const k0=start(z,b,origin.z),k1=end(z,b,origin.z)
   const den=1/(X*X+Y*Y+Z*Z)
   for(let k=k0;k<=k1;k++)for(let q=j0;q<=j1;q++)for(let i=i0;i<=i1;i++){
    const dx=i*step+origin.x-x,dy=q*step+origin.y-y,dz=k*step+origin.z-z
    const t=Math.min(1,Math.max(0,(X*dx+Y*dy+Z*dz)*den))
    const width=Math.max(.0001,w+t*(r-w)),depth=Math.max(.0001,d+t*(h-d))
    const distance=Math.sqrt((dx-X*t)**2+(dy-Y*t)**2+((dz-Z*t)*width/depth)**2)-width
    const index=k*plane+q*size+i
    stroke[index]=Math.min(stroke[index],distance)
   }
  }
  const blend=part===1?.009:.0038
  for(let i=0;i<field.length;i++){
   const z=Math.max(0,blend-Math.abs(field[i]-stroke[i]))
   field[i]=Math.min(stroke[i],field[i])-z*z/(4*blend)
  }
 }
 const pos:number[]=[],faces:number[]=[],lookup=new Int32Array(field.length).fill(-1)
 const strides=[1,size,plane],offset=[0,1,size,size+1,plane,plane+1,plane+size,plane+size+1]
 for(let k=1;k<size-1;k++)for(let j=1;j<size-1;j++)for(let i=1;i<size-1;i++){
  const cell=k*plane+j*size+i
  let mask=0
  for(let a=0;a<8;a++)if(field[cell+offset[a]]<0)mask|=1<<a
  if(mask===0||mask===255)continue
  let x=0,y=0,z=0,n=0
  for(let a=0;a<8;a++)for(let axis=0;axis<3;axis++){
   const flag=1<<axis
   if(a&flag)continue
   const u=field[cell+offset[a]],v=field[cell+offset[a]+strides[axis]]
   if((u<0)===(v<0))continue
   const t=u/(u-v)
   x+=(a&1)+(axis===0?t:0)
   y+=((a>>1)&1)+(axis===1?t:0)
   z+=(a>>2)+(axis===2?t:0)
   n++
  }
  const a=lookup[cell]=pos.length/3
  pos.push(origin.x+step*(i+x/n),origin.y+step*(j+y/n),origin.z+step*(k+z/n))
  for(let axis=0;axis<3;axis++){
   if((field[cell]<0)===(field[cell+strides[axis]]<0))continue
   const u=strides[(axis+1)%3],v=strides[(axis+2)%3]
   const b=lookup[cell-u],c=lookup[cell-u-v],d=lookup[cell-v]
   if(Math.min(b,c,d)<0)throw new Error('Hand contour outside sample volume')
   if(field[cell]<0)faces.push(a,b,c,a,c,d)
   else faces.push(a,d,c,a,c,b)
  }
 }
 // Relax the sampling grid across the joints while keeping the outlines.
 const weights=new Float32Array(pos.length/3),sum=new Float32Array(pos.length)
 for(let pass=0;pass<3;pass++){
  weights.fill(0)
  sum.fill(0)
  for(let i=0;i<faces.length;i+=3)for(let j=0;j<3;j++){
   const a=faces[i+j],b=faces[i+(j+1)%3]
   weights[a]++
   for(let k=0;k<3;k++)sum[3*a+k]+=pos[3*b+k]
  }
  for(let j=0;j<pos.length;j++)pos[j]+=.39*(sum[j]/weights[Math.floor(j/3)]-pos[j])
 }
 // Cut into the stone between the raised fingers. Taper each groove
 // before it reaches the nail or the pad at the base of the finger.
 if(origin.x<0){
  const cuts=[[-.622,2.13,-.708,2.225],[-.657,2.11,-.707,2.174],[-.589,2.135,-.621,2.185]]
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],y=pos[i+1],z=pos[i+2]
   // Incise the palm emblem into the stone, following its curvature.
   if(z>.417&&y>2.01&&y<2.129&&x<-.55){
    const dx=x+.579,dy=y-2.055,r=Math.hypot(dx,dy)
    const spokes=Math.cos(6*Math.atan2(dy,dx))**4
    const ring=Math.exp(-(((r-.016)/.0028)**2))
    const rays=spokes*Math.exp(-(((r-.009)/.005)**2))
    const fold=Math.exp(-(((dx+.61*dy+.005)/.0029)**2)-((dy-.031)/.032)**2)
    pos[i+2]-=(.0038*ring+.0017*rays+.0025*fold)*T.MathUtils.smoothstep(z,.417,.435)
   }
   if(z<.407||y<2.1)continue
   for(const [x0,y0,x1,y1] of cuts){
    const t=(y-y0)/(y1-y0)
    if(t<0||t>1)continue
    const dx=(x-x0-t*(x1-x0))/.006
    pos[i+2]-=.007*Math.exp(-dx*dx)*Math.sin(Math.PI*t)*T.MathUtils.smoothstep(z,.407,.434)
   }
  }
 }
 // Short creases follow each knuckle on the gripping hand. Fade them
 // before the edges of the pads so they do not encircle the finger.
 if(origin.x>0){
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],y=pos[i+1],z=pos[i+2]
   if(x<.655||x>.741||z<.43||y<2.47)continue
   for(const h of [2.494,2.53,2.56,2.602]){
    const v=(y-h)/.012,dx=x-.703+.004*v*v
    const cut=Math.exp(-v*v)*Math.exp(-((dx/.0038)**2))
    pos[i+2]-=.0031*cut
    pos[i]-=.0017*cut
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setIndex(faces)
 geo.computeVertexNormals()
 // Sample the neighbouring stone in the hemisphere above each point.
 // Recessed finger folds receive less diffuse light than exposed knuckles.
 const shade=new Float32Array(pos.length/3)
 const normal=new T.Vector3(),point=new T.Vector3()
 for(let i=0;i<shade.length;i++){
  point.fromArray(pos,3*i).sub(origin).multiplyScalar(1/step)
  normal.fromBufferAttribute(geo.attributes.normal,i)
  let occlusion=0
  for(const radius of [2,4,7]){
   const x=Math.round(point.x+radius*normal.x)
   const y=Math.round(point.y+radius*normal.y)
   const z=Math.round(point.z+radius*normal.z)
   if(Math.min(x,y,z)<0||Math.max(x,y,z)>=size)continue
   occlusion+=T.MathUtils.clamp(1-field[x+size*y+plane*z]/(radius*step),0,1)
  }
  shade[i]=1-occlusion*.27
 }
 geo.setAttribute('occlusion',new T.BufferAttribute(shade,1))
 return geo
}
