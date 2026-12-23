import {steer,craneOrders} from './orders.mjs'
import {withBrowser} from './browser.mjs'
import assert from 'node:assert/strict'
// Real input produces the track. Capture the downloadable sheet, then
// shrink the screen and check that every visible control is still usable.
await withBrowser(async({page,key,advance,state,level})=>{
 const shot=async name=>{
  await page.waitForTimeout(500)
  await page.screenshot({path:'shots/reward-'+name+'.jpg',type:'jpeg',quality:91})
 }
 const rectangle=async(selector)=>page.locator(selector).boundingBox()
 const checkCard=async n=>{
  const a=await state()
  assert.equal(a.mode,'result')
  assert.equal(a.level,n)
  const canvas=page.locator('#postprint')
  const stats=await canvas.evaluate(e=>{
   const g=e.getContext('2d')
   const sample=g.getImageData(0,0,e.width,e.height).data
   let navy=0,red=0
   for(let i=0;i<sample.length;i+=16){
    if(sample[i+2]>sample[i]+8&&sample[i]<130)navy++
    if(sample[i]>sample[i+2]+72&&sample[i+1]<139)red++
   }
   return {navy,red,w:e.width,h:e.height}
  })
  assert.ok(stats.w>1000&&stats.navy>300&&stats.red>160,JSON.stringify(stats))
  const box=await rectangle('#postcard'),panel=await rectangle('#card .panel')
  assert.ok(box&&panel&&box.x>panel.x+panel.width-8)
  await shot(n)
  const ready=page.waitForEvent('download',{timeout:30000})
  await page.click('#postcard')
  const file=await ready
  assert.ok(file.suggestedFilename().endsWith('.png'))
  await file.saveAs('shots/postcard-'+n+'.png')
  console.log('Printed',n,file.suggestedFilename(),stats.w,'by',stats.h)
 }
 await level(1)
 await steer({page,key,state},undefined,304,true)
 await checkCard(1)
 await level(5)
 await steer({page,key,state},craneOrders,310,true)
 await checkCard(5)
 assert.equal(await page.locator('#card a').count(),1)
 await page.click('#sister')
 assert.ok(await page.locator('#sisterNote').isVisible())
 for(const [width,height] of [[1024,576],[800,600],[1280,720]]){
  await page.setViewportSize({width,height})
  await advance(0)
  await shot(width)
  const el=await rectangle('#sister')
  assert.ok(el.x>0&&el.x+el.width<width&&el.y+el.height<=height)
 }
},{width:1366,height:768})
