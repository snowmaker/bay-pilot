import {ship,step,bell,helm} from '../src/sim.js'
import {pilotLine,hint,forecast} from '../src/mentor.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('asking for advice forecasts the set without altering vessel motion',()=>{
 for(let level=1;level<=5;level++){
  const s=ship(level)
  const before=[s.x,s.z,s.v,s.yaw,s.u,s.r,s.bell,s.wheel,s.t,s.history.length]
  assert.ok(!s.hinted&&s.events.length===0)
  const line=pilotLine(s)
  assert.ok(line.length<115)
  hint(s)
  assert.ok(s.hinted)
  assert.equal(s.hint,line)
  assert.deepEqual(s.events,['hint'])
  assert.deepEqual([s.x,s.z,s.v,s.yaw,s.u,s.r,s.bell,s.wheel,s.t,s.history.length],before)
 }
})
test('forecast distinguishes coasting, swinging, a safe early correction and a late tide',()=>{
 let s=ship(1);s.u=.5;s.shaft=0;s.bell=0
 assert.match(pilotLine(s),/ahead/i)
 s=ship(1)
 for(let i=0;i<420;i++)step(s,i<95?1:0)
 assert.match(pilotLine(s),/midships|meet|ease|steady|opposite/i)
 const projected=forecast(s,true)
 assert.ok(projected.x>280)
 s=ship(2);assert.ok(forecast(s,true).x>165)
 for(let i=0;i<960;i++)step(s,i<72?-1:0)
 helm(s,0)
 assert.ok(Math.abs(forecast(s,true).x)<45)
 s=ship(5)
 assert.match(pilotLine(s),/half ahead/i)
 bell(s,2);assert.match(pilotLine(s),/early/i)
})
