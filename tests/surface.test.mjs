import test from 'node:test'
import assert from 'node:assert/strict'
import {waterPoint} from '../src/waves.js'
import {routes} from '../src/navigation.js'
test('the reference trough and crest stay in phase at the original Gate mooring',()=>{
 // The surveyed point stays fixed even when we reposition teaching marks.
 // A wave crest at one coordinate may be a trough a few metres away.
 const x=214.62693,z=1057.97293
 const at=t=>waterPoint(x,z,t,1,10)
 const a=at(4.19)
 assert.ok(a.y<-.91&&a.y>-.98&&Math.abs(a.z-z)>.25)
 assert.ok(at(83.8).y>.26)
})
for(const {number,x,z} of routes[1].buoys.filter(p=>p.station===1))
test('bell buoy '+number+' follows the Gate swell and orbits its actual mooring',()=>{
 const at=t=>waterPoint(x,z,t,1,10)
 let previous=at(0),crest=-Infinity,trough=Infinity,orbit=0
 for(let i=1;i<120*60;i++){
  const p=at(i/60)
  crest=Math.max(crest,p.y)
  trough=Math.min(trough,p.y)
  orbit=Math.max(orbit,Math.abs(p.z-z))
  assert.ok(Math.hypot(p.x-previous.x,p.y-previous.y,p.z-previous.z)<.083)
  assert.ok(Math.abs(p.pitch)<.38&&Math.abs(p.roll)<.38)
  previous=p
 }
 assert.ok(crest>1&&trough< -1&&orbit>.75)
})
test('the outer swell loses energy inside the Bay without an abrupt boundary',()=>{
 for(const fine of [true,false]){
  let d=0,q=0
  for(let n=0;n<151;n++){
   const w=z=>waterPoint(50,z,n*.7,1,47,fine)
   for(const z of [-267,1016])assert.ok(Math.abs(w(z-.001).y-w(z+.001).y)<.001)
   d+=w(1200).y**2
   q+=w(-1100).y**2
   const far=waterPoint(50,1180,n,1,4000,fine)
   assert.equal(far.y,0)
  }
  assert.ok(d>q*5)
 }
})

import {mould} from '../src/lines.js'
import {entry} from '../src/waves.js'

// Exercise the same coefficients as the vertex and foam shaders with
// ordinary numbers. At her design speed, allow the roll and sharpest puff.
test('the bow wave follows the flare on both sides of the stem without cutting through the shell',()=>{
 for(let i=0;i<=350;i++){
  const at=i/10,z=at-103.46
  const u=Math.min(1,(at+1)/20)
  const upright=2.715*Math.exp(-.044*at)+Math.exp(-.012*at)*u*u*(3-2*u)
  for(const side of [-1,1]){
   const shell=side*mould(z,upright,side)[0],radius=-entry(0,at)
   const gap=radius-shell
   assert.ok(gap>.201&&gap<2.12,'station '+at+' m, gap '+gap+' m')
   assert.ok(Math.abs(entry(radius,at))<1e-6)
  }
  const rate=(entry(0,at-.001)-entry(0,at+.001))/.002
  assert.ok(rate>.32&&rate<.64)
 }
})

import {spanEdges} from '../src/wires.js'
import {side,anchor,road} from '../src/gate-spec.js'
test('projected chord edges follow the 43 actual panels and stop at their anchorage',()=>{
 const span=spanEdges(),g=span.geometry
 const p=g.getAttribute('position')
 assert.equal(p.count,259*8)
 for(let n=0;n<4;n++){
  const start=n*518
  assert.ok(Math.abs(p.getX(start)+anchor)<.001)
  assert.ok(Math.abs(p.getX(start+516)-anchor)<.001)
  for(let j=start;j<start+518;j+=2){
   const x=p.getX(j)
   assert.equal(p.getX(j+1),x)
   assert.ok(Math.abs(p.getY(j)-road(x)+(n%2?8.221:.719))<.001)
   assert.ok(Math.abs(p.getZ(j)-side*(n>=2?1:-1))<.001)
  }
 }
 assert.equal(g.index.count,4*258*6)
})
