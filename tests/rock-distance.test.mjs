import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {readModel} from './model-load.mjs'
import {materialParts} from '../src/lading.js'
import {rockTier,rockStands} from '../src/rock-distance.js'

const {figure}=await readModel('outcrops')
const models=materialParts({scene:figure})
test('the near rock keeps the full scan across both changes of scale',()=>{
 for(let i=0;i<4;i++){
  const [near,mid,far]=['Rock','Shore','Ridge'].map(k=>models[k+i])
  assert.ok(near.geometry.index.count>mid.geometry.index.count)
  assert.ok(mid.geometry.index.count>far.geometry.index.count)
  const full=near.geometry.boundingBox.clone().applyMatrix4(near.matrixWorld)
  for(const m of [mid,far]){
   const box=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)
   assert.ok(box.min.distanceTo(full.min)<.19&&box.max.distanceTo(full.max)<.19)
  }
 }
})
test('deck motion does not flip rock silhouettes at either boundary',()=>{
 let tier=0
 for(let i=0;i<120;i++){
  tier=rockTier(90+4*Math.cos(i/10),tier)
  assert.equal(tier,0)
 }
 tier=rockTier(56,tier)
 assert.equal(tier,1)
 for(let i=0;i<120;i++)assert.equal(rockTier(38+3*Math.sin(i/6),tier),1)
 assert.equal(rockTier(29,1),2)
 assert.equal(rockTier(38,2),2)
 assert.equal(rockTier(185,2),0)
})
test('turning the camera, cutting to a distant reach and reversing the view update the active matrices',()=>{
 const root=new T.Group(),vp=new T.PerspectiveCamera(60,1.7,.22,23000)
 const rocks=[
  {id:3,basis:new T.Matrix4().makeScale(24,12,21).setPosition(0,3,-80),width:24,tone:.736},
  {id:3,basis:new T.Matrix4().makeScale(17,13,20).setPosition(0,4,76),width:20,tone:.943},
  {id:3,basis:new T.Matrix4().makeScale(8,8,12).setPosition(0,2,-1510),width:12,tone:.481}
 ]
 const adjust=rockStands(root,models,new T.MeshBasicMaterial(),rocks)
 const drawn=()=>root.children.filter(m=>m.visible&&m.count)
 const select=(sign,reach)=>{
  vp.lookAt(0,0,sign)
  vp.updateMatrixWorld()
  adjust(vp.position,false,reach,vp)
 }
 for(const cs of [T.WebGLCoordinateSystem,T.WebGPUCoordinateSystem]){
  vp.coordinateSystem=cs
  vp.updateProjectionMatrix()
  select(-1,20400)
  assert.deepEqual(drawn().map(m=>m.count),[1,1])
  assert.ok(Math.abs(drawn()[0].instanceColor.getX(0)-.736)<1e-4)
  select(-1,240)
  assert.equal(drawn().length,1)
  select(1,240)
  assert.ok(Math.abs(drawn()[0].instanceColor.getX(0)-.943)<1e-4)
  const mat=drawn()[0].instanceMatrix
  const version=mat.version
  select(1,240)
  assert.equal(mat.version,version)
  select(-1,5)
  assert.equal(drawn().length,0)
 }
})
