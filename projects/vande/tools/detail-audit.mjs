import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1440,height:810}})
 p.on('pageerror',e=>console.error(e))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
 await p.goto('http://localhost:4195/')
 await p.waitForSelector('canvas[data-ready]',{timeout:90000})
 await p.waitForSelector('#load',{state:'detached'})
 for(const t of process.argv.slice(3).map(Number)){
  await p.evaluate(t=>window.capturePose(t,(t+9)*2.52),t)
  await p.waitForTimeout(150)
  await p.screenshot({path:'/tmp/'+process.argv[2]+t+'.png'})
 }
}finally{await browser.close()}
