import {goldPanel} from './GoldPanel'
import {sanctuaryPanels} from './MarbleVines'
import {niches,plinthFigure} from './Niches'
import * as T from 'three'
import {sculpt,install,carved,tau,stone,shadow,ivory,sides,gold,bright} from './Sculpt'
import {guardians} from './Guardians'
import {shrine} from './Shrine'

export function createCarving(root:T.Group){
 guardians(root)
 shrine(root)
 const reliefs=new T.Group()
 reliefs.name="Sanctuary panels"
 sanctuaryPanels(reliefs)
 root.add(reliefs)
 const {put,disc,cube,petal,flower,finish,curve}=sculpt()
 const batches=new Map<T.BufferGeometry,T.Matrix4[]>()
 const node=new T.Object3D()
 function repeat(geo:T.BufferGeometry){
  const matrices:T.Matrix4[]=[]
  batches.set(geo,matrices)
  return (x:number,y:number,z:number,w:number,h:number,d:number,angle=0)=>{
   node.position.set(x,y,z)
   node.rotation.y=angle
   node.scale.set(w,h,d)
   node.updateMatrix()
   matrices.push(node.matrix.clone())
  }
 }
 // Open lattice with four diagonal members per cell.
 for(const s of sides)for(const k of sides)put(cube,stone,s*.25,k*.25,0,.79,.097,.19,s*k*Math.PI/4)
 flower(0,0,0,.166,ivory,shadow,6)
 const openwork=finish()
 const lattice=repeat(openwork)
 function screen(x:number,y:number,z:number,w:number,h:number,angle=0){
  const cols=Math.round(w/.51),rows=Math.round(h/.51)
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const dx=((i+.5)/cols-.5)*w
   lattice(x+Math.cos(angle)*dx,y+((j+.5)/rows-.5)*h,z-Math.sin(angle)*dx,w/cols,h/rows,.78,angle)
  }
 }
 for(const s of sides){

  for(let i=0;i<8;i++){
   if(i!==6&&i>0)screen(s*12,8.05,-3-i*4.5,4.5,5.86,-s*Math.PI/2)

  }
 }
 // Scrollwork with paired foliage carved into the marble walls.
 const leafStone=new T.SphereGeometry(1,7,5)
 for(const s of sides){
  curve(0xeadccc,[[0,-.6,0],[s*.29,-.23,.06],[s*.38,.19,.04],[s*.2,.33,.09],[s*.158,.17,.1],[s*.234,.154,.092]],.027)
  for(let j=0;j<5;j++){
   const y=-.443+j*.122,x=.124+.061*j
   put(leafStone,0xf5e5d1,s*x,y,.073,.054,.125,.046,-s*.64)
   put(leafStone,0xf8eadb,s*(x-.108),y+.058,.073,.048,.104,.044,s*.41)
  }
  for(let j=0;j<6;j++){
   const a=j*.46
   put(leafStone,0xf1e4d7,s*(.25+.176*Math.cos(a)),.193+.187*Math.sin(a),.059,.037,.072,.038,s*(1.37-a))
  }
 }
 for(let i=0;i<12;i++){
  const a=tau*i/12
  put(leafStone,0xf1e4d7,.111*Math.sin(a),.387+.111*Math.cos(a),.059,.032,.086,.046,-a)
 }
 flower(0,.387,.082,.092,ivory,stone)
 const wallVine=finish()
 const vine=repeat(wallVine)
 for(let j=0;j<5;j++){

  for(const s of sides){

   for(let i=0;i<6;i++)vine(s*(2.21+i),5.87+j*1.2,-33.68,1,1,1)
  }
 }
 put(disc,stone,0,0,0,1,1,1)
 for(const s of sides)put(disc,ivory,0,s*.39,0,1.07,.13,1.07)
 const bands=finish()
 const band=repeat(bands)
 // Carved panels under the floral collar and crimped lotus capitals.
 const rounded=new T.SphereGeometry(1,6,4)
 for(const y of [.72,3.94]){
  const depth=y<1?.656:.569
  put(cube,stone,0,y,depth-.046,.491,.615,.119)
  put(cube,0xbd9982,0,y,depth+.018,.367,.524,.019)
  if(y<1)put(plinthFigure(),stone,0,y,depth+.028)
  else flower(0,y,depth+.048,.153,stone,ivory,12)
  for(const sign of sides){
   // Stepped pilasters and a scalloped torana over the recessed rosette.
   put(cube,stone,sign*.202,y,depth+.048,.081,.603,.097)
   put(cube,ivory,sign*.189,y,depth+.098,.039,.55,.026)
   for(let j=0;j<5;j++){
    put(cube,j%2?stone:ivory,sign*.202,y-.237+j*.117,depth+.068,.102,.028,.124)
   }
   put(cube,stone,0,y+sign*.278,depth+.056,.382,.03,.085)
   for(let j=0;j<8;j++){
    const a=j*.206
    put(petal,ivory,sign*.158*Math.cos(a),y+.035+.189*Math.sin(a),depth+.062,.035,.041,.036,a)
   }
   if(y>1)for(let j=0;j<4;j++)put(petal,stone,sign*(.047+j*.032),y-.205+.017*j,depth+.056,.026,.062,.035,sign*(.24+j*.26))
  }
 }
 for(let j=-3;j<=3;j++){
  const x=j*.079
  put(rounded,stone,x,5.39,.577,.042,.263,.077,0,0,.42)
  for(const h of [1.21,3.34,4.97])put(petal,ivory,x,h,.605,.046,.094,.038,.42)
 }
 // A lobed lotus collar sits on the top ledge of each carved niche.
 // Revolve the section with a crease along each leaf and a rolled tip.
 const collar=new T.PlaneGeometry(1,1,24,9)
 const cp=collar.attributes.position
 for(let i=0;i<cp.count;i++){
  const u=cp.getX(i)+.5,v=cp.getY(i)+.5
  const a=(u-.5)*Math.PI/4
  const petal=Math.abs(Math.sin(4*Math.PI*u))
  const bulge=Math.sin(Math.PI*v)
  const r=.51+.089*(1-v)+bulge*(.042+.052*petal)
  cp.setXYZ(i,r*Math.sin(a),3.52+.31*v+.065*petal*v*v,r*Math.cos(a))
 }
 collar.computeVertexNormals()
 put(collar,stone,0,0,0)
 for(let i=0;i<4;i++){
  const a=((i+.5)/4-.5)*Math.PI/4
  put(rounded,ivory,.598*Math.sin(a),3.684,.598*Math.cos(a),.018,.118,.014,0,a,-.27)
 }
 const panelGeo=finish()
 // Leaf scrolls on the projecting brackets, with a recessed centre
 // and a rolled tip on both faces of the diagonal corbel.
 for(const face of sides){
  const z=face*.335
  curve(stone,[[.44,4.88,z],[.76,4.97,z],[1.09,5.24,z],[1.43,5.57,z],[1.57,5.8,z]],.071,15)
  for(let j=0;j<3;j++){
   const x=.706+j*.307,y=5.014+.244*j
   const path:[number,number,number][]=[]
   for(let i=0;i<19;i++){
    const a=i*.39-2.4,r=.166-i*.0075
    path.push([x+r*Math.cos(a),y+r*Math.sin(a),z+face*.049])
   }
   curve(ivory,path,.026,18)
   for(let k=0;k<5;k++){
    const a=k*.57-1.19
    put(rounded,stone,x+.136*Math.sin(a),y+.122*Math.cos(a),z,.047,.093,.048,-a)
   }
  }
 }
 const scroll=finish()
 const bracket=repeat(scroll)
 const panel=repeat(panelGeo)
 const fullDrum=niches(34,114)
 const drum=repeat(fullDrum)
 const medium=niches(21,70)
 const farDrum=niches(5,12)
 const outerDrum=repeat(farDrum)
 function pillar(x:number,y:number,z:number,k:number){
  const relief=(k>.95||z< -32)&&Math.abs(x)<7?drum:outerDrum
  relief(x,y,z,k,k,k,(Math.round(x*3+z*1.3)%8)*tau/8)
  if(Math.abs(x)<=7)for(const side of sides)bracket(x,y,z,k,k,k,side<0?Math.PI:0)
  if(k>.95 && Math.abs(x)<7)for(let i=0;i<8;i++)panel(x,y,z,k,k,k,i*tau/8)
  for(const [level,r,h] of [[2.63,.58,.093],[.76,.65,.62],[1.32,.6,.43],[1.65,.61,.22],[3.39,.663,.29],[4.97,.65,.42],[5.64,.83,.44]]){
   band(x,y+level*k,z,r*k,h*k,r*k)
  }
 }
 flower(0,0,0,.24,stone,ivory)
 const flowers=finish()
 const motif=repeat(flowers)
 function cornice(x:number,y:number,z:number,w:number,d:number){
  for(let i=.25;i<w;i+=.51)motif(x-w/2+i,y+.243,z+d/2+.237,1,1,1)
  for(let i=.25;i<d;i+=.51)motif(x-w/2-.237,y+.243,z-d/2+i,1,1,1,-Math.PI/2)
 }
 // Paired leaves, each with two columns of three repoussé panels.
 // Profiles are sampled as surfaces to preserve the undercuts in side light.
 const gilding=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.68})
 gilding.onBeforeCompile=program=>{
  program.fragmentShader=program.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 r=reflect(-normalize(vViewPosition),normal);
   float windowLight=pow(max(0.,dot(r,normalize(vec3(-.65,.49,.56)))),7.);
   float lamp=pow(max(0.,dot(r,normalize(vec3(.72,-.09,.64)))),26.);
   float arcade=pow(abs(cos(8.*atan(r.x,r.z))),10.)*smoothstep(-.3,.36,r.y);
   outgoingLight=outgoingLight*.71+diffuseColor.rgb*(.043+1.21*windowLight+.81*lamp+.46*arcade);
   #include <opaque_fragment>
  `)
 }
 function medallion(row:number){
  const geo=new T.PlaneGeometry(.642,1.427,58,96)
  const p=geo.attributes.position
  const colors=new Float32Array(p.count*3)
  const ridge=(x:number,r:number)=>Math.exp(-((x/r)**2))
  const tint=new T.Color(0xf0b246)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)/.321,y=p.getY(i)/.7135
   const r=Math.hypot(x,y),a=Math.atan2(y,x)
   const d=Math.max(Math.abs(x),Math.abs(y))
   const border=.034*ridge(d-.964,.028)+.014*ridge(d-.887,.021)
   const petals=Math.max(0,Math.cos(a*(row===1?12:8)+r*.71))
   const inner=.039*ridge(r-.352,.142)*petals+.045*ridge(r,.159)
   const outline=.021*ridge(r-.64-.074*Math.cos(8*a),.04)
   const arc=.035*ridge(r-.792,.032)+.013*ridge(r-.74,.018)
   const curled=Math.hypot(Math.abs(x)-.655,Math.abs(y)-.655)
   // Shallow chased foliage between the central boss and the frame.
   // Vary the two panels vertically, as on the lower registers of photo 22.
   const stem=.53+.091*Math.sin(10*y+row*1.3)
   const vine=.019*ridge(Math.abs(x)-stem,.046)*ridge(y,.81)
   const leaf=.023*ridge(Math.abs(x)-stem-.132*Math.sin(18*y),.088)*Math.abs(Math.cos(18*y))**3
   const bead=.012*ridge(d-.83,.036)*(.5+.5*Math.cos(32*(d===Math.abs(x)?y*2:x)))
   const height=border+inner+outline+.77*arc+vine+leaf+bead+.023*ridge(curled-.18,.039)
   p.setZ(i,.102+height)
   tint.clone().multiplyScalar(.65+11*height).toArray(colors,i*3)
  }
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
 }
 const petals=[medallion(0),medallion(1)]
 function leaf(parent:T.Group,s:number){
  for(const x of [.048,.127,1.568,1.652]){
   put(cube,gold,-s*x,2.5,.112,.065,5,.103)
   for(let j=0;j<39;j++)put(rounded,bright,-s*x,.066+j*.128,.165,.024,.041,.025)
  }
  for(const y of [.112,1.704,3.296,4.888]){
   put(cube,gold,-s*.85,y,.117,1.44,.116,.084)
   for(let j=0;j<14;j++)flower(-s*(.195+j*.1),y,.172,.045,bright,gold,7)
  }
  for(const x of [.493,1.207])for(let j=0;j<3;j++){
   if(j===1)continue
   const y=.908+1.592*j
   install(parent,petals[j/2],-s*x,y,0,0,1,gilding)
   for(let k=0;k<14;k++){
    const a=tau*k/14
    put(rounded,bright,-s*x+.092*Math.sin(a),y+.185*Math.cos(a),.136,.018,.059,.023,-a)
   }
   put(rounded,bright,-s*x,y,.155,.053,.082,.041)
  }
  install(parent,goldPanel(s),-s*.85,2.5,0,0,1,gilding)
  // The arched frame meets at the centre seam.
  for(const radius of [1.36,1.46]){
   const path:Array<[number,number,number]>=[]
   for(let j=0;j<=32;j++){
    const a=j*Math.PI/64,u=1.7-radius*Math.cos(a),y=3.367+radius*Math.sin(a)
    path.push([-s*u,y,.197])
    if(j%4===0&&j<32)flower(-s*u,y,.226,.073,bright,gold,8)
   }
   curve(gold,path,.04,42)
  }
  for(const y of [.908,4.092])put(cube,gold,-s*.85,y,.112,.065,1.48,.103)
  // Raised beads and framed panels on the back are visible on departure.
  for(const y of [.908,2.5,4.092])for(const x of [.493,1.207])
   install(parent,petals[0],-s*x,y,0,Math.PI,1,gilding)
  // Vertical pull and its rosette mounts.
  curve(gold,[[-s*1.572,1.95,.168],[-s*1.572,2.038,.298],[-s*1.572,2.481,.298],[-s*1.572,2.57,.168]],.023)
  for(const y of [1.95,2.57])flower(-s*1.572,y,.181,.081,bright,gold,12)
  install(parent,finish(),0,0,0,0,1,gilding)
 }
 function build(){
  batches.forEach((poses,geometry)=>{
   const fine=geometry===scroll||geometry===panelGeo||geometry===wallVine||geometry===openwork
   if(!poses.length)return
   if(poses.length>80||fine||geometry===fullDrum||geometry===farDrum){
    const bays=new Map<string,T.Matrix4[]>()
    for(const matrix of poses){
     const e=matrix.elements
     const key=geometry===wallVine?[Math.round(e[12]/2),Math.round(e[14]/3),Math.round(e[13]/3)].join():(geometry===fullDrum||geometry===panelGeo||geometry===scroll)?[e[12],e[14]].join():[Math.round(e[12]/9),Math.round(e[14]/10)].join(',')
     if(!bays.has(key))bays.set(key,[])
     bays.get(key)!.push(matrix)
    }
    for(const bay of bays.values()){
     const mesh=new T.InstancedMesh(geometry,carved,bay.length)
     bay.forEach((pose,i)=>mesh.setMatrixAt(i,pose))
     mesh.castShadow=mesh.receiveShadow=true
     // Fix tessellation by bay, independent of the viewer's position.
     // Aisle and sanctum columns retain their complete sculpted relief.
     if(geometry===fullDrum){
      const e=bay[0].elements,x=e[12],z=e[14]
      // Columns in the side aisles are never approached by the route.
      const close=Math.abs(x)<=3.7||Math.abs(z+30)<3.1&&x<0
      if(!close)mesh.geometry=medium
     }
     root.add(mesh)
    }
    return
   }
   const mesh=new T.InstancedMesh(geometry,carved,poses.length)
   poses.forEach((pose,i)=>mesh.setMatrixAt(i,pose))
   mesh.castShadow=mesh.receiveShadow=true
   root.add(mesh)
  })
 }
 return {leaf,pillar,cornice,finish:build,band}
}
