import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1080,height:630}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 await page.goto(new URL('../../../outputs/Motera.html#match',import.meta.url).href)
 const click=name=>page.getByRole('button',{name,exact:true}).click({timeout:25000})
 await click('Options')
 await click('Freeze at contact')
 const images=new Set()
 for(const colour of ['Red','Pink','White']){
 await click('Options')
 await page.waitForTimeout(550)
 const bytes=await page.screenshot({path:'../../outputs/motera-preview/'+colour+'.jpg',quality:94})
 images.add(bytes.toString('base64'))
 await click('Options')
 await click('Ball colour · '+colour)
 }
 assert.equal(images.size,3)
 await click('Ball tracking · On')
 await click('Options')
 await page.waitForTimeout(550)
 await page.screenshot({path:'../../outputs/motera-preview/unassisted.jpg'})
 await click('Options')
 await click('Ball tracking · Off')
 assert.deepEqual(errors,[])
 console.log('Verified colour cycle, distinct frames and tracking toggle at frozen contact.')
}finally{await browser.close()}
