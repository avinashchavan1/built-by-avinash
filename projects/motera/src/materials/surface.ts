import * as T from 'three'
export function paint(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d')!)
 const t=new T.CanvasTexture(canvas)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return t
}
export function turf(){
 return paint(2048,2048,c=>{
 c.translate(1024,1024); c.scale(12,12)
 const g=c.createRadialGradient(0,0,10,0,0,83)
 g.addColorStop(0,'#93b953');g.addColorStop(.75,'#58923e');g.addColorStop(1,'#204e2b')
 c.fillStyle=g;c.fillRect(-86,-86,172,172)
 for(let i=-84;i<86;i+=8){
 c.fillStyle='#092a1826';c.fillRect(i,-86,4,172)
 c.fillStyle='#fbffb612';c.fillRect(-86,i,172,4)
 }
 c.strokeStyle='#ffffffcc';c.setLineDash([.3,.95]);c.lineWidth=.14
 c.beginPath();c.roundRect(-27.43,-37.49,54.86,74.98,27.43);c.stroke()
 for(let i=-3;i<=3;i++){
 c.fillStyle=['#7f934a','#999e58','#a5a467','#d5b778','#a8a46c','#929f56','#829451'][i+3]
 c.fillRect(i*3.12-1.55,-12.8,3.1,25.6)
 }
 c.fillStyle='#fff'
 for(const s of [-1,1]){
 c.fillRect(-1.32,s*10.06,2.64,.08);c.fillRect(-2,s*8.84,4,.08)
 for(const x of [-1.32,1.32]) c.fillRect(x,s*8.84,.08,s*3)
 }
 const im=c.getImageData(0,0,2048,2048)
 for(let i=0;i<im.data.length;i+=4){
 const v=(Math.random()-.5)*32
 for(let j=0;j<3;j++) im.data[i+j]+=v
 }
 c.putImageData(im,0,0)
 })
}

// Close-up detail uses metre-scale texture coordinates, independent of the outfield.
export function wicketSquare(scene:T.Scene){
 let state=721
 const random=()=>((state=Math.imul(16807,state)>>>0)/4294967296)
 const clay=paint(512,3072,c=>{
 c.translate(256,1536);c.scale(512/3.12,120)
 c.fillStyle='#c6a471';c.fillRect(-2,-13,4,26)
 for(let i=0;i<55000;i++){
 const x=random()*3.12-1.56,z=random()*25.6-12.8
 c.fillStyle=['#78562f32','#fff2c836','#8a6b413d','#69602d20'][i%4]
 c.fillRect(x,z,random()*.039,random()*.026)
 }
 for(const end of [-1,1]){
 for(let i=0;i<650;i++){
 const x=(random()-.5)*1.7,z=end*(9.2+(random()-.5)*2.15)
 c.fillStyle=i%2?'#75523027':'#fcd59c36'
 c.beginPath();c.ellipse(x,z,.018+random()*.025,.04+random()*.058,random()*3,0,Math.PI*2);c.fill()
 }
 c.fillStyle='#f6efe0';c.fillRect(-1.32,end*10.06,2.64,.061);c.fillRect(-2,end*8.84,4,.065)
 for(const x of [-1.32,1.32])c.fillRect(x,end*8.84,.061,end*3)
 }
 for(let j=0;j<260;j++){
 let x=random()*3-1.5,z=random()*25-12.5
 c.strokeStyle='#65412255';c.lineWidth=.003+random()*.007;c.beginPath();c.moveTo(x,z)
 for(let k=0;k<7;k++){x+=(random()-.5)*.063;z+=random()*.046;c.lineTo(x,z)}
 c.stroke()
 }
 const im=c.getImageData(0,0,512,3072)
 for(let i=0;i<im.data.length;i+=4){
 const v=(random()-.5)*35
 for(let j=0;j<3;j++)im.data[i+j]+=v
 }
 c.putImageData(im,0,0)
 })
 const blade=new T.BufferGeometry()
 blade.setAttribute('position',new T.Float32BufferAttribute([-.003,0,0,.003,0,0,.005,.026,.007],3))
 // Collapse individual blades gradually before they become subpixel.
 const material=new T.MeshBasicMaterial({side:T.DoubleSide})
 material.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 float range=length((modelViewMatrix*instanceMatrix[3]).xyz);
 transformed*=1.-smoothstep(3.,12.,range);
 `)
 }
 const turf=new T.InstancedMesh(blade,material,72000)
 const dummy=new T.Object3D(),color=new T.Color()
 for(let i=0;i<turf.count;i++){
 const side=i%2?1:-1,x=side*(1.57+random()**1.5*10),z=(random()-.5)*26
 dummy.position.set(x,0,z);dummy.rotation.y=random()*Math.PI*2
 dummy.scale.set(1+random(),.28+random()*.48,1);dummy.updateMatrix()
 turf.setMatrixAt(i,dummy.matrix)
 turf.setColorAt(i,color.set(Math.abs(x)>9?'#649332':Math.abs(x)>5?'#76873b':'#9c984e').multiplyScalar(.62+random()*.9))
 }
 scene.add(turf)
 return {grass:turf,clay}
}
