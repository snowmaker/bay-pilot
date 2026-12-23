import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {handShadow} from '../src/dial-light.js'
import {DEG,helm,ship,step} from '../src/sim.js'

function instrument(lever){
 const dial=new T.Mesh(new T.CircleGeometry(.25),new T.MeshBasicNodeMaterial())
 const update=handShadow(dial,lever)
 assert.ok(dial.material.outputNode.isNode)
 return update
}

test('the telegraph shadow points down the yoke at all nine orders, including reverse',()=>{
 const update=instrument(true)
 for(let i=-4;i<=4;i++){
  const d=-30*i*DEG
  const radius=update(d)
  const handle=new T.Vector3(0,.343,0).applyAxisAngle(new T.Vector3(0,0,1),d).normalize()
  assert.ok(Math.hypot(handle.x-radius.x,handle.y-radius.y)<1e-7)
  assert.ok(Math.abs(radius.length()-1)<1e-7)
 }
})

test('the physical rudder and its shadow keep moving when the red wheel marker is centered',()=>{
 const update=instrument(false),s=ship(1)
 for(let i=0;i<96;i++)step(s,-1)
 helm(s,0)
 assert.ok(s.rudder<0&&s.wheel===0)
 const left=update(-s.rudder*2.12*DEG).clone()
 for(let i=0;i<16;i++)step(s,0)
 const easing=update(-s.rudder*2.12*DEG)
 assert.ok(left.x<easing.x&&easing.x<0)
 for(let i=0;i<200;i++)step(s,0)
 assert.equal(s.rudder,0)
 assert.ok(update(-s.rudder*2.12*DEG).distanceTo(new T.Vector2(0,1))<1e-6)
})
