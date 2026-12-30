import fs from 'node:fs'
import path from 'node:path'
import {build} from 'vite'
import {audit} from './rights.mjs'
const id=process.argv[2]
if(!/^[a-z][a-z0-9-]*$/.test(id))throw Error('Specify a project slug')
if(id==='aurelle'){await import('./public-cinema.mjs');process.exit(0)}
const root=path.resolve('projects',id)
const flight=id==='flight'
const records=audit(root,flight?JSON.parse(fs.readFileSync('studio/flight-public.json')):{})
const outDir=path.resolve('outputs',id+'-public')
const approved=file=>records[file]?.status==='approved'
await build({root,mode:'public-live',base:'./',publicDir:false,build:{outDir,emptyOutDir:true},plugins:[{
 name:'approved-assets',enforce:'pre',
 transformIndexHtml(html){
  if(!flight)return html
  return html.replace('<div id="root">',`
    <div id="load" role="status" style="position:fixed;inset:0;z-index:20;display:grid;place-content:center;text-align:center;background:radial-gradient(ellipse at top,#513043,#160f15);color:#ffedcf;font:30px Georgia">
     Avinash Airlines
     <small style="font:12px system-ui;letter-spacing:3px;margin-top:16px">BLR &nbsp; → &nbsp; LHR</small>
     <progress aria-label="Loading the flight" style="width:100%;height:4px;accent-color:#e4bd82;margin-top:24px"></progress>
    </div><div id="root">`)
 },
 load(key){
  const file=path.relative(root,key.split('?')[0])
  if(file.startsWith('..')||file.startsWith('\0'))return
  // Keep private playback tracks out of the deployment and use the authored 3D route.
  if(flight && file==='src/main.tsx'){
   const source=fs.readFileSync(key,'utf8')
   const branch=source.indexOf("if(import.meta.env.MODE==='master'")
   if(branch<0)throw Error('Review flight entry point')
   return source.slice(0,branch).replace("import project from '../project.json'",'const project='+JSON.stringify({title:JSON.parse(fs.readFileSync(root+'/project.json')).title}))+ `
    import {live as renderFlight} from './core/live'
    import {DefaultLoadingManager as loading} from 'three'
    const cover=document.getElementById('load')
    const progress=cover.querySelector('progress')
    const timeout=setTimeout(()=>cover.remove(),45000)
    loading.onProgress=(_,done,total)=>{progress.max=total;progress.value=done}
    loading.onLoad=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      clearTimeout(timeout)
      cover.remove()
    }))
    start(renderFlight)
   `
  }
  if(flight && file==='src/camera/sequence.ts')return `export function sequence(canvas){
    document.getElementById('load')?.remove()
    const notice=document.createElement('section')
    notice.style.cssText='position:fixed;inset:0;display:grid;place-content:center;text-align:center;padding:2rem;background:#21151d;z-index:5'
    notice.textContent='This flight needs WebGL 2. Enable graphics acceleration or try another browser.'
    const retry=document.createElement('button')
    retry.textContent='Try again';retry.onclick=()=>location.reload();notice.append(retry);canvas.after(notice)
    return {draw(){},resize(){},dispose(){notice.remove()}}
  }`
  if(/^(private|backups|raw|captures)\//.test(file)||records[file]?.status==='local')throw Error('Local asset imported '+file)
  if(!/\.(tsx?|jsx?|css|html|mjs)$/.test(file)&&!approved(file)&&file!=='project.json')throw Error('Unreviewed dependency '+file)
 }
}]})
for(const file of Object.keys(records)){
 if(!approved(file)||(!file.startsWith('public/')&&file!=='motera-map.json'))continue
 const dest=path.join(outDir,file.replace(/^public\//,''))
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.copyFileSync(path.join(root,file),dest)
}
for(const f of fs.readdirSync(outDir,{recursive:true})){
 if(/\.(html|js|css)$/.test(f)&&/\/Users\/|\/var\/folders|VERCEL_TOKEN=|reference-motion\.json|\.caringhornbill128\./.test(fs.readFileSync(path.join(outDir,f),'utf8')))throw Error('Private string in '+f)
}
console.log('Checked public output',outDir)
