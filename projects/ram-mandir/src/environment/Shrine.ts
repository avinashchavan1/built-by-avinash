import {stoneHand} from './Hands'
import {vestments} from './Drapery'
import {blossom} from './Blossom'
import {carvedFace} from './Face'
import * as T from 'three'
import {sculpt,install,sides,tau,gold,bright,ivory} from './Sculpt'

const basalt=0x393537,ink=0x0c0b10,red=0xb21c21
const jewels=[red,0x086951,ivory,0x9e162b]
export function shrine(root:T.Group){
 const group=new T.Group()
 group.name='Ram Lalla'
 group.position.set(0,5.82,-39.05)
 root.add(group)
 const arch=new T.Group()
 group.add(arch)
 const {put,ball,disc,curve,flower,petal,finish,sections,cube}=sculpt()
 const pendants:T.BufferGeometry[]=[]
 const metal=metalFinish()
 const dark=new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.12})
 put(cube,basalt,0,.063,0,2.32,.126,.87)
 put(disc,ink,0,.184,0,.85,.168,.421)
 for(let i=0;i<28;i++){
  const a=tau*i/28
  put(ball,0x41302d,.72*Math.sin(a),.21,.362*Math.cos(a),.091,.117,.086,0,a)
 }
 for(const s of sides){
  put(cube,ink,s*1.02,1.474,-.36,.294,2.82,.38)
  for(let j=0;j<7;j++){
   const y=.425+j*.354
   flower(s*1.023,y,-.152,.123,0x493a31,basalt)
   put(cube,0x40312b,s*1.023,y-.16,-.36,.316,.036,.427)
  }
 }
 for(let i=0;i<=48;i++){
  const a=Math.PI*i/48
  put(cube,basalt,1.02*Math.cos(a),2.78+1.02*Math.sin(a),-.36,.32,.082,.39,a)
  if(i%2===0)flower(1.02*Math.cos(a),2.78+1.02*Math.sin(a),-.14,.076,0x4d3932,basalt)
 }
 sections(arch,dark)
 // Continuous torso profile from pelvis to clavicles.
 const torso=new T.LatheGeometry([[.32,1.46],[.355,1.56],[.331,1.69],[.324,1.81],[.362,1.98],[.409,2.1],[.453,2.196],[.437,2.259],[.36,2.314],[.238,2.394],[.168,2.429]].map(([r,y])=>new T.Vector2(r,y)),56)
 put(torso,basalt,0,0,0,1,1,.653)
 vestments(group)
 const throatProfile=new T.SplineCurve([[.245,2.344],[.206,2.396],[.187,2.451],[.182,2.478],[.196,2.552],[.201,2.606],[.189,2.657],[.178,2.713]].map(([r,y])=>new T.Vector2(r,y)))
 const neckStone=new T.LatheGeometry(throatProfile.getPoints(36),64)
 // Occluded basalt under the chin receives a soft return from the collar.
 const neckMaterial=new T.MeshStandardMaterial({color:0x2c2320,roughness:.76})
 neckMaterial.toneMapped=false
 neckMaterial.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
   outgoingLight=mix(vec3(.011,.0075,.0064),outgoingLight,.047)*(1.-.27*edge);
   #include <opaque_fragment>
  `)
 }
 neckStone.scale(1,1,.895).translate(0,0,-.006)
 group.add(new T.Mesh(neckStone,neckMaterial))
 put(ball,basalt,0,2.366,0,.293,.147,.199)
 const throat=new T.SphereGeometry(1,42,24)

 // Fluted curls beside the neck, terminating in the spiral rosettes visible below the earrings.
 const ring=new T.TorusGeometry(1,.087,6,36)
 for(const side of sides){
  const cx=.26*side,cy=2.473
  put(throat,0x211e20,cx,cy,.057,.075,.083,.047)
  for(const r of [.049,.063])put(ring,0x383234,cx,cy,.095,r,r,r)
  for(let j=0;j<18;j++){
   const a=j*tau/18
   put(ball,0x322d2c,cx+.034*Math.sin(a),cy+.034*Math.cos(a),.101,.005,.019,.004,-a+.23)
  }
  put(ball,0x39302c,cx,cy,.106,.013)
 }
 // The locks appear below the front lip of the crown in 02_06.
 // Fluted curls narrow where they tuck under one another. Each ridge
 // follows the local frame of the strand through the turn at its tip.
 function lock(path:number[][],radius:number,twist:number){
  const rail=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
  const length=32,around=32
  const curl=new T.TubeGeometry(rail,length,1,around)
  const points=curl.attributes.position,shade:number[]=[]
  const v=new T.Vector3()
  for(let i=0;i<=length;i++){
   const t=i/length,centre=rail.getPointAt(t)
   const taper=.055+.945*Math.sin(Math.PI*t)**.54
   for(let j=0;j<=around;j++){
    const index=i*(around+1)+j
    const angle=tau*j/around
    const flute=.5+.5*Math.cos(7*angle+twist*t+.46*Math.sin(3*angle+t*4))
    v.fromBufferAttribute(points,index).sub(centre).multiplyScalar(radius*taper*(.79+.21*flute)).add(centre)
    points.setXYZ(index,v.x,v.y,v.z)
    shade.push(.43+.57*flute)
   }
  }
  curl.setAttribute('occlusion',new T.Float32BufferAttribute(shade,1))
  curl.computeVertexNormals()
  put(curl,0x373132,0,0,0)
 }
 lock([[-.21,3.151,.172],[-.145,3.121,.263],[-.079,3.087,.297],[-.054,3.098,.31],[-.058,3.12,.307],[-.085,3.116,.297]],.022,3)
 lock([[-.074,3.146,.261],[-.037,3.101,.292],[.019,3.067,.298],[.064,3.077,.29],[.139,3.13,.241],[.218,3.151,.187]],.025,-6)
 lock([[-.056,3.149,.294],[-.014,3.104,.307],[.036,3.084,.309],[.101,3.126,.283],[.158,3.147,.25]],.014,2)
 for(const side of sides){
  for(let j=0;j<4;j++){
   const x=side*(.234+j*.019)
   lock([[x*.58,3.17,.232],[x*.93,3.114,.161],[x,3.046,.136],[x*1.035,2.935,.111],[x,2.862,.093]],.022,side*(5+j))
  }
 }
 const portrait=new T.Group()
 portrait.position.set(-.012,2.914,.006)
 portrait.rotation.x=.296
 portrait.rotation.y=-.154
 group.add(portrait)
 const head=carvedFace()
 head.position.y=0
 portrait.add(head)
 for(const s of sides){
  put(ball,basalt,s*.309,2.88,-.016,.064,.11,.063)
  put(ball,ink,s*.321,2.889,.028,.032,.062,.016)
  put(ball,basalt,s*.191,.431,.036,.102,.16,.119)
  put(ball,basalt,s*.185,.332,.124,.121,.076,.176)
  for(let j=0;j<5;j++)put(ball,basalt,s*(.108+.038*j),.334,.286-j*.008,.026-j*.002,.04,.049)
  for(let j=0;j<5;j++)put(ball,ink,s*(.293+.028*Math.sin(j)),3.109-j*.112,-.09,.092,.11,.138)
  for(let i=0;i<13;i++){
   const y=3.135-.052*i
   const x=s*(.283+.028*Math.sin(i*.53))
   put(ball,ink,x,y,-.054,.071,.062,.076)
   const curl:Array<[number,number,number]>=[]
   for(let k=0;k<=21;k++){
    const a=.53*k+i,r=.054-.0023*k
    curl.push([x+r*Math.sin(a),y+r*Math.cos(a),.022-.012*Math.cos(a)])
   }
   lock(curl,.013+.003*Math.sin(i*2.1),s*(4+i*.4))
  }
  const handY=s<0?2.103:2.489

  const elbow=s<0?1.824:2.014
  const arm=new T.CatmullRomCurve3([[.328,2.23,0],[.455,2.202,-.033],[.524,2.106,-.062],[s<0?.623:.644,elbow,.029],[s<0?.601:.728,elbow+.055,.159],[s<0?.56:.742,handY-.235,.278],[s<0?.557:.75,handY-.105,.321]].map(([u,y,z])=>new T.Vector3(s*u,y,z)))
  const limb=new T.TubeGeometry(arm,48,1,20)
  const p=limb.attributes.position
  for(let i=0;i<p.count;i++){
   const t=Math.floor(i/21)/48,c=arm.getPointAt(t)
   const radius=.074+.064*Math.exp(-((t-.22)**2)/.058)+.035*Math.exp(-((t-.706)**2)/.031)
   const v=new T.Vector3().fromBufferAttribute(p,i).sub(c).multiplyScalar(radius*(1-T.MathUtils.smoothstep(t,.951,1))).add(c)
   p.setXYZ(i,v.x,v.y,v.z)
  }
  limb.computeVertexNormals()
  put(limb,basalt,0,0,0)
 }
 sections(group,dark)
 // Keep finger and bracelet sections rigid through the torso adjustment.
 const grips=new T.Group()
 grips.name="Hands and ornaments"
 grips.scale.set(.863,1,.928)
 grips.position.set(-.051,-.022,0)
 group.add(grips)
 // Join the thenar mound, knuckles and phalanges before meshing.
 const palms:number[][][][]=[[],[]]
 function handSection(path:number[][]){
  palms[path[0][0]<0?0:1].push(path)
 }
 handSection([[-.537,1.868,.255,0,0],[-.542,1.921,.312,.082,.078],[-.526,1.974,.344,.097,.08],[-.546,2.028,.375,.098,.065],[-.574,2.082,.388,.104,.059],[-.6,2.134,.383,.084,.04],[-.604,2.151,.392,0,0]])
 // Fingers fan out on the far side of the shaft. Each has a different reach.
 for(const [x,y,tx,ty,r] of [[-.557,2.127,-.574,2.213,.023],[-.595,2.124,-.701,2.26,.0244],[-.632,2.106,-.716,2.231,.023],[-.656,2.074,-.704,2.181,.02]]){
  const finger=(t:number,z:number,w:number)=>[x+(tx-x)*t-.0045*Math.sin(t*Math.PI),y+(ty-y)*t,z,r*w,r*w*.89]
  handSection([finger(-.22,.386,.007),finger(.05,.403,1.17),finger(.29,.414,.996),finger(.44,.419,1.064),finger(.62,.424,.88),finger(.71,.429,.982),finger(.83,.431,.91),finger(.932,.427,.882),finger(.977,.424,.686),finger(1,.417,.24)])
 }
 handSection([[-.502,2.02,.387,0,0],[-.461,2.09,.429,.035,.034],[-.464,2.12,.457,.031,.029],[-.489,2.117,.493,.026,.023],[-.518,2.126,.492,.021,.018],[-.54,2.135,.481,.016,.012],[-.551,2.142,.478,.003,.003]])
 // Fine incised palm lines and the small wheel at their intersection.
 for(const r of [.007,.012,.016])put(ring,0x33292a,-.579,2.055,.449,r,r,r)
 curve(0x30282a,[[-.627,2.14,.426],[-.614,2.098,.447],[-.581,2.057,.449],[-.618,2.026,.436]],.0017)
 curve(0x30282a,[[-.565,2.126,.442],[-.565,2.096,.45],[-.577,2.057,.45],[-.56,2.021,.444]],.0015)
 // The near wrist turns inward beneath the bow hand.
 handSection([[.726,2.307,.281,0,0],[.734,2.334,.298,.064,.059],[.752,2.358,.326,.082,.076],[.761,2.395,.338,.065,.066],[.742,2.483,.367,.067,.061],[.677,2.538,.407,.088,.071],[.642,2.573,.408,.043,.045],[.619,2.581,.401,0,0]])
 for(const [x,y,z,rise,r] of [[.568,2.589,.49,.013,.023],[.543,2.556,.505,.009,.020],[.551,2.528,.516,.002,.018],[.609,2.504,.505,-.003,.0168]]){
  // Curve the pads around the shaft. A narrower section just behind
  // each distal joint separates the fingertip from the middle phalanx.
  const bend=(y-2.49)*.12
  const curl=y<2.54?.007:.003
  handSection([[.712,y-.023,.401,0,0],[.734,y-.009,.43,r*1.19,r*1.04],
   [.713,y+rise*.33,.464,r*1.09,r],[.69,y+rise*.79,.484,r*.90,r*.83],
   [.668,y+rise,.499,r*.97,r*.9],[x+.035,y+curl,z+.002,r*1.02,r*.85],
   [x+.017,y+.004,z-.003,r*.98,r*.845],[x+.006,y+.002,z-.011-bend,r*.86,r*.69],
   [x+.004,y-.002,z-.031-bend,0,0]])
 }
 handSection([[.722,2.48,.391,0,0],[.693,2.559,.398,.036,.034],[.641,2.589,.409,.031,.031],[.592,2.577,.421,0,0]])
 // Shallow lunate nails with rolled edges, set into the curved fingertips.
 for(const [x,y,z,r,a] of [[-.574,2.193,.443,.012,.12],[.572,2.532,.529,.009,-1.46],[.63,2.508,.518,.008,-1.47]]){
  put(ball,0x3d3633,x,y,z,r,r*1.54,.0025,a)
  put(ring,0x332a29,x,y,z,r,r*1.54,.003,a)
 }
 for(let k=0;k<3;k++){
  curve(0x322b2c,[[-.555,2.026+.005*k,.443],[-.581,2.04+.005*k,.446],[-.604,2.073+.005*k,.446]],.00125,9)
  put(ring,0x403638,-.685-.002*k,2.11-.004*k,.416,.029,.024,.026,-.68,.36,1.07)
  put(ring,0x221c1c,.731+.003*k,2.544-.005*k,.435,.035,.032,.034,.16,1.09,.22)
 }
 for(let j=0;j<3;j++)put(ring,0x373032,-.627-.003*j,2.17-.004*j,.426,.027,.026,.025,-.58,0,1.23)
 for(const palm of palms)put(stoneHand(palm),palm===palms[1]?0x241f21:0x393539,0,0,0)
 sections(grips,new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.08}))
 // Pleats, garment borders and looped necklaces.
 for(const s of sides){
  for(let j=0;j<3;j++)put(disc,gold,s*.19,.505+j*.039,0,.136,.028,.164)
  curve(red,[[s*.32,2.33,.14],[s*.399,1.772,.267],[s*.503,.55,.103]],.077)
  for(let j=0;j<40;j++)put(ball,bright,s*(.334+.0047*j),2.292-.044*j,.233+.107*Math.sin(j*.09),.014)
 }
 // Rose-cut settings, pearl strands and a looped wire mount for the ruby.
 const bezel=new T.TorusGeometry(1,.079,4,14)
 const gem=new T.OctahedronGeometry(1,1)
 gem.computeVertexNormals()
 const cabochon=new T.OctahedronGeometry(1,2)
 cabochon.computeVertexNormals()
 const pearl=new T.SphereGeometry(1,6,4)
 for(let j=-30;j<=30;j++){
  const a=j*.05,x=.202*Math.sin(a),z=.223*Math.cos(a)
  const y=2.39+.175*(1-Math.cos(a))+.031*Math.abs(Math.sin(a))+.021*Math.sin(a)
  if(Math.abs(j)>16){
   put(pearl,j%2?gold:bright,x,y+.04,z,.0045)
   continue
  }
  for(let i=0;i<7;i++){
   const h=y+i*.0102+.0008*Math.cos(i*2+j)
   put(pearl,gold,x,h,z,.0057,.0057,.005)
   put(gem,[6,7,12].includes(Math.abs(j))?0x99112d:ivory,x,h,z+.005,.005,.005,.004,j*.82+i*.53,a)
  }
 }
 for(let i=0;i<14;i++){
  const a=tau*i/14
  put(bezel,i%2?gold:bright,.034*Math.sin(a),2.428+.035*Math.cos(a),.237,.009,.014,.014,-a)
  put(gem,ivory,.032*Math.sin(a),2.428+.032*Math.cos(a),.24,.0048)
 }
 for(let k=0;k<28;k++){
  const a=k*tau/28
  put(gem,k%2?gold:ivory,.031*Math.sin(a),2.428+.028*Math.cos(a),.249,.004,.005,.004,-a)
 }
 for(let i=0;i<12;i++){
  const a=tau*i/12
  put(bezel,bright,.038*Math.sin(a),2.428+.04*Math.cos(a),.251,.009,.014,.009,-a)
  put(gem,ivory,.04*Math.sin(a),2.428+.04*Math.cos(a),.254,.0049,.006,.005,-a)
 }
 put(bezel,gold,0,2.428,.239,.03)
 put(new T.SphereGeometry(1,28,16),0x930024,0,2.428,.257,.033,.029,.012)
 for(let j=-16;j<=16;j++){
  const a=j*.089
  flower(.315*Math.sin(a),2.461-.124*Math.cos(a),.315*Math.cos(a),.033,bright,jewels[Math.abs(j)%4],7)
 }
 for(let i=1;i<7;i+=2){
  for(let j=0;j<=40;j++){
   const a=(j-20)*.064
   const drop=.113+i*.072
   const x=(.24+.019*i)*Math.sin(a)
   const y=2.473-drop*Math.cos(a)+.051*Math.sin(a)+.036*Math.sin(a)**2+.022*i*Math.cos(a)*Math.cos(a)
   const z=.31-.48*x*x
   put(pearl,gold,x,y,z,.015+.003*(i%3))
   put(gem,j%5?i%2?bright:ivory:jewels[i%4],x,y,z+.012,.011,.014,.008,a+i)
   if(i%2===1)put(bezel,bright,x,y,z+.016,.013,.016,.01)
   if(j%2===0&&(i===2||i===6))put(ball,0x10573d,x,y-.022,z+.021,.013,.023,.013)
  }
 }
 for(let j=0;j<4;j++){
  put(disc,j%2?gold:red,0,1.563+j*.047,0,.47,.044,.334)
 }
 for(let j=0;j<17;j++)flower(.045*(j-8),1.637,.366-.002*(j-8)**2,.032,bright,jewels[j%4],6)
 // Pendant settings with granulated gold edges and drop-shaped stones.
 for(let j=0;j<3;j++){
  const y=2.264-j*.224
  for(let k=0;k<18;k++){
   const a=k*tau/18,x=.072*Math.sin(a),h=y+.083*Math.cos(a)
   put(bezel,bright,x,h,.337,.012,.02,.01,-a)
   put(gem,k%3?ivory:red,x,h,.339,.009,.014,.007,-a)
   put(pearl,gold,.049*Math.sin(a),y+.06*Math.cos(a),.337,.009)
  }
  put(bezel,gold,0,y,.337,.043,.051,.023)
  put(cabochon,jewels[j===2?1:j],0,y,.345,.027,.032,.012)
  put(cabochon,0x067766,0,y-.119,.341,.015,.026,.012)
 }
 // Broad circular collar with a floral centre and faceted emerald fringe.
 for(let j=-30;j<=30;j++){
  const a=j*.045,x=.384*Math.sin(a),y=2.287+.192*(1-Math.cos(a)),z=.345-.136*(1-Math.cos(a))
  for(let k=-3;k<=3;k++){
   put(pearl,k===0?0xd48a1c:gold,x,y+k*.017,z,.013)
   put(gem,k%2===0?ivory:bright,x,y+k*.017,z+.013,.007,.01,.007,a)
  }
  if(j%7===0){
   const b=.043
   for(let k=0;k<12;k++){
    const w=k*tau/12
    put(gem,k%2?ivory:red,x+b*Math.cos(w),y+b*Math.sin(w),z+.023,.011,.014,.011,w)
   }
   put(cabochon,j?red:gold,x,y,z+.029,.026,.026,.012)
  }
  if(j%2===0){
   put(bezel,gold,x,y-.062,z+.013,.007,.012,.007)
   put(cabochon,0x075443,x,y-.083,z+.013,.012,.018,.011)
   put(pearl,bright,x,y-.102,z+.013,.004)
  }
  // Seed pearls strung between the raised floral settings.
  for(const side of sides){
   const v=y+side*.049
   put(bezel,bright,x,v,z+.023,.009,.011,.008,-a)
   put(pearl,ivory,x,v,z+.025,.006)
  }
 }
 // Fine chains between the upper choker and lower emerald pendants.
 for(const s of sides)for(let j=0;j<3;j++){
  for(let i=0;i<=37;i++){
   const t=i/37,x=s*(.03+(.355-.021*j)*t)
   const y=1.933+j*.059+.327*t*t+.046*s*t
   const z=.344-.276*x*x
   put(pearl,i%3?0xffebbf:0xcc8d36,x,y,z,.009)
   put(bezel,bright,x,y+.011,z,.007,.01,.006,-s*t)
   if(i%2)put(pearl,ivory,x,y+.019,z,.005)
   if(i%3===1)put(gem,j===0?0x00503d:ivory,x,y-.019,z,j===0?.017:.01,j===0?.031:.013,.014,-s*t)
  }
 }
 for(let i=0;i<22;i++){
  const a=tau*i/22
  put(pearl,i%2?gold:ivory,.086*Math.cos(a),1.814+.098*Math.sin(a),.354,.012)
  put(gem,i%3?bright:red,.068*Math.cos(a),1.814+.079*Math.sin(a),.358,.011,.016,.009,a)
 }
 // A red girdle and two long ornamental chains over the gathered silk.
 for(let i=0;i<=110;i++){
  const a=i*Math.PI/110
  const x=.402*Math.cos(a),y=2.32-1.38*Math.sin(a)
  put(ball,gold,x,y,.426,.038)
  if(i%2===0)flower(x,y,.458,.039,bright,i%4?red:gold,6)
 }
 // Interlocking gold petals around the long chain, recessed ruby centres.
 for(let j=0;j<=46;j++){
  const a=j*Math.PI/46,x=.406*Math.cos(a),y=2.32-1.38*Math.sin(a)
  for(let k=0;k<10;k++){
   const b=k*tau/10
   put(petal,k%2?0xad5a13:gold,x+.047*Math.sin(b),y+.048*Math.cos(b),.489,.012,.023,.009,-b)
   put(pearl,bright,x+.035*Math.sin(b),y+.036*Math.cos(b),.501,.007)
  }
  put(bezel,gold,x,y,.501,.022)
  put(gem,j%4?0xb87518:0x974614,x,y,.502,.015,.018,.008)
 }
 // Twisted wire on the outer edge of each scallop.
 for(let j=0;j<46;j++){
  const a=j*Math.PI/46
  for(let i=0;i<18;i++){
   const b=tau*i/18
   const x=.406*Math.cos(a)+.051*Math.sin(b),y=2.32-1.38*Math.sin(a)+.052*Math.cos(b)
   put(bezel,i%2?gold:bright,x,y,.507,.009,.014,.008,-b)
   put(pearl,i%3?bright:ivory,x,y,.512,.004)
  }
 }
 // Nested medallions along the long mala and a filigree girdle.
 const smallHoop=new T.TorusGeometry(1,.124,4,10)
 for(let j=0;j<=76;j++){
  const a=j*Math.PI/76,x=.405*Math.cos(a),y=2.32-1.38*Math.sin(a)
  put(smallHoop,gold,x,y,.473,.035,.045,.014,-a)
  put(gem,j%4?bright:red,x,y,.48,.018,.021,.01,j)
  for(const side of sides)put(pearl,ivory,x+side*.029*Math.cos(a),y-side*.029*Math.sin(a),.473,.006)
 }
 for(let j=-9;j<=9;j++){
  const a=j*.159,x=.439*Math.sin(a),z=.374*Math.cos(a)+.051
  const y=1.62+.042*Math.abs(a)
  put(smallHoop,bright,x,y,z,.038,.047,.02,0,a)
  put(gem,j%3?ivory:red,x,y,z+.011,.021,.032,.011,0,a)
  for(const side of sides){
   put(pearl,ivory,x,y+side*.052,z,.012)
   put(pearl,gold,x,y+side*.074,z,.011)
  }
  if(j%2===0){
   const len=10+Math.round(2*Math.cos(4*a))
   for(let i=1;i<len;i++){
    const u=a+.029*Math.sin(i*.48)
    put(pearl,i%3?gold:ivory,.476*Math.sin(u),y-.052-i*.021,.413*Math.cos(u)+.061,.014)
   }
   put(gem,0x107058,.476*Math.sin(a-.024),y-.052-len*.021,.413*Math.cos(a)+.061,.018,.024,.012)
  }
 }
 for(let i=0;i<20;i++){
  const a=tau*i/20
  put(pearl,i%2?ivory:bright,.083*Math.sin(a),.921+.094*Math.cos(a),.492,.014)
  put(gem,gold,.055*Math.sin(a),.921+.067*Math.cos(a),.498,.015,.024,.012,-a)
 }
 put(cabochon,0xce8223,0,.921,.508,.036,.041,.015)
 for(let i=0;i<28;i++){
  const a=tau*i/28
  put(bezel,gold,.093*Math.sin(a),.921+.095*Math.cos(a),.514,.014,.023,.012,-a)
  put(pearl,i%3?bright:0x994115,.087*Math.sin(a),.921+.088*Math.cos(a),.521,.009)
  put(gem,i%4?gold:ivory,.047*Math.sin(a),.921+.049*Math.cos(a),.522,.011)
 }
 // Gem-set crown with one tall and two lateral leaf-shaped crests.
 for(let i=0;i<9;i++){
  const r=.336-.004*i
  put(new T.CylinderGeometry(1,1,1,64),i%2?gold:bright,0,3.168+.026*i,0,r,.028,r)
  for(let j=0;j<52;j++){
   const a=j*tau/52
   put(ball,i%3===1?jewels[j%4]:bright,r*Math.sin(a),3.171+.026*i,r*Math.cos(a),.016)
  }
 }
 for(let i=-1;i<=1;i++){
  const x=i*.209,y=i?3.491:3.672,r=i?.103:.153
  put(ball,gold,x,y,.179,r,r*1.29,.054,-i*.46)
  for(let row=0;row<3;row++)for(let j=0;j<36;j++){
   const a=tau*j/36+row*.08,rad=r*(.52+.155*row)*(1+.047*Math.cos(9*a))
   const px=x+rad*Math.sin(a)+i*.027*Math.cos(a),py=y+rad*1.25*Math.cos(a)
   put(bezel,bright,px,py,.244,.01,.013,.006,-a)
   put(gem,row===1&&j%3===0?red:ivory,px,py,.246,.008,.01,.006,j)
  }
  for(let j=0;j<32;j++){
   const a=j*tau/32
   put(ball,ivory,x+r*Math.sin(a)+i*.039*Math.cos(a),y+1.26*r*Math.cos(a),.226,.014)
  }
  flower(x,y,.236,r*.79,bright,i?0x006553:red,12)
  put(ball,i?0x006553:gold,x,y,.268,.029,.041,.018)
 }
 // Finer ruby petals and seed pearls along the brow and the sunburst.
 for(let k=0;k<42;k++){
  const a=tau*k/42
  put(gem,k%2?0xdaa851:0xfce1b9,.077*Math.cos(a),3.215+.075*Math.sin(a),.377,.024,.004,.006,a)
 }
 put(cabochon,0xbb6c1e,0,3.215,.38,.034,.034,.013)
 for(let j=0;j<14;j++){
  const a=tau*j/14
  put(pearl,bright,.024*Math.sin(a),3.215+.024*Math.cos(a),.394,.005)
 }
 // Granulation over the central crest and setting beneath it.
 // The crest has a fluted gold centre, concentric ruby and pearl
 // settings and a scalloped outer edge, visible above the halo.
 for(let row=0;row<4;row++){
  const n=[9,16,24,32][row],r=.035+.031*row
  for(let j=0;j<n;j++){
   const a=(j+.37*row)*tau/n,u=r*(1+.034*Math.cos(6*a))
   const x=u*Math.sin(a),y=3.672+1.285*u*Math.cos(a),z=.331-.008*row
   const w=.011+.003*Math.cos(4*a+row)
   put(bezel,bright,x,y,z,w+.003,.021,.009,-a)
   put(cabochon,row===2&&j%3===0?0x98172a:row===1?ivory:0xe6a13d,x,y,z+.002,w,.017,.007,-a)
   for(const side of sides)put(pearl,bright,x+side*w*Math.cos(a),y-side*w*Math.sin(a),z+.008,.0037)
  }
 }
 // Three ruby centres run down the main leaf in 02_06.
 for(const [y,r] of [[3.753,.009],[3.694,.008],[3.628,.014]]){
  for(let i=0;i<9;i++){
   const a=tau*i/9
   put(gem,ivory,1.73*r*Math.sin(a),y+2.12*r*Math.cos(a),.355,.005,.007,.004,-a)
  }
  put(bezel,gold,0,y,.352,r+.005,r*1.38+.005,.008)
  put(cabochon,0xaa072a,0,y,.36,r,r*1.38,.009)
 }
 // Pear-shaped central emerald and a raised ruby surround.
 const pear=new T.SphereGeometry(1,24,16)
 const vp=pear.attributes.position
 for(let i=0;i<vp.count;i++){
  const taper=1-.46*vp.getY(i)
  vp.setX(i,vp.getX(i)*taper)
  vp.setZ(i,vp.getZ(i)*taper)
 }
 pear.computeVertexNormals()
 put(pear,0x006860,0,3.397,.395,.029,.046,.015)
 for(let i=0;i<29;i++){
  const a=tau*i/29,x=.045*Math.sin(a)*(1-.41*Math.cos(a)),y=3.397+.061*Math.cos(a)
  put(pearl,bright,x,y,.391,.008)
  put(gem,i%3?ivory:red,x,y,.398,.006,.007,.004,-a)
 }
 for(const s of sides){
  put(bezel,bright,.209*s,3.491,.306,.032,.034,.012)
  put(cabochon,0x02665e,.209*s,3.491,.309,.023,.026,.011)
  for(let i=0;i<9;i++){
   const a=i*tau/9
   put(cabochon,0x941221,.209*s+.042*Math.sin(a),3.491+.048*Math.cos(a),.301,.007,.01,.006,-a)
  }
 }
 // Pierced leaves around a central kundan setting and its flanking emeralds.
 for(const s of [-1,0,1]){
  const x=s*.209,y=s?3.491:3.672,r=s?.103:.153
  for(let j=0;j<16;j++){
   const a=j*tau/16
   const dx=Math.sin(a)*r,dy=1.23*Math.cos(a)*r
   put(bezel,gold,x+.64*dx+.029*s*Math.cos(a),y+.64*dy,.271,.022,.043,.018,-a)
   put(gem,j%4===0?0xb71528:ivory,x+.64*dx+.029*s*Math.cos(a),y+.64*dy,.274,.014,.033,.009,-a)
   for(let k=0;k<4;k++){
    const b=a+k*tau/64
    put(pearl,j%3?gold:bright,x+r*1.045*Math.sin(b)+s*.038*Math.cos(b),y+r*1.314*Math.cos(b),.223,.007)
   }
  }
  for(let j=0;j<12;j++){
   const a=j*tau/12
   put(gem,ivory,x+.045*Math.sin(a),y+.055*Math.cos(a),.291,.01,.014,.007,-a)
  }
 }
 flower(0,3.218,.35,.087,bright,gold,16)
 flower(0,3.381,.324,.093,gold,0x00765b)
 for(let i=0;i<24;i++){
  const a=i*tau/24
  put(ball,ivory,.088*Math.sin(a),3.218+.088*Math.cos(a),.359,.009)
 }
 // Embossed temple ornaments, pearl tassels and three rows of crown settings.
 for(const side of sides){
  // Curled gold paisleys, with two embossed outlines and suspended drops.
  for(const k of [-1,0,1]){
   const path:Array<[number,number,number]>=[]
   for(let j=0;j<=36;j++){
    const a=j*.103,r=.048+k*.016
    const x=side*(.292-r*Math.sin(a)),y=2.946+(.1+.014*k)*Math.cos(a)
    path.push([x,y,.167])
    put(petal,j%2?ivory:gold,x,y,.185,.006,.006,.006)
    if(k===0&&j%5===1)put(ball,red,x,y,.184,.009,.011,.007)
   }
   curve(k===0?gold:bright,path,k===0?.02:.008,36)
  }
  for(let j=0;j<27;j++){
   const a=j*.122
   const x=side*(.308-.038*Math.sin(a)),y=2.95+.066*Math.cos(a)
   put(pearl,gold,x,y,.175,.01)
   put(gem,j%5===2?red:j%2?bright:ivory,x,y,.184,j%5===2?.01:.005)
  }
  for(let i=0;i<29;i++){
   const a=i*.113,r=.055+.003*Math.sin(i*2)
   const x=side*(.313-r*Math.sin(a)),y=2.947+.092*Math.cos(a)
   put(pearl,gold,x,y,.174,.013)
   put(bezel,bright,x,y,.191,.009)
   put(gem,i%4?0xfdd57c:0xfff4dd,x,y,.191,.006,.008,.005,a)
  }
  curve(gold,[[side*.29,3.02,.16],[side*.275,2.961,.18],[side*.3,2.916,.18],[side*.298,2.818,.17]],.01)
  for(let j=0;j<18;j++){
   const a=j*tau/18
   put(ball,j%2?gold:bright,side*(.294+.036*Math.sin(a)),2.839+.036*Math.cos(a),.175,.009)
  }
  put(cabochon,0x09745a,side*.294,2.839,.183,.014)
  curve(gold,[[side*.292,2.845,.168],[side*.308,2.789,.17],[side*(side<0?.327:.305),side<0?2.7:2.74,.17]],.004)
  curve(gold,[[side*.289,3.093,.166],[side*.341,3.07,.208],[side*(side<0?.36:.407),3,.237]],.009)
  for(let j=0;j<20;j++)for(let k=-1;k<=1;k++){
   const fall=j/19
   const x=side*((side<0?.351:.402)+.016*k+.011*Math.sin(.23*j+.32*k)+.009*Math.sin(.15*j)-.032*fall)
   const depth=.237-.042*fall+.008*Math.sin(.29*j)
   put(ball,j>=17?0x066b55:j===15?red:ivory,x,3.0-j*.017,depth,j>=17?.013:.009)
  }
 }
 sections(group,metal)
 // Rounded stone-studded bracelets, turned diagonally on the wrist.
 for(const side of sides){
  const x=side<0?-.493:.787,y=side<0?1.993:2.365
  const tilt=side<0?.29:.22
  // A continuous rounded gold band beneath the stone settings. Sweep
  // a closed oval through the same tilted wrist profile as the rims.
  const base=new T.TorusGeometry(1,.2,16,80)
  const points=base.attributes.position
  for(let j=0;j<=16;j++)for(let k=0;k<=80;k++){
   const a=tau*k/80,b=tau*j/16
   const u=((side<0?.167:.131)+.016*Math.cos(b))*Math.sin(a)
   const width=.051*Math.sin(b)
   const sag=(side<0?.1:.053)*Math.cos(a)-(side<0?.064:.009)*Math.sin(a)**2
   points.setXYZ(j*81+k,x+u*Math.cos(tilt)-width*Math.sin(tilt),
    y+u*Math.sin(tilt)+width*Math.cos(tilt)-sag,
    (side<0?.326:.315)+(.154+.017*Math.cos(b))*Math.cos(a))
  }
  base.computeVertexNormals()
  put(base,0xb5782e,0,0,0)
  for(let j=0;j<68;j++){
   const a=tau*j/68
   const u=(side<0?.167:.131)*Math.sin(a)
   const z=(side<0?.326:.315)+.154*Math.cos(a)
   for(let k=-3;k<=3;k++){
    const dx=u*Math.cos(tilt)-.014*k*Math.sin(tilt)+.003*Math.sin(k*1.37+j*.35)
    const dy=u*Math.sin(tilt)+.014*k*Math.cos(tilt)+.002*Math.cos(j*1.2+k)-(side<0?.1:.053)*Math.cos(a)+(side<0?.064:.009)*Math.sin(a)**2
    const h=z+.019*Math.cos(k*.45)+.002*Math.sin(j*1.71+k)
    put(pearl,0xa16625,x+dx,y+dy,h,.0085)
    // Narrow paired claws hold the larger red stones above the gold wire.
    if(Math.abs(k)<3&&(j-k)%5===0)for(const sign of sides){
     put(petal,bright,x+dx+.007*sign,y+dy+.005*sign,h+.016,.0026,.004,.003,tilt)
    }
    if(j%4===1 && Math.abs(k)<3 && k%2===0){
     // Raised wire leaves break up the grid around the rubies.
     put(bezel,bright,x+dx,y+dy,h+.016,.011,.017,.008,tilt+.43*Math.sin(j))
     for(const side of sides)put(pearl,ivory,x+dx+.008*side,y+dy+.006,h+.018,.0031)
    }
    // Fine grains around the settings catch the lamp separately.
    if(k%2===0)put(petal,bright,x+dx+.006,y+dy+.006,h+.013,.004,.004,.005,a)
    if(k===2||k===-2)put(petal,ivory,x+dx-.006,y+dy+.007,h+.012,.0038)
    if(Math.abs(k)===3){
     put(pearl,bright,x+dx+.006,y+dy+.008*Math.sign(k),h+.007,.004)
     put(gem,ivory,x+dx-.004,y+dy+.011*Math.sign(k),h+.008,.004)
    }
    put(gem,Math.abs(k)===3?(j%3?0xd7a450:ivory):(j+k)%11===0?0x095848:(j-k)%5?((j+k)%2?bright:ivory):0x92132b,x+dx,y+dy,h+.01,.007,.008,.006,a)
   }
  }
  // Gold cord and tiny pear-shaped settings follow the turned contour of the cuff.
  for(const sign of sides){
   const rim:Array<[number,number,number]>=[]
   for(let j=0;j<=80;j++){
    const a=tau*j/80,u=(side<0?.167:.131)*Math.sin(a)
    const px=x+u*Math.cos(tilt)-sign*.046*Math.sin(tilt)
    const py=y+u*Math.sin(tilt)+sign*.046*Math.cos(tilt)-(side<0?.1:.053)*Math.cos(a)+(side<0?.064:.009)*Math.sin(a)**2
    const pz=(side<0?.326:.315)+.161*Math.cos(a)
    rim.push([px,py,pz])
    if(j%3===1)put(gem,j%9===1?red:ivory,px,py+sign*.005,pz+.004,.004,.006,.004,tilt)
   }
   curve(gold,rim,.0026,80)
  }
  const cx=x+(side<0?.036:.042),cy=y+(side<0?-.096:-.048)
  for(let i=0;i<18;i++){
   const a=tau*i/18
   put(gem,i%2?ivory:0xe09020,cx+.042*Math.sin(a),cy+.04*Math.cos(a),.484,.011,.014,.009,-a)
  }
  put(bezel,gold,cx,cy,.49,.035,.034,.016)
  put(cabochon,0x9e1021,cx,cy,.497,.023,.022,.015)
  for(let i=0;i<8;i++){
   const a=i*tau/8+.13
   const px=cx+.03*Math.sin(a),py=cy+.03*Math.cos(a)
   put(bezel,0xb57d30,px,py,.499,.008,.012,.005,-a)
   put(gem,i%2?0xf2d6ad:0xa11025,px,py,.504,.005,.009,.004,-a)
  }
  for(let j=0;j<12;j++){
   const a=tau*j/12
   put(gem,j%2?ivory:gold,cx+.019*Math.sin(a),cy+.019*Math.cos(a),.5,.005)
  }
  for(let k=-1;k<=1;k++)for(let j=0;j<10;j++){
   const strandX=cx+(side<0?.059:-.099)+.014*k+.003*Math.sin(j*.5+k*.75)
   const y=cy-.033-.013*j-.003*k*k
   put(pearl,j>=8?0x005340:j===6?red:ivory,strandX,y,.508,j===9?.01:.0056)
   if(j===0){
    curve(gold,[[strandX,y,.508],[strandX,y+.021,.499],[strandX,y+.033,side<0?.463:.477]],.0024)
    put(bezel,gold,strandX,y+.006,.507,.007,.009,.006)
   }
  }
 }
 // Fine linked hand chain between the outer knuckle and the kada.
 for(let j=0;j<19;j++){
  const t=j/18
  put(bezel,bright,.746+.137*t+.013*Math.sin(t*Math.PI),2.546-.076*t-.035*t*t,.436-.091*t+.027*Math.sin(t*Math.PI),.007,.009,.009,-.87+t,1.16*(j%2))
 }
 // Finger ring and its pearl chain beside the arrow.
 for(let j=-2;j<=2;j++)put(bezel,j===0?bright:gold,-.459+.005*j,2.12,.483,.037,.037,.036,-.21,.84)
 for(let i=0;i<10;i++){
  const a=i*tau/10
  put(gem,i%2?ivory:red,-.43+.016*Math.sin(a),2.142+.022*Math.cos(a),.514,.006,.008,.006,-a)
 }
 for(let i=0;i<28;i++){
  const a=tau*i/28
  put(pearl,i%4?gold:ivory,-.46+.041*Math.sin(a),2.124+.041*Math.cos(a),.491,.006)
  if(i%3===0)put(gem,red,-.46+.048*Math.sin(a),2.124+.048*Math.cos(a),.494,.005)
 }
 put(cabochon,0x097e5c,-.431,2.144,.518,.012,.016,.012)
 for(let j=0;j<21;j++)for(const s of sides)put(pearl,ivory,-.468+.005*s,2.083-.009*j,.512,.0048)
 // Pendant rubies hang in front of the first two curled fingers.
 for(let j=0;j<7;j++){
  const x=.551+j*.013
  for(let k=0;k<14;k++)put(pearl,k===12?0x047459:ivory,x+.011*Math.sin(k*.2),2.788-.0146*k+.009*Math.cos(j*1.7),.524+.004*Math.sin(j),.007)
  put(pearl,gold,x,2.588+.009*Math.cos(j*1.7),.531,.006)
  put(cabochon,0x88001c,x,2.569+.009*Math.cos(j*1.7),.535,.007,.012,.008)
 }
 sections(grips,metal)
 // Crown rim follows the curve of the forehead.
 for(let i=-54;i<=54;i++){
  const a=i*.028,x=.346*Math.sin(a),z=.346*Math.cos(a),y=3.12-.094*(1-Math.cos(a))
  put(cube,i%3?0xcd821c:0x974313,x,y+.044,z,.011,.098,.018,0,a)
  put(petal,gold,x*1.025,y,z*1.025,.006)
  if(i%3===0)put(gem,0xb96b16,x*1.036,y+.019,z*1.036,.013,.012,.01,i,a)
  for(let k=0;k<3;k++)put(gem,(i+k)%3?bright:ivory,x*1.034,y+.008+k*.021,z*1.034,.005,.005,.006,k+i,a)
 }
 for(let k=0;k<3;k++)for(let j=-13;j<=13;j++){
  const a=(j+.5*(k%2))*.107,r=.352-k*.012
  const x=r*Math.sin(a),z=r*Math.cos(a),y=3.181+.071*k+.015*Math.cos(a*6)
  const width=.011+.003*Math.cos(j*1.86+k)
  put(cabochon,k===1?0x086951:j%4?red:ivory,x,y,z,width,.015+.002*Math.cos(j*2),.012,0,a)
  put(bezel,gold,x,y,z,.016,.022,.01,0,a)
  for(let i=0;i<10;i++){
   const b=tau*i/10
   put(petal,i%2?bright:ivory,x+.019*Math.cos(a)*Math.cos(b),y+.025*Math.sin(b),z-.019*Math.sin(a)*Math.cos(b),.006)
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<28;i++){
  const a=tau*i/28,r=.061+.027*j
  put(ball,i%4?ivory:red,r*Math.sin(a),3.672+r*1.34*Math.cos(a),.265-.004*j,.007)
 }
 const bowPath=new T.CatmullRomCurve3([[.487,.31,.709],[.542,1.084,.595],[.641,2.647,.432],[.658,3.024,.428]].map(p=>new T.Vector3(...p)))
 put(new T.TubeGeometry(bowPath,86,.04,16),gold,0,0,0)
 for(let j=0;j<=94;j++){
  const t=j/94,p=bowPath.getPointAt(t)
  if(Math.abs(p.y-2.616)<.102)continue
  put(disc,j%4?0xda902a:bright,p.x,p.y,p.z,j%4?.041:.042,j%4?.004:.009,j%4?.041:.042,-bowPath.getTangentAt(t).x)
 }
 for(const sign of sides)for(let j=0;j<62;j++){
  const t=j/65,p=bowPath.getPointAt(t),q=bowPath.getPointAt(t+.012)
  if(p.y>2.39)continue
  curve(0xe7a531,[[p.x,p.y,p.z+.042],[p.x+sign*.024,p.y+.017,p.z+.033],[q.x+sign*.038,q.y,q.z+.013]],.0034,4)
 }
 curve(bright,[[.487,.31,.709],[.658,3.024,.428]],.004)
 for(let i=0;i<9;i++){
  put(disc,gold,.654,2.687+.037*i,.427,i%3?.047:.061,.034,.056)
  put(ball,ivory,.68+.064*Math.sin(i*.45),2.655+i*.03,.466,.014)
 }
 sections(group,metal)
 put(disc,gold,-.543,1.799,.46,.014,1.123,.014)
 put(new T.ConeGeometry(.044,.183,8),bright,-.543,2.457,.458)
 for(let j=0;j<24;j++){
  const a=tau*j/24
  curve(j%2?gold:bright,[[-.543,1.697,.442],[-.543+.061*Math.cos(a),1.549,.444+.063*Math.sin(a)],[-.543+.046*Math.cos(a),1.401+.021*Math.sin(a*4),.441+.048*Math.sin(a)]],.008,7)
 }
 for(let j=0;j<5;j++)put(disc,bright,-.543,1.501+j*.044,.435,.035,.028,.032)
 sections(grips,metal)
 // Twisted gold rims and individual stones on the hanging earrings.
 const seedPearl=new T.SphereGeometry(1,6,4)
 for(const s of sides){
  const hoop=new T.TorusGeometry(1,.07,4,20)
  const cut=new T.DodecahedronGeometry()
  for(const [y,r] of [[2.697,.047],[2.559,.063]]){
   const x=s*.31
   if(y<2.6)curve(gold,[[x,y+r,.169],[x,y+r+.036,.169]],.004)
   for(const scale of [1,.86,.74,.46,.36])put(hoop,bright,x,y,.168,r*scale)
   for(let j=0;j<36;j++){
    const a=tau*j/36
    put(seedPearl,j%3?gold:ivory,x+r*Math.sin(a),y+r*Math.cos(a),.171,.006)
    if(j%4===0){
     const u=x+.6*r*Math.sin(a),v=y+.6*r*Math.cos(a)
     put(ball,gold,u,v,.169,.014,.019,.01,-a)
     put(gem,0xa9082b,u,v,.18,.009,.011,.007,-a)
     for(const k of sides){
      const b=a+.172*k
      put(gem,ivory,x+.82*r*Math.sin(b),y+.82*r*Math.cos(b),.181,.0045,.007,.005,-b)
      put(pearl,gold,x+.44*r*Math.sin(b),y+.44*r*Math.cos(b),.18,.005)
     }
    }else put(petal,bright,x+.56*r*Math.sin(a),y+.56*r*Math.cos(a),.173,.006)
   }
   put(cut,0x155646,x,y,.188,.012,.012,.008)
   for(let j=0;j<24;j++){
    const a=tau*j/24
    put(gem,j%2?gold:ivory,x+.33*r*Math.sin(a),y+.33*r*Math.cos(a),.185,.0035,.004,.0035,a)
    put(pearl,bright,x+.91*r*Math.sin(a),y+.91*r*Math.cos(a),.181,.0048)
   }
   for(let k=0;k<12;k++){
    const a=k*tau/12
    put(hoop,gold,x+.78*r*Math.cos(a),y+.78*r*Math.sin(a),.175,.012,.011,.014,a)
    put(pearl,bright,x+.99*r*Math.cos(a),y+.99*r*Math.sin(a),.179,.005)
   }
   for(let j=0;j<18;j++){
    const a=(j+.5)*tau/18
    put(seedPearl,0xe39c36,x+.72*r*Math.sin(a),y+.72*r*Math.cos(a),.19,.003)
    put(gem,ivory,x+.935*r*Math.sin(a),y+.935*r*Math.cos(a),.185,.003,.006,.004,-a)
   }
   put(hoop,0xcd8317,x,y,.19,.017)
   for(let i=0;i<9;i++){
    const a=tau*i/9
    const u=x+.58*r*Math.sin(a),v=y+.58*r*Math.cos(a)
    put(cabochon,0xab0525,u,v,.19,.0085,.011,.007,-a)
    for(const sign of sides)put(pearl,bright,u+.007*sign*Math.cos(a),v-.007*sign*Math.sin(a),.197,.0027)
    put(hoop,bright,u,v,.192,.008,.012,.006,-a)
   }
   const pendant=finish()
   // Both disks hang from a swivel, nearly tangential to the cheek.
   pendant.translate(-x,-y,-.17).rotateY(s<0?-1.065:.29)
   pendant.translate(x+(s<0?-.022:0),y+(s<0?-.024:.007),.17)
   pendants.push(pendant)
  }
 }
 for(let j=-48;j<=48;j++){
  const a=j*.029
  for(const k of sides){
   const r=.349+.005*Math.cos(j*1.3+k)
   put(seedPearl,j%3?0xffce56:ivory,r*Math.sin(a),3.157+.006*Math.sin(j*1.3+k),r*Math.cos(a),.008)
  }
 }
 // Alternating navette settings around the crest and central rosette.
 for(let i=0;i<36;i++){
  const a=tau*i/36
  put(seedPearl,i%2?bright:ivory,.056*Math.sin(a),3.212+.056*Math.cos(a),.363,.004,.026,.008,-a)
  put(seedPearl,i%3?bright:ivory,.032*Math.sin(a),3.21+.032*Math.cos(a),.367,.004)
 }
 for(let j=-34;j<=34;j++){
  const a=.04*j,r=.359
  const y=3.12-.09*(1-Math.cos(a))
  for(const side of sides){
   put(gem,j%3?0x7d061a:0x892107,r*Math.sin(a),y+.043+side*.016,r*Math.cos(a),.007,.012,.006,.12,a)
   put(pearl,0xd1913d,r*Math.sin(a),y+.042+side*.029,r*Math.cos(a),.005)
  }
 }
 for(let j=-36;j<=36;j++){
  const a=.039*j
  put(seedPearl,j%2?gold:0x8c3212,.348*Math.sin(a),3.17,.348*Math.cos(a),.006,.011,.006)
 }
 function metalFinish(){
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.195,metalness:.69})
 // Broad overhead opening and two narrow reflected lamps on the gold.
 metal.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 ray=reflect(-normalize(vViewPosition),normal);
   float windowLight=smoothstep(.48,.94,ray.y);
   float lights=pow(max(0.,dot(ray,normalize(vec3(-.74,.38,.57)))),62.)
              +pow(max(0.,dot(ray,normalize(vec3(.64,.11,.75)))),96.);
   // Reflected arcade openings, low golden lamps and a narrow overhead strip.
   float opening=pow(max(0.,cos(4.*atan(ray.x,ray.z))),6.)*smoothstep(-.17,.61,ray.y);
   float strip=exp(-29.*abs(ray.y-.39))*smoothstep(.14,.72,-ray.x);
   float fresnel=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),4.);
   vec3 tint=diffuseColor.rgb;
   float flash=pow(max(0.,dot(ray,normalize(vec3(.04,.52,.85)))),36.);
   float highlight=pow(max(dot(ray,normalize(vec3(-.62,.48,.62))),0.),146.);
   float jewel=1.-smoothstep(.13,.37,tint.g);
   lights*=1.-.57*jewel;
   float alloy=smoothstep(.32,.77,tint.r)*(1.-smoothstep(.4,.77,tint.b));
   outgoingLight*=mix(vec3(.82),vec3(.71,.52,.34),alloy)+.25*windowLight;
   outgoingLight+=alloy*vec3(.84,.39,.08)*pow(max(0.,cos(ray.y*19.+ray.x*8.)),12.);
   outgoingLight+=vec3(1.,.94,.85)*highlight*2.2;
   outgoingLight+=flash*vec3(1.35,1.12,.82)+.092*tint;
   outgoingLight+=tint*(.07+.65*windowLight+.94*opening+.4*fresnel);
   outgoingLight+=(lights*1.7+.29*strip+.054*opening)*vec3(1.85,1.63,1.39);
   // Dark recesses between polished granules and narrow highlights
   // from the arched lamps reflected in the metal and gem facets.
   float facets=pow(max(0.,cos(31.*ray.x+17.*ray.y)*cos(21.*ray.z)),8.);
   float cut=pow(max(0.,cos(16.*atan(ray.x,ray.z)+7.*ray.y)),14.);
   outgoingLight*=.82+.063*alloy+.12*windowLight;
   vec3 lacquer=mix(vec3(1.),normalize(tint+.001)*.93+.09,jewel*.69);
   lacquer*=mix(vec3(1.),vec3(.94,.73,.49),alloy*.81);
   outgoingLight*=lacquer;
   outgoingLight+=(facets*.72+cut*.16)*lacquer*mix(vec3(.87,.81,.74),vec3(1.,.58,.19),alloy);
   outgoingLight+=vec3(.93,.81,.68)*pow(max(dot(ray,normalize(vec3(.21,.12,.97))),0.),320.)*4.;
   #include <opaque_fragment>
  `)
 }
 return metal
 }
 sections(group,metal)
 for(const pendant of pendants)install(group,pendant,0,0,0,0,1,metal)
 // Fit the jewelled tilak to the curvature in portrait space.
 for(let j=0;j<=20;j++){
  const t=j/20,y=.067+.156*t,x=.012-.032*t
  const z=.293*Math.sqrt(1-(y/.382)**2)+.053*Math.exp(-(((y+.004)/.124)**2))+.008
  if(j>3)put(cabochon,j%3?0x740013:0xae0822,x,y,z,.012,.01,.007,j*.76)
  for(const side of sides)put(seedPearl,ivory,x+side*.015,y,z+.001,.004,.005,.004)
  for(const side of sides)for(const k of [0,1])put(gem,0xfff5ed,x+side*(.022+.003*t+.009*k),y,z-.005,.0058,.0066,.006,j+k)
 }
 put(bezel,bright,.01,.069,.35,.017)
 put(cabochon,0xffe5ca,.01,.069,.352,.015,.016,.01)
 for(let k=0;k<13;k++)put(gem,ivory,.01+.017*Math.cos(k*tau/13),.069+.017*Math.sin(k*tau/13),.353,.004)
 install(portrait,finish(),0,0,0,0,1,metal)
 // Flowers are independent of the proportional adjustments to the figure.
 // Individual buds around the arch and on the long mala.
 const bud=blossom()
 // Rounded pendant above the embroidered centre panel.
 for(let j=0;j<44;j++){
  const a=tau*j/44
  put(ball,j%4?0xcb8b2e:bright,-.078+.084*Math.sin(a),.962+.092*Math.cos(a),.527,.014)
 }
 put(ball,0xaa5e13,-.078,.962,.497,.089,.089,.037)
 for(let j=0;j<16;j++){
  const a=tau*j/16
  put(petal,j%2?0xc2812c:0xf3c36c,-.078+.049*Math.sin(a),.962+.052*Math.cos(a),.539,.011,.038,.01,-a)
  put(pearl,j%3?bright:ivory,-.078+.067*Math.sin(a),.962+.063*Math.cos(a),.548,.006)
 }
 put(ball,0x9e541b,-.078,.962,.547,.023)
 // Jasmine and marigolds gathered at the feet, behind the lamp.
 for(let i=0;i<95;i++){
  const a=i*2.4,r=.25*Math.sqrt(i/95)
  const x=-.21+r*Math.cos(a),y=.339+.149*Math.cos(r*5)+.035*Math.sin(7*a)
  put(bud,[ivory,0xffe6cb,0xc32134,0xffae19,ivory][i%5],x,y,.452+r*.43*Math.sin(a),.042,.035,.041,a)
  if(i%4===0)put(petal,0x4b7722,x,y-.034,.483,.029,.087,.023,a)
 }
 for(let j=-17;j<=17;j++){
  const x=j*.058
  put(bud,[0xe94215,0xd21127,0xffb112][Math.abs(j)%3],x,.117,.465,.061,.049,.05,j)
  put(pearl,bright,x,.182,.45,.022)
 }
 // Recessed centre and granulated rim over the end of the gold mala.
 for(let k=0;k<58;k++){
  const a=k*2.4,r=.091*Math.sqrt(k/58)
  put(pearl,k%3?0xcb8d32:0xffdf80,-.078+r*Math.sin(a),.962+r*Math.cos(a),.557-.14*r,.009)
 }
 // Two long swags and a separate outward-hanging strand on each side.
 const green=0x425912,yellow=0xffdb04,cream=0xfff5cf,rose=0xbe1010,plum=0x790962
 const leaves=new T.SphereGeometry(1,5,3)
 const blades=leaves.attributes.position
 for(let i=0;i<blades.count;i++){
  const x=blades.getX(i),y=blades.getY(i)
  blades.setXYZ(i,x*(1-.38*y),y,blades.getZ(i)*.19+.57*y*y+.49*Math.abs(x))
 }
 leaves.computeVertexNormals()
 function strand(path:number[][],palette:number[],count:number,r:number){
  const line=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
  const along=new T.Vector3(),across=new T.Vector3(),out=new T.Vector3()
  for(let j=0;j<count;j++){
   const t=j/(count-1),p=line.getPointAt(t)
   const drift=Math.sin(t*Math.PI)
   p.y-=drift*(.038+.021*Math.cos(12*t+p.x))
   p.x+=drift*.024*Math.sin(17*t+3*p.x)
   p.z+=drift*.032*Math.sin(21*t+4*p.x)
   along.copy(line.getTangentAt(t))
   across.set(along.y,-along.x,0).normalize()
   out.crossVectors(across,along)
   const color=palette[Math.min(palette.length-1,Math.floor((t+.006*Math.sin(t*33)*drift)*palette.length))]
   const leafy=color===green
   for(let k=0;k<(leafy?14:7);k++){
    const phase=j*2.4+k*2.399
    const width=r*(.54+.33*Math.cos(phase*19))*(1+.17*Math.sin(phase*1.41))
    const q=p.clone().addScaledVector(across,width*Math.cos(phase)).addScaledVector(out,width*Math.sin(phase))
    q.addScaledVector(along,.023*Math.cos(317*phase))
    if(leafy)put(leaves,[0x385316,0x54721c,0x849735,0x25380c][k%4],q.x,q.y,q.z,.018,.046,.027,phase,k*.8,j)
    else {
     const variation=new T.Color(color).multiplyScalar(.99+.47*Math.cos(j*3.42+k*88))
     put(bud,variation.getHex(),q.x,q.y,q.z,r*(.446+.093*Math.sin(j+k)),r*(.427+.077*Math.cos(phase)),r*(.457+.071*Math.sin(phase)),phase,.83*Math.cos(phase),.94*Math.sin(phase))
    }
   }
  }
 }
 for(const side of sides){
  const path=(pts:number[][])=>pts.map(([x,y,z])=>[side*x,y,z])
  strand(path([[0,3.99,-.34],[.45,3.86,-.26],[.67,3.4,-.18],[.84,2.81,-.18],[.95,1.78,-.21],[.976,.98,-.09],[1.035,.02,.02]]),
   [green,green,side<0?rose:yellow,green,yellow,green,cream,rose,yellow,green,green,green,plum,0xd8430b,cream,rose,yellow,green,plum,cream],121,.105)
  strand(path([[.31,3.88,-.22],[.375,3.57,-.09],[.451,3.23,-.05],[.64,2.73,-.122],[.73,2.07,-.088],[.731,1.44,.219],[.581,.915,.35],[.321,.602,.456],[0,.526,.571]]),
   [rose,cream,plum,yellow,green,green,green,green,green,0xb6320a,cream,plum,yellow,green],109,.112)
  strand(path([[.266,3.196,-.047],[.4,2.93,.042],[.46,2.51,.038],[.531,1.97,.083],[.59,1.49,.111],[.62,1.18,.11]]),[green],59,.098)
 }
 // Black stone leaf scrolls behind the crest.
 put(ball,ink,0,3.606,-.283,.545,.418,.155)
 for(let j=-14;j<=14;j++){
  const a=j*.073
  put(ball,ink,.94*Math.sin(a),2.791+.975*Math.cos(a),-.265,.126,.22,.106,-a)
  flower(.89*Math.sin(a),2.791+.977*Math.cos(a),-.155,.078,0x312626,ink,9)
 }
 sections(arch)
 // Keep the original portrait pivot while matching crown-to-body proportions.
 // The facial mesh and tilak are rigid children of the same transform.
 const ratio=.752
 portrait.scale.setScalar(ratio)
 portrait.position.x*=ratio
 portrait.position.z*=ratio
 for(const child of group.children){
  if(!(child instanceof T.Mesh))continue
  const geo=child.geometry,p=geo.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const centre=1-T.MathUtils.smoothstep(Math.abs(x),.42,.67)
   const neck=T.MathUtils.smoothstep(y,2.17,2.455)
   const k=1-(1-ratio)*centre*neck
   const sash=1-T.MathUtils.smoothstep(Math.abs(x),.48,.606)
   // Raise the girdle, leaving the head and pedestal fixed.
   const rise=.12*T.MathUtils.smoothstep(y,.24,1.32)*(1-T.MathUtils.smoothstep(y,1.68,2.52))
   const fall=-rise*(1-T.MathUtils.smoothstep(Math.abs(x),.437,.562))
   const h=y-fall+(1-ratio)*(2.914-y)*centre*T.MathUtils.smoothstep(y,1.79,2.455)
   const waist=1-.082*sash*Math.exp(-(((y-1.658)/.478)**2))
   const body=1-centre*neck
   const lean=.042*x*T.MathUtils.smoothstep(y,.29,1.3)*(1-neck)
   const width=1-body*(.149+.044*Math.exp(-(((y-1.02)/.41)**2)))
   const offset=body*(.025*Math.tanh(5*(y-2.125))*T.MathUtils.smoothstep(Math.abs(x),.48,.625)+.051)
   // The central leaf narrows towards its tip above the two side crests.
   const crest=T.MathUtils.smoothstep(y,3.57,3.864)*(1-T.MathUtils.smoothstep(Math.abs(x),.142,.178))
   p.setXYZ(i,x*k*waist*width*(1-.19*crest)-offset,h+lean+.028*crest,z*k*(1-.072*body))
  }
  geo.computeBoundingSphere()
 }
}
