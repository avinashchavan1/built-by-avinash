import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

// A fresh browser profile keeps the local demo booking out of the visitor's history.
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 const click=name=>page.getByRole('button',{name,exact:true}).click()
 await page.goto(new URL('../../../outputs/aurelle/Aurelle.html',import.meta.url).href)
 await click('Skip to seats')
 await click('Best pair')
 await click(/Continue/)
 await click('Continue to checkout')
 await click('Confirm booking')
 const save=page.getByRole('link',{name:'Save ticket'})
 const [file]=await Promise.all([page.waitForEvent('download'),save.click()])
 assert.match(file.suggestedFilename(),/^Aurelle-.+\.png$/)
 await page.reload()
 await click('My tickets')
 await save.waitFor()
 assert.equal(await save.getAttribute('download'),file.suggestedFilename())
 assert.deepEqual(errors,[])
 console.log('Aurelle pair, checkout, PNG and saved ticket passed')
}finally{await browser.close()}
