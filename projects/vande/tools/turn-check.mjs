import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',headless:false})
try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||m.text().includes('GL_INVALID'))errors.push(m.text().slice(0,200))})
 await p.goto(process.argv[2]||'http://127.0.0.1:4181')
 await p.waitForSelector('canvas[data-ready]',{timeout:90000})
 await p.waitForSelector('#load',{state:'detached'})
 for(const [pose,x,y] of [[11,732,430],[14,732,430],[18,472,290],[23,860,540]]){
  const start=Date.now()
  await p.locator('input').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},pose)
  await p.waitForSelector('canvas[data-turn="ready"]',{timeout:12000})
  console.log('ready',pose,Date.now()-start,errors.slice(0,3))
  await p.mouse.move(640,400);await p.mouse.down();await p.mouse.move(x,y,{steps:20});await p.mouse.up()
  await p.waitForTimeout(680)
  assert.equal(await p.locator('canvas[data-turn]').count(),1)
  const shot=label=>p.screenshot(process.argv[3]?{path:process.argv[3]+'-'+pose+'-'+label+'.png'}:{})
  const cached=await shot('turn')
  await p.evaluate(()=>window.dispatchEvent(new Event('resize')))
  await p.waitForTimeout(450)
  const direct=await shot('live')
  const diff=await p.evaluate(async urls=>{
   const pixels=await Promise.all(urls.map(async url=>{
    const img=new Image();img.src=url;await img.decode()
    const c=new OffscreenCanvas(img.width,img.height).getContext('2d')
    c.drawImage(img,0,0)
    return c.getImageData(0,0,img.width,img.height).data
   }))
   let sum=0,bad=0
   for(let i=0;i<pixels[0].length;i+=4){
    const d=Math.max(...[0,1,2].map(k=>Math.abs(pixels[0][i+k]-pixels[1][i+k])))
    sum+=d;if(d>30)bad++
   }
   return [4*sum/pixels[0].length,4*bad/pixels[0].length]
  },[cached,direct].map(buf=>'data:image/png;base64,'+buf.toString('base64')))
  console.log('mean max-channel error, fraction over 30',diff)
  assert.ok(diff[0]<5&&diff[1]<.03)
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
