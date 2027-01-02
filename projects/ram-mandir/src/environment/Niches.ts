import * as T from 'three'
import {sculpt,stone,ivory,shadow} from './Sculpt'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Each facet is a solid relief surface. Two tiers of small arched recesses
// separated by mouldings, based on photographs 04_06 and 04_08.
const sq=(n:number)=>n*n
const hill=(x:number)=>Math.exp(-x*x)
const oval=(x:number,y:number)=>Math.sqrt(Math.max(0,1-x*x-y*y))
function carving(x:number,y:number,variation:number){
 const u=Math.abs(x)
 const step=T.MathUtils.smoothstep
 // Projecting pilasters on either side of a cusped niche.
 const arch=Math.hypot(x,Math.max(0,y-.62)*.96)
 const angle=Math.atan2(Math.max(0,y-.62),u)
 const rim=arch-.321-.022*Math.cos(6*angle)
 const post=step(u,.27,.342)
 const ledge=.034*hill((y-.05)/.021)+.045*hill((y-.085)/.014)+.025*hill((y-.96)/.018)
 const outer=.043*step(rim,-.02,.014)+.016*hill((rim-.022)/.033)+.014*hill((rim-.072)/.013)
 const flute=.006*Math.cos(77*x)+.012*Math.pow(Math.cos(18*y),8)+.014*Math.pow(Math.sin(30*y),6)
 // Bead-and-reel archivolt, with a small lotus in each spandrel.
 const bead=.022*hill((rim-.039)/.023)*Math.pow(Math.cos(24*angle),4)
 const dx=u-.258,dy=y-.884
 const bud=hill((Math.hypot(dx,dy)-.047)/.022)*(.018+.012*Math.cos(7*Math.atan2(dy,dx)))
 const frame=outer+ledge+post*(.026+flute)+bead+bud
 // Weight on one leg, counter-rotated shoulders and hip, raised hands.
 const sign=variation%2===0?1:-1
 const bend=[.026,.039,.062,.073,.054,.036,.046,.018][variation%8]
 const w=sign*x-bend*Math.sin(9*y-2)
 const headX=w-.025
 const face=oval(headX/.095,(y-.738)/.073)
 const features=.014*hill(headX/.02)*hill((y-.729)/.026)
  -.009*hill((Math.abs(headX)-.039)/.02)*hill((y-.75)/.009)
  +.009*hill(headX/.043)*hill((y-.708)/.009)
 // Tiered leaves rise from the diadem. The earrings remain separate from the jaw.
 const crest=hill((y-.859-.013*Math.cos(headX*76+variation))/.012)*hill(headX/.081)
 const crown=.12*crest+oval(headX/(.095+.011*(variation%3)),(y-.814)/(.071+.006*(variation%4)))
 const aura=.043*hill((Math.hypot(headX,(y-.753)*1.49)-.162)/.022)*step(y,.678,.729)
 const earring=.074*oval((Math.abs(headX)-.099)/.025,(y-.714)/.034)
 const head=Math.max(aura,earring,.128*face+features+.112*crown*(.86+.14*Math.cos(y*151+variation)))
 const chest=.113*oval(w/.139,(y-.563)/.136)
 const waist=.085*oval(w/.093,(y-.459)/.136)
 const pelvis=.104*oval(w/.152,(y-.383)/.093)
 let body=Math.max(chest,waist,pelvis,.076*oval(w/.064,(y-.66)/.068))
 body+=.018*hill((y-.428)/.014)*hill(w/.134)
 body+=.013*hill((y-.524-.036*sq(w/.109))/.011)*hill(w/.119)
 for(const side of [-1,1]){
  const leg=w*side-.067-.037*Math.sin(15*y+side)
  const thigh=.089*oval(leg/.073,(y-.30)/.126)
  const calf=.072*oval(leg/.051,(y-.184)/.089)
  const foot=.098*oval((leg-.017)/.073,(y-.117)/.024)
  const arm=side*w-.151-.04*Math.sin(14*(y-.54)+.14*(variation%4))
  // The two tiers alternate folded, raised and lowered hands. Join the
  // elliptical knuckles to the elbow along a continuous forearm ridge.
  const joined=variation===3||variation===6
  const handY=joined?.582:(side>0?.66:.371)+.026*Math.sin(variation*2+side)
  const wrist=joined?.035:.093+.049*Math.sin(variation+side)
  const reach=T.MathUtils.clamp((y-.49)/(handY-.49),0,1)
  const forearm=side*w-T.MathUtils.lerp(.146,wrist,reach)
  const hand=side*w-wrist
  const limb=Math.max(.083*oval(arm/.048,(y-.55)/.094),
   .11*oval(forearm/.044,(y-(.49+handY)/2)/(.038+Math.abs(.49-handY)*.5)),.139*oval(hand/.049,(y-handY)/.044))
  body=Math.max(body,thigh,calf,foot,limb)
 }
 const fold=.014*hill((y-.328)/.089)*Math.sin(148*y+4*Math.cos(18*w+variation))
 body+=.015*hill((y-.56-.027*sq(w/.089))/.012)*hill(w/.124)
 body+=.019*hill((y-.401)/.014)*hill(w/.142)*(.7+.3*Math.cos(w*117))
 body+=.022*hill(w/.03)*hill((y-.528)/.021)
 // Waist pleats widen below the belt. Offset successive folds across the hip.
 const drape=.013*hill((y-.295)/.087)*hill(w/.116)*Math.cos(129*w+variation+5*Math.sin(13*y))
 const beads=.015*hill((y-.49-.051*sq(w/.123))/.012)*hill(w/.132)*(.56+.44*Math.cos(w*184))
 const depth=Math.max(frame,body+fold+drape+beads,head*.83)
 return .487+depth
}

// Shorter recessed figure between the projecting plinth mouldings.
export function plinthFigure(variation=2){
 const panel=new T.PlaneGeometry(.314,.493,19,34)
 const pos=panel.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i)
  pos.setZ(i,.82*(carving(x/.314,y/.493+.5,variation)-.487))
 }
 panel.computeVertexNormals()
 return panel
}

export function niches(cols:number,rows:number){
 const facets:T.BufferGeometry[]=[]
 const base=new T.Color(0xf2dcc4)
 for(let i=0;i<8;i++){
  const g=new T.PlaneGeometry(.405,1.72,cols,rows)
  const pos=g.attributes.position
  const colors=new Float32Array(pos.count*3)
  for(let j=0;j<pos.count;j++){
   const x=pos.getX(j),y=pos.getY(j)+.86
   const upper=y>.947
   const t=upper?(y-.947)/.773:y/.947
   const z=carving(x/.405,t,(i+(upper?3:0))%8)
   const h=1+.004*Math.sin(92*x+12*y)
   // Finish at the mitre plane so adjacent faces meet without daylight.
   const edge=T.MathUtils.smoothstep(Math.abs(x),.158,.2025)
   const depth=T.MathUtils.lerp(z*h,.577,edge)
   pos.setXYZ(j,x*(1+edge*(depth*Math.tan(Math.PI/8)/.2025-1)),y+1.68,depth)
  }
  // Darken the undercuts in proportion to the surrounding stone.
  for(let j=0;j<pos.count;j++){
   const z=pos.getZ(j)
   let recess=0
   for(const offset of [1,-1,cols+1,-cols-1]){
    const k=j+offset
    if(k>=0&&k<pos.count)recess+=Math.max(0,pos.getZ(k)-z)
   }
   const tone=.49+.51*T.MathUtils.smoothstep(z,.49,.582)-Math.min(.32,recess*4.4)
   base.clone().multiplyScalar(tone).toArray(colors,3*j)
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.computeVertexNormals()
  g.rotateY(i*Math.PI/4)
  facets.push(g)
 }
 const surface=mergeGeometries(facets)
 if(cols<30)return surface
 // Carve the crown rings, brows, earrings, girdle and arch in the round
 // so they stand proud of the recessed stone at glancing angles.
 const {put,cube,disc,petal,finish,curve}=sculpt()
 const bead=new T.SphereGeometry(1,6,4)
 // Share smooth vertices across the very small granules on the girdle.
 const granule=new T.BufferGeometry()
 granule.setAttribute('position',new T.Float32BufferAttribute([1,0,0,0,0,1,-1,0,0,0,0,-1,0,1,0,0,-1,0],3))
 granule.setIndex([0,4,1,1,4,2,2,4,3,3,4,0,0,1,5,1,2,5,2,3,5,3,0,5])
 granule.computeVertexNormals()
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  const sin=Math.sin(a),cos=Math.cos(a)
  function piece(g:T.BufferGeometry,color:number,x:number,y:number,z:number,w:number,h:number,d:number,rz=0){
   put((g===bead&&w<.019)||(g===petal&&w<.012)?granule:g,color,x*cos+z*sin,y,z*cos-x*sin,w,h,d,rz,a)
  }
  for(const tier of [0,1]){
   const n=(i+tier)%4,sign=n%2?-1:1,bend=n>1?.066:.029
   const start=tier?2.627:1.68,k=tier?.773:.947
   const centre=(v:number)=>sign*.405*bend*Math.sin(v*9-2)
   const x=centre(.736)+sign*.01,y=start+.738*k
   piece(bead,stone,x,y,.577,.044,.062*k,.044)
   piece(bead,stone,x,y-.009,.617,.007,.014,.012)
   piece(bead,shadow,x,y-.026,.615,.014,.0025,.004)
   piece(bead,ivory,x,y-.03,.613,.011,.003,.004)
   // Trace each wrist and ankle in the round, including the bent elbow
   // and hand held up against the recessed background.
   function strand(points:number[][],radius:number,color:number){
    curve(color,points.map(([dx,t,z])=>{
     const px=centre(t)+dx
     return [px*cos+z*sin,start+t*k,z*cos-px*sin]
    }),radius,5)
   }
   for(const side of [-1,1]){
    const raised=side*sign>0
    const wrist=raised?[.628,.69,.586,.648][n]:[.391,.427,.462,.371][n]
    // Vary the hanging scarves, garlands and tribhanga stance by bay.
    const sweep=side*(.049+.009*n)
    strand([[side*.035,.638,.585],[sweep,.562,.617],[side*.031,.493,.624],[0,.47,.62]],.0056,ivory)
    strand([[side*.043,.587,.557],[side*.081,.456,.551],[side*(.066+.013*n),.339,.573],[side*.065,.242,.551]],.009,stone)
    for(let j=0;j<6;j++){
     const t=j/5
     piece(petal,ivory,centre(.48)+side*.039*t,start+(.472+.049*t*t)*k,.624,.006,.009,.006,-side*t)
    }
    strand([[side*.044,.607,.566],[side*.077,.564,.57],[side*.093,.487,.576],
     [side*(raised?.108:.081),wrist,.61]],.016,stone)
    piece(bead,stone,centre(wrist)+side*(raised?.108:.081),start+wrist*k,.613,.018,.029,.015,-side*.19)
    for(const offset of [.024,.038]){
     piece(bead,ivory,centre(wrist)+side*(raised?.104:.083),start+(wrist+(raised?-offset:offset))*k,.604,.021,.005,.021)
    }
    strand([[side*.025,.379,.573],[side*.036,.263,.568],[side*.023,.185,.562],[side*.029,.12,.568]],.019,stone)
    piece(bead,stone,centre(.12)+side*.031,start+.118*k,.575,.022,.012,.042)
    piece(bead,ivory,centre(.14)+side*.028,start+.14*k,.565,.024,.006,.027)
    piece(bead,shadow,x+side*.016,y+.006,.617,.011,.003,.003,side*.14)
    piece(bead,ivory,x+side*.016,y+.013,.617,.015,.004,.005,-side*.15)
    piece(bead,ivory,x+side*.042,y-.015,.587,.008,.017,.009)
    piece(cube,stone,side*.176,start+.345*k,.567,.034,.61*k,.057)
    for(let j=0;j<5;j++){
     piece(cube,ivory,side*.176,start+(.113+j*.12)*k,.576,.052,.012,.061)
    }
   }
   for(let j=0;j<5;j++)piece(disc,j%2?stone:ivory,x,y+(.052+.016*j)*k,.564,.053-.007*j,.017*k,.063-.006*j)
   for(let j=-5;j<=5;j++){
    const u=j/5
    piece(petal,ivory,centre(.43)+.052*u,start+(.418+.012*u*u)*k,.601-.036*u*u,.007,.011,.009)
    piece(bead,stone,centre(.54)+.046*u,start+(.53+.05*u*u)*k,.61-.04*u*u,.006,.007,.008)
   }
   for(let j=0;j<5;j++){
    const v=.303+j*.019
    strand([[-.052,v+.04,.567],[-.022,v,.589],[.022,v-.013,.592],[.052,v+.006,.577]],.005,stone)
   }
   for(let j=0;j<19;j++){
    const b=Math.PI*j/18
    const r=.152+.009*Math.cos(6*b)
    piece(petal,ivory,r*Math.cos(b),start+(.62+2.18*r*Math.sin(b))*k,.566,.024,.026,.021,b)
   }
  }
 }
 const trim=finish()
 trim.computeVertexNormals()
 surface.deleteAttribute('uv')
 return mergeGeometries([surface,trim])
}
