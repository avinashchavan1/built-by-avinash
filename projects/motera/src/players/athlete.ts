import {returnTime} from '../practice/boundary'
import {shirtMotion} from '../materials/fabric'
import {skinLight} from '../materials/portrait'
import {playerHead} from './squad'
import athletic from '../../athletic.json'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {alignForearm,dress} from './anatomy'
import scan from '../../scan.json'
import colorScan from '../../scan-color.jpg?inline'
import normalScan from '../../scan-normal.jpg?inline'
import base from '../../face.json'
import diffuse from '../../face-diffuse.jpg?inline'
import detail from '../../face-NRM.jpg?inline'
import spec from '../../face-SPEC.jpg?inline'
const loader=new T.TextureLoader()
const skinMap=loader.load(diffuse),normal=loader.load(detail),specular=loader.load(spec)
const albedo=loader.load(colorScan),pores=loader.load(normalScan)
// The packed scan uses top-origin UVs. Keep colour and tangent detail aligned.
albedo.flipY=pores.flipY=false
albedo.colorSpace=skinMap.colorSpace=T.SRGBColorSpace
import {paint} from '../materials/surface'
import {jersey} from './kit'
const V=T.Vector3,pi=Math.PI,up=new V(0,1,0)
type P=T.Vector3
type Mat=T.Material
const fabric=(color:string)=>new T.MeshStandardMaterial({color,roughness:.69})
const blue=fabric('#136bbc'),navy=fabric('#061939'),white=fabric('#eff4f4'),black=fabric('#211812'),orange=fabric('#ff8729'),gold=fabric('#ffc561'),steel=fabric('#4c5866'),pad=fabric('#114590')
// Knit grain and broad directional folds follow the UVs of each garment.
const knit=paint(256,256,c=>{
 c.fillStyle='#888';c.fillRect(0,0,256,256)
 for(let y=0;y<256;y+=3)for(let x=y%2;x<256;x+=3){
 c.fillStyle=(x+y)%2?'#727272':'#999';c.fillRect(x,y,1,2)
 }
 for(let k=0;k<14;k++){
 const y=k*18
 const grad=c.createLinearGradient(0,y,0,y+12)
 grad.addColorStop(0,'#7770');grad.addColorStop(.45,'#4a4a4a99');grad.addColorStop(1,'#aaa0')
 c.fillStyle=grad;c.fillRect(0,y,256,12)
 }
})
knit.colorSpace=T.NoColorSpace
for(const cloth of [blue,pad]){cloth.bumpMap=knit;cloth.bumpScale=.0015;cloth.roughness=.83}
steel.color.set('#89929c');steel.metalness=.48;steel.roughness=.28
const sphere=new T.SphereGeometry(1,20,14)
function mesh(g:T.Object3D,geo:T.BufferGeometry,m:Mat,x=0,y=0,z=0){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o
}
function oval(g:T.Object3D,m:Mat,x:number,y:number,z:number,w:number,h:number,d:number){
 const o=mesh(g,sphere,m,x,y,z);o.scale.set(w,h,d);return o
}
function box(g:T.Object3D,m:Mat,x:number,y:number,z:number,w:number,h:number,d:number,r=.006){
 return mesh(g,new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z)
}
function pipe(g:T.Object3D,m:Mat,r:number,points:number[][]){
 mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),18,r,6),m)
}
function combine(g:T.Group){
 const groups=new Map<Mat,T.BufferGeometry[]>()
 for(const child of [...g.children]){
 if(!(child instanceof T.Mesh))continue
 child.updateMatrix()
 const geo=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone()
 geo.applyMatrix4(child.matrix)
 if(!groups.has(child.material))groups.set(child.material,[])
 groups.get(child.material)!.push(geo);g.remove(child)
 }
 for(const [m,geos] of groups)mesh(g,mergeGeometries(geos),m)
}
// Cross sections give the cloth a tapered silhouette and small folds at the joints.
function shape(g:T.Group,m:Mat,rows:number[][],width=1,depth=1){
 const p:number[]=[],uv=[],index=[],tones=[],n=rows.length>20?48:32
 for(const [j,[y,r]] of rows.entries()){
 for(let i=0;i<=n;i++){
 const a=(i/n-.5)*2*pi,k=j*(n+1)+i
 const radius=r*(1+.023*Math.sin(a*7+5*y)+.018*Math.cos(a*11-9*y)+.012*Math.cos(4*a-36*y))
 const t=y/rows.at(-1)![0]
 const crease=Math.sin(34*t+2*Math.sin(3*a+4*t))
 const fold=rows.length>7?.017*crease+.009*Math.cos(18*a+13*t):0
 let light=(1-.18*Math.exp(-Math.max(0,t)*19)-.14*Math.exp((t-1)*14))*(.94+fold*3)
 const shirtPanel=rows.length>20
 const lateral=Math.abs(Math.sin(a))
 const pit=shirtPanel?Math.exp(-(((y-.411)/.071)**2))*lateral**6:0
 const throat=shirtPanel?Math.exp(-(((y-.54)/.054)**2+((a-.09)/.56)**2)):0
 light*=1-.37*pit-.31*throat
 tones.push(light,light,light)
 const cx=Math.sin(a)*width,cz=Math.cos(a)*depth
 let fit=radius
 if(rows.length>20){
 // Pectoral volume under the fabric, side taper and folds below
 // the armpits are modelled around the bind-pose torso.
 const front=Math.max(0,cz/depth)
 const pec=Math.exp(-(((Math.abs(a)-.48)/.51)**2+((y-.379)/.073)**2))
 fit+=.013*pec-.006*front*Math.exp(-(((y-.287)/.025)**2))
 fit+=.006*pit*Math.sin(y*131+Math.abs(a)*8)
 const ring=athletic.torso[T.MathUtils.clamp(Math.round((y+.054)/.616*31),0,athletic.torso.length-1)]
 const angle=Math.round(Math.abs(Math.atan2(cx,cz))*24/pi)
 const weight=.68*T.MathUtils.smoothstep(y,0,.12)*(1-T.MathUtils.smoothstep(y,.42,.535))
 fit+=weight*(ring[angle]/Math.hypot(cx,cz)-r)
 }
 p.push(cx*fit*(1+fold),y,cz*fit*(1+fold))
 uv.push(i/n,(y-rows[0][0])/(rows.at(-1)![0]-rows[0][0]))
 if(i*j)index.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals()
 geo.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 const cloth=m.clone()
 if(cloth instanceof T.MeshStandardMaterial)cloth.vertexColors=true
 if(g.name==="neck")skinLight(cloth as T.MeshStandardMaterial)
 if(rows.length>20){
 // Progressive shoulder lift, with the hem anchored at the waist.
 geo.morphTargetsRelative=true
 geo.morphAttributes.position=[-1,1].map(side=>{
 const delta=[]
 for(let k=0;k<p.length;k+=3){
 const x=p[k],y=p[k+1],z=p[k+2]
 const pull=T.MathUtils.smoothstep(y,.1,.51)*T.MathUtils.smoothstep(side*x,-.07,.17)
 const pleat=pull*.008*Math.sin(y*79+side*x*33)
 delta.push(-x*pull*.04,pull*.036+pleat,z*pull*.052+pleat)
 }
 return new T.Float32BufferAttribute(delta,3)
 })
 }
 return mesh(g,geo,cloth)
}
function face(g:T.Group,skin:T.MeshStandardMaterial,helmet:boolean,number:number,official=false){
 const geo=new T.BufferGeometry()
 const lidsGroup=new T.Group();g.add(lidsGroup)
 if(official){
 const featured=number%2===0
 const head=featured?scan:base
 const positions=head.p.slice()
 const colors=[]
 for(let i=0;i<head.p.length;i+=3){
 const x=Math.abs(head.p[i]),y=head.p[i+1],z=head.p[i+2]
 const jaw=Math.exp(-(((y+.077)/.037)**2))
 positions[i]*=1+.075*Math.sin(number)*jaw+.033*Math.cos(number*3)*Math.exp(-((y+.022)**2)/.00049)
 positions[i+2]+=.004*Math.cos(number)*Math.exp(-((x/.026)**2+((y+.023)/.026)**2))*Math.max(0,z/.12)
 const c=skin.color.clone().multiply(featured?new T.Color(1.55,2.25,2.62):new T.Color(1.83,2.55,3.13))
 if(z<.005&&y>-.069||y>.052||x>.071&&z<.027&&y>.003)c.copy(black.color)
 // Blend sideburns, moustache and stubble over the scan, leaving the lips clear.
 const smooth=T.MathUtils.smoothstep
 const beard=smooth(-y+.46*x,.053,.086)*smooth(z,.005,.059)
 const moustache=Math.exp(-(((y+.052)/.007)**2+(x/.032)**4))
 const lips=Math.exp(-(((y+.067)/.009)**2+(x/.031)**4))
 const grain=Math.sin(2137*x+Math.cos(1529*y)*13+number)
 const shade=(.56+.25*Math.sin(number*1.7)+.11*grain)
 if(z>0){
 c.lerp(black.color,Math.max(beard,moustache)*shade*(1-lips))
 c.multiplyScalar(1-.28*smooth(y,-.018,.028)+.028*grain)
 }
 if(featured&&y<-.072&&z<0)positions[i+2]*=1-.54*smooth(-y,.072,.117)
 colors.push(...c.toArray())
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(head.uv,2));geo.setIndex(head.f);geo.computeVertexNormals()
 geo.scale(.97+.018*(number%4),.98+.018*(number%3),1)
 mesh(g,geo,new T.MeshPhysicalMaterial({map:featured?albedo:skinMap,normalMap:featured?pores:normal,normalScale:new T.Vector2(.63,.63),specularIntensityMap:featured?null:specular,clearcoat:.06,clearcoatRoughness:.44,vertexColors:true,roughness:.54}))
 // A curved aperture covers the closed eyelids of the scan. Pigment
 // and corneal glints are clipped to the eyelid contour.
 const eyes=paint(256,96,c=>{
 c.fillStyle='#cab7a4';c.fillRect(0,0,256,96)
 const iris=c.createRadialGradient(128,50,13,128,50,54)
 iris.addColorStop(0,'#0c0806');iris.addColorStop(.48,'#513021');iris.addColorStop(1,'#1c100d')
 c.fillStyle=iris;c.beginPath();c.arc(128,50,53,0,2*pi);c.fill()
 c.fillStyle='#090909';c.beginPath();c.arc(128,50,23,0,2*pi);c.fill()
 c.fillStyle='#fffaeb';c.beginPath();c.arc(112,40,6,0,2*pi);c.fill()
 const shade=c.createLinearGradient(0,0,0,96);shade.addColorStop(0,'#160e0ae5');shade.addColorStop(.48,'#150a061a');shade.addColorStop(1,'#31171470')
 c.fillStyle=shade;c.fillRect(0,0,256,96)
 })
 for(const s of [-1,1]){
 const eye=new T.PlaneGeometry(1,1,24,8),points=eye.attributes.position
 const lids:number[][][]=[[],[]]
 for(let i=0;i<points.count;i++){
 const u=2*points.getX(i),v=2*points.getY(i),curve=1-u*u
 const x=s*.031+u*.014,y=-.002+.001*s*u+v*.004*curve
 const z=(featured?.095:.097)-s*u*.006-.0025*u*u-.0009*v*v
 points.setXYZ(i,x,y,z)
 if(Math.abs(v)===1)lids[v>0?0:1].push([x,y,z])
 }
 eye.computeVertexNormals()
 mesh(lidsGroup,eye,new T.MeshStandardMaterial({map:eyes,roughness:.32}))
 pipe(lidsGroup,black,.00068,lids[0]);pipe(lidsGroup,skin,.00081,lids[1])
 if(!featured)pipe(g,black,.0021,[[s*.015,.011,.1],[s*.031,.014,.097],[s*.048,.011,.088]])
 }
 oval(g,black,0,.035,-.034,.084,.088,.076)
 }
 const hat=official?black:helmet?new T.MeshStandardMaterial({color:'#17458a',roughness:.46,metalness:.17}):blue
 const dome=new T.SphereGeometry(1,36,18,0,pi*2,0,1.65)
 mesh(g,dome,hat,0,.036,0).scale.set(.103,.099,.127)
 if(official)oval(g,hat,0,.029,0,.158,.012,.174)
 else{
 const length=helmet?.055:.089
 const peak=oval(g,hat,0,.039,.104,.095,.006,length)
 peak.geometry=peak.geometry.clone()
 const vertices=peak.geometry.attributes.position
 for(let i=0;i<vertices.count;i++){
 const x=vertices.getX(i),z=vertices.getZ(i)
 vertices.setY(i,vertices.getY(i)-2.5*x*x-.83*z)
 }
 peak.geometry.computeVertexNormals()
 const edge=Array.from({length:17},(_,i)=>{
 const a=(i-8)*Math.PI/16
 return [.094*Math.sin(a),.039-.015*Math.sin(a)**2-.005*Math.cos(a),.104+length*Math.cos(a)]
 })
 pipe(g,navy,.0017,edge)
 }
 oval(g,gold,0,.074,.118,.02,.02,.004)
 oval(g,blue,0,.074,.122,.015,.015,.004)
 oval(g,gold,0,.074,.126,.006,.006,.002)
 if(!official){
 for(const s of [-1,1]){
 pipe(g,hat,.0016,[[s*.074,.03,.09],[s*.05,.103,.071],[0,.135,0],[s*.052,.095,-.079],[s*.078,.03,-.087]])
 oval(g,black,s*.092,.069,.04,.004,.005,.006)
 }
 }
 if(helmet){
 for(const s of [-1,1]){
 box(g,steel,s*.107,.005,.025,.005,.021,.095,.002)
 oval(g,black,s*.096,.057,.034,.005,.011,.011)
 oval(g,navy,s*.087,-.015,-.004,.021,.067,.066)
 oval(g,steel,s*.108,-.015,-.002,.003,.012,.012)
 pipe(g,steel,.003,[[s*.098,.004,.033],[s*.108,-.038,.089],[s*.086,-.113,.096]])
 pipe(g,steel,.002,[[s*.044,-.038,.147],[s*.043,-.085,.145],[s*.042,-.119,.128]])
 }
 for(let j=0;j<4;j++){
 const y=-.039-j*.026,z=.151-j*.006
 pipe(g,steel,.0026,[[-.101,y+.027,.033],[-.095,y+.006,.109],[0,y,z],[.095,y+.006,.109],[.101,y+.027,.033]])
 }
 }
 combine(g);combine(lidsGroup)
 if(!official)return playerHead(g,number,skin)
 return (time:number)=>{
 const phase=(time*(19+number%6)/90+number*.381)%1
 const open=T.MathUtils.smoothstep(Math.abs(phase-.5),.002,.024)
 lidsGroup.scale.y=.065+.935*open
 lidsGroup.position.y=-.002*(1-open)
 }
}
function shirt(number:number){
 const front=jersey(),back=jersey(true,number)
 const resolution=[18,93,45,1].includes(number)?2:1
 const map=paint(1024*resolution,640*resolution,c=>{
 c.scale(resolution,resolution)
 c.drawImage(front.image,256,0,512,640)
 c.drawImage(back.image,-256,0,512,640)
 c.drawImage(back.image,768,0,512,640)
 })
 front.dispose();back.dispose()
 return new T.MeshStandardMaterial({map,roughness:.81,bumpMap:knit,bumpScale:.002})
}
export function cricketer(parent:T.Group,number:number,padded=false,official=false){
 const skin=fabric(['#a86440','#965333','#b77551','#985c37','#a7674e','#87472e','#bd8058'][number%7])
 function group(){const g=new T.Group();parent.add(g);return g}
 const torso=group(),headGroup=group(),neck=group()
 headGroup.name="head-"+number
 const blink=face(headGroup,skin,padded,number,official)
 headGroup.scale.setScalar(1.025)
 const pants=official?black:blue,top=official?fabric("#be2330"):blue
 const build=number===93?.952:number===18?1.046:.957+(number%6)*.019
 torso.scale.x=build;torso.scale.z=build
 neck.name="neck"
 const neckSkin=skin.clone()
 neckSkin.map=paint(128,128,c=>{
 const g=c.createLinearGradient(0,0,0,128)
 g.addColorStop(0,'#684931');g.addColorStop(.58,'#b89c8e');g.addColorStop(1,'#836d5f')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 for(let n=0;n<1700;n++){c.fillStyle='#4220180d';c.fillRect(n*43%128,64+62*Math.sin(n*33),1,1)}
 })
 shape(neck,neckSkin,[[0,.082],[.17,.076],[.38,.060],[.65,.054],[1,.050],[1.18,.046]],1,1.06)
 const garment=shape(torso,official?top:shirt(number),[[-.054,.181],[-.032,.183],[-.025,.179],[0,.176],[.03,.178],[.043,.174],[.06,.18],[.076,.173],[.093,.177],[.118,.171],[.15,.17],[.195,.166],[.235,.168],[.27,.177],[.318,.189],[.35,.194],[.374,.199],[.404,.206],[.426,.208],[.454,.204],[.49,.209],[.513,.196],[.528,.174],[.55,.132],[.566,.101],[.573,.067]],1,.626)
 const simulate=[18,93,45,1].includes(number)?shirtMotion(garment):null
 oval(torso,pants,0,-.009,0,.166,.113,.109)
 oval(torso,navy,0,.566,0,.084,.009,.065)
 const legs:{thigh:T.Group,shin:T.Group,foot:T.Group}[]=[],arms:{upper:T.Group,lower:T.Group,hand:T.Group}[]=[]
 for(const s of [-1,1]){
 const thigh=group(),shin=group(),foot=group(),upper=group(),lower=group(),hand=group()
 if(padded){
 const leather=fabric('#f5f2ec')
 box(shin,leather,0,.405,.063,.151,1.12,.064,.026)
 for(let j=-3;j<=3;j++)box(shin,white,j*.021,.51,.103-.002*j*j,.020,.86,.031,.009)
 for(const q of [.06,.22,.85])box(shin,leather,0,q,.104,.15,.059,.034,.014)
 for(const q of [.22,.72])oval(shin,white,0,q,0,.084,.055,.084)
 oval(shin,leather,0,-.05,.079,.081,.18,.044)
 box(shin,navy,0,-.046,.123,.031,.041,.003,.001)
 }
 oval(foot,blue,0,-.009,.012,.056,.045,.084)
 for(let k=0;k<5;k++)box(foot,white,0,.018-k*.004,.048+k*.016,.075,.006,.006,.002).rotation.y=.12*(k%2?1:-1)
 oval(foot,white,0,-.034,.049,.058,.054,.142)
 oval(foot,navy,0,-.075,.05,.061,.018,.145)
 oval(foot,orange,0,-.064,.046,.062,.021,.146)
 for(const dx of [-.036,.036])for(const z of [-.031,.072,.123])oval(foot,steel,dx,-.088,z,.009,.006,.009)
 pipe(foot,navy,.004,[[s*.046,.002,-.03],[s*.058,-.03,.047],[s*.05,-.043,.111]])
 oval(foot,navy,0,-.035,-.037,.059,.047,.063)
 oval(foot,orange,0,.006,-.045,.053,.009,.05)
 for(let j=0;j<3;j++)box(foot,navy,s*.053,-.027,.013+j*.021,.009,.052,.011).rotation.x=-.4
 shape(upper,top,[[-.196,0],[-.195,.012],[-.174,.039],[-.129,.054],[-.065,.065],[0,.071],[.11,.075],[.16,.073],[.23,.074],[.32,.071],[.39,.073],[.5,.067],[.53,.07],[.61,.067],[.69,.069],[.735,.065],[.75,.068]])

 if(!official){
 shape(upper,orange,[[.655,.072],[.694,.072],[.748,.071],[.752,.045]])
 for(let j=-1;j<=1;j++)pipe(upper,white,.005,[[s*.061,-.045,j*.017],[s*.079,.08,j*.017],[s*.077,.24,j*.017],[s*.071,.42,j*.017]])
 }
 if(padded){
 const glove=padded?white:skin
 oval(hand,glove,0,0,0,.047,.057,.046)
 for(let j=0;j<4;j++)oval(hand,glove,.021,(j-1.5)*.022,.021,.032,.014,.025)
 oval(hand,glove,-s*.035,-.003,.026,.018,.036,.019).rotation.z=s*.5
 if(padded){
 for(let k=0;k<4;k++)box(hand,white,.024,(k-1.5)*.023,-.025,.066,.019,.036,.008)
 oval(lower,navy,0,.88,0,.054,.054,.054)
 box(hand,white,0,0,-.041,.082,.088,.023,.009)
 for(let j=-1;j<=1;j++){
 box(hand,white,j*.025,0,-.056,.023,.093,.018,.008)
 box(hand,navy,j*.025,.019,-.065,.007,.033,.003,.001)
 }
 oval(lower,white,0,.96,0,.053,.12,.053)}
 }
 for(const item of [foot,hand,upper,shin])combine(item)
 legs.push({thigh,shin,foot});arms.push({upper,lower,hand})
 }
 const skinPose=dress(parent,[torso,...legs.flatMap((leg,i)=>[leg.thigh,leg.shin,arms[i].upper,arms[i].lower])],skin,pants,padded)
 function stretch(o:T.Group,a:P,b:P,forward?:P){
 const axis=b.clone().sub(a)
 o.position.copy(a);o.scale.y=axis.length();axis.normalize()
 if(forward){
 const side=new V().crossVectors(axis,forward)
 if(side.lengthSq()<.001)side.crossVectors(axis,up)
 side.normalize()
 o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side,axis,new V().crossVectors(side,axis)))
 }else o.quaternion.setFromUnitVectors(up,axis)
 }
 function bend(a:P,b:P,hint:P,length:number){
 const delta=b.clone().sub(a),reach=delta.length()
 delta.normalize();hint.addScaledVector(delta,-hint.dot(delta)).normalize()
 return a.clone().lerp(b,.5).addScaledVector(hint,Math.sqrt(Math.max(0,length*length-reach*reach/4)))
 }
 function frame(hip:P,chest:P,yaw:number,look:number,pitch:number,feet:P[],hands:P[],straight=false,hint?:{elbows:P[],knees:P[],weight:number}){
 const across=new V(Math.cos(yaw),0,-Math.sin(yaw)),forward=new V(Math.sin(yaw),0,Math.cos(yaw))
 const spine=chest.clone().sub(hip).normalize()
 const normal=new V().crossVectors(across,spine).normalize()
 const axis=new V().crossVectors(spine,normal)
 torso.position.copy(hip);torso.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(axis,spine,normal))
 torso.scale.z=build*(1+.038*spine.z+.027*Math.sin(look-yaw))
 torso.scale.y=hip.distanceTo(chest)/.52
 headGroup.position.copy(chest).addScaledVector(spine,.082).add(new V(.027*Math.sin(look),.094,.027*Math.cos(look)))
 headGroup.rotation.set(pitch,look,0,'YXZ')
 stretch(neck,chest,headGroup.position.clone().add(new V(0,-.047,-.002)))
 for(let i=0;i<2;i++){
 const s=i*2-1
 const {thigh,shin,foot}=legs[i],{upper,lower,hand}=arms[i]
 const socket=hip.clone().addScaledVector(across,s*.096),ankle=feet[i]
 const legForward=forward.clone().lerp(new V(0,0,1),padded?.28:0).normalize()
 const knee=bend(socket,ankle,legForward.clone().addScaledVector(across,s*.22),.45)
 if(hint)knee.lerp(hint.knees[i],.62*hint.weight)
 stretch(thigh,socket,knee,legForward);stretch(shin,knee,ankle,legForward)
 foot.position.copy(ankle);foot.rotation.set(Math.min(1.04,(ankle.y-.093)*3),Math.atan2(legForward.x,legForward.z)+s*.09,0,'YXZ')
 const wrist=hands[i]
 const lift=T.MathUtils.smoothstep(wrist.y-chest.y,-.44,.51)
 garment.morphTargetInfluences![i]=lift
 const shoulder=chest.clone().addScaledVector(axis,s*.174*build).addScaledVector(spine,.027*lift-.018)
 const elbow=bend(shoulder,wrist,new V(0,padded?-.38:-.83,0).addScaledVector(across,s*(padded?1.18:.59)).addScaledVector(forward,padded?-.43:-.76),straight&&i===1?.31:.34)
 if(hint&&!(straight&&i===1)){
 const captured=bend(shoulder,wrist,hint.elbows[i].clone().sub(shoulder),.34)
 elbow.lerp(captured,.78*hint.weight)
 }
 if(number===93){
 const gap=elbow.clone().sub(chest).dot(across)*s
 elbow.addScaledVector(across,s*Math.max(0,.212-gap))
 }
 const armFront=forward.clone().addScaledVector(across,s*.32)
 stretch(upper,shoulder,elbow,armFront);stretch(lower,elbow,wrist,armFront)
 alignForearm(i,upper,lower)
 hand.position.copy(wrist)
 hand.quaternion.copy(lower.quaternion)
 hand.rotateY(s*.35)
 }

 }
 function perform(clock:number,ball:P,batting=false){
 const t=clock%15,caught=returnTime(Math.floor(clock/15)%6)
 skinPose(number===93?.12+.88*(1-T.MathUtils.smoothstep(t,3.19,3.28)+T.MathUtils.smoothstep(t,caught-.05,caught+.13)):.19)
 blink(clock,ball,batting)
 simulate?.(clock,torso.quaternion.x*2)
 }
 function gripPoint(){
 const palm=arms[1].lower
 return new V(.056,.103*palm.scale.y/.27,-.009).applyQuaternion(palm.quaternion).add(arms[1].hand.position)
 }
 return {frame,perform,gripPoint}
}
export function willow(parent:T.Group){
 const g=new T.Group();parent.add(g)
 const wood=fabric('#f2d6ad')
 const grain=paint(128,512,c=>{
 c.fillStyle='#fff';c.fillRect(0,0,128,512)
 for(let i=0;i<80;i++){c.fillStyle='#6847171a';c.fillRect(i*47%128,0,.8,512)}
 })
 wood.map=grain
 // A planar striking face, raised spine, rounded shoulder and tapered toe.
 box(g,wood,0,.448,0,.109,.566,.046,.012)
 const spine=new T.Shape()
 spine.moveTo(-.027,.17);spine.lineTo(-.043,.26);spine.quadraticCurveTo(-.067,.51,-.053,.576);spine.lineTo(-.022,.728);spine.lineTo(-.021,.17)
 const ridge=new T.ExtrudeGeometry(spine,{depth:.043,bevelSize:.003,bevelThickness:.002,bevelSegments:3})
 mesh(g,ridge,wood,.0215).rotation.y=-Math.PI/2
 const label=paint(128,256,c=>{
 c.fillStyle='#91dace';c.fillRect(0,0,128,256)
 for(let j=0;j<16;j++){
 c.strokeStyle=j%2?'#285358':'#effff7';c.lineWidth=3
 c.beginPath();c.moveTo(0,j*16);c.lineTo(64,j*16-28);c.lineTo(128,j*16);c.stroke()
 }
 c.fillStyle='#111424';c.fillRect(0,97,128,116)
 c.fillStyle='#fff';c.font='italic 900 78px Arial';c.textAlign='center';c.fillText('SG',64,181)
 })
 const sticker=new T.MeshStandardMaterial({map:label,roughness:.37})
 mesh(g,new T.PlaneGeometry(.096,.219),sticker,0,.284,.0234).rotation.z=pi
 box(g,navy,0,.279,-.024,.1,.161,.003)
 mesh(g,new T.CylinderGeometry(.017,.018,.38,16),white,0,.018,0)
 for(let j=-11;j<=9;j++)mesh(g,new T.CylinderGeometry(.0185,.0185,.004,16),white,0,j*.014,0)
 box(g,navy,0,.728,0,.108,.007,.047,.003)
 combine(g)
 return (grip:P,d:P)=>{
 g.position.copy(grip)
 const axis=new V(-1,0,0),normal=new V().crossVectors(axis,d).normalize()
 g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new V().crossVectors(d,normal),d,normal))
 }
}
