// Compare a 1920 × 1200 tilak render against 02_06. Rotate the surface
// normals inside the stone highlights, leaving geometry and pigment intact.
import {build} from 'esbuild'
import * as T from 'three'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const sharp=createRequire(import.meta.url)('../../../launch-kit/node_modules/sharp')
const refine=process.argv.includes("--both")
const photo=await sharp('private/ram_mandir_3d_reference/02_Ram_Lalla_and_Ram_Darbar/02_06_ram_lalla_closeup_face_crown_arch.jpg')
 .extract({left:570,top:482,width:370,height:395}).resize(555,593,{fit:'fill'}).greyscale().raw().toBuffer()
const render=await sharp(process.argv[2]).extract({left:694,top:382,width:490,height:522}).resize(555,593,{fit:'fill'}).greyscale().raw().toBuffer()
const bundle=await build({stdin:{contents:"export * from './src/environment/Face';export * from './src/camera/layout'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {entranceCamera,placeCamera,carvedFace}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const camera=entranceCamera(1.6)
placeCamera(camera,11)
camera.updateMatrixWorld()
const local=new T.Matrix4().makeRotationFromEuler(new T.Euler(.296,-.154,0))
local.scale(new T.Vector3(.752,.752,.752))
local.setPosition(-.012*.752,8.734,-39.05+.006*.752)
const eye=camera.position.clone().applyMatrix4(local.clone().invert())
const p=carvedFace().geometry.attributes.position
const path='src/environment/stone-fit.json'
const fit=JSON.parse(readFileSync(path))
const key=new T.Vector3(...fit.key),bounce=new T.Vector3(.15,-.72,.52).normalize()
for(const row of fit.facets)for(let j=1;j<row.length;j+=3){
 const pt=new T.Vector3().fromBufferAttribute(p,row[0]+(j-1)/3)
 const screen=pt.clone().applyMatrix4(local).project(camera)
 const x=(screen.x+1)*960-694.5,y=(1-screen.y)*600-382.5
 // Restrict local changes to the eye sockets and the lip bevel.
 const far=Math.hypot((x-144)/41,(y-232)/25)
 const r=refine?Math.min(far,Math.hypot((x-270)/43,(y-229)/23),Math.hypot((x-201)/57,(y-345)/22)):far
 if(r>1.33||(!refine&&x>=192))continue
 const px=(x+.5)*555/490-.5,py=(y+.5)*593/522-.5
 const u=Math.floor(px),v=Math.floor(py)
 const sample=(a,b)=>photo[a+b*555]-render[a+b*555]
 const dx=px-u,dy=py-v
 const error=T.MathUtils.lerp(T.MathUtils.lerp(sample(u,v),sample(u+1,v),dx),T.MathUtils.lerp(sample(u,v+1),sample(u+1,v+1),dx),dy)
 const n=new T.Vector3().fromArray(row,j).normalize()
 const h=eye.clone().sub(pt).normalize().add(key).normalize()
 const grad=key.clone().multiplyScalar(24).addScaledVector(h,1224*Math.max(0,n.dot(h))**17).addScaledVector(bounce,n.dot(bounce)>0?11:0)
 grad.addScaledVector(n,-n.dot(grad))
 const d=grad.multiplyScalar((refine?.35:.59)*error/(grad.lengthSq()+320)).clampLength(0,.052)
 n.addScaledVector(d,1-T.MathUtils.smoothstep(r,.85,1.33)).normalize()
 row.splice(j,3,...n.toArray().map(x=>Math.round(x*1023)))
}
writeFileSync(path,JSON.stringify(fit)+'\n')
