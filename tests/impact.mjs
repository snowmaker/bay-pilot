import {withBrowser} from './browser.mjs'
import assert from 'node:assert/strict'
await withBrowser(async({page,key,state,advance,level})=>{
 await level(1);await key.down('ArrowRight');await advance(19/60);await key.up('ArrowRight')
 await key.press('c')
 const hit=await advance(78.5)
 assert.equal(hit.status,'playing');assert.equal(hit.scrapes,1)
 assert.ok(hit.repairs>0)
 await page.screenshot({path:'shots/scrape-warn.jpg',type:'jpeg',quality:89})
 await advance(5)
 await page.evaluate(()=>__setCam({local:true,pos:[40,10,-105],look:[12,6,-86]}))
 await page.screenshot({path:'shots/scrape-mark.jpg',type:'jpeg',quality:93})
 const end=await advance(5)
 assert.equal(end.status,'playing');assert.equal(end.route.rating,1);assert.ok(end.scrapes>0)
 console.log('Survived',end.scrapes,'scrapes,',end.repairs,'dollars. Grade limited to',end.route.rating)
})
