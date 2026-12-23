import * as sim from '../src/sim.js'
import {station,flags,fleet,sailPosition,shoal,holding,coastDistance} from '../src/fleet.js'
import {patrolOrders,perform} from './orders.mjs'
import {pilotLine} from '../src/mentor.js'
import {prompt} from '../src/hud.js'
import {seek} from '../src/seek.js'
import test from 'node:test'
import assert from 'node:assert/strict'
const {step,ship,snapshot,bell,calm}=sim
test('the patrol requires water speed and virtually no movement over ground',()=>{
 const s=perform(ship(3),patrolOrders,116.4,sim)
 const a=snapshot(s)
 assert.equal(a.status,'playing')
 assert.ok(a.hold.inside&&a.hold.steady&&a.hold.valid)
 assert.ok(!a.hold.released&&a.sog<=station.limit&&a.speed>2.6)
 assert.ok(a.hold.held>23&&a.hold.held<station.duration)
 assert.equal(a.route.next,2)
 assert.equal(calm(s),false)
 const mark=seek(ship(3),{time:a.t,passage:'patrol'})
 assert.deepEqual([mark.z,mark.u,mark.t,mark.held],[s.z,s.u,s.t,s.held])
 const inert={...s,u:0}
 assert.ok(!snapshot(inert).hold.steady)
 holding(inert)
 assert.ok(inert.held<s.held)
 const outside={...s,x:station.rx+3}
 assert.ok(!snapshot(outside).hold.valid)
 holding(outside)
 assert.ok(outside.held<s.held)
 perform(s,patrolOrders,133,sim)
 assert.equal(s.held,station.duration)
 assert.ok(s.releasedAt&&s.events.includes('released'))
 assert.equal(s.status,'playing')
 assert.equal(s.course.next,3)
 assert.match(pilotLine(s),/Half ahead/)
})
test('fifteen stopping times reach the same box, then clear the shoal and complete the port turn',()=>{
 for(let delay=38;delay<=52;delay++){
  const orders=patrolOrders.map(([t,k,d])=>[t+(t<100?delay-45:0),k,d])
  const s=perform(ship(3),orders,340,sim),a=snapshot(s)
  assert.equal(a.status,'won','engine order at '+delay)
  assert.equal(a.stars,3)
  assert.equal(a.scrapes,0)
  assert.equal(a.hold.held,station.duration)
  assert.ok(a.hold.releasedAt>116&&a.hold.releasedAt<135)
  assert.ok(a.t>180&&a.t<300&&a.heading>81&&a.heading<87)
  assert.equal(a.route.crossings.length,7)
  assert.equal(a.route.outside,0)
  assert.equal(s.events.filter(e=>e==='released').length,1)
 }
})
test('prompt to stop is timed before the last safe bell and shift cannot skip it',()=>{
 const s=ship(3)
 assert.ok(calm(s))
 assert.ok(coastDistance(s)<s.z)
 perform(s,[],40,sim)
 assert.ok(!calm(s))
 assert.ok(s.z>160&&s.z<200)
 assert.match(prompt(s,'bridge',null,snapshot(s))[0],/Ease back to Stop/)
 perform(s,[],104,sim)
 assert.equal(s.status,'missed');assert.equal(s.reason,'Crossed the patrol line')
 assert.equal(s.stars,0)
 assert.equal(s.releasedAt,null)
})
test('ignoring the turn grounds the bow and the marked shoal is also a grounding',()=>{
 const a=perform(ship(3),patrolOrders.slice(0,5),365,sim)
 assert.equal(a.status,'crash')
 assert.equal(a.reason,'Aground')
 assert.ok(a.course.unsafe&&a.offCourse)
 const b=perform(ship(3),[...patrolOrders.slice(0,5),[145,'ArrowRight',1.5],[158,'Space']],251,sim)
 assert.equal(b.reason,'Aground')
 assert.ok(Math.abs(b.z-shoal.z)<shoal.rz)
 assert.equal(b.stars,0)
})
test('the anchorage has four marks and spectators remain outside',()=>{
 assert.equal(flags.length,4)
 for(let t=0;t<310;t+=1)for(let boat of fleet){
  const p=sailPosition(boat,t)
  assert.ok(Math.abs(p.x)>station.rx+18)
 }
 const visitor=sailPosition(fleet[0],0)
 const s=Object.assign(ship(3),{x:visitor.x,z:visitor.z})
 holding(s)
 assert.ok(s.scrapes)
 assert.equal(s.dents[0].object,'Sailboat')
 assert.equal(s.status,'playing')
})
