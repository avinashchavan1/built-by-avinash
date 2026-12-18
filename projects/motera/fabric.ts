import * as T from 'three'

// Each side of the shirt has a shoulder anchor, four elastic bands and
// a pinned waistband. The panel follows lateral acceleration and arm lift.
export function shirtMotion(mesh:T.Mesh){
 const geo=mesh.geometry
 const pos=geo.getAttribute('position') as T.BufferAttribute
 const rest=pos.array.slice(),bands=new Float32Array(12),speed=new Float32Array(12)
 const vertices=Array.from({length:pos.count},(_,i)=>{
 const [x,y,z]=[pos.getX(i),pos.getY(i),pos.getZ(i)]
 const u=T.MathUtils.clamp(y/.52,0,.999)*5,row=Math.floor(u)
 return {row,w:u-row,side:T.MathUtils.smoothstep(x,-.12,.12),
 pin:Math.sin(Math.PI*u/5),wave:Math.sin(77*y+Math.abs(x)*21+z*8),
 front:Math.max(0,z/.135)}
 })
 let last=-1,previous=0,flutter=0
 return (time:number,lean:number)=>{
 const delta=(time-last+90)%90,lift=mesh.morphTargetInfluences!
 const seek=last<0||delta>.19
 const wind=seek?0:T.MathUtils.clamp((lean-previous)/Math.max(delta,.001),-3,3)
 previous=lean;last=time
 const steps=Math.max(1,Math.ceil(delta*120)),dt=delta/steps
 for(let s=0;s<2;s++){
 const base=s*6
 bands[base+5]=lift[s]
 if(seek){
 for(let j=1;j<5;j++){bands[base+j]=lift[s]*j/5;speed[base+j]=0}
 }else for(let n=0;n<steps;n++){
 for(let j=base+1;j<base+5;j++){
 const force=420*(bands[j-1]+bands[j+1]-2*bands[j])-21*speed[j]+wind*4
 speed[j]+=force*dt
 }
 for(let j=base+1;j<base+5;j++)bands[j]+=dt*speed[j]
 }
 }
 if(seek)flutter=0
 else flutter+=(wind-flutter)*(1-Math.exp(-delta*8))
 const breath=.004*Math.sin(time*Math.PI*2*37/90)
 for(let i=0;i<vertices.length;i++){
 const {row,w,side,pin,wave,front}=vertices[i]
 const left=bands[row]+w*(bands[row+1]-bands[row])
 const right=bands[row+6]+w*(bands[row+7]-bands[row+6])
 const strain=left*(1-side)+right*side
 const k=i*3
 pos.setXYZ(i,rest[k]+(right-left)*pin*.009,rest[k+1]+pin*strain*.01,
 rest[k+2]+pin*(front*breath+wave*(.004*strain+.002*lean)-.002*flutter))
 }
 pos.needsUpdate=true
 geo.computeVertexNormals()
 }
}
