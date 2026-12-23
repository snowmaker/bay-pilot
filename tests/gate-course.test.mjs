import test from 'node:test'
import assert from 'node:assert/strict'
import {ship,step,helm,DEG,snapshot} from '../src/sim.js'
import {routes,assess,courseRating} from '../src/navigation.js'
import {grade} from '../src/voyages.js'
import {gateOrders,keysFor} from './orders.mjs'
export function transit(s,orders=gateOrders,end=322){
 while(s.t<end&&s.status==='playing'){
  for(const [t,k] of orders)if(k==='Space'&&s.ticks===Math.round(t*60))helm(s,0)
  step(s,keysFor(s,orders))
 }
 return s
}
test('leaving the wheel alone sets the ship past the red buoy and can never earn a pass',()=>{
 const s=ship()
 transit(s,[],6)
 assert.equal(s.lesson.key,'←')
 transit(s,[],88);assert.equal(s.status,'playing')
 transit(s,[])
 assert.ok(s.offCourse)
 assert.equal(s.status,'missed')
 assert.equal(s.stars,0)
 assert.ok(s.course.crossings.some(v=>v.wrong))
})
test('two early corrections lead all the way to the City Front',()=>{
 const s=transit(ship())
 assert.equal(s.status,'won');assert.equal(s.stars,3)
 assert.ok(s.t>230&&s.t<300)
 assert.equal(s.corrections,4)
 assert.ok(s.course.peak<65)
 assert.equal(s.course.crossings.length,6)
 assert.ok(s.lesson.met&&s.lesson.rounded)
 assert.ok(Math.abs(s.history.length-s.t*10)<2)
 assert.equal(snapshot(s).route.finished,true)
})
test('setting off for shore at a mark costs the clean passage even when mid-channel',()=>{
 const s=ship(),p=routes[1].points[2]
 Object.assign(s,{x:p.x,z:p.z-.2,yaw:35*DEG})
 s.course.next=2
 assess(s,0,2)
 assert.equal(courseRating(s),1)
 assert.equal(grade(s),1)
 assert.ok(s.course.maxAngle>25)
})
test('shoal contact grounds the ship even at low speed',()=>{
 const s=ship()
 Object.assign(s,{x:1439,z:-400,yaw:.45,u:.13})
 step(s)
 assert.equal(s.status,'crash');assert.equal(s.reason,'Aground')
})
test('side and numbering of the lateral marks are consistent with the direction of buoyage',()=>{
 for(const r of Object.values(routes)){
  for(const b of r.buoys){
   assert.equal(b.number%2,b.red?0:1)
   assert.equal(b.side>0,b.red!==r.outbound)
  }
 }
})
