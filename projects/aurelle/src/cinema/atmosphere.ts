import {lobbyGuests} from '../people/guests'
import {concession} from './popcorn'
import * as T from 'three'
import {paint} from '../materials/art'
import {seats} from '../booking/layout'

const sphere=new T.SphereGeometry(1,16,12)
const coat=new T.MeshStandardMaterial({color:0x1b1920,roughness:.94})
const hair=new T.MeshStandardMaterial({color:0x110e10})
const skin=new T.MeshStandardMaterial({color:0x54362a,roughness:.84})
function oval(group:T.Group,material:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
 const mesh=new T.Mesh(sphere,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);return mesh
}
function person(){
 const g=new T.Group()
 oval(g,coat,0,-.247,0,.244,.109,.145)
 oval(g,coat,0,-.47,0,.206,.296,.14)
 oval(g,skin,0,-.145,0,.068,.1,.067)
 oval(g,skin,0,0,0,.093,.132,.106)
 oval(g,hair,0,.037,.018,.105,.113,.112)
 for(const s of [-1,1]){
 oval(g,skin,s*.091,-.018,0,.016,.031,.021)
 oval(g,coat,s*.214,-.38,-.044,.062,.216,.075).rotation.x=.24
 }
 return g
}
export function audience(hall:T.Group){
 const group=new T.Group();hall.add(group);group.visible=false
 const viewers=new Map<string,T.Group>()
 return (show:boolean,time:number)=>{
 group.visible=show
 if(!show)return
 for(const a of seats)if(a.taken){
 let guest=viewers.get(a.id)
 if(!guest){
 guest=person();group.add(guest);viewers.set(a.id,guest)
 guest.position.set(a.x,a.y+1.265+.065*Math.sin(a.x*8),a.z-.135)
 guest.rotation.y=Math.atan2(a.x,a.z+26)
 if(a.col%3===0)oval(guest,hair,0,.068,.11,.071,.077,.075)
 }
 guest.rotation.z=.035*Math.sin(time*.67+a.x+a.z)
 }
 }
}
export function lobbyLife(lobby:T.Group,bar:T.Group,gold:T.Material,lit:T.Material,wine:T.Material){
 const updateGuests=lobbyGuests(lobby)
 concession(bar)
 const shimmer=new T.Mesh(new T.PlaneGeometry(3.05,1.55),new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{phase:{value:0}},
 vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 q;uniform float phase;void main(){float d=q.x+.26*q.y-phase;gl_FragColor=vec4(1.,.84,.62,.12*exp(-50.*d*d));}'
 }))
 shimmer.position.set(0,2.196,.235);bar.add(shimmer)
 return (reflection:T.Group,t:number)=>{
 shimmer.material.uniforms.phase.value=(t*.29)%2.8-.5
 updateGuests(t)
 for(const parent of [lobby,reflection]){
 parent.getObjectByName('Kernels')!.children.forEach((m,i)=>{
 const u=(t*.58+i*.37)%1; m.visible=u<.29; m.rotation.set(u*17,i+u*22,0)
 m.position.set((i%2?1:-1)*(.14+.6*u),.707+1.1*u-7.7*u*u,.054+.019*i)
 })
 }
 }
}
