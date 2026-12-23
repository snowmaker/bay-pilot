import test from 'node:test'
import assert from 'node:assert/strict'
import {ship,step,integrate,helm,bell,L,DEG,STEP,RATE,motion} from '../src/sim.js'
function run(s,t,axis=0){for(let i=0;i<Math.round(t/STEP);i++)step(s,axis);return s}
test('latched wheel and rudder, late response, momentum',()=>{
 const s=ship(),initial=s.yaw
 run(s,1,-1)
 assert.ok(Math.abs(s.wheel+13)<.001 && Math.abs(s.rudder+7.5)<.001)
 run(s,1)
 assert.ok(Math.abs(s.wheel+13)<.001 && Math.abs(s.rudder+13)<.001)
 assert.ok(Math.abs(s.yaw-initial)<DEG*.25)
 run(s,8)
 const before=s.yaw
 helm(s,0);run(s,10)
 assert.ok(before-s.yaw>3*DEG && !s.rudder)
 assert.ok(Math.abs(motion(s).track-s.yaw)>.01)
})
test('3–4 length steady water turning diameter',()=>{
 const s=ship()
 helm(s,35)
 for(let i=0;i<60*220;i++)integrate(s)
 const diam=2*Math.hypot(s.u,s.v)/Math.abs(s.r)/L
 console.log('Hard over diameter',diam.toFixed(2),'L, turn rate', (s.r/DEG*RATE).toFixed(2),'deg/s')
 assert.ok(diam>=3&&diam<=4)
})
test('prop wash bites at low speed, stop coasts, astern brakes',()=>{
 const a=ship(),b=ship()
 bell(a,-3);bell(b,-7)
 run(a,15);run(b,15)
 assert.ok(a.u>4.6 && b.u<2)
 a.u=b.u=a.shaft=b.shaft=0
 bell(b,8)
 helm(a,35);helm(b,35)
 run(a,10);run(b,10)
 assert.equal(a.r,0);assert.ok(b.r>.001)
})
import {pier,sample} from '../src/sim.js'
import {grade} from '../src/voyages.js'
test('glancing, head-on and low speed pier contact',()=>{
 for(const [offset,u,type] of [[49,6.45,'playing'],[0,6.45,'crash'],[0,.7,'playing']]){
   const s=ship()
   Object.assign(s,{u,x:640-offset,z:offset?32:140,yaw:0})
   pier(s,640,0,36.3,'Pier')
   assert.equal(s.status,type)
   if(type==='playing'){
    assert.equal(s.scrapes,1);assert.ok(s.repairs>0)
    assert.equal(grade(s),2);assert.equal(s.dents.length,1)
   }else assert.ok(s.impact.speed>4)
 }
})
test('replay interpolation follows the 10 Hz trace',()=>{
 const s=ship();run(s,25)
 const a=sample(s,17.55)
 assert.ok(Math.abs(a.z-(s.history[175].z+s.history[176].z)*.5)<.001)
 assert.equal(sample(s,-4).z,1570);assert.equal(sample(s,240).z,s.z)
})
test('hints cap a clean passage at two stars and scrapes cost a star',()=>{
 const s=ship();s.hinted=true;assert.equal(grade(s),2)
 s.corrections=21;s.scrapes=1;assert.equal(grade(s),1)
})
import {calm} from '../src/sim.js'
import {tugOrder} from '../src/basin.js'
test('passage speed drops near a cliff or tower, with heavy helm and in the basin',()=>{
 const s=ship(1)
 assert.ok(calm(s))
 Object.assign(s,{x:-743,z:371})
 assert.equal(calm(s),false)
 Object.assign(s,{x:0,z:270})
 assert.equal(calm(s),false)
 Object.assign(s,{x:0,z:610,wheel:15})
 assert.equal(calm(s),false)
 assert.equal(calm(ship(4)),true)
 assert.equal(calm({...ship(4),z:405}),false)
})
test('recorded tug orders and discrete engine settings stay on the frame they occurred',()=>{
 const s=ship(4)
 bell(s,-2);run(s,.2)
 tugOrder(s,0,1);bell(s,1)
 run(s,.5)
 tugOrder(s,0,-1);bell(s,-2)
 run(s,1)
 const a=sample(s,.15),b=sample(s,.65),c=sample(s,s.t)
 assert.equal(a.tugs[0].order,0);assert.equal(a.tugs[0].power,0)
 assert.equal(b.tugs[0].order,1);assert.ok(b.tugs[0].power>0)
 assert.equal(b.bell,1);assert.equal(c.bell,-1)
 assert.equal(c.tugs[0].order,-1);assert.ok(c.tugs[0].power<0)
 assert.equal(sample(s,.05).tugs[0].f,74)
 assert.notEqual(b.tugs[0],s.tugs[0])
})
test('Shift stays at normal rate until the rudder actually catches up',()=>{
 const s=ship()
 run(s,1.29,1);helm(s,0)
 assert.equal(calm(s),false)
 run(s,.72);assert.equal(calm(s),false)
 run(s,.8);assert.equal(calm(s),true)
})
test('a clean oblique Gate crossing stays clean after midships has passed',()=>{
 const s=ship(1)
 run(s,25/60,1);run(s,32-25/60);helm(s,0);run(s,65)
 const mid=s.history.find(f=>f.z<=0)
 assert.ok(mid.x<560&&s.x>640)
 assert.equal(s.scrapes,0)
 assert.equal(s.sideSpan,false)
 assert.equal(s.status,'playing')
 assert.equal(s.offCourse,true)
 assert.ok(Math.abs(s.crossingX-mid.x)<2)
})
test('an actual detour under a side span can finish with one star',()=>{
 const s=ship(2)
 run(s,10/60,1);run(s,14-10/60);helm(s,0);run(s,71)
 bell(s,1);run(s,4);run(s,2,-1);run(s,8);helm(s,0)
 run(s,89);run(s,2.4,-1);run(s,13.6);helm(s,0);run(s,121)
 assert.equal(s.status,'won')
 assert.ok(s.crossingX>210)
 assert.equal(s.offCourse,true)
 assert.equal(s.stars,1)
})
