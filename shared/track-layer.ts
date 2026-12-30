import {playback} from './playback'

// Keep native 3D behind the prepared journey for unsupported devices and
// project-specific interaction. Never stretch to a different aspect ratio.
export function trackLayer(surface:HTMLCanvasElement,base:string,redraw:()=>void){
 const layer=document.createElement('canvas')
 layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none'
 layer.hidden=true;layer.setAttribute('aria-hidden','true')
 layer.width=2880;layer.height=1800
 const ctx=layer.getContext('2d',{alpha:false,desynchronized:true})
 if(!ctx)return
 surface.after(layer)
 let displayed=-1
 const track=playback(redraw,base)
 return {
 draw(t:number){
 const sample=track.at(t,displayed)
 if(!sample){layer.hidden=true;displayed=-1;return false}
 if('waiting' in sample)return !layer.hidden
 if(displayed!==sample.index){
 ctx.drawImage(sample.frame,0,0)
 displayed=sample.index;layer.dataset.sourceFrame=String(displayed)
 }
 layer.hidden=false;return true
 },
 dispose(){track.dispose();layer.remove()}
 }
}
