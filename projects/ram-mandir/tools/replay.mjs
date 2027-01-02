// Re-render one saved instant without running the tour or loading a PNG.
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const [view,n,file]=process.argv.slice(2)
const manifest=JSON.parse(readFileSync('frames/manifest.json'))
assert.ok(['web','mobile'].includes(view)&&/^\d+$/.test(n)&&+n<manifest.frames&&file?.endsWith('.png'),
 'Run node tools/replay.mjs web|mobile 0..29879 output.png')
const {width,height,track,sha256}=manifest.views[view]
const bytes=readFileSync(track)
assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256)
const row=JSON.parse(gunzipSync(bytes))[+n]
const server=await createServer({mode:'master',server:{host:'127.0.0.1',port:5191,hmr:false,watch:null}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:width/2,height:height/2},reducedMotion:'reduce'})
 await page.goto(server.resolvedUrls.local[0])
 await page.waitForFunction(()=>typeof window.capturePose==='function',null,{timeout:180000})
 const png=await page.evaluate(([sec,u])=>{
  window.capturePose(u,sec)
  return document.querySelector('canvas').toDataURL('image/png')
 },row)
 writeFileSync(file,Buffer.from(png.split(',')[1],'base64'),{flag:'wx'})
}finally{await browser?.close();await server.close()}
