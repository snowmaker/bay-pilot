// Exercise the real-time path too. The two key edges in this test occur
// completely between rendered frames. A key-state-only loop loses the tap.
import {withBrowser} from './browser.mjs'
import assert from 'node:assert/strict'
await withBrowser(async({page})=>{
 const edge=await page.evaluate(()=>{
  __level(1)
  const initial=__state()
  const start=performance.now()
  function key(type,code,ms){
   const e=new KeyboardEvent(type,{code,key:code,bubbles:true})
   Object.defineProperty(e,'timeStamp',{value:start+ms})
   document.body.dispatchEvent(e)
  }
  key('keydown','ArrowRight',5);key('keyup','ArrowRight',105)
  const tapped=__state()
  key('keydown','Space',144);key('keyup','Space',176)
  return {initial,tapped,center:__state()}
 })
 const {initial,tapped,center}=edge
 assert.equal(initial.frozen,false)
 assert.ok(tapped.wheel>=1&&tapped.wheel<1.65,'100 ms between frames gave '+tapped.wheel+' degrees')
 assert.ok(tapped.rudder>0&&tapped.rudder<tapped.wheel)
 assert.equal(center.wheel,0)
 assert.ok(center.rudder>0)
 assert.equal(center.corrections,2)
 assert.ok(center.t<.4)
 console.log('100 ms press between frames',tapped.wheel.toFixed(2),'deg wheel and',tapped.rudder.toFixed(2),'deg rudder. Space returned to midships.')
},{width:800,height:480,params:'?gl&quality=low'})
