import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as sim from '../src/sim.js'
import {tugOrder,coast,docking} from '../src/basin.js'
import {towPrompt} from '../src/tow-controls.js'
import {routes,courseRating} from '../src/navigation.js'
import {basinOrders,perform} from './orders.mjs'

test('three inbound pairs, stopped turn mark, half turn and striped berth in order',()=>{
 const s=sim.ship(4)
 assert.equal(s.bell,2)
 assert.deepEqual(routes[4].buoys.map(m=>m.number),[1,2,3,4,5,6])
 assert.ok(sim.calm(s))
 perform(s,basinOrders,321,{...sim,tugOrder})
 const a=sim.snapshot(s)
 assert.equal(s.status,'won')
 assert.ok(a.route.finished&&a.docking.alongside&&s.tied>=2)
 assert.ok(a.t>180&&a.t<300)
 assert.ok(a.route.rms<.11)
 assert.equal(a.route.crossings.length,5)
 assert.ok(a.route.crossings[3].t>135&&a.route.crossings[3].t<145)
 assert.ok(a.route.crossings[4].t>243)
 assert.equal(s.scrapes,0)
 assert.equal(s.corrections,10)
 assert.equal(s.stars,3)
})

test('the easy approach alone earns no points and failure to reduce speed hits the far wharf',()=>{
 const s=sim.ship(4)
 perform(s,[],180,sim)
 assert.equal(s.course.next,4)
 assert.equal(s.status,'crash')
 assert.equal(s.reason,'North wharf')
 assert.equal(s.stars,0)
 assert.equal(courseRating(s),1)
 const tide=sim.ship(4)
 tide.x=-147;tide.z=544
 sim.step(tide)
 assert.equal(tide.reason,'Aground')
 assert.equal(tide.status,'crash')
})

test('checking headway takes sustained tug effort and still leaves more than 75 metres of coasting',()=>{
 const s=sim.ship(4)
 perform(s,basinOrders,108.5,{...sim,tugOrder})
 const distance=coast(s),at=s.z
 assert.ok(distance>75)
 sim.bell(s,-1)
 for(let i=0;i<30*60;i++)sim.step(s)
 assert.ok(s.u>.17&&s.u<.27)
 assert.ok(s.z<15)
 assert.ok(Math.abs(distance-(at-s.z+coast(s)))<2)
 assert.equal(s.course.next,4)
})

test('responding to the approach plaques leaves room to turn after a range of human reaction times',()=>{
 for(const reaction of [.23,.68,.92,1.5,2.3,3.2]){
  const s=sim.ship(4)
  let key=0,due=0
  while(s.t<190&&s.status==='playing'&&s.course.next<5){
   if(s.t>=due&&key){
    sim.bell(s,key)
    key=0
   }
   if(!key&&s.ticks%6===0){
    const text=towPrompt(s,sim.snapshot(s),false)
    key=text.includes('↓')?-1:text.includes('↑')?1:0
    if(key)due=s.t+reaction
   }
   sim.step(s)
  }
  assert.equal(s.course.next,5)
  assert.ok(Math.abs(s.z)<17&&Math.abs(s.u)<.18)
  assert.equal(s.bell,0)
  assert.equal(courseRating(s),3)
  assert.equal(s.corrections,2)
  assert.ok(!docking(s).approach&&towPrompt(s,sim.snapshot(s),false).includes('chase view'))
  const shift=s.t-145+.67
  const turning=basinOrders.slice(2).map(([t,...args])=>[t+shift,...args])
  perform(s,turning,310,{...sim,tugOrder})
  assert.equal(s.status,'won',reaction+' '+s.z)
  assert.equal(s.stars,3)
 }
})

import {quayFrame,edges} from '../src/terminal.js'
test('each angled pile face shares the chart and collision plane with its artwork',()=>{
 for(const side of [0,1])for(const [i,q] of edges[side].entries()){
  const f=quayFrame((side?8:3)+i)
  for(const t of [0,.37,1]){
   const [x,,z]=f.at(-13,0,t*f.l)
   assert.ok(Math.abs((x-q.x-q.w*(z-q.z))*q.nx-13)<1e-5)
  }
 }
 // Contact with a pile face while still well off the DEM waterline.
 const s=sim.ship(4)
 s.x=148;s.z=463;s.bell=0;s.u=0;s.v=1.1
 sim.step(s)
 assert.equal(s.status,'playing')
 assert.equal(s.scrapes,1)
 assert.equal(s.dents[0].object,'Alameda wharf')
 const t=sim.ship(4)
 t.x=148;t.z=463;t.v=4.1
 sim.step(t)
 assert.equal(t.status,'crash')
 assert.equal(t.reason,'Alameda wharf')
})
