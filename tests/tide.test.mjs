import {step,ship,snapshot,bell} from '../src/sim.js'
import {gap,margin,slack,tide,cargoZ,apexX,deckX,deckY,scale,topY} from '../src/tide.js'
import * as T from 'three/webgpu'
import {readModel} from './model-load.mjs'
import {portainers,swing} from '../src/cranes.js'
import {poses,pivotX,pivotY,reach,tip} from '../src/portainer.js'
import test from 'node:test'
import assert from 'node:assert/strict'
test('every deployed gantry fits its measured cap on the compressed model',async()=>{
 const {figure}=await readModel('portainer')
 const root=new T.Group()
 const targets=cargoZ.map(z=>[deckX,deckY,z,'Shipping',0,scale])
 const lod=portainers(root,{portainer:{scene:figure},hoist:new T.Texture()},{mode:'high'},targets)
 const p=new T.Vector3(),matrix=new T.Matrix4(),meshes={}
 root.traverse(m=>{if(m.isInstancedMesh)meshes[m.name]=m})
 assert.ok(meshes.ShippingLines&&meshes.Lock&&meshes.Jib&&!meshes.LowCar&&!meshes.WorkingLines)
 for(const [i,z] of cargoZ.entries()){
  const cap=new T.Box3()
  let highest=-Infinity
  for(const m of Object.values(meshes)){
   assert.equal(m.count,4)
   m.getMatrixAt(i,matrix)
   const a=m.geometry.attributes.position
   for(let j=0;j<a.count;j++){
    p.fromBufferAttribute(a,j).applyMatrix4(matrix)
    highest=Math.max(highest,p.y)
    if(p.y>topY-.01)cap.expandByPoint(p)
   }
  }
  assert.ok(Math.abs(highest-topY)<.001,'Cap height '+highest+' vs '+topY)
  assert.ok(Math.abs(cap.min.z-(z-4.25*scale))<.002)
  assert.ok(Math.abs(cap.max.z-(z+4.25*scale))<.002)
  assert.ok(Math.abs(cap.min.x-(apexX-1.47*scale))<.004)
  assert.ok(Math.abs(cap.max.x-(apexX+1.47*scale))<.004)
 }
 // Calling the LOD function twice must bring back the close range instancing.
 const camera=new T.PerspectiveCamera(58,16/9,.1,10000)
 lod(p.set(0,0,543),camera)
 assert.ok(!meshes.RunningGear.visible&&meshes.Jib.visible)
 lod(p.set(7,13,cargoZ[0]),camera)
 assert.ok(meshes.RunningGear.visible&&meshes.RunningGear.count===4)
})
test('lifting, sailing and working booms all pivot at the heel of the fixed girder',()=>{
 const heel=new T.Vector3(pivotX,pivotY,0)
 for(const [name,angle] of Object.entries(poses)){
  const matrix=swing(name)
  assert.ok(heel.distanceTo(heel.clone().applyMatrix4(matrix))<1e-6)
  const nose=new T.Vector3(...tip(0,reach,2,3)).applyMatrix4(matrix)
  assert.ok(nose.distanceTo(new T.Vector3(...tip(angle,reach,2,3)))<1e-6)
 }
})
test('all four cranes must fit, even at the end of the window',()=>{
 for(let [time,by,expected,count] of [[0,2,'Too early',0],[0,0,'Too late',0],[40,1,'Too late',3],[62,2,'Too late',2],[0,1,'clear',4],[13,1,'clear',4],[32,1,'clear',4],[21,2,'clear',4]]){
  const s=ship(5)
  let eta,entry,exit
  while(s.t<150&&s.status==='playing'){
   if(s.t===time){bell(s,by);eta=snapshot(s).clearance}
   step(s)
   if(!entry&&s.minClearance!==null)entry=s.t
   if(!exit&&s.cleared===4)exit=s.t
  }
  assert.ok(Math.abs(entry-eta.start)<.17,'ETA '+eta.start+' vs '+entry)
  assert.equal(s.cleared,count)
  if(expected==='clear'){
   assert.equal(s.status,'playing');assert.equal(s.stars,0)
   assert.ok(s.course.next>3&&!s.course.done)
   assert.ok(s.minClearance>0&&s.minClearance<=margin+.02)
   assert.ok(Math.abs(exit-eta.end)<.17,'ETA '+eta.end+' vs '+exit)
  }else{
   assert.equal(s.status,'crash')
   assert.equal(s.reason,expected)
   assert.equal(s.impact.crane,count+1)
  }
 }
})

test('head camera sees the bridge overhead and keeps the steel cap in view',async()=>{
 const {topCamera}=await import('../src/overhead.js')
 const camera=new T.PerspectiveCamera(108,1.6,.058,20100)
 const root=new T.Group()
 for(const heading of [0,-.104,.26]){
  root.rotation.y=-heading
  root.position.set(-4.376,1.32,123)
  for(const [i,z] of cargoZ.entries()){
   topCamera(camera,{root},i)
   const up=camera.getWorldDirection(new T.Vector3())
   assert.ok(up.y>.999999)
   const edge=root.localToWorld(new T.Vector3(apexX,topY,z+3.5)).project(camera)
   assert.ok(edge.x>.41&&edge.x<.81&&Math.abs(edge.y)<.98)
  }
 }
})
