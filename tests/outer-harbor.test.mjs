import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {assess,routes,courseRating} from '../src/navigation.js'
import {tide} from '../src/tide.js'
import {marks} from '../src/buoys.js'
import {waterPoint} from '../src/waves.js'
import * as sim from '../src/sim.js'
import {craneOrders,perform} from './orders.mjs'
import {readModel} from './model-load.mjs'
import {pilotLine} from '../src/mentor.js'
const passage=(seconds=338,orders=craneOrders)=>perform(sim.ship(5),orders,seconds,sim)
test('low slack is only the first obstacle, then a port bend and a starboard approach',()=>{
 const s=passage(86.91)
 assert.equal(sim.calm(s),false)
 assert.ok(s.cleared===4&&s.stars===0&&!s.course.done)
 assert.equal(s.status,'playing')
 assert.equal(s.course.next,4)
 assert.ok(s.minClearance>.09&&s.minClearance<.134)
 assert.equal(sim.snapshot(s).clearance.late,false)
 assert.match(pilotLine(s),/port|stern/i)
 assert.equal(sim.calm(passage(209)),true)
 assert.equal(sim.calm(passage(228)),false)
 const end=passage(),a=sim.snapshot(end)
 assert.ok(a.t>286&&a.t<300)
 assert.equal(a.status,'won')
 assert.equal(a.stars,3)
 assert.equal(a.corrections,5)
 assert.equal(a.route.crossings.length,10)
 assert.equal(a.route.remarks.length,0)
 assert.ok(a.route.finished&&a.route.headingError<1&&a.route.rms<.095)
 assert.ok(Math.abs(a.heading-75)<2)
 assert.ok(a.route.maximum<44&&a.route.outside===0)
 assert.equal(a.scrapes,0)
})
test('an on-time ship can still miss the last pair or ground on the mole',()=>{
 const straight=passage(204,craneOrders.slice(0,1))
 assert.equal(straight.cleared,4)
 assert.equal(straight.status,'playing')
 assert.equal(courseRating(straight),1)
 const miss=passage(320,craneOrders.slice(0,3))
 assert.ok(miss.offCourse&&miss.stars<=1)
 assert.match(miss.course.remarks[0].message,/buoy 17/)
 const late=passage(317,[[8,'ArrowUp'],[86,'ArrowLeft',2],[107,'Space']])
 assert.equal(late.reason,'Aground')
 assert.equal(late.status,'crash')
 assert.equal(late.stars,0)
 assert.ok(late.minClearance>0)
})
test('a bad west-span heading persists on the chart after she steadies up',()=>{
 const p=routes[5].points[3]
 for(const side of [-1,1]){
  const s=passage(68)
  Object.assign(s,{x:p.x,z:p.z-.001,yaw:(p.bearing+side*20)*sim.DEG})
  assess(s,p.x,p.z+.001)
  s.yaw=p.bearing*sim.DEG
  assert.ok(s.course.unsafe)
  assert.equal(courseRating(s),1)
  assert.match(s.course.remarks[0].message,/West Span/)
 }
})
test('the 18 three-dimensional daymarks float on the crane tide and use consecutive number panels',async()=>{
 const {figure}=await readModel('beacons')
 const root=new T.Group(),cam=new T.PerspectiveCamera(54,1,.05,12000)
 const fairway=marks(root,{beacons:{scene:figure},daymarks:new T.Texture()},{mode:'high',reflections:true})
 const route=routes[5]
 const s=sim.ship(5)
 fairway(s,0)
 const markers=root.children[0].children
 assert.equal(markers.length,18)
 for(const [i,b] of route.buoys.entries()){
  assert.equal(b.number,i+1)
  const body=markers[i]
  assert.ok(body.getObjectByName(b.red?'Starboard':'Port'))
  const st=body.getObjectByName('Number'+i).geometry.attributes.uv
  const bound=(x,a)=>x>=a-1&&x<=a+1
  for(let j=0;j<st.count;j++){
   assert.ok(bound((st.getX(j)*1024-256*(i%4))/128,1))
   assert.ok(bound((st.getY(j)*1024-116*Math.floor(i/4))/58,1))
  }
  cam.position.set(b.x,24,b.z)
  for(const t of [0,82,199]){
   s.t=t
   body.position.set(b.x,0,b.z)
   fairway(s,t);fairway.lod(cam,s,t)
   const q={}
   waterPoint(b.x,b.z,t,5,24,true,q)
   assert.ok(Math.abs(body.position.y-(tide(t)+q.y-.046))<.0001)
  }
 }
})
test('with surveyed W5/W6 marks the old southward track grounds and every new buoy is afloat',async()=>{
 const {chartPosition}=await import('../src/crossings.js')
 const {shore,edgeDistance}=await import('../src/chart.js')
 const south=passage(321,craneOrders.map(([t,...rest])=>[t===114.35?113:t,...rest]))
 assert.equal(south.cleared,4)
 assert.equal(south.reason,'Aground')
 assert.equal(south.status,'crash')
 for(const b of routes[5].buoys){
  const p=chartPosition(5,b.x,b.z)
  for(const shape of [shore.oakland,shore.treasure,shore.city,shore.alameda])
   assert.ok(edgeDistance(shape,p.x,p.z)<-75,'buoy '+b.number)
 }
})
