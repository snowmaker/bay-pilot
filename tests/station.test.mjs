import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {posts} from '../src/helm-layout.js'
import {eye,aim} from '../src/wing.js'
import {inFace} from '../src/inputs.js'
import {DEG} from '../src/sim.js'
import {view} from '../src/cameras.js'
const rig=(key)=>{
 const {c,tilt,yaw}=posts[key]
 const g=new T.Object3D()
 g.position.fromArray(c)
 g.rotation.set(tilt,yaw,0,'YXZ')
 g.updateMatrixWorld(true)
 return g
}
function watch(w,h){
 globalThis.innerWidth=w
 globalThis.innerHeight=h
 const camera=new T.PerspectiveCamera(58,w/h,.22,20500)
 view(camera,new T.Vector3(...eye),new T.Vector3(...aim))
 return camera
}
test('The desk camera sees all the scales and leaves room to click midships',()=>{
 for(const [w,h] of [[1280,720],[1920,1080],[1280,800],[1024,768],[1280,544],[848,470]]){
  const camera=watch(w,h)
  for(const [name,{r}] of Object.entries(posts)){
   const g=rig(name)
   for(let i=0;i<360;i+=5){
    const t=i*DEG,extent=name==='wheel'?.044:r
    const p=g.localToWorld(new T.Vector3(extent*Math.sin(t),extent*Math.cos(t),.005)).project(camera)
    assert.ok(Math.abs(p.x)<1&&p.y<1&&p.y>-1,name+' outside '+w+'x'+h)
    const y=(1-p.y)*h*.5
    assert.ok(y<h-32,name+' behind key rail at '+w+'x'+h)
   }
  }
 }
})
test('The moving order handle points into all nine live sectors',()=>{
 const camera=watch(1280,720)
 const p=rig('engine'),wheel=rig('wheel'),arm=.343
 for(let slot=-4;slot<=4;slot++){
  const a=slot*30*DEG
  const clip=p.localToWorld(new T.Vector3(arm*Math.sin(a),arm*Math.cos(a),.13)).project(camera)
  const pointer={clientX:(clip.x+1)*640,clientY:(1-clip.y)*360}
  assert.ok(Math.abs(clip.x)<1&&pointer.clientY<688,slot+' handle clipped')
  assert.ok(inFace(camera,pointer,wheel).r>=.56)
  const hit=inFace(camera,pointer,p)
  assert.equal(Math.round(hit.angle/(30*DEG)),slot)
  assert.ok(hit.r<.445)
 }
})

test('the fog watch can read the head-up tube and range drum above the key rail',async()=>{
 const {position,attitude,dial}=await import('../src/windscreen.js')
 const {radarRange}=await import('../src/scope.js')
 const dish=new T.Object3D()
 dish.position.fromArray(position);dish.rotation.set(...attitude)
 dish.updateMatrixWorld(true)
 for(const [width,height] of [[1280,720],[1920,1080],[1440,900],[1024,768],[1280,544],[848,470]]){
  const cam=watch(width,height)
  const check=(x,y,z)=>{
   const p=dish.localToWorld(new T.Vector3(x,y,z)).project(cam)
   assert.ok(Math.abs(p.x)<.998&&p.y<1,[width,height,x,y,'case outside'])
   const free=(1+p.y)*.5*height
   assert.ok(free>32,'range drum behind controls at '+[width,height,x,y,free])
  }
  for(let i=0;i<360;i+=5)check(dial*Math.cos(i*DEG),dial*Math.sin(i*DEG),.035)
  for(const side of [-1,1])check(side*.098,-.316,.035)
 }
 assert.deepEqual([1295,740,210,-106,-610,-1492,-3450].map(z=>radarRange({z})/4),[400,250,125,125,250,400,400])
})
