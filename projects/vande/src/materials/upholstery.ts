import * as T from 'three'

// Closed rows of vertices follow the rolled corners of a single cushion.
// Sampling the long edges as well as the bends gives the vinyl room to pucker.
function outline(w:number,d:number,r:number){
 const row:T.Vector2[]=[]
 for(let i=0;i<4;i++){
  const cx=i===0||i===3?w/2-r:-w/2+r,cz=i<2?d/2-r:-d/2+r
  for(let j=0;j<=8;j++){
   const a=(i+j/8)*Math.PI/2
   row.push(new T.Vector2(cx+r*Math.cos(a),cz+r*Math.sin(a)))
  }
  const end=row[row.length-1]
  for(let j=1;j<20;j++)row.push(new T.Vector2(end.x-(i%2?0:2*cx*j/20),end.y-(i%2?2*cz*j/20:0)))
 }
 return row
}
export function cushion(scene:T.Scene,x:number,y:number,z:number,w:number,d:number,cover:T.Material,welt:T.Material){
 const points:number[]=[],uv:number[]=[],indices:number[]=[]
 const rows=[
  [.021,-.026],[.008,-.024],[.002,-.019],[0,-.012],[0,-.002],
  [.001,.008],[.005,.016],[.012,.022],[.023,.026],[.049,.028],[.081,.029],[.129,.031],[.194,.032],[.246,.032]
 ]
 const piping:T.Vector3[]=[]
 rows.forEach(([inset,h],k)=>{
  const rim=outline(w-inset*2,d-inset*2,Math.max(.018,.084-inset))
  const n=rim.length
  rim.forEach(({x:u,y:v},j)=>{
   const t=j/n*Math.PI*2
   const fold=(Math.sin(t*31)+.42*Math.sin(t*55)+.26*Math.cos(t*69))*Math.exp(-inset*35)
   const rise=.0014*fold+.0007*Math.cos(14*v+3*u)
   const a=u*(1+.0023*fold),b=v*(1+.0011*fold)
   points.push(a,h+rise,b);uv.push((a+Math.sign(a)*Math.max(0,.023-h)*Math.abs(u*2/w)**6)*.71+.7,(b+Math.sign(b)*Math.max(0,.023-h)*Math.abs(v*2/d)**6)*.71+.7)
   if(k===5)piping.push(new T.Vector3(a*1.002,h+rise,b*1.001))
   if(k){
    const i=k*n+j,l=k*n+(j+1)%n
    indices.push(i-n,i,l,l,l-n,i-n)
   }
  })
  if(!k||k===rows.length-1){
   const base=k*n
   for(let j=1;j<n-1;j++)indices.push(base,base+j+(k?1:0),base+j+(k?0:1))
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 const skin=new T.Mesh(g,cover)
 skin.position.set(x,y,z);scene.add(skin)
 const pipe=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(piping,true),144,.0024,5,true),welt)
 pipe.position.copy(skin.position);scene.add(pipe)
}
