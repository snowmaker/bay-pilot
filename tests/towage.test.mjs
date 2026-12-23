import {test} from 'node:test'
import assert from 'node:assert/strict'
import {towPosition} from '../src/towage.js'
import {mould} from '../src/lines.js'
import {tugOrder} from '../src/basin.js'
import * as sim from '../src/sim.js'
import {basinOrders,perform} from './orders.mjs'

const run=observe=>perform(sim.ship(4),basinOrders,310,{...sim,tugOrder},observe)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
test('the escort follows ahead, swings athwartships and bears at the two tug marks',()=>{
 const stats=[0,1].map(()=>({push:0,pull:0,peak:0,gap:0}))
 const s=run(s=>{
  for(const [i,v] of stats.entries()){
   const o=towPosition(s,i)
   const yaw=o.angle+s.yaw
   if(s.t<64){
    assert.ok(Math.abs(yaw)<.07&&o.rawX>=22)
    assert.ok(Math.abs(o.aftZ)>.95)
   }
   if(s.t>145&&s.t<220)assert.ok(Math.abs(yaw-Math.PI/2)<.15)
   if(v.previous)v.peak=Math.max(v.peak,dist(o,v.previous))
   v.previous=o
   if(o.power<-.994){
    const z=-(o.arm+13.31*Math.cos(yaw))
    const x=o.rawX-13.31*Math.sin(yaw)
    const gap=Math.abs(x-mould(z,3.11,1)[0])
    assert.ok(Math.abs(z+s.tugs[i].f)<.387)
    v.gap=Math.max(v.gap,gap)
    v.push++
   }else if(o.power>.994){
    assert.ok(o.rawX>36)
    v.pull++
   }
  }
 })
 assert.equal(s.status,'won')
 assert.ok(stats[0].pull>292)
 for(const {push,peak,gap} of stats){
  assert.ok(push>217)
  assert.ok(gap<.122,'gap '+gap)
  assert.ok(peak<1.197,'largest distance per tenth '+peak)
 }
})
test('the prop wash and the replay use the tug poses from the actual run',()=>{
 const s=run()
 for(let j=0;j<s.history.length;j+=17){
  const f=s.history[j],r=sim.sample(s,f.t)
  for(let i=0;i<2;i++){
   const p=towPosition(r,i),q=towPosition(f,i)
   assert.ok(dist(p,q)<1e-6)
   assert.ok(Math.abs(p.aftX-q.aftX)<1e-6&&Math.abs(p.aftZ-q.aftZ)<1e-6)
   const attach=sim.point(r,p.arm,p.rawX)
   assert.ok(dist(p,attach)<1e-6)
  }
 }
})
