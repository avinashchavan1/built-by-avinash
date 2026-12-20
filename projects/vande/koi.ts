import * as T from 'three'
const V=T.Vector3
export function koi(index:number){
 const o=new T.Group(),tail=new T.Group()
 const g=new T.SphereGeometry(1,36,24),p=g.attributes.position,colors=[]
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
  const r=.73+.34*x+.2*Math.cos(x*3)
  p.setXYZ(j,x*.171,y*.058*r+.008*(1-x*x),z*.048*r)
  const blotch=Math.sin(8*x+index)+Math.cos(3*y-2*x+index)+.25*Math.sin(14*y+5*x)
  const pigment=index%4===2?0xc68830:index%5===0?0xbcb6a1:blotch>.54?0xc84c19:blotch< -1.42?0x353635:0xe3d4ad
  colors.push(...new T.Color(pigment).multiplyScalar(.85-.18*y+.09*Math.sin(74*x+3*y)).toArray())
 }
 g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.13})
 o.add(new T.Mesh(g,skin));tail.position.x=-.141;o.add(tail)
 const membrane=new T.MeshStandardMaterial({color:index%2?0xc98552:0xc8bfa3,side:T.DoubleSide,transparent:true,opacity:.71,roughness:.48})
 function fin(parent:T.Group,points:number[][]){
  const f=new T.BufferGeometry()
  f.setFromPoints(points.map(a=>new V().fromArray(a)));f.setIndex([0,1,2,0,2,3,0,3,4]);f.computeVertexNormals()
  parent.add(new T.Mesh(f,membrane))
 }
 fin(o,[[.041,.052,0],[.023,.089,0],[-.019,.086,0],[-.11,.042,0],[-.086,.032,0]])
 for(const s of [-1,1]){
  fin(tail,[[.015,0,0],[-.014,s*.017,0],[-.086,s*.057,.004],[-.075,s*.028,.008],[-.048,0,.012]])
  fin(o,[[.061,-.012,.04*s],[.029,-.031,.075*s],[-.018,-.037,.09*s],[-.03,-.034,.067*s],[.025,-.016,.041*s]])
  const eye=new T.Mesh(new T.SphereGeometry(.0056,10,7),new T.MeshStandardMaterial({color:0x16160e,roughness:.14}))
  eye.position.set(.128,.012,s*.029);o.add(eye)
 }
 o.scale.setScalar(.61+(index%6)*.094)
 return {o,tail}
}
