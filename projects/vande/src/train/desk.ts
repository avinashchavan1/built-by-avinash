import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// All readouts show a stationary, illustrative train at the end of the ride.
export function instruments(parent:T.Group){
 const desk=new T.Group()
 desk.position.set(-16.04,1.39,1.61);desk.rotation.y=Math.PI/2
 parent.add(desk)
 const paint=(color:number,r=.55,m=.14)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m})
 const enamel=paint(0x56636a),bezel=paint(0x242b31,.44),rubber=paint(0x121719,.74,.04)
 const anodized=paint(0x455159,.33,.56),nickel=paint(0xc6c7c1,.28,.76),chrome=paint(0x8c969c,.25,.91)
 const amber=paint(0xe5a62d),red=paint(0xa81917,.32),ivory=paint(0xc8c7bb)
 // Fine powder-coat grain on the metal plates and moulded surrounds.
 let seed=241
 const data=new Uint8Array(256*256*4)
 for(let i=0;i<data.length;i+=4){
  const q=176+Math.floor((seed=seed*16807%2147483647)/2147483647*79)
  data.set([q,q,q,255],i)
 }
 const grain=new T.DataTexture(data,256,256)
 grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,2);grain.needsUpdate=true
 for(const m of [enamel,bezel,anodized,rubber]){
  m.map=grain;m.roughnessMap=grain;m.bumpMap=grain;m.bumpScale=.00022
 }
 const led=(color:number)=>new T.MeshBasicMaterial({color,toneMapped:false})
 const mint=led(0x87df94),honey=led(0xffb94c)
 const glass=new T.MeshPhysicalMaterial({color:0x67899a,transparent:true,opacity:.085,roughness:.18,metalness:.28,depthWrite:false})
 function group(p:T.Group,x:number,y:number,z:number,tilt=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.x=tilt;p.add(g);return g
 }
 function put(p:T.Group,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o
 }
 function block(p:T.Group,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
  return put(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 }
 function disc(p:T.Group,m:T.Material,x:number,y:number,z:number,r:number,d:number){
  const o=put(p,new T.CylinderGeometry(r,r,d,r>.02?64:20),m,x,y,z)
  o.rotation.x=Math.PI/2;return o
 }
 function screw(p:T.Group,x:number,y:number,z:number){
  disc(p,rubber,x,y,z,.0048,.0016)
  disc(p,nickel,x,y,z+.001,.0036,.0017)
  const angle=1.7*Math.sin(315*x+134*y)
  for(const a of [angle,angle+1.571])block(p,bezel,x,y,z+.002,.0048,.00085,.00045).rotation.z=a
 }
 function artwork(p:T.Group,x:number,y:number,z:number,w:number,h:number,res:number,draw:(c:CanvasRenderingContext2D,W:number,H:number)=>void){
  const c=document.createElement('canvas')
  c.width=res;c.height=Math.round(res*h/w)
  draw(c.getContext('2d')!,res,c.height)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  put(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false,alphaTest:.5}),x,y,z)
 }
 function label(p:T.Group,x:number,y:number,z:number,w:number,h:number,text:string){
  artwork(p,x,y,z,w,h,320,(c,W,H)=>{
   c.fillStyle='#252d31';c.fillRect(0,0,W,H)
   c.fillStyle='#dadcd4';c.font='600 '+H*.68+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,H*.54,W*.93)
  })
 }
 for(const s of [-1,1]){
  for(let j=0;j<14;j++)block(desk,bezel,s*(.218+j*.042),-.054,.432,.028,.048,.006,.003)
  for(const x of [.151,.819])screw(desk,x*s,-.054,.43)
 }
 // Recessed fascia, knee bolster and access covers below the worktop.
 block(desk,bezel,0,-.36,.221,2.19,.6,.32,.046)
 block(desk,rubber,0,-.075,.412,2.205,.071,.066,.025)
 for(const s of [-1,1]){
  block(desk,anodized,.723*s,-.254,.388,.48,.26,.027,.008)
  for(let j=0;j<12;j++)block(desk,rubber,.723*s,-.178-j*.011,.403,.38,.005,.009)
  for(const x of [-.218,.218])for(const y of [-.107,.107])screw(desk,.723*s+x,-.254+y,.404)
 }
 block(desk,enamel,0,-.037,0,2.24,.137,.817,.033)
 block(desk,rubber,0,.023,.389,2.19,.067,.084,.025)
 block(desk,bezel,0,.135,-.113,2.13,.29,.226,.032)
 block(desk,anodized,0,.048,.112,2.158,.066,.52,.02)
 const bank=group(desk,0,.206,.036,-.222)
 block(bank,enamel,0,0,-.03,2.142,.297,.093,.025)
 block(bank,rubber,0,.15,.003,2.17,.022,.149,.01)
 block(bank,bezel,0,.137,.041,2.15,.012,.073,.005)
 function screen(x:number,index:number){
  const g=group(bank,x,0,.02)
  block(g,rubber,0,0,.005,.386,.282,.033,.011)
  block(g,bezel,0,0,.021,.378,.274,.019,.008)
  block(g,chrome,0,.009,.031,.32,.211,.003)
  block(g,rubber,0,.009,.033,.317,.208,.003)
  artwork(g,0,.009,.035,.308,.199,1232,(c,W,H)=>{
   const pale='#d5e3e5',green='#79daa0',cyan='#65c9e8',yellow='#f5bb60'
   const panel=(x:number,y:number,w:number,h:number,col='#203342')=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const text=(s:string,x:number,y:number,n=22,col=pale)=>{c.fillStyle=col;c.font='bold '+n+'px monospace';c.fillText(s,x,y)}
   const stroke=(x:number,y:number,a:number,b:number,col=pale,width=3)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
   panel(0,0,W,H,'#0d1823');panel(0,0,W,61,'#344d63')
   text(['TCMS   /   TRAIN OVERVIEW','CAB 1    •    DRIVER DISPLAY','AUXILIARY SYSTEMS    /    01'][index],24,41,30)
   text('06:42:18',1015,40,28)
   if(index===1){
    const X=373,Y=372
    for(let i=0;i<=90;i++){
     const a=2.34+i*.0525,r=i%5?256:236
     const pos=(r:number)=>[X+Math.cos(a)*r,Y+Math.sin(a)*r]
     const [x,y]=pos(r),[u,v]=pos(269),[l,k]=pos(199)
     stroke(x,y,u,v,i>=80?yellow:pale,i%5?3:6)
     if(!(i%5)){c.textAlign='center';text(String(i*2),l,k+9,25);c.textAlign='left'}
    }
    stroke(X,Y,208,542,'#f6c354',11)
    panel(X-85,Y-64,170,125,'#030b11')
    text('0',X-31,Y+38,102);text('km/h',X-46,Y+111,32)
    for(const [i,t] of ['STANDSTILL','BRAKE APPLIED','DOORS CLOSED','CAB ACTIVE'].entries()){
     panel(708,101+85*i,476,71);panel(717,110+85*i,13,53,i===1?yellow:green);text(t,755,149+85*i,31)
    }
    text('LINE VOLTAGE',710,514);text('25.0 kV',948,514,36,cyan)
    text('EFFORT',710,584);text('0 kN',999,584,36)
    for(let i=0;i<45;i++)panel(710+10*i,605,7,31,i===22?green:'#395160')
   }else if(!index){
    for(let i=0;i<16;i++){
     const x=33+i%8*147,y=i<8?136:324
     panel(x,y,137,86,'#73808b');panel(x+4,y+4,129,78,'#273f4c')
     for(let k=0;k<5;k++)panel(x+11+k*24,y+16,17,21,'#9cb3bb')
     text(String(i+1).padStart(2,'0'),x+49,y+69,26);panel(x+8,y+94,121,9,green)
     for(const a of [18,108])panel(x+a,y+87,16,5)
    }
    text('RAKE CONFIGURATION     16 CAR',35,107)
    for(const [i,t] of ['TRAIN NETWORK    HEALTHY','SERVICE BRAKE    APPLIED','SALOON LIGHTS    ON','BATTERY BUS      110 V'].entries()){
     const x=36+i%2*589,y=486+Math.floor(i/2)*88
     panel(x,y,574,76);text(t,x+21,y+50,32,i===1?yellow:green)
    }
   }else{
    for(const [i,t] of ['CONVERTER','COMPRESSOR','BATTERY','HVAC','PANTOGRAPH','INVERTER','TRAIN BUS','LIGHTING'].entries()){
     const y=102+i*70
     panel(20,y,1192,64,i%2?'#182937':'#203848')
     text(t,46,y+43,29);text(i===1?'IDLE':'HEALTHY',939,y+43,27,i===1?yellow:green)
     for(let k=0;k<18;k++)panel(406+k*24,y+20,18,25,k<(i===1?0:9+i%5)?cyan:'#3c4f59')
    }
   }
   panel(0,H-100,W,38,'#30495b');text('MUMBAI    •    ARRIVAL',18,H-72,23);text('NO ACTIVE FAULTS',970,H-72,22,green)
   ;['HOME','DRIVE','BRAKE','DOORS','HVAC','EVENT','DIAG','MORE'].forEach((s,i)=>{panel(3+i*154,H-55,149,52,i===index?'#39648a':'#293948');text(s,37+i*154,H-21,23)})
  })
  block(g,glass,0,.009,.036,.31,.20,.001)
  for(const s of [-1,1]){
   for(const b of [-1,1])screw(g,s*.178,b*.126,.031)
   for(let i=0;i<6;i++)block(g,anodized,s*.173,.078-i*.031,.032,.017,.022,.009,.003)
  }
  for(let i=0;i<8;i++){
   const x=(i-3.5)*.038
   block(g,rubber,x,-.115,.032,.033,.019,.007,.003)
   label(g,x,-.115,.036,.023,.011,'F'+(i+1))
  }
  disc(g,mint,-.17,-.103,.032,.0026,.002)
 }
 screen(0,1);screen(-.405,0);screen(.405,2)
 function gauge(x:number,id:string,n:number){
  const g=group(bank,x,.031,.023)
  disc(g,rubber,0,0,.01,.093,.025);disc(g,nickel,0,0,.024,.087,.009)
  disc(g,bezel,0,0,.03,.082,.009)
  artwork(g,0,0,.035,.156,.156,600,(c,W)=>{
   c.translate(W/2,W/2);c.fillStyle='#e6e4d6';c.beginPath();c.arc(0,0,300,0,7);c.fill()
   c.fillStyle='#151e23';c.textAlign='center';c.font='bold 32px Arial'
   for(let i=0;i<=60;i++){
    const a=2.36+i*.07854
    c.save();c.rotate(a);c.fillRect(251,i%5?-2:-4,i%5?19:36,i%5?4:8);c.restore()
    if(i%10===0)c.fillText(String(i/5),207*Math.cos(a),207*Math.sin(a)+10)
   }
   c.fillText('bar',0,-112);c.fillText(id,0,140)
  })
  const a=2.36+n*.3927
  block(g,red,.027*Math.cos(a),-.027*Math.sin(a),.039,.078,.0028,.002).rotation.z=-a
  disc(g,bezel,0,0,.041,.009,.004);disc(g,glass,0,0,.044,.078,.002)
  label(g,0,-.109,.02,.17,.023,id+' PRESSURE')
 }
 gauge(-.712,'MR',8.5);gauge(.712,'BP',5);gauge(.919,'BC',2.1)
 for(let j=0;j<5;j++)for(let i=0;i<2;i++){
  const x=-.969+i*.085,y=.094-j*.045
  block(bank,rubber,x,y,.022,.082,.042,.017,.004)
  block(bank,j===0?mint:j===2&&i===0?honey:anodized,x,y,.032,.072,.032,.006,.002)
  label(bank,x,y,.036,.065,.014,['CAB','AUX','MCB','PANTO','BRAKE','DOOR','FIRE','FAULT','WSP','TEST'][2*j+i])
 }
 const deck=group(desk,0,.076,.228,-Math.PI/2)
 const board=document.createElement('canvas')
 board.width=1024;board.height=1024
 const ctx=board.getContext('2d')!
 const grad=ctx.createLinearGradient(0,0,0,1024)
 grad.addColorStop(0,'#171d21');grad.addColorStop(.28,'#53636a');grad.addColorStop(.77,'#455158');grad.addColorStop(1,'#2c333a')
 ctx.fillStyle=grad;ctx.fillRect(0,0,1024,1024)
 for(const a of [294,730])for(const b of [277,718]){
  const shade=ctx.createRadialGradient(a,b,46,a,b,216)
  shade.addColorStop(0,'#04070ada');shade.addColorStop(1,'#0a101600')
  ctx.fillStyle=shade;ctx.fillRect(a-216,b-216,432,432)
 }
 const finish=new T.CanvasTexture(board);finish.colorSpace=T.SRGBColorSpace;finish.anisotropy=8
 const coated=anodized.clone();coated.color.set(0xffffff);coated.map=finish
 const labels=['CAB KEY','HEAD LIGHT','MARKER','WIPER','WASH','HORN','SAND','ALERT','ACK','BUZZER','DOORS L','DOORS R','LIGHTS','RESET','RADIO','TEST']
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.26
  block(deck,rubber,x,0,.006,.254,.239,.012,.01)
  block(deck,coated,x,0,.013,.249,.234,.006,.004)
  for(const a of [-1,1])for(const b of [-1,1])screw(deck,x+.113*a,.104*b,.016)
  for(let k=0;k<4;k++){
   const j=i*4+k,u=x+(k%2-.5)*.105,v=k<2?.054:-.05
   label(deck,u,v-.035,.0165,.088,.018,labels[j])
   disc(deck,rubber,u,v,.017,.029,.003);disc(deck,rubber,u,v,.018,.026,.007);disc(deck,chrome,u,v,.025,.023,.01)
   disc(deck,bezel,u,v,.032,.020,.009)
   if(j<5||j===12){
    disc(deck,rubber,u,v,.044,.018,.022)
    const g=group(deck,u,v,.055);g.rotation.z=(j%3-1)*.68
    block(g,bezel,0,0,.004,.013,.038,.012,.003)
    block(g,ivory,0,.011,.011,.003,.013,.001)
   }else disc(deck,j===8?honey:j===10?mint:j===14?red:ivory,u,v,.041,.016,.01)
  }
 }
 for(const s of [-1,1]){
  const x=s*.626
  block(deck,bezel,x,0,.032,.188,.247,.06,.012)
  block(deck,chrome,x,0,.062,.153,.216,.004)
  block(deck,rubber,x,0,.065,.062,.206,.006)
  for(let j=0;j<11;j++){
   block(deck,bezel,x,(j-5)*.017,.069,.061,.009,.013,.004)
   block(deck,ivory,x+.05,(j-5)*.017,.065,.013,.0015,.002)
  }
  const lever=group(deck,x,-.018,.067,s*.13)
  disc(lever,chrome,0,0,.04,.014,.08)
  for(let j=0;j<5;j++)disc(lever,rubber,0,0,j*.007,.031-j*.003,.006)
  block(lever,rubber,0,0,.08,.11,.05,.053,.022)
  block(lever,anodized,0,0,.106,.083,.028,.003,.001)
  for(let j=-3;j<=3;j++)block(lever,bezel,j*.012,0,.109,.003,.024,.004)
  disc(deck,rubber,s*.847,0,.015,.059,.025);disc(deck,amber,s*.847,0,.032,.053,.008)
  disc(deck,bezel,s*.847,0,.051,.024,.035);disc(deck,red,s*.847,0,.078,.04,.027)
  label(deck,s*.847,.081,.008,.14,.02,'EMERGENCY STOP')
 }
 // Merge once by finish. All parts are rigid and share the desk transform.
 desk.updateMatrixWorld(true)
 const inv=desk.matrixWorld.clone().invert(),batches=new Map<T.Material,T.BufferGeometry[]>()
 desk.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
  g.applyMatrix4(inv.clone().multiply(o.matrixWorld))
  if(!batches.has(o.material))batches.set(o.material,[])
  batches.get(o.material)!.push(g)
 })
 desk.clear()
 for(const [m,geos] of batches)desk.add(new T.Mesh(mergeGeometries(geos),m))
}
