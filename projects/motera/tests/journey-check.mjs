import {chromium} from 'playwright-core'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1080,height:630},reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>{if(!errors.length)console.log(e.stack?.slice(0,420));errors.push(e.message)});p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,500))})
 await p.goto(new URL('../../../outputs/Motera.html',import.meta.url).href)
 const click=name=>p.getByRole('button',{name,exact:true}).click({timeout:15000})
 const snap=async name=>{await p.waitForTimeout(320);await p.screenshot({path:tmpdir()+'/single-'+name+'.jpg'});console.log(name)}
 await p.waitForTimeout(950)
 await snap('start')
 assert.equal(await p.locator('.credit').count(),0)
 await click('Options');await click('Enable stadium sound');await click('Mute stadium');await click('Options')
 let old=0
 for(const n of [260,762,865,912,1008,1125,1190,1220,1260,1400,1640,1830,1868,2110,2480]){
 await p.mouse.wheel(0,n-old);old=n;await snap(n)
 if(n===762){await p.waitForTimeout(770);await snap('wave')}
 if(n===1640){
 await click('Options');await click('Freeze at release');await click('Options');await snap('release')
 }
 if(n===1830){
 await click('Options');await click('Replay delivery')
 await click('Options');await click('Freeze at contact');await click('Options');await snap('contact')
 await click('Options');await click('Golden hour');await click('Options');await snap('golden')
 await click('Options');await click('Sunny afternoon');await click('Freeze at mid-pitch');await click('Options');await snap('running')
 await p.mouse.wheel(0,-120);await snap('crossing')
 await p.mouse.wheel(0,120);await p.waitForTimeout(320)
 await click('Options');await click('Next delivery')
 }
 }
 assert.equal(await p.locator('.map g').count(),20)
 await click('Block G');await snap('stand')
 const pick=async id=>p.locator('[data-seat="'+id+'"]').click({timeout:6000})
 const count=await p.locator('button.seat').count()
 console.log('Visible inventory',count)
 assert.ok(count>40)
 assert.equal(await p.locator('button.seat:disabled').count(),0)
 await p.mouse.wheel(0,-210)
 await p.waitForTimeout(400)
 assert.ok(await p.locator('button.seat').count()<count)
 await p.mouse.wheel(0,280)
 await pick('3-1')
 await click('Try another')
 await pick('3-0');await snap('seat')
 await click('Zoom');await snap('pitch');await click('Reset')
 await click('Back to stand');await click('All stands');await click('Block B');await pick('2-4')
 await click('Compare seats');await snap('compare');await click('Single view')
 await p.getByText(/Checkout ·/).click()
 await click('Confirm demo booking')
 const download=p.waitForEvent('download')
 await click('Download ticket')
 assert.equal((await download).suggestedFilename(),'Motera-Team-India.png')
 await click('Close')
 await click('Back to stand');await click('All stands')
 await p.setViewportSize({width:390,height:844});await snap('phone')
 await click('North Corporate Box');await snap('corporate')
 await click('All stands')
 await click('Block N');await snap('north');await pick('4-11');await snap('view')
 assert.equal(errors.length,0)
}finally{await b.close()}
