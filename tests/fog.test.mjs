import * as sim from '../src/sim.js'
import {chartPosition,localPosition,fogDensity} from '../src/crossings.js'
import {fogOrders,perform} from './orders.mjs'
import {assess,routes,courseRating,dangerAhead} from '../src/navigation.js'
import {grade} from '../src/voyages.js'
import assert from 'node:assert/strict'
import test from 'node:test'
const {ship,DEG,snapshot}=sim
test('chart coordinates are reversible at all five stations',()=>{
 for(const level of [1,2,3,4,5]){
  const p=chartPosition(level,-157,87),q=localPosition(level,p.x,p.z)
  assert.ok(Math.hypot(q.x+157,q.z-87)<.000001)
 }
})
test('no helm drifts to a pier, an early port correction puts the entire hull under the old span',()=>{
 for(const pressed of [0,.5,.9,1.2,1.4,2]){
  const s=perform(ship(2),pressed?[[0,'ArrowLeft',pressed],[16,'Space']]:[],105,sim)
  if(!pressed){assert.equal(s.reason,'Bridge pier');assert.equal(s.status,'crash')}
  else{
    assert.equal(s.status,'playing');assert.ok(Math.abs(s.crossingX)<173)
    assert.ok(s.z< -110);assert.equal(s.stars,0)
    assert.equal(s.course.crossings[2].name,'East Span')
  }
 }
 assert.ok(fogDensity(36)>fogDensity(0)*3)
})
test('the outbound arrow run rounds Treasure Island, ends facing the Gate and stays within the buoys',()=>{
 const s=perform(ship(2),fogOrders,315,sim),a=snapshot(s)
 assert.equal(s.status,'won');assert.equal(s.stars,3);assert.equal(s.scrapes,0)
 assert.ok(s.t>180&&s.t<300);assert.equal(a.route.crossings.length,routes[2].points.length-1)
 assert.ok(a.route.outside===0&&a.route.headingError<4&&a.route.rms<.21)
 assert.ok(a.heading>279&&a.heading<287&&s.x< -900)
 assert.equal(a.route.unsafe,false)
 assert.equal(s.corrections,5)
})
test('a poor exit angle in the middle of the navigable span cannot earn three stars even after recovery',()=>{
 for(const sign of [-1,1]){
  const s=ship(2)
  const b=routes[2].points[3]
  Object.assign(s,{x:b.x,z:b.z-.01,yaw:(b.bearing+24*sign)*DEG})
  s.course.next=3
  assess(s,b.x,b.z+.01)
  assert.equal(s.course.crossings[0].wrong,false)
  assert.ok(s.course.maxAngle>23)
  assert.equal(courseRating(s),1)
  assert.equal(s.status,'playing')
  s.yaw=b.bearing*DEG
  assert.equal(grade(s),1)
 }
})
test('passing the wrong side of an outbound buoy counts, in both directions',()=>{
 for(const m of routes[2].buoys.filter(m=>m.station===4)){
  const s=ship(2),p=routes[2].points[m.station]
  const x=m.x+p.dx*m.side*1.2,z=m.z+p.dz*m.side*1.2
  Object.assign(s,{x:x+.03*p.dz,z:z-.03*p.dx,yaw:p.bearing*DEG})
  s.course.next=m.station
  assess(s,x,z)
  assert.ok(s.offCourse&&s.course.crossings[0].wrong)
  assert.equal(s.course.remarks[0].message,'Wrong side of buoy '+m.number)
  assert.equal(courseRating(s),1)
 }
})
test('continuing straight after the East Span misses the Gate leg, and a bad port turn aims for land',()=>{
 const s=perform(ship(2),fogOrders.slice(0,3),378,sim)
 assert.equal(s.status,'missed');assert.equal(s.stars,0)
 assert.equal(s.course.crossings[2].wrong,false)
 assert.equal(s.course.crossings.at(-1).wrong,true)
 // Preserve the geographic test point after fitting the HAER centreline.
 const p=localPosition(2,1566.076,-10540.91)
 assert.ok(dangerAhead({...ship(2),...p,yaw:-23.684*DEG,u:6.45}))
 const over=perform(ship(2),[[0,'ArrowLeft',1],[14,'Space'],[73,'ArrowUp'],[163,'ArrowLeft',2],[189,'Space']],275,sim)
 assert.equal(over.reason,'Aground')
 assert.equal(over.status,'crash');assert.equal(over.course.unsafe,true)
})

test('unlit silhouettes disappear into the night bank before the approach buoys, then a gap opens near the pier',()=>{
 const contrast=(t,range)=>Math.exp(-range*fogDensity(t))
 assert.ok(contrast(0,475)>.39)
 for(let t=30;t<=165;t+=.25)assert.ok(contrast(t,765)<.05)
 assert.ok(contrast(36,350)<.05)
 assert.ok(contrast(70,165)>.41)
 assert.ok(contrast(244,490)>.2)
})

test('camera seeks aboard the fog passage land on the same moving ship as the arrow run',async()=>{
 const {seek}=await import('../src/seek.js')
 for(const time of [19,48,60.5,71.25,192,257]){
  const s=seek(ship(2),{time,passage:'fog'}),a=perform(ship(2),fogOrders,time,sim)
  assert.deepEqual([s.t,s.x,s.z,s.yaw,s.rudder,s.corrections],[a.t,a.x,a.z,a.yaw,a.rudder,a.corrections])
  assert.equal(s.events.length,0)
 }
})
test('the outbound channel fits outside the finger piers, including the port edge between marks',async()=>{
 const {onLine}=await import('../src/navigation.js')
 const {shore,edgeDistance}=await import('../src/chart.js')
 const r=routes[2]
 for(let d=r.points[3].length;d<=r.points[7].length;d+=1.65){
  const {x,z,width}=onLine(2,d)
  const p=chartPosition(2,x,z)
  const gap=-edgeDistance(shore.treasure,p.x,p.z)
  assert.ok(gap>width+26,d+' m along, clearance beyond buoy line '+(gap-width))
 }
})
test('a crab that clears the piers receives credit, and the same heading with no tidal set runs ashore',()=>{
 let found=false
 for(let i=98;i<137&&!found;i+=3){
  const s=perform(ship(2),fogOrders,i,sim)
  if(dangerAhead(s)&&!dangerAhead(s,sim.flow)&&!s.course.unsafe)found=true
 }
 assert.ok(found)
 const late=perform(ship(2),fogOrders.map(([t,k,d],i)=>[i===1?t+2:t,k,d]),180,sim)
 assert.equal(late.status,'crash')
 assert.equal(late.reason,'Aground')
 assert.ok(late.course.unsafe)
})
test('recovering after using the side span still limits a completed passage to one star',async()=>{
 const {outsideOrders}=await import('./orders.mjs')
 const s=perform(ship(2),outsideOrders,317,sim)
 assert.ok(s.sideSpan&&s.offCourse)
 assert.ok(s.crossingX>213.36)
 assert.equal(s.status,'won')
 assert.equal(s.course.crossings.length,8)
 assert.equal(s.stars,1)
})
