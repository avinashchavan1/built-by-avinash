import {groom} from './groom'
import {skinLight,refine} from '../materials/portrait'
import {expression} from './expression'
import * as T from 'three'
import roster from '../../roster.json'
import src from '../../face-rig.json'
import photo93 from '../../player-93.jpg?inline'
import photo18 from '../../player-18.jpg?inline'
import photo45 from '../../player-45.jpg?inline'
import photo1 from '../../player-1.jpg?inline'
import photo7 from '../../player-7.jpg?inline'
import photo22 from '../../player-22.jpg?inline'
import photo33 from '../../player-33.jpg?inline'
import photo63 from '../../player-63.jpg?inline'
import photo8 from '../../player-8.jpg?inline'
import photo12 from '../../player-12.jpg?inline'
import photo11 from '../../player-11.jpg?inline'
import photo35 from '../../player-35.jpg?inline'
import photo16 from '../../player-16.jpg?inline'

// The shared animation cage holds only connectivity, UVs and motion weights.
// Each number owns a registered depth surface and a separately baked diffuse map.
const portraits:Record<number,[string,string]>={
 93:[photo93,'#a76442'],
 18:[photo18,'#a26848'],
 45:[photo45,'#b07a54'],
 1:[photo1,'#935738'],
 7:[photo7,'#84492f'],
 22:[photo22,'#b06a41'],
 33:[photo33,'#b57b56'],
 63:[photo63,'#925738'],
 8:[photo8,'#b5744f'],
 12:[photo12,'#956445'],
 11:[photo11,'#aa6847'],
 35:[photo35,'#965a3b'],
 16:[photo16,'#985837'],
}
const loader=new T.TextureLoader()
export function playerHead(group:T.Group,id:number,skin:T.MeshStandardMaterial){
 const [url,tone]=portraits[id]
 const map=loader.load(url)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 skin.color.set(tone)
 const geo=new T.BufferGeometry(),positions=roster[String(id) as keyof typeof roster].p.slice()
 const purse:number[]=[],blink:number[]=[],jaw=[],tint=[],tissue=[],brow=[],squint=[],mouth=[],reaction=[],gazeX=[],gazeY=[]
 for(let i=0;i<src.jaw.length;i++){
 const k=i*3,x=positions[k],y=positions[k+1],z=positions[k+2]
 const jawLine=T.MathUtils.smoothstep(-y,.026,.095)

 positions[k+1]*=.96

 // Keep the original hair and hat geometry inside the cricket shell.
 if(y>.014){
 const limit=Math.hypot(x/.098,(positions[k+1]-.029)/.098,z/.12)
 if(limit>1){
 positions[k]/=limit;positions[k+1]=.029+(positions[k+1]-.029)/limit;positions[k+2]/=limit
 }
 }
 const collar=T.MathUtils.smoothstep(-y,.091,.133)
 positions[k]*=1-.4*collar
 positions[k+2]*=1-.53*collar
 const [inner,outer,mid,corner,lip,cheek,eyeL,eyeR,upper,lower,nose]=src.features[i]
 const side=Math.sign(x),eye=Math.max(0,eyeL+eyeR-upper-lower)
 const oil=Math.exp(-((x/.026)**2+((y+.026)/.05)**2))
 tissue.push(Math.min(1,eye),oil)
 blink.push(0,-.013*upper+.009*lower,.002*upper)
 jaw.push(0,-.009*src.jaw[i],-.002*src.jaw[i])
 brow.push(-side*inner*.002,-.005*inner-.003*mid-.0009*outer,.001*mid)
 squint.push(.001*side*cheek,.005*cheek+.005*lower-.0028*upper,.002*cheek)
 purse.push(-.003*side*corner,0,.004*lip+.002*corner)
 mouth.push(.004*side*corner,-.003*corner+.002*lip,.0017*nose)
 reaction.push(side*.001*outer,.004*(inner+outer)+.002*mid+.002*corner,0)
 // Linearized rotations about the centre of each eyeball.
 gazeX.push((z-.074)*eye,0,-(x-side*.032)*eye)
 gazeY.push(0,(z-.074)*eye,-y*eye)
 const shade=1-.34*T.MathUtils.smoothstep(y,-.023,.04)-.12*jawLine
 const innerMouth=src.oral[i]
 const edge=T.MathUtils.smoothstep(-y,.060,.067)*(1-T.MathUtils.smoothstep(-y,.067,.074))
 const lipLine=edge*(1-T.MathUtils.smoothstep(Math.abs(x),.018,.030))*T.MathUtils.smoothstep(z,.091,.108)
 const dark=shade*(1-.63*lipLine)*(1-.94*innerMouth)
 tint.push(dark,dark*(1-.23*lipLine),dark*(1-.15*lipLine))
 }
 geo.setIndex(src.f)
 for(const [name,arr,size] of [['position',positions,3],['uv',src.uv,2],['scanUV',src.scanUV,2],['color',tint,3],['tissue',tissue,2]] as const)
 geo.setAttribute(name,new T.Float32BufferAttribute(arr,size))
 geo.computeVertexNormals()
 geo.morphTargetsRelative=true
 const half=(values:number[],side:number)=>values.map((v,i)=>v*T.MathUtils.smoothstep(side*positions[i-i%3],-.007,.007))
 geo.morphAttributes.position=[half(blink,1),jaw,half(brow,1),squint,mouth,reaction,gazeX,gazeY,half(blink,-1),half(brow,-1),purse].map(p=>new T.Float32BufferAttribute(p,3))
 if([18,93,45,1].includes(id))refine(geo)
 const material=new T.MeshPhysicalMaterial({map,vertexColors:true,
 roughness:.49,specularIntensity:.49})
 material.userData.skinTone=skin.color.clone()
 skinLight(material,true)
 const head=new T.Mesh(geo,material)
 group.add(head)
 const hair=groom(head,id)
 const local=new T.Vector3(),inverse=new T.Quaternion()
 return (time:number,target?:T.Vector3,batting=false)=>{
 const {blink,rightBlink,browL,browR,tight,press,pucker,jaw,focus,load,follow}=expression(time,id,batting)
 const weights=head.morphTargetInfluences!
 hair(jaw)
 weights[0]=blink;weights[1]=jaw;weights[2]=browL
 weights[8]=rightBlink;weights[9]=browR;weights[10]=pucker
 weights[3]=tight*(1-Math.max(blink,rightBlink))
 weights[4]=press;weights[5]=follow
 if(target){
 local.copy(target).sub(group.position).applyQuaternion(inverse.copy(group.quaternion).invert()).normalize()
 const track=focus+follow*.47
 weights[6]=T.MathUtils.clamp(local.x*track,-.29,.29)
 weights[7]=T.MathUtils.clamp(local.y*track,-.25,.18)
 }
 }
}
