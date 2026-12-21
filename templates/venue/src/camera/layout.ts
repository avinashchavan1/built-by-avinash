import {PerspectiveCamera} from 'three'
export const stops=[
 {name:'Entrance',position:[0,1.65,13],target:[0,2,-6]},
 {name:'Gallery',position:[-1.5,1.65,6],target:[0,1.7,-6]},
 {name:'View',position:[0,1.28,1.5],target:[0,1.7,-6]}
] as const

export function entranceCamera(aspect:number){
 const first=stops[0]
 const camera=new PerspectiveCamera(55,aspect,.035,60)
 camera.position.set(...first.position)
 camera.lookAt(...first.target)
 return camera
}
