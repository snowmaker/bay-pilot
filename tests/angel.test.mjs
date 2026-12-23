import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Raycaster} from 'three/webgpu'
import {angel} from '../src/angel.js'
import {blunt,stuart,knox,parade,quarters,sheds,landing,inCamp} from '../src/angel-spec.js'
import {V} from '../src/kit.js'
import {readModel} from './model-load.mjs'
import {presets} from '../src/cameras.js'
import {shore,edgeDistance} from '../src/chart.js'

const {parts}=await readModel('angel')
const near=Object.values(parts).filter(p=>p.material.name!=='vista')
const far=Object.values(parts).filter(p=>p.material.name==='vista')
const relief=Object.values((await readModel('bay')).parts).filter(m=>{
 if(!m.name.startsWith('Bay'))return false
 m.geometry.computeBoundingBox()
 const b=m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)
 return b.min.x< -2800&&b.max.x> -5500&&b.min.z< -3080&&b.max.z> -5820
})
const ray=new Raycaster(V(0,300,0),V(0,-1,0))
function top(list,x,z){
 ray.ray.origin.set(x,300,z)
 return ray.intersectObjects(list,false)[0]?.point.y
}
test('all three Angel Island lights sit over a real foundation in both silhouettes',()=>{
 for(const [x,y,z] of [blunt,stuart,knox]){
  assert.ok(edgeDistance(shore.angel,x,z)>0)
  const h=top(near,x,z),low=top(far,x,z),land=top(relief,x,z)
  assert.ok(h>y+3.46&&h<y+5.4)
  assert.ok(low>y+3.47&&Math.abs(h-low)<.92)
  assert.ok(land<y&&land>y-8,'light '+[x,y,z]+' on '+land)
 }
})
test('the full two-storey dormitory and all twelve bungalow roofs remain in the mirror',()=>{
 assert.equal(quarters.length,12)
 for(const u of [-53,-25,2,31,47]){
  const [x,z]=inCamp(parade,u,0)
  assert.ok(top(near,x,z)>parade.y+8.85)
  assert.ok(top(far,x,z)>parade.y+8.85)
 }
 for(const [x,y,z] of [...quarters,...sheds]){
  assert.ok(edgeDistance(shore.angel,x,z)>42,'terrace above the bluff')
  const g=top(relief,x,z),h=top(near,x,z),low=top(far,x,z)
  assert.ok(g>y-2.35&&g<y+.25,'foundation '+[x,y,z]+' on '+g)
  assert.ok(h>y+3&&low>y+3&&Math.abs(h-low)<1.88)
 }
})
test('both working landing aprons join the quay and the signal lantern stands over the sound house',()=>{
 for(const [x,y,z] of [[-4040,4.52,-5758],[landing[0],landing[1],landing[2]+22.64],[-4856,3.826,-4416]]){
  for(const objects of [near,far])assert.ok(Math.abs(top(objects,x,z)-y)<.035)
  assert.ok(top(relief,x,z)<y-.29)
 }
 const x=blunt[0]+10.783,z=blunt[2]+8.327
 for(const objects of [near,far])assert.ok(Math.abs(top(objects,x,z)-16.766)<.054)
})
test('the island copses follow the shore and a sample of canopy roots is in the terrain',()=>{
 const bytes=readFileSync(new URL('../web/assets/copse.bin',import.meta.url))
 const a=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4)
 assert.ok(a.length>7000*7&&a.length%7===0)
 for(let j=0;j<a.length;j+=7){
  const [x,y,z,w,h,id,v]=a.subarray(j,j+7)
  assert.ok(x< -2900&&x> -5400&&z< -3210&&z> -5860)
  assert.ok(Number.isFinite(y)&&w>0&&w<42&&h>.56&&h<25&&v>0&&v<1.29&&id>=0&&id<16)
  if(j%(127*7)===0){
   const base=top(relief,x,z)
   assert.ok(base>=y-.08&&base<y+h*.73,'roots '+[x,y,z,h]+' on '+base)
  }
 }
})
test('a shore camera can sight each Angel Island district',()=>{
 for(const name of ['angel','rostrum','watchroom','eastgarrison','bluntlight','campwest','knoxdeep','northridge','fisherman']){
  const cams=presets.filter(p=>p.name===name)
  assert.equal(cams.length,1)
  const [{pos:[x,y,z],look:[a,,b],level}]=cams
  assert.equal(level,1)
  assert.ok(y>0&&edgeDistance(shore.angel,x,z)<0&&edgeDistance(shore.angel,a,b)>0,name)
 }
})
test('the four districts exchange their detail for one silhouette per district',async()=>{
 const {Group}=await import('three/webgpu')
 const root=new Group(),picture={mode:'high'}
 const lod=angel(root,{angel:{scene:(await readModel('angel')).figure}},picture,{value:.75})
 const items=root.children.filter(m=>m.name.startsWith('Angel Island '))
 const high=items.filter(m=>m.name.endsWith('Vista'))
 assert.equal(high.length,4)
 lod(V(...blunt))
 const watch=items.find(o=>o.name==='Angel Island BluntPlain')
 assert.ok(watch.visible)
 lod(V(-500,30,-3910))
 assert.equal(watch.visible,false)
 assert.ok(high.every(m=>m.visible&&m.layers.isEnabled(0)))
 picture.mode='low'
 lod(V(5000,22,-7100))
 assert.ok(items.every(m=>!m.visible))
})
