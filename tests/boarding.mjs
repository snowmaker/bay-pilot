import {withBrowser} from './browser.mjs'
import {climbTime} from '../src/boarding.js'
import assert from 'node:assert/strict'
await withBrowser(async({page,state,advance,level,key})=>{
 const shot=name=>page.screenshot({path:'shots/boat-'+name+'.jpg',quality:92,type:'jpeg'})
 await page.click('[data-action="start"]')
 let s=await advance(1.3)
 assert.equal(s.level,0);assert.equal(s.mode,'playing')
 await shot('approach')
 await advance(2.2);await key.press('Space')
 s=await advance(.34)
 assert.equal(s.boarding.misses,1);assert.ok(s.boarding.splash>0);await shot('splash')
 s=await advance(2.8)
 assert.ok(s.boarding.canGrab);await shot('crest')
 await key.press('Space')
 s=await advance(5.5)
 assert.equal(s.boarding.climbing,true)
 const frame=await shot('climb')
 // Exercise a long seek between two renders. In an empty frame the
 // light draft stripe is continuous from the load line to the rail.
 const pilot=await page.evaluate(async bytes=>{
  const img=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/jpeg'}))
  const c=document.createElement('canvas')
  const w=c.width=img.width,h=c.height=img.height,ctx=c.getContext('2d')
  ctx.drawImage(img,0,0)
  const region=(x,y,X,Y)=>{
    const pix=ctx.getImageData(x*w,y*h,(X-x)*w,(Y-y)*h).data
    let sum=0
    for(let k=0;k<pix.length;k+=4)sum+=pix[k+1]
    return 4*sum/pix.length
  }
  const coat=region(.426,.35,.518,.592),stripe=region(.529,.375,.548,.57)
  return {coat,stripe}
 },Array.from(frame))
 assert.ok(pilot.coat>.52*pilot.stripe,'Missing pilot at mid-climb '+JSON.stringify(pilot))
 await advance(climbTime-6.25);await shot('top')
 s=await advance(2.3)
 assert.equal(s.level,1);assert.equal(s.mode,'aboard')
 await shot('aboard')
 assert.equal(await page.locator('.handover').evaluate(m=>getComputedStyle(m).opacity),'1')
 assert.ok((await page.locator('.handover').innerText()).includes('She’s yours.'))
 s=await advance(2)
 assert.equal(s.mode,'brief');assert.equal(s.stars,0)
 await key.press('Space');await advance(.12);await shot('dawn')
 assert.equal((await state()).mode,'playing')
 await level(0);await key.press('Enter')
 assert.equal((await state()).mode,'brief')
 console.log('Night launch passed, one splash, no stars, then dawn and skip')
},{width:1152,height:648})
