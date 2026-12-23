import {climbTime} from '../src/boarding.js'
import {enterBasin} from './orders.mjs'
import {steer,fogOrders,patrolOrders,craneOrders} from './orders.mjs'
import {verifyWater} from './water.mjs'
import {withBrowser} from './browser.mjs'
import assert from 'node:assert/strict'
const gpu=process.argv.includes('--gpu'),low=process.argv.includes('--low')
const args=gpu?['--enable-unsafe-webgpu','--enable-features=Vulkan','--use-vulkan=swiftshader','--disable-vulkan-surface']:[]
await withBrowser(async({page,advance,state,key,requests})=>{
 const backend=(await state()).backend
 console.log('Campaign',backend,low?'low':'auto')
 assert.equal(backend,gpu?'WebGPU':'WebGL2')
 const shot=async id=>{
  if(process.argv.includes('--shots')){
   await page.waitForTimeout(480)
   await page.screenshot({path:'shots/run-'+backend+'-'+id+'.jpg',type:'jpeg',quality:91})
  }
 }
 const verify=async (level,mode)=>{
  const a=await state()
  assert.equal(a.mode,mode,'At level '+level+' in '+backend+' with '+a.status)
  assert.equal(a.level,level)
  return a
 }
 const pass=async level=>{
  const a=await verify(level,'result')
  assert.equal(a.status,'won');assert.equal(a.stars,3)
  assert.equal(a.scrapes,0)
  assert.equal(a.unlocked,Math.min(5,level+1))
  assert.ok(a.replayFrames>=Math.floor(a.t*10))
  await shot(level+'-result')
  console.log('Voyage',level,'time',a.t.toFixed(2),'changes',a.corrections,'stars',a.stars,'frames',a.replayFrames)
  if(level===5)return
  await key.press('Enter');await advance(0);await verify(level+1,'brief')
  await shot((level+1)+'-brief')
  await key.press('Enter');await advance(0);await verify(level+1,'playing')
 }
 const tap=async (k,t)=>{await key.down(k);await advance(t);await key.up(k)}
 // No pointer events anywhere in this campaign. The separate basin
 // test takes the same ship alongside with the fixed levers.
 const pair=async(a,b)=>{
  if(!a&&!b)await key.press('Space')
  else for(const [n,v] of [a,b].entries()){
   await key.press(String(n+1))
   await key.press(v>0?'ArrowRight':'ArrowLeft')
   for(let j=0;j<4;j++)await key.press('Shift+ArrowUp')
  }
  const s=await state()
  assert.deepEqual(s.tugs.map(t=>t.order),[a,b])
  assert.equal(s.engine,0)
  assert.equal(s.wheel,0)
 }
 assert.equal((await state()).unlocked,1)
 assert.equal(await page.evaluate(()=>localStorage.getItem('bayPilot.logbook.1')),null)
 await verify(1,'title')
 await key.press('Enter')
 await advance(6.77);await verify(0,'playing');await shot('ladder')
 await key.press('Space')
 await advance(climbTime*.44)
 assert.ok((await verify(0,'playing')).boarding.climbing)
 await shot('climb')
 await advance(climbTime*.56+1)
 const handoff=await verify(1,'aboard')
 assert.ok(handoff.age>.9&&handoff.age<1.1)
 assert.match(await page.locator('.handover').innerText(),/She’s yours/)
 await shot('handoff')
 await advance(2.5);await verify(1,'brief')
 await shot('1-brief')
 await key.press('Enter')
 await key.press('c');await advance(0)
 await verifyWater(page)
 await key.press('c');await advance(0)
 await steer({page,key,state},undefined,24,true)
 assert.ok(await page.locator('#engineTip').isVisible())
 assert.ok(await page.locator('#buoy0 span').isVisible())
 await shot('lesson')
 await steer({page,key,state},undefined,305,true);await pass(1)
 await steer({page,key,state},fogOrders,63,true);await shot('fog')
 await steer({page,key,state},fogOrders,200,true);await shot('rounding')
 await steer({page,key,state},fogOrders,300,true);await pass(2)
 await steer({page,key,state},patrolOrders,116.4,true);await shot('flight')
 await steer({page,key,state},patrolOrders,308,true);await pass(3)
 await enterBasin({page,key,state})
 await pair(1,-1);await advance(50.4);await shot('tugs')
 await pair(0,0);await advance(10.5);await pair(-1,-1)
 const berthed=await advance(42.9)
 assert.ok(berthed.docking.alongside)
 assert.ok(await page.locator('#releaseBoth').isVisible())
 await key.press(gpu?'Enter':'l')
 assert.deepEqual((await state()).tugs.map(t=>t.order),[0,0])
 // Check the basin score before pass() opens the next voyage.
 const docked=await advance(16)
 assert.equal(docked.level,4)
 assert.equal(docked.corrections,10)
 await pass(4)
 console.log('Keyboard-only basin, 3 stars, 10 corrections and no contact')
 await advance(8);await key.press('ArrowUp');await advance(68)
 await shot('overhead');assert.ok((await state()).clearance.under)
 const clear=await steer({page,key,state},craneOrders,86.9,true)
 assert.equal(clear.status,'playing')
 assert.equal(clear.clearance.cleared,4)
 await steer({page,key,state},craneOrders,300.8,true);await shot('oakland')
 const arrival=await verify(5,'arrival')
 assert.ok(arrival.age>1&&arrival.age<4)
 await advance(7-arrival.age+.1)
 await pass(5)
 assert.equal(await page.locator('#card a').getAttribute('href'),'https://cargocraneoperator.com')
 await key.press('Enter');await advance(0);await verify(1,'logbook')
 assert.equal(await page.locator('.voyage:disabled').count(),0)
 assert.equal(await page.locator('.voyage .personal').count(),5)
 await shot('logbook')
 await page.reload();await page.waitForFunction(()=>!!window.__state)
 const loaded=await verify(1,'title')
 assert.equal(loaded.unlocked,5)
 const book=await page.evaluate(()=>JSON.parse(localStorage.getItem('bayPilot.logbook.1')))
 assert.deepEqual(book.stars.slice(1),[3,3,3,3,3])
 assert.equal(book.engineLesson,true)
 assert.ok(book.best.slice(1).every(n=>Number.isFinite(n)&&n>0))
 await key.press('Enter');await advance(.1);await verify(0,'playing')
 assert.equal((await state()).unlocked,5)
 console.log('Full passage, 15 stars, fastest times and replay from title confirmed on reload')
},{width:1088,height:612,loads:2,params:'?manual'+(low?'&quality=low':'')+(gpu?'':'&gl'),options:{args}})
