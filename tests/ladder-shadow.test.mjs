import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {readModel} from './model-load.mjs'
import {ladder} from '../src/ladder.js'
import {BOARDING,CLOSE} from '../src/visibility.js'
import {timberAndSteel} from '../src/sun.js'
import {hang,span,pitch,highest} from '../src/pilotage.js'
import {V} from '../src/kit.js'

const {figure}=await readModel('boarding')
const gate=new T.Group(),images=Object.fromEntries(['teak','teak-relief','topcoat','topcoat-relief'].map(k=>[k,new T.Texture()]))
const flex=ladder(gate,{...images,boarding:{scene:figure}})
const proxy=gate.getObjectByName('Rope shadow'),lines=gate.getObjectByName('Sides'),whip=gate.getObjectByName('Whipping')
timberAndSteel(gate)
test('the spotlight and the moon share one silhouette, invisible to both ordinary cameras',()=>{
 flex({t:4,load:.67,where:9})
 assert.ok(lines.receiveShadow&&whip.receiveShadow)
 assert.ok(!lines.castShadow&&!whip.castShadow)
 assert.ok(proxy.castShadow&&proxy.layers.isEnabled(BOARDING))
 assert.ok(!proxy.layers.isEnabled(0)&&!proxy.layers.isEnabled(CLOSE))
 const total=m=>m.count*m.geometry.index.count/3
 assert.equal(proxy.count,highest)
 assert.ok(total(proxy)<.04*(total(lines)+total(whip)))
 assert.ok(gate.getObjectByName('Hardwood').castShadow)
})
test('flexing lines and cast silhouettes agree on every rung at the bow and stern edges',()=>{
 const m=new T.Matrix4()
 for(let i=0;i<=60;i++){
  const t=i*.332,load=Math.sin(.022*i),where=1+i*.423
  flex({t,load,where})
  for(let j=0;j<highest;j++){
   proxy.getMatrixAt(j,m)
   for(const k of [0,1]){
    const p=hang(j+k,t,load,where)
    for(const x of [-span,span]){
     const actual=V(x,pitch*k,0).applyMatrix4(m)
     assert.ok(actual.distanceTo(p.clone().add(V(x,0,0)))<.000002)
    }
   }
  }
 }
})
test('the close shot draws just the visible coils and preserves the full silhouette off screen',()=>{
 const camera=new T.PerspectiveCamera(42,16/9,.034,20500)
 const f={t:9.5,load:.711,where:8},p=hang(8,f.t,f.load,f.where)
 for(const cs of [T.WebGLCoordinateSystem,T.WebGPUCoordinateSystem]){
  camera.coordinateSystem=cs
  camera.updateProjectionMatrix()
  camera.position.set(p.x-2.732,p.y+.7,p.z-.56)
  camera.lookAt(p)
  camera.updateMatrixWorld()
  flex(f,camera)
  assert.ok(lines.count>3&&lines.count<14)
  assert.ok(whip.count>3&&whip.count<14)
  assert.equal(proxy.count,highest)
  assert.ok(proxy.visible)
  camera.lookAt(-8,p.y,p.z)
  camera.updateMatrixWorld()
  flex(f,camera)
  assert.equal(lines.count,0)
  assert.equal(whip.count,0)
  assert.equal(proxy.count,highest)
 }
 flex(f)
 assert.equal(lines.count,highest)
 assert.equal(whip.count,highest+1)
})
