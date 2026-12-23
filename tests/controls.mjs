import {withBrowser} from './browser.mjs'
import assert from 'node:assert/strict'
await withBrowser(async({page,advance,state,key,level})=>{
 const shot=async name=>{await page.waitForTimeout(540);await page.screenshot({path:'shots/ui-'+name+'.jpg',quality:92,type:'jpeg'})}
 await level(1)
 await page.click('#sound')
 await advance(.2);assert.equal((await state()).audio.enabled,false)
 await shot('quiet')
 await key.press('Escape');await advance(0);await shot('pause')
 await page.click('.volume button');await advance(0)
 assert.equal((await state()).audio.enabled,true)
 await level(4);await key.press('h');await advance(.1);await shot('tugs')
 await level(5);await key.press('h');await advance(.1);await shot('cargo')
 await level(3);await advance(.8);await shot('patrol')
 await page.setViewportSize({width:800,height:538})
 await level(5);await key.press('h');await advance(.1);await shot('small')
 await key.press('Escape');await advance(0);await shot('smallpause')
},{width:1024,height:576})
