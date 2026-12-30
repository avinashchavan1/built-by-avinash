// Profile movement separately from readback. Baselines change only on explicit approval.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import sharp from './image.mjs'
import assert from 'node:assert/strict'
const [id,...args]=process.argv.slice(2)
assert.match(id,/^[a-z][a-z0-9-]*$/)
const base=id==='flight'?'studio/visual/flight':'projects/'+id+'/visual',out='outputs/review/'+id
const approve=args.includes('--approve'),remote=args.find(v=>v.startsWith('https://'))
const build=path.resolve('outputs/'+id+'-public')
assert.ok(remote||fs.existsSync(build+'/index.html'),'Prepare public build first')
const server=remote?null:await preview({root:process.cwd(),build:{outDir:build},preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[],report=[]
fs.mkdirSync(out,{recursive:true})
if(approve)fs.mkdirSync(base,{recursive:true})
try{
 for(const [width,height] of [[1080,630],[390,844]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+' '+r.url())})
  await p.goto(remote||server.resolvedUrls.local[0],{timeout:90000})
  await p.waitForSelector(id==='vande'?'canvas[data-ready]':'canvas',{timeout:120000})
  await p.waitForSelector('#load',{state:'detached',timeout:120000})
  const snap=async name=>{
   await p.waitForTimeout(900)
   const f=width+'-'+name+'.jpg'
   const raw=await p.screenshot({path:out+'/'+f,type:'jpeg',quality:90})
   const pixels=await sharp(raw).resize(96,64,{fit:'fill'}).removeAlpha().raw().toBuffer()
   if(Math.max(...pixels)-Math.min(...pixels)<30)errors.push('Blank '+f)
   if(approve)fs.writeFileSync(base+'/'+f,await sharp(raw).resize(96,64,{fit:'fill'}).jpeg({quality:95}).toBuffer())
   if(!fs.existsSync(base+'/'+f)){errors.push('Review and approve '+f);return}
   const ref=await sharp(base+'/'+f).removeAlpha().raw().toBuffer()
   const delta=pixels.reduce((v,n,i)=>v+Math.abs(n-ref[i]),0)/pixels.length
   if(!Number.isFinite(delta)||delta>13)errors.push('Visual drift '+f+' '+delta)
   console.log(f,'mean channel error',delta.toFixed(2))
  }
  if(id==='flight')await p.waitForLoadState('networkidle')
  await snap('opening')
  if(id==='vande'){
   await p.locator('input[type=range]').evaluate(el=>{el.value='9.26';el.dispatchEvent(new Event('input'))})
  }else if(id==='flight'){
   await p.evaluate(()=>location.hash='suite')
   await p.getByRole('heading',{name:'Suite 1A'}).waitFor()
  }else if(id==='motera')await p.mouse.wheel(0,1190)
  else await p.getByRole('button',{name:/Start tour|Enter|Scroll to board/i}).first().click()
  if(id==='aurelle'){
   const skip=p.getByRole('button',{name:/Skip to seats/})
   if(await skip.isVisible())await skip.click()
   await p.getByRole('button',{name:/Best view/}).first().waitFor({timeout:45000})
  }
  await snap('inside')
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.reload({timeout:90000})
  await p.waitForSelector(id==='vande'?'canvas[data-ready]':'canvas',{timeout:120000})
  await p.waitForSelector('#load',{state:'detached',timeout:120000})
  await p.waitForTimeout(600)
  await p.evaluate(()=>{
   window.times=[]
   requestAnimationFrame(function sample(ms){window.times.push(ms);requestAnimationFrame(sample)})
  })
  if(!['vande','motera'].includes(id))await p.getByRole('button',{name:/Start tour|Enter|Scroll to board/i}).first().click()
  for(const delta of [120,120,160,120,-120,-120,-160,-120]){
   await p.mouse.wheel(0,delta);await p.waitForTimeout(150)
  }
  const {times,buffer}=await p.evaluate(()=>({times:window.times,buffer:[document.querySelector('canvas').width,document.querySelector('canvas').height]}))
  const ms=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)
  assert.ok(ms.length>1,'No animation frames')
  report.push({width,height,buffer,callbacks:times.length,p95:ms[Math.floor(ms.length*.95)],worst:ms.at(-1)})
  await p.close()
 }
 fs.writeFileSync(out+'/report.json',JSON.stringify({report,errors},null,2))
 console.table(report)
 assert.deepEqual(errors,[])
}finally{await browser.close();await server?.close()}
