import * as T from 'three'
import {paint} from './art'
import chair from '../../chair.json'


export function hide(){
 const map=paint(768,768,c=>{
 c.fillStyle='#ddd';c.fillRect(0,0,768,768)
 for(let i=0;i<14000;i++){
 let x=Math.random()*768,y=Math.random()*768
 c.strokeStyle=i%2?'#54372824':'#fff9';c.lineWidth=.6
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+3,y-2,x+6,y+Math.random()*4-2);c.stroke()}

 for(let i=0;i<80;i++){
 const x=i%2?55:713,y=60+Math.random()*650,d=(i%2?1:-1)*(18+Math.random()*72)
 for(const offset of [0,2]){
 c.strokeStyle=offset?'#fff4e420':'#58312122';c.lineWidth=1.1
 c.beginPath();c.moveTo(x,y+offset);c.quadraticCurveTo(x+d*.5,y-8+offset,x+d,y+offset+5);c.stroke()
 }
 }
 c.setLineDash([7,4]);c.strokeStyle='#fff6d8';c.lineWidth=1.8
 for(let x of [42,48]){c.beginPath();c.moveTo(x,94);c.lineTo(x,674);c.moveTo(768-x,94);c.lineTo(768-x,674);c.stroke()}
 },23)
 return ['#a47663','#39343b','#ffc070','#f1b181'].map((v,i)=>{
 let m=new T.MeshStandardMaterial({map,color:v,bumpMap:map,bumpScale:.004,roughness:.53,vertexColors:true})
 if(i===2||i===3){m.emissive.set(v);m.emissiveIntensity=i===2?.36:.16}
 return m})
}
export function recliner(){
 const g=new T.BufferGeometry()
 for(const k of ['position','normal','color','uv'] as const)g.setAttribute(k,new T.Float32BufferAttribute(chair[k],k==='uv'?2:3))
 g.setIndex(chair.index)
 return g
}

// Evaluate the repeating row lights in world space, without adding a shadow
// pass per fixture. The illumination is strongest near the fabric lampshade.
export function accent(material:T.MeshStandardMaterial,dim:{value:number}){
 material.onBeforeCompile=shader=>{
 shader.uniforms.dimming=dim
 shader.vertexShader='varying vec3 roomPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 roomPoint=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz+cameraPosition;
 `)
 shader.fragmentShader='uniform float dimming; varying vec3 roomPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 pt=roomPoint;
 vec3 norm=normalize((vec4(normal,0.)*viewMatrix).xyz);
 // Keep warm lobby exposure separate from the dark adapted auditorium.
 float insideRoom=1.-smoothstep(-.55,0.,pt.z);
 outgoingLight*=mix(vec3(1.),vec3(.42,.47,.58),insideRoom);
 if(pt.z< -1.85 && pt.z> -19.32 && abs(pt.x)<11.36 && pt.y<1.55){

 float row=clamp(floor((pt.z+19.24)/1.72),0.,9.);
 float ax=abs(pt.x);
 float lampX=sign(pt.x)*(ax<6.22?min(2.,floor(ax/2.24+.5))*2.24:7.96+step(9.08,ax)*2.24);
 vec3 L=vec3(lampX,.996+.31*(row-9.),-18.22+row*1.72)-pt;
 float dist=dot(L,L);
 float falloff=.137*(1.-smoothstep(.45,1.22,dist))/(.029+dist);
 float height=pt.y-.31*(row-9.);
 outgoingLight*=.48+.52*smoothstep(.24,1.3,height);
 // Glancing projection light catches the upper roll of the leather.
 float rim=pow(1.-abs(dot(norm,normalize(cameraPosition-pt))),3.);
 outgoingLight+=vec3(.066,.085,.12)*rim*max(0.,norm.y)*smoothstep(.7,1.25,height);
 outgoingLight+=vec3(1.,.59,.25)*diffuseColor.rgb*falloff*(.16+.84*max(0.,dot(norm,normalize(L))));
 }else if(abs(pt.x)>11.95 && pt.z<-.1){
 float dz=abs(mod(-pt.z-1.+sign(pt.x)*.5+2.,4.)-2.);
 float dy=abs(pt.y-2.37);
 float cone=exp(-dz*dz/(.042+.12*dy*dy)-1.85*dy);
 outgoingLight+=vec3(.14,.073,.029)*cone*(.28+.72*abs(norm.x));
 outgoingLight*=.3+.7*smoothstep(0.,1.2,10.-pt.y);
 }else if(pt.z>-.1){
 float d=length(vec2(abs(pt.x)-5.16,max(abs(pt.y-1.68)-.5,0.)));
 outgoingLight+=diffuseColor.rgb*vec3(1.,.6,.25)*(.3/(.11+d*d)+.4*exp(-abs(pt.y-3.42)*1.9));
 }
 outgoingLight*=1.-.78*smoothstep(0.,.22,dimming-.78*clamp((pt.z+18.6)/16.,0.,1.));
 #include <opaque_fragment>
 `)
 }
}
