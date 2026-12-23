import assert from 'node:assert/strict'
import test from 'node:test'
import {Vector3,Raycaster,DoubleSide} from 'three/webgpu'
import {match,mouth,link,cut,street,vault,clearWidth} from '../src/island-spec.js'
import {ft,station,eastRoad,YB,eastPortal} from '../src/east-spec.js'
import {chartPosition,localPosition,west,east} from '../src/crossings.js'
import {readModel} from './model-load.mjs'

test('the island crossing closes in position, tangent and elevation at both ends',()=>{
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' '+b)
 near((match-mouth)/ft,321.75)
 near((mouth-link)/ft,540)
 near((link-cut)/ft,800+10/12)
 near(clearWidth/ft,79)
 near((vault(0)-vault(clearWidth*.5))/ft,21)
 for(const [u,x] of [[eastPortal,link],[YB[0],cut]]){
  const {x:a,z:b,angle}=station(u)
  const p=chartPosition(2,a,b),q=localPosition(5,p.x,p.z)
  near(q.x,x);near(q.z,0)
  near(street(x),eastRoad(u))
  near(east.angle+angle-west.angle,Math.PI)
 }
})
test('neither terrain tier spills into the underpass or leaves a skylight in the roof',async()=>{
 const {parts}=await readModel('bay')
 const ray=new Raycaster(),down=new Vector3(0,-1,0)
 for(const prefix of ['Horizon','Bay']){
  const tiles=Object.values(parts).filter(o=>o.name.startsWith(prefix))
  for(const tile of tiles)tile.material.side=DoubleSide
  for(const u of [cut+45,link-43,link-8,link+10,(link+mouth)*.5,mouth-16,mouth+8,mouth+55]){
   const road=street(u)
   for(const v of [-8,0,8]){
    const a=chartPosition(5,u,v)
    ray.set(new Vector3(a.x,200,a.z),down)
    const hits=ray.intersectObjects(tiles,false)
    const y=hits[0]?.point.y
    assert.ok(u>link&&u<mouth?y>=road+9.24:y<road-8.18,prefix+' '+[u,v]+' surface '+y+' street '+road)
   }
  }
 }
})
test('a driver at the centre of either deck can see the far end through the arch',async()=>{
 const {figure}=await readModel('island')
 figure.traverse(o=>{if(o.isMesh)o.material.side=DoubleSide})
 for(const z of [-6.9,0,6.9])for(const h of [1.27,1.27-8.1534]){
  const at=x=>new Vector3(x,street(x)+h,z),p=at(link-13),q=at(mouth+13)
  const ray=new Raycaster(p,q.clone().sub(p).normalize(),0,p.distanceTo(q))
  const hits=ray.intersectObject(figure,true)
  assert.equal(hits.length,0,JSON.stringify(hits[0]?.point))
 }
})
test('the compressed lens sits at the measured height and remains exposed seawards',async()=>{
 const {lightStation,focal,keeper,signal,plinth}=await import('../src/island-spec.js')
 const {parts}=await readModel('island')
 const [x,z]=lightStation
 assert.ok(signal[1]<plinth&&plinth<focal&&focal<keeper[1])
 assert.ok(Math.abs(focal/ft-95)<1e-5)
 const point=new Vector3(x,focal,z)
 const details=Object.values(parts).filter(m=>m.name.startsWith('Signal'))
 assert.equal(details.length,5)
 let open=0
 for(let j=0;j<36;j++){
  const a=(j+.173)*Math.PI/36-.5*Math.PI
  const v=new Vector3(Math.sin(a),0,-Math.cos(a))
  const ray=new Raycaster(point.clone().addScaledVector(v,5),v.negate(),0,5)
  const hit=ray.intersectObjects(details,false)[0]
  assert.ok(hit,'empty lantern')
  const d=hit.point.distanceTo(point)
  if(d>.295&&d<.45)open++
 }
 assert.ok(open>=30,'blocked lens '+open)
})

test('the retaining cut meets both surveyed hills after position quantization',async()=>{
 const {parts}=await readModel('bay')
 const ray=new Raycaster(),down=new Vector3(0,-1,0)
 for(const prefix of ['Bay','Horizon']){
  const land=Object.values(parts).filter(m=>m.name.startsWith(prefix))
  for(const m of land)m.material.side=DoubleSide
  for(const [x,z] of [[-851.506,-70.039],[-1260.765,5.286],[-1260.279,10.625],
   [-1261.716,4.82],[-1259.2,9.1],[-1034,36],[-898.4,-76.9]]){
   const p=chartPosition(5,x,z)
   ray.set(new Vector3(p.x,190,p.z),down)
   assert.ok(ray.intersectObjects(land,false)[0]?.point.y>2,prefix+' at '+[x,z])
  }
 }
})
