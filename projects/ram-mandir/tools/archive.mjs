// Run from projects/ram-mandir. No private reference files are needed.
import {build} from 'esbuild'
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {cpSync,existsSync,mkdirSync,writeFileSync,readFileSync,mkdtempSync,rmSync,renameSync} from 'node:fs'
import {join} from 'node:path'
import {gzipSync,gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const bundle=await build({stdin:{contents:"export * from './src/camera/layout';export * from './src/camera/tour';export {sceneAt} from './src/location'",resolveDir:process.cwd()},bundle:true,write:false,format:'esm'})
const {sample,stops,times,duration,atTime,sceneAt,offeringPhase}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const fps=120,frames=duration*fps,check=process.argv.includes('--check')
const columns=['seconds','position','x','y','z','heading','pitch','verticalFovDegrees','open','night','tilak','bell','offeringCycles']
const manifest={fps,duration,frames,columns,encoding:'gzip JSON rows, round-trip binary64 numbers',views:{}}
// Do not leave a mixture of old and new frames if Chrome exits midway.
const stage=check?'.':mkdtempSync('.frame-build-')
const local=path=>join(stage,path)
function file(path,data){
 const actual=readFileSync(local(path))
 assert.deepEqual(actual,data)
 return createHash('sha256').update(actual).digest('hex')
}
let server,browser,published=false
try{
 if(!check){
  // Preserve any extra files the owner has stored with the stops.
  if(existsSync('frames'))cpSync('frames',local('frames'),{recursive:true})
  server=await createServer({mode:'master',server:{host:'127.0.0.1',port:5191,strictPort:true,hmr:false,watch:null}})
  await server.listen()
  browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 }
 for(const [view,width,height] of [['web',1920,1080],['mobile',1080,1920]]){
  const dir='frames/'+view
  if(!check)mkdirSync(local(dir),{recursive:true})
  function row(sec,u=atTime(sec)){
   const {x,y,z,heading,pitch,fov}=sample(u,width/height)
   const {open,night,tilak,bell}=sceneAt(u)
   const values=[sec,u,x,y,z,heading,pitch,fov,open,night,tilak,bell,offeringPhase(sec-times[12])]
   assert.ok(values.every(Number.isFinite))
   return values
  }
  const track=dir+'/frames.json.gz'
  const rows=Array.from({length:frames},(_,i)=>row(i/fps))
  if(!check)writeFileSync(local(track),gzipSync(JSON.stringify(rows),{level:9}))
  const bytes=readFileSync(local(track))
  const stored=JSON.parse(gunzipSync(bytes))
  assert.equal(stored.length,rows.length)
  for(let i=0;i<frames;i++)for(let j=0;j<columns.length;j++)assert.ok(Math.abs(stored[i][j]-rows[i][j])<1e-10)
  const entry=manifest.views[view]={width,height,track,sha256:file(track,bytes),stops:[]}
  let page
  if(browser){
   page=await browser.newPage({viewport:{width:width/2,height:height/2},reducedMotion:'reduce'})
   page.on('pageerror',err=>console.error(err.message))
   page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,200))})
   await page.goto(server.resolvedUrls.local[0])
   await page.waitForFunction(()=>typeof window.capturePose==='function',null,{timeout:180000})
  }
  for(const [i,stop] of stops.entries()){
   const path=dir+'/'+String(i+1).padStart(2,'0')+'-'+stop.id+'.png'
   if(page){
    const png=await page.evaluate(([u,sec])=>{window.capturePose(u,sec);return document.querySelector('canvas').toDataURL('image/png')},[i,times[i]])
    writeFileSync(local(path),Buffer.from(png.split(',')[1],'base64'))
   }
   const data=readFileSync(local(path))
   assert.equal(data.readUInt32BE(16),width)
   assert.equal(data.readUInt32BE(20),height)
   assert.ok(data.length>60000)
   entry.stops.push({path,sha256:file(path,data),pose:row(times[i],i)})
   console.log(path,data.length)
  }
  await page?.close()
 }
 const path='frames/manifest.json'
 if(!check)writeFileSync(local(path),JSON.stringify(manifest,null,2)+'\n')
 const saved=JSON.parse(readFileSync(local(path)))
 for(const view of Object.keys(saved.views))saved.views[view].stops.forEach((s,i)=>{
  const generated=manifest.views[view].stops[i]
  assert.ok(s.pose.every((v,k)=>Math.abs(v-generated.pose[k])<1e-10))
  generated.pose=s.pose
 })
 assert.deepEqual(saved,manifest)
 if(!check){
  const previous=local('previous')
  const exists=existsSync('frames')
  if(exists)renameSync('frames',previous)
  try{renameSync(local('frames'),'frames');published=true}
  catch(error){
   if(exists)renameSync(previous,'frames')
   throw error
  }
 }
 console.log('Verified both 120 Hz tracks and all stop images.')
}finally{
 await browser?.close()
 await server?.close()
 if(!check&&(published||!existsSync(local('previous'))))rmSync(stage,{recursive:true,force:true})
}
