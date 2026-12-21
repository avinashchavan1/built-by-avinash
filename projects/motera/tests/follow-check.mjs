import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1080,height:720},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,280))})
 const click=name=>p.getByRole('button',{name,exact:true}).click({timeout:20000})
 const shot=async n=>{
 await p.waitForTimeout(350)
 await p.screenshot({path:'../../outputs/motera-preview/'+n+'.jpg',quality:94})
 console.log(n,await p.locator('.score').textContent())
 }
 await p.goto(new URL('../../../outputs/Motera.html#follow',import.meta.url).href)
 const waitFor=label=>p.locator('.score').filter({hasText:label}).waitFor({timeout:180000})
 await waitFor('Slow motion')
 console.log('Reached slow motion')
 await waitFor('FOUR')
 console.log('Reached boundary')
 await click('Options');await click('Freeze at boundary')
 await shot('rope')
 assert.match(await p.locator('.score').textContent(),/116.*FOUR/)
 await click('Options');await click('Freeze at contact');await click('Options')
 await shot('impact')
 await p.setViewportSize({width:390,height:844})
 await shot('phone-impact')
 await click('Options');await click('Leave ball camera')
 await p.waitForTimeout(500)
 await click('Options');await click('Follow ball')
 await p.waitForTimeout(500)
 await click('Options');await click('Freeze at boundary')
 await shot('phone-rope')
 await p.keyboard.press('End')
 await p.getByText('Select a stand').waitFor({timeout:20000})
 assert.deepEqual(errors,[])
 console.log('Returned to stand map')
}finally{await b.close()}
