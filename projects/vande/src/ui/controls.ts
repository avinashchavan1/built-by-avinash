import {ambience} from '../animation/ambience'
import {end,approach} from '../camera/layout'

export function createControls(leaveFilm:()=>void,
  resize:()=>void){
 const nav=document.createElement('nav')
 nav.setAttribute('aria-label','Journey controls')
 document.body.append(nav)
 nav.innerHTML='<button id="play" aria-label="Play journey">▶</button><input hidden aria-label="Journey" type="range" min="0" max="40" value="0" step=".001"><button id="next">Board train ↓</button>'
 const slider=nav.querySelector('input')!,play=nav.querySelector<HTMLButtonElement>('#play')!,next=nav.querySelector<HTMLButtonElement>('#next')!
 const info=document.createElement('aside');document.body.append(info)
 const options=document.createElement('div')
 options.id='journey-options';options.popover='auto'
 options.setAttribute('role','group');options.setAttribute('aria-label','Journey options')
 const toggle=document.createElement('button')
 toggle.id='options';toggle.popoverTargetElement=options
 toggle.setAttribute('aria-label','Journey options');toggle.title='Journey options'
 toggle.textContent='•••'
 document.body.append(toggle,options)
 const skip=document.createElement('button');skip.className='skip'
 const origin=-1-approach
 slider.max=String(end-origin)
 const sound=document.createElement('button');sound.textContent='Sound off'
 sound.setAttribute('aria-label','Toggle ambience');sound.setAttribute('aria-pressed','false')
 const audio=ambience(sound)
 const quality=document.createElement('button')
 const mode=['Auto','Eco','4K']
 let qualityIndex=import.meta.env.MODE==='public-live'&&innerWidth<800?0:2
 quality.textContent=mode[qualityIndex]
 quality.title='4K locks the long edge at 3840 pixels. Click for Auto or Eco.'
 quality.onclick=()=>{
  leaveFilm()
  qualityIndex=(qualityIndex+1)%3;quality.textContent=mode[qualityIndex]
  quality.setAttribute('aria-label','Quality '+mode[qualityIndex])
  resize()
 }
 quality.setAttribute('aria-label','Quality '+mode[qualityIndex])
 options.append(skip,sound,quality)
 function closeOptions(){
  if(options.matches(':popover-open'))options.hidePopover()
 }
 const extras=document.createElement('div');extras.id='extras';document.body.append(extras)
 const lampSwitch=document.createElement('button'),shadeSwitch=document.createElement('button'),cabVisit=document.createElement('button')
 cabVisit.textContent='Walk to cab'
 extras.append(lampSwitch,shadeSwitch,cabVisit)
 return {
    audio, cabVisit, closeOptions, extras, info, lampSwitch,
    nav, next, options, origin, play, shadeSwitch,
    skip, slider, get qualityIndex(){return qualityIndex}
 }
}
