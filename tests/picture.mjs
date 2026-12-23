import assert from 'node:assert/strict'
import {withBrowser} from './browser.mjs'
await withBrowser(async({state,page,level,key,advance})=>{
 const shot=async name=>{
  await page.waitForTimeout(510)
  await page.screenshot({path:'shots/picture-'+name+'.jpg',quality:91,type:'jpeg'})
 }
 await level(1)
 const before=(await state()).graphics
 assert.equal(before.mode,'auto')
 assert.ok(before.reflections)
 await key.press('Escape');await advance(0)
 // The live strip also has a graphics button. It is hidden while paused.
 const qualityControl=page.locator('#card #picture[data-action="graphics"]')
 assert.equal((await state()).mode,'pause')
 assert.equal(await qualityControl.count(),1)
 assert(await qualityControl.isVisible())
 await qualityControl.click();await advance(0)
 assert.equal((await state()).graphics.mode,'high')
 await key.press('g');await advance(0);await shot('pause')
 await key.press('Escape');await advance(0);await shot('low')
 const lean=(await state()).graphics
 assert.equal(lean.mode,'low');assert.equal(lean.reflections,false)
 assert.ok(lean.triangles<before.triangles)
 assert.ok(lean.width<before.width)
 await key.press('c');await advance(0);await shot('low-chase')
 await level(2);await advance(19);await shot('low-fog')
 await level(4);await advance(.2);await shot('low-dock')
 // Shore rocks deliberately keep their previous tier near a threshold
 // (rock-distance.js). Compare Low -> Auto with Low -> Auto across reload,
 // then compare a fresh Automatic load with the original cold start.
 const restore=async()=>{
  await level(1)
  assert.equal((await state()).graphics.mode,'low')
  await key.press('g');await advance(0)
  const g=(await state()).graphics
  assert.equal(g.mode,'auto')
  assert.ok(g.reflections)
  assert.equal(g.width,before.width)
  assert.equal(g.height,before.height)
  assert.ok(g.triangles>lean.triangles)
  assert.ok(Math.abs(g.triangles-before.triangles)<before.triangles*.005)
  assert.ok(Math.abs(g.calls-before.calls)<=1)
  return g
 }
 const inSession=await restore()
 await key.press('g');await key.press('g');await advance(0)
 assert.equal((await state()).graphics.mode,'low')
 await page.reload();await page.waitForFunction(()=>!!window.__state)
 assert.equal((await state()).graphics.mode,'low')
 const afterLow=await restore()
 assert.deepEqual(afterLow,inSession)
 await page.reload();await page.waitForFunction(()=>!!window.__state)
 assert.equal((await state()).graphics.mode,'auto')
 await level(1)
 const restored=(await state()).graphics
 assert.equal(restored.mode,'auto')
 assert.ok(restored.reflections)
 assert.equal(restored.triangles,before.triangles)
 assert.deepEqual(restored,before)
 console.log(JSON.stringify({before,lean,inSession,afterLow,restored}))
},{width:1280,height:720,loads:3,params:'?manual&gl'})
