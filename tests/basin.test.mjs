import {stopped} from './orders.mjs'
import {ship,step,calm,motion,DEG,snapshot} from '../src/sim.js'
import {tugOrder,docking} from '../src/basin.js'
import test from 'node:test'
import assert from 'node:assert/strict'
function run(s,secs){for(let j=0;j<secs*60&&s.status==='playing';j++)step(s)}
test('equal forces translate, differential forces turn, only in the basin',()=>{
 for(const dir of [-1,1]){
  const a=stopped(ship),b=stopped(ship),c=ship(1)
  for(let s of [a,b,c]){tugOrder(s,0,dir);tugOrder(s,1,s===b?-dir:dir);run(s,7)}
  assert.ok(Math.abs(a.x+5)>4&&a.r===0)
  assert.ok(Math.abs(b.x+5)<.5&&b.r*dir>.005)
  assert.equal(c.r,0);assert.equal(c.tugs,undefined)
  assert.equal(calm(a),false)
 }
})
test('both swings and a spread of release angles lead to a clean landing',()=>{
 for(const dir of [-1,1])for(const target of [152,155,157,160,163]){
  const s=stopped(ship)
  const pair=(a,b)=>{tugOrder(s,0,a);tugOrder(s,1,b)}
  function until(check){while(s.t<170&&s.status==='playing'&&check(docking(s)))step(s)}
  pair(dir,-dir);until(d=>d.angle<target)
  pair(0,0);until(d=>Math.abs(d.rate)>.57)
  pair(-1,-1);until(d=>d.gap>22)
  pair(0,0);until(()=>true)
  assert.equal(s.status,'won');assert.equal(s.stars,3)
  assert.equal(s.corrections,8)
  assert.equal(s.events.filter(v=>v==='release').length,4)
  assert.ok(s.t>90&&s.t<125);assert.ok(docking(s).alongside)
 }
})
test('staggering the releases by hand at partial power still leaves room to coast',()=>{
 for(const fraction of [1,.8,.6])for(const gap of [.30,.84,1.42,2.30]){
  const s=stopped(ship)
  const pair=(a,b)=>{tugOrder(s,0,a);run(s,gap);tugOrder(s,1,b)}
  const until=cond=>{while(s.status==='playing'&&cond(docking(s))&&s.t<200)step(s)}
  pair(fraction,-fraction);until(d=>d.remaining>3.5);run(s,.4)
  pair(0,0);until(d=>d.rate>.44);run(s,.72)
  pair(-fraction,-fraction);until(d=>d.gap>Math.max(9,4+d.drift));run(s,.4)
  pair(0,0);run(s,23)
  assert.equal(s.status,'won');assert.equal(s.scrapes,0)
 }
})
