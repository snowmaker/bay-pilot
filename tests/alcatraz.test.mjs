import {test} from 'node:test'
import assert from 'node:assert/strict'
import {onRock,fromRock,towerHeight,towerFoot,waterTank,raisedTank,dockCorners,cellPlan,cellFloor} from '../src/rock-spec.js'
import {shore,edgeDistance} from '../src/chart.js'
import {presets} from '../src/cameras.js'
import {readModel,skinRange} from './model-load.mjs'
import {V} from '../src/kit.js'
import {Raycaster} from 'three/webgpu'

const {parts}=await readModel('alcatraz')
const distance=(u,v)=>edgeDistance(shore.alcatraz,...onRock(u,v))
const hit=(p,dir,names)=>{
 const ray=new Raycaster(V(...p),V(...dir))
 return ray.intersectObjects(names.map(k=>parts[k]),false)[0]
}

test('the chart follows the stepped Alcatraz landing and leaves water in the slip',()=>{
 for(const p of dockCorners){
  const q=fromRock(...onRock(...p))
  assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])<1e-9)
 }
 for(const [u,v] of [[105,-109],[21,-93],[78,-90],[-197,-83],[10,124]]){
  assert.ok(distance(u,v)<-1.8)
  assert.equal(hit([u,14,v],[0,-1,0],['LandingStone']),undefined)
 }
 for(const [u,v] of [[79,-96],[54,-76],[79,-75],[-2,-83.3]]){
  assert.ok(distance(u,v)>3.1)
  const top=hit([u,8,v],[0,-1,0],['LandingStone'])
  assert.ok(Math.abs(top.point.y-4.988)<.015)
 }
})
test('the light and the iron tank stand at the correct heights in near and far models',()=>{
 const near=parts.BeaconPlain,far=parts.BeaconVista
 for(const [[u,y,v],n,metres] of [[towerFoot,95,towerHeight],[waterTank,94,raisedTank]]){
  assert.ok(Math.abs(metres-n*.3048)<.001)
  const filter=p=>Math.hypot(p.x-u,p.z-v)<12
  assert.ok(Math.abs(skinRange(near,filter).max.y-y-metres)<.014)
  assert.ok(Math.abs(skinRange(far,filter).max.y-y-metres)<1.1)
  assert.ok(distance(u,v)>30)
 }
})
test('the cellhouse follows the hill and the east wall is a ruin open to the sky',()=>{
 for(const [x,z,w,d,h] of cellPlan){
  const roof=hit([x,80,z],[0,-1,0],['PrisonRoof'])
  assert.ok(Math.abs(roof.point.y-cellFloor-h)<.31)
  for(const a of [-.5,.5])for(const b of [-.5,.5])assert.ok(distance(x+a*w,z+b*d)>10)
 }
 const courtyard=hit([120,62,-9],[0,-1,0],['PrisonStone','PrisonRoof','PrisonPlain'])
 assert.ok(courtyard.point.y<40)
 const outer=hit([120,62,-16.9],[0,-1,0],['PrisonStone','PrisonPlain'])
 assert.ok(outer.point.y>47)
})
test('the island presets take a bearing on Alcatraz in the Gate frame',()=>{
 for(const key of ['rock','landing64','prison','cellblock','wardens','tank','boiler','broadside','dockgate']){
  const [p,...other]=presets.filter(p=>p.name===key)
  assert.equal(other.length,0)
  assert.equal(p.level,1)
  const [x,,z]=p.look
  assert.ok(edgeDistance(shore.alcatraz,x,z)>0,key)
 }
})

test('on both switchbacks the road is above the actual survey mesh',async()=>{
 const {ways,roadSample}=await import('../src/rock-spec.js')
 const {parts:terrain}=await readModel('bay')
 const tiles=Object.values(terrain).filter(o=>o.name.startsWith('Bay')&&(()=>{
  o.geometry.computeBoundingBox()
  const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)
  return b.min.x<96&&b.max.x> -489&&b.min.z< -4650&&b.max.z> -5225
 })())
 assert.ok(tiles.length>0)
 const ray=new Raycaster(V(0,100,0),V(0,-1,0))
 for(const path of ways){
  for(let i=0;i<=8*(path.length-1);i++){
   const [u,y,v]=roadSample(path,i/8)
   const [x,z]=onRock(u,v)
   ray.ray.origin.set(x,100,z)
   const height=ray.intersectObjects(tiles,false)[0]?.point.y
   assert.ok(y>height-.12&&y-height<13.48,'ground '+height+' path '+y+' at '+u+' / '+v)
  }
 }
})
test('garden placements have sunk roots and keep off the road and upper masonry',async()=>{
 const {readFileSync}=await import('node:fs')
 const {banks}=await import('../src/rock-spec.js')
 const bytes=readFileSync(new URL('../web/assets/gardens.bin',import.meta.url))
 const table=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4)
 const land=Object.values((await readModel('bay')).parts).filter(o=>o.name.startsWith('Bay'))
 const ray=new Raycaster(V(0,100,0),V(0,-1,0))
 assert.ok(table.length%7===0&&table.length>700*7)
 for(let i=0;i<table.length;i+=7){
  const [x,y,z,w,h,id]=table.subarray(i,i+7)
  const [u,v]=fromRock(x,z)
  assert.ok(Number.isFinite(y)&&h>1&&h<13&&w>0&&w<12&&id>=0&&id<16)
  assert.ok(u<=-93||u>=137||v>=46||v<=-25)
  banks(u,v,r=>assert.ok(r>3.728))
  if(i%(7*17)===0){
   ray.ray.origin.set(x,100,z)
   const elevation=ray.intersectObjects(land,false)[0]?.point.y
   assert.ok(elevation>y&&elevation<y+h*.41)
  }
 }
})
