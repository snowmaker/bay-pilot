import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {uniform} from 'three/tsl'
import {ship} from '../src/sim.js'
import {seek} from '../src/seek.js'
import {entry,waterPoint} from '../src/waves.js'
import {bowProfile,pressureAt,cut,spacing,count} from '../src/bow.js'
import {spindrift} from '../src/spindrift.js'
import {mould} from '../src/lines.js'

function sample(s,t,d,side,eye,fine){
 const c=Math.cos(s.yaw),q=Math.sin(s.yaw),r=side*(-entry(0,d)-.201*Math.sin(.83*d-4.45*t))
 const x=s.x+r*c-(d-cut)*q,z=s.z+r*q+(d-cut)*c
 const radius=Math.hypot(x-eye.x,z-eye.z)
 let a=x,b=z,p={}
 for(let i=0;i<11;i++){
  waterPoint(a,b,t,s.level,radius,fine,p)
  a+=x-p.x
  b+=z-p.z
 }
 assert.ok(Math.hypot(p.x-x,p.z-z)<.00005)
 return p.y
}

test('port and starboard spray follow the orbital swell at the moving bow on both settings',()=>{
 const points=new Float32Array(count*2)
 let maximum=0,inside=0
 for(const fine of [true,false])for(const t of [0,.75,1.6,4.8,5.81,7.9,9.62,11,14,29,41,73.3,80,123,219]){
  const s=seek(ship(1),{level:1,time:t,passage:'gate'})
  const eye={x:s.x+32,z:s.z-120}
  bowProfile(points,s,t,eye,fine)
  for(const side of [-1,1])for(let i=0;i<=24;i++){
   const p=sample(s,t,i,side,eye,fine)
   maximum=Math.max(maximum,Math.abs(p))
   const j=Math.floor(i/spacing)+(side>0?count:0)
   if(i%spacing)inside=Math.max(inside,Math.abs(p-.5*(points[j]+points[j+1])))
   else assert.ok(Math.abs(p-points[j])<.008)
  }
 }
 assert.ok(maximum>.7)
 assert.ok(inside<.09,'Maximum error between spray stations '+inside)
})
test('the pressure ridge is measured from the moulded stem and clears the shell on a trough',()=>{
 assert.ok(Math.abs(mould(-109,0,1)[2]+cut)<.0001)
 for(let i=0;i<240;i++){
  const d=i/10,[base,range]=pressureAt(d)
  assert.ok(base+range<=2.72&&base-range>1.3)
  const edge=-entry(0,d)-.201
  for(const side of [-1,1]){
   const width=side*mould(d-cut,base+range,side)[0]
   assert.ok(edge>width)
  }
 }
})
test('spray is deterministic at a given instant, follows the tide and disappears astern',()=>{
 const root=new T.Group(),time=uniform(0)
 const update=spindrift(root,time,uniform(1),uniform(0),new T.Texture())
 const s=ship(1),view={x:s.x+51,z:s.z-97}
 update(s,.341,view,true)
 const m=root.getObjectByName('Bow spray')
 assert.ok(m.visible)
 const g=m.geometry
 assert.ok(g.isInstancedBufferGeometry&&g.instanceCount===3362)
 assert.equal(g.getAttribute('position').count,4)
 const release=g.getAttribute('sprayLevel')
 const h=release.array.slice()
 assert.equal(h.length,g.instanceCount)
 assert.equal(m.position.y,.341)
 time.value=.43
 update(s,.341,view,true)
 assert.ok(release.array.some((a,i)=>Math.abs(a-h[i])>.02))
 time.value=0
 update(s,.341,view,true)
 assert.deepEqual(release.array,h)
 for(const speed of [0,-3.5,.77]){
  s.u=speed
  update(s,0,view,true)
  assert.equal(m.visible,false)
 }
})

import {wakeTrace} from '../src/traces.js'
import {step,STEP} from '../src/sim.js'
test('sternway preserves the screw race and fading bow water from earlier headway',()=>{
 const wake=wakeTrace(),s=ship(1)
 function has(channel){return wake.map.image.data.some((x,i)=>i%4===channel&&x>0)}
 s.u=-2.66;s.shaft=-2.27
 wake.update(s)
 assert.equal(has(3),false)
 assert.equal(has(0),true)
 const trip=ship(1)
 for(let n=0;n<Math.round(5/STEP);n++)step(trip)
 trip.u=-.82
 wake.update(trip)
 assert.equal(has(3),true)
 assert.equal(has(0),true)
})
