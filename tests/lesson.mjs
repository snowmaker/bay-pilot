import {withBrowser} from './browser.mjs'
import assert from 'node:assert/strict'
import {gateOrders,steer} from './orders.mjs'
await withBrowser(async api=>{
 const {state,page,key,advance,level}=api
 const shot=async label=>{
   await page.waitForTimeout(495)
   return page.screenshot({path:'shots/teach-'+label+'.jpg',type:'jpeg',quality:93})
 }
 await key.press('Enter');await advance(6.8);await key.press('Space');await advance(12.86)
 await shot('step')
 await advance(2.4)
 assert.equal((await state()).mode,'brief')
 await shot('orders');await key.press('Enter')
 for(const [t,label] of [[4.5,'left'],[6.7,'latched'],[10.08,'space'],[11.6,'praise'],[17,'red'],[79,'out'],[98,'right'],[132,'plot'],[208,'coast'],[292,'arrive'],[307,'chart']]){
   if(t===132||t===208)await key.press('Tab')
   await steer(api,gateOrders,t,true);await shot(label)
   if(t===132){
    assert.ok((await state()).chart)
    assert.match(await page.locator('#plaque').innerText(),/red track.*pencil/)
    assert.equal(await page.locator('#plaque kbd').count(),0)
    assert.equal(await page.locator('#chartKey').getAttribute('aria-pressed'),'true')
    const map=await page.locator('#inset').boundingBox()
    const cue=await page.locator('#plaque').boundingBox()
    assert.ok(map.y>cue.y+cue.height,'Chart must not cover the lesson')
   }
   if(t===208)assert.equal(await page.locator('#chartKey').getAttribute('aria-pressed'),'false')
 }
 const s=await state()
 console.log('At City Front',s.stars,s.corrections,s.route.maximum)
 assert.equal(s.mode,'result');assert.equal(s.stars,3)
},{width:1280,height:720,params:'?manual&gl'})
