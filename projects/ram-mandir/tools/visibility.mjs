// Inspect the actual WebGL surface in a local QA session. No test hooks
// or per-pixel readbacks ship with the public walkthrough.
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const server=await createServer({server:{host:'127.0.0.1',port:5195,hmr:false,watch:null},
 plugins:[{name:'inspect-camera',enforce:'pre',transform(source,id){
  if(!id.endsWith('/JourneyCamera.tsx'))return
  const anchor='const surface=gl.domElement'
  assert.ok(source.includes(anchor))
  return source.replace(anchor,anchor+';window.tourProbe={place,scene,gl,camera,trim:c=>trim(c)};')
 }}]})
let browser
try{
 await server.listen()
 browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const sizes=process.argv.includes('--phone')?[[390,844]]:[[1080,680]]
 for(const [width,height] of sizes){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(()=>window.tourProbe&&document.querySelector('canvas[data-position]'),null,{timeout:180000})
  const summary=await page.evaluate(async()=>{
   const {gl,camera,scene,place,trim}=window.tourProbe
   const ctx=gl.getContext(),w=ctx.drawingBufferWidth,h=ctx.drawingBufferHeight
   const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve))

   await wait()
   const temple=scene.getObjectByName('Temple')
   const result=[]
   gl.info.autoReset=false
   for(const u of [3.9,4,4.2,4.6,5,7,8.97,9.1,13.2]){
    place(u)
    await wait()
    trim(camera)
    const hidden=[]
    temple.traverse(o=>{if(o.isInstancedMesh&&!o.layers.isEnabled(0)&&['Temple','Interior garlands','Flower offerings','Outer masonry','Ayodhya neighbourhood'].includes(o.parent.name))hidden.push(o)})
    const draw=()=>{
     gl.info.reset()
     gl.render(scene,camera)
     const out=new Uint8Array(w*h*4)
     ctx.readPixels(0,0,w,h,ctx.RGBA,ctx.UNSIGNED_BYTE,out)
     return [out,gl.info.render.triangles]
    }
    const [after,now]=draw()
    hidden.forEach(o=>o.layers.enable(0))
    const [before,was]=draw()
    let changed=0
    for(let i=0;i<after.length;i++)if(before[i]!==after[i])changed++
    result.push({u,was,now,changed})
   }
   return result
  })
  console.table(summary)
  assert.deepEqual(errors,[])
  for(const row of summary)assert.equal(row.changed,0)
  await page.close()
 }
}finally{await browser?.close();await server.close()}
