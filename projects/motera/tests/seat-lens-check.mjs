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
 await p.keyboard.press('End')
 for(const [block,id,size] of [['Block G','3-0',1080],['Block N','4-11',390]]){
 await p.setViewportSize({width:size,height:size===390?844:630})
 await click(block)
 await p.locator('[data-seat="'+id+'"]').click({timeout:15000})
 await click('Options');await click('Freeze at contact');await click('Options')

 await click('Follow ball')
 await p.waitForTimeout(1800)
 await snap('lens-'+size)
 await click('Options');await click('Freeze at release');await click('Options')
 await snap('release-'+size)
 await click('Options');await click('Replay delivery')
 await p.waitForTimeout(650)
 await click('Stop following')
 await snap('wide-'+size)
 if(size===390){
 await click('Follow ball')
 await click('Compare seats');await click('Single view')
 await click('Follow ball')
 await p.getByText(/Checkout ·/).click()
 await click('Confirm demo booking')
 await p.getByRole('button',{name:'Download ticket'}).waitFor()
 await click('Close')
 }
 await click('Back to stand');await click('All stands')
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
