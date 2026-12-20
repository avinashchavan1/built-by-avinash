import {MeshPhysicalMaterial,MathUtils,Vector3,PerspectiveCamera} from 'three'

// Use with a calibrated light rig and environment. Supply maps in metres.
export const finishes={
 walnut:{color:'#66412e',roughness:.48,clearcoat:.16,clearcoatRoughness:.44},
 brass:{color:'#cc9c58',roughness:.32,metalness:.88},
 leather:{color:'#b96334',roughness:.51,clearcoat:.08,clearcoatRoughness:.58},
 velvet:{color:'#154456',roughness:.94,sheen:.52,sheenColor:'#51949f'},
 satinSteel:{color:'#a3a3a2',roughness:.35,metalness:.73}
}
export const finish=(kind:keyof typeof finishes)=>new MeshPhysicalMaterial(finishes[kind])
export const cameraPresets={
 walk:{height:1.62,fov:56,seconds:1.35},
 seated:{height:1.18,fov:57,seconds:1.65},
 reveal:{height:3.4,fov:48,seconds:2.2}
}
export function frameFromSeat(camera:PerspectiveCamera,target:Vector3,verticalMetres:number){
 if(!(verticalMetres>0))throw Error('Expected positive framing height')
 const focal=2*Math.tan(MathUtils.degToRad(camera.fov/2))*camera.position.distanceTo(target)/verticalMetres
 camera.lookAt(target)
 camera.zoom=Math.max(1,focal)
 camera.updateProjectionMatrix()
}
