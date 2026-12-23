import {outsideOrders,steer} from './orders.mjs'
import {withBrowser} from './browser.mjs'
import assert from 'node:assert/strict'

// A capture tool may seek over a whole passage without painting a frame
// between two result cards. The new card and its chart must still update.
await withBrowser(async({page,level,key,state})=>{
 await level(1)
 const run=await page.evaluate(()=>{
  const go=code=>{
   for(const type of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}))
  }
  const card=()=>{
   const turn=(code,duration)=>{
    document.body.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}))
    __advance(duration,false)
    document.body.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}))
   }
   __advance(4.5,false);turn('ArrowLeft',1);__advance(4.67,false);go('Space')
   __advance(87.83,false);turn('ArrowRight',1);__advance(5.9,false);go('Space')
   const end=__advance(204)
   return [end.stars,document.querySelector('.earned .stars').getAttribute('aria-label')]
  }
  const before=card()
  go('KeyR');go('KeyH')
  return [before,card()]
 })
 assert.deepEqual(run,[[3,'3 stars'],[2,'2 stars']])
 await page.waitForTimeout(530)
 await page.screenshot({path:'shots/repeat-hint.jpg',quality:90,type:'jpeg'})
 await level(2)
 const side=await steer({page,key,state},outsideOrders,119,false)
 assert.equal(side.mode,'playing')
 assert.equal(side.stars,0)
 assert.ok(side.crossingX>213.36)
 const a=await steer({page,key,state},outsideOrders,317,true)
 assert.equal(a.route.crossings.length,8)
 assert.equal(a.route.finished,true)
 assert.equal(a.mode,'result')
 assert.equal(a.offCourse,true);assert.equal(a.stars,1)
 assert.ok(a.crossingX>210)
 assert.match(await page.locator('#card').innerText(),/side span/i)
 await page.waitForTimeout(530)
 await page.screenshot({path:'shots/repeat-outside.jpg',quality:90,type:'jpeg'})
 console.log('Rapid replay correctly updated 3 stars to 2. Side span shown at',a.crossingX.toFixed(1),'m.')
},{params:'?manual&gl&quality=low',width:970,height:569})
