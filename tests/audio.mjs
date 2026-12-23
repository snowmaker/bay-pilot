import {enterBasin} from './orders.mjs'
import {withBrowser} from './browser.mjs'
import assert from 'node:assert/strict'
await withBrowser(async({page,state,key,advance,level})=>{
 const current=async()=> (await state()).audio
 const cues=async()=> (await current()).cues
 const check=async names=>{
   const heard=await cues()
   for(const n of names)assert.ok(heard[n]>=1,n+' did not play. '+JSON.stringify(heard))
 }
 assert.equal((await current()).status,'idle')
 await level(1);await key.press('ArrowUp');await advance(.12)
 await page.waitForFunction(()=>__state().audio.status==='running')
 await key.down('ArrowLeft');await advance(2.55);await key.up('ArrowLeft')
 await advance(13.5)
 await check(['bell','wheel','gull','groan'])
 await key.press('h');await advance(.01);await check(['hint'])
 await key.press('Escape');await advance(.01)
 assert.ok((await state()).paused)
 await key.press('m');await advance(0)
 assert.equal((await current()).enabled,false)
 await key.press('m');await advance(0)
 assert.equal((await current()).enabled,true)
 await key.press('Escape');await advance(0)
 await level(0);await key.press('Space');await advance(6.7);await key.press('Space');await advance(.5)
 await check(['splash','grab'])
 await level(2);await advance(5.3);await advance(6.1)
 await check(['port','starboard'])
 await level(3);await advance(8.3);await check(['jet'])
 await level(4);await enterBasin({page,key,state})
 const button=page.locator('#tug0')
 await button.focus();await key.press('ArrowLeft');await key.press('ArrowUp');await advance(.25)
 await button.press('Space');await advance(.1)
 await check(['release'])
 await button.evaluate(b=>b.blur())
 await level(1);await key.down('ArrowRight');await advance(19/60);await key.up('ArrowRight');await advance(78.5);await check(['scrape'])
 await level(2);await advance(85);await check(['crash'])
 await key.press('m');await advance(0)
 await page.reload()
 await page.waitForFunction(()=>window.__state!==undefined)
 assert.equal((await current()).enabled,false)
 console.log('Live engine, wheel, groan, birds, hint, launch, both horns, flyby, tug release and impact played. Mute persisted.')
},{loads:2})
