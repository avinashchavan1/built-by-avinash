import * as T from 'three'

// A ruffled flower with an outer corolla, folded inner petals and a centre.
export function blossom(){
 const g=new T.SphereGeometry(1,12,4)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const a=Math.atan2(z,x)
  const fold=Math.cos(6*a+3*y)
  const r=(.91+.17*fold)*(1+.15*y)
  p.setXYZ(i,x*r,-z*r,.67*y+.18*fold*(1-y*y)-.29*Math.max(0,y)**9)
 }
 g.computeVertexNormals()
 return g
}
