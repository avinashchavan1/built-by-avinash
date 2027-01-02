// Inspect the actual WebGL surface in a local QA session. No test hooks
// or per-pixel readbacks ship with the public walkthrough.
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const server=await createServer({server:{host:'127.0.0.1',port:5193,hmr:false,watch:null},
 plugins:[{name:'inspect-camera',enforce:'pre',transform(source,id){
  if(!id.endsWith('/JourneyCamera.tsx'))return
  const anchor='const surface=gl.domElement'
  assert.ok(source.includes(anchor))
  return source.replace(anchor,anchor+';window.tourProbe={place,scene,gl,camera};')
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
   const {gl,camera,scene,place}=window.tourProbe
   const ctx=gl.getContext(),w=ctx.drawingBufferWidth,h=ctx.drawingBufferHeight
   const wait=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   const capture=async (u,near)=>{
    place(u)
    if(near!==undefined){
     camera.near=near
     camera.updateProjectionMatrix()
    }
    await wait()
    gl.render(scene,camera)
    const out=new Uint8Array(w*h*4)
    ctx.readPixels(0,0,w,h,ctx.RGBA,ctx.UNSIGNED_BYTE,out)
    return out
   }
   function changed(a,b){
    let n=0
    for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>22)n++
    return n
   }
   const steps=[]
   for(const u of [3.55,3.68,3.7,3.91,3.92,9.84,12.39,12.48,13.37,13.51]){
    const a=await capture(u-.00001),b=await capture(u+.00001)
    const abrupt=changed(a,b)
    steps.push({position:u,abrupt,percent:100*abrupt/(3*w*h)})
   }
   // Freeze crowd motion. For the same microscopic movement compare
   // the previous 35 mm near plane and the current route projection.
   const depth=[]
   for(const u of [.5,16.25,16.5,16.75]){
    const next=u+.000001
    const before=changed(await capture(u,.035),await capture(next,.035))
    const after=changed(await capture(u),await capture(next))
    depth.push({position:u,before,after})
   }
   return {width:w,height:h,steps,depth}
  })
  console.table(summary.steps)
  console.table(summary.depth)
  const total=key=>summary.depth.reduce((sum,row)=>sum+row[key],0)
  console.log('Sharp RGB changes across wide shots',total('before'),total('after'))
  assert.deepEqual(errors,[])
  // A very small camera step still moves fine edges. Bound the number
  // of high-contrast changes where the floor and arches used to pop.
  for(const row of summary.steps.filter(s=>[3.7,3.92,13.37].includes(s.position)))
   assert.ok(row.percent<.5,'Inspect the crossing at '+row.position)
  await page.close()
 }
}finally{await browser?.close();await server.close()}
