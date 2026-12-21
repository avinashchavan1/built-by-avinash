// Standalone review. These exports never enter the scene or the site build.
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const old='backups/pre-detail/ride',current='public/ride'
const source=dir=>JSON.parse(readFileSync(dir+'/frames.json','utf8'))
const poses=source(current)
assert.deepEqual(source(old),poses)
const shots=[['Driving desk',31],['Cab approach',30],['Equipment passage',28],['City',14],['Open fields',15],['Dusk',16],['Station',12]]
const cards=shots.map(([name,t])=>{
 const index=poses.findIndex(v=>v>=t)
 const extract=dir=>'data:image/jpeg;base64,'+execFileSync('ffmpeg',['-loglevel','error','-ss',String(index/120),'-i',dir+'/journey.mp4','-frames:v','1','-q:v','2','-f','image2pipe','-vcodec','mjpeg','-'],{maxBuffer:12*1024*1024}).toString('base64')
 const before=extract(old),after=extract(current)
 assert.notEqual(before,after)
 return {name,index,before,after}
})
writeFileSync('../../outputs/vande-detail-review.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Vande Bharat Sleeper · before and after</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101618;color:#f4f1e9;font:14px system-ui}main{max-width:1700px;width:94%;margin:2.4vh auto}header,nav,footer{display:flex;align-items:center;gap:8px;flex-wrap:wrap}header,footer{justify-content:space-between}header{border-bottom:1px solid #384445;padding-bottom:12px}small{letter-spacing:2px;color:#f3a16c}h1{font-size:clamp(18px,2vw,30px);font-weight:550;margin:4px 0}button{color:inherit;background:#253033;border:0;border-radius:5px;padding:9px 14px;cursor:pointer;font:inherit}button[aria-pressed=true]{color:#161d1f;background:#ffc195}nav{margin:15px 0}section{position:relative;aspect-ratio:16/9;overflow:hidden;background:black}img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#old{clip-path:inset(0 calc(100% - var(--edge)) 0 0)}input{position:absolute;inset:0;width:100%;height:100%;cursor:ew-resize;opacity:0;margin:0}section:focus-within{outline:2px solid #ffc195}i{position:absolute;top:0;bottom:0;left:var(--edge);width:2px;background:white;pointer-events:none}i:after{content:'↔';font-style:normal;font-size:24px;position:absolute;left:0;top:50%;transform:translate(-50%,-50%);padding:4px 9px;border-radius:50%;background:white;color:black}footer{padding:14px 0;color:#c6cecd}
</style><main><header><div><small>VANDE BHARAT SLEEPER</small><h1>Before and after</h1></div><span id="frame"></span></header><nav></nav>
<section style="--edge:35%"><img id="new" alt="Revised render"><img id="old" alt="Previous render"><i></i><input type="range" min="0" max="100" value="35" aria-label="Amount of original view"></section>
<footer><b>Before</b><span>Drag to compare</span><b>After</b></footer></main>
<script>
const cards=${JSON.stringify(cards)},nav=document.querySelector('nav'),slider=document.querySelector('input')
cards.forEach((c,j)=>{
 const b=document.createElement('button');b.textContent=c.name;nav.append(b)
 b.onclick=()=>{
  Array.from(nav.children).forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
  document.getElementById('frame').textContent='3840 × 2160   /   Frame '+(c.index+1)
  document.getElementById('new').src=c.after;document.getElementById('old').src=c.before
 }
})
slider.oninput=()=>slider.parentElement.style.setProperty('--edge',slider.value+'%')
nav.firstChild.click()
</script></html>`)
