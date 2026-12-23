import {enterBasin} from './orders.mjs'
import {withBrowser} from './browser.mjs'
import assert from 'node:assert/strict'
await withBrowser(async({level,page,state,advance,key})=>{
 const shot=s=>page.screenshot({path:'shots/tow-'+s+'.jpg',type:'jpeg',quality:91})
 await level(4)
 assert.equal((await state()).cam,'bridge')
 await key.press('Tab');await advance(.1);await shot('chart')
 await key.press('Tab');await advance(44);await shot('estuary')
 const at=await enterBasin({page,key,state})
 assert.equal(at.docking.approach,false)
 assert.equal(at.route.crossings.length,4)
 assert.equal((await state()).cam,'chase')
 const order=async(i,v)=>assert.equal((await state()).tugs[i].order,v)
 const click=async(i,what,shift=false)=>{
  const target=page.locator('#lever'+i+' [data-tow="'+what+'"]')
  await target.click({modifiers:shift?['Shift']:[]})
 }
 async function lever(i,delta){
  const box=await page.locator('#lever'+i+' .leverTrack').boundingBox()
  assert.ok(box)
  const x=box.x+box.width/2,y=box.y+box.height*.5
  await page.mouse.move(x,y)
  await page.mouse.down()
  await page.mouse.move(x,y-(box.height-18)*delta/100,{steps:3})
  await page.mouse.up()
 }
 // A click in the slot never jumps to a target. A fresh drag starts
 // at the previous setting even if it starts away from the handle.
 await click(0,'more');await order(0,.1)
 await click(0,'more',true);await order(0,.35)
 await click(0,'less');await order(0,.25)
 await lever(0,12);await order(0,.37)
 await lever(0,-4);await order(0,.33)
 await click(1,'more');await order(1,-.1)
 await advance(.4)
 const before=await state()
 for(let i=0;i<2;i++){
  const mark=await page.locator('#tug'+i+' i').boundingBox()
  assert.ok(mark,'tug in view')
  const x=mark.x+mark.width/2,y=mark.y+mark.height/2
  await page.mouse.click(x,y,{clickCount:5})
  await page.mouse.move(x,y);await page.mouse.down()
  await page.mouse.move(x+23,y+4);await page.mouse.up()
  assert.equal((await state()).tow.selected,i)
  await page.locator('#lever'+i+' .leverTrack').click({position:{x:8,y:6}})
  assert.deepEqual((await state()).tugs,before.tugs)
 }
 assert.equal((await state()).corrections,before.corrections)
 await shot('levers')
 console.log('Repeated tug and lever clicks preserved both orders and actual forces',before.tugs.map(v=>v.order))
 await key.press('r');await enterBasin({page,key,state})
 async function tug(i,v){
  if(!v)await click(i,'stop')
  else{
   await click(i,v>0?'pull':'push')
   await lever(i,110)
  }
  await order(i,v)
 }
 const pair=async (a,b)=>{await tug(0,a);await tug(1,b)}
 await pair(1,-1)
 let a=await advance(25);await shot('swing')
 assert.ok(a.docking.angle>58&&a.docking.angle<79)
 await key.press('c');await advance(0);await shot('wing')
 await key.press('c');a=await advance(25.4);await shot('release')
 assert.ok(a.docking.angle>155&&a.docking.angle<160)
 await pair(0,0);a=await advance(10.5)
 assert.ok(a.docking.aligned)
 await pair(-1,-1)
 a=await advance(39.9);await shot('along')
 console.log('Release alongside',a.docking.gap.toFixed(1),'m out and',a.sog.toFixed(2),'kn')
 await pair(0,0)
 a=await advance(12);await shot('final')
 console.log('Docking',a.status,a.t.toFixed(2),'s',a.corrections,'orders',a.scrapes,'scrapes',a.stars,'stars',a.docking)
 assert.equal(a.status,'won');assert.equal(a.scrapes,0);assert.equal(a.stars,3)
 assert.equal(a.corrections,10)
},{width:1280,height:720})
