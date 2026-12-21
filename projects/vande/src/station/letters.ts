import * as T from 'three'
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js'
import glyphs from '../../lettering.json'
const cache=new Map<number,T.ExtrudeGeometry>()
export function letters(parent:T.Object3D,id:number,x:number,y:number,z:number,w:number,h:number,d:number,mat:T.Material){
 let g=cache.get(id)
 if(!g){
 const svg=new SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg">'+glyphs[String(id) as keyof typeof glyphs].map(p=>'<path d="'+p+'"/>').join('')+'</svg>')
 g=new T.ExtrudeGeometry(svg.paths.flatMap(p=>SVGLoader.createShapes(p)),{depth:1,bevelEnabled:false,curveSegments:3})
 g.computeBoundingBox()
 const b=g.boundingBox!,v=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3())
 g.translate(-c.x,-c.y,0);g.scale(1/v.x,-1/v.y,-1);g.translate(0,0,1)
 cache.set(id,g)
 }
 const o=new T.Mesh(g,mat);o.scale.set(w,h,d);o.position.set(x,y,z);parent.add(o);return o
}
