import test from 'node:test'
import assert from 'node:assert/strict'
import {cityPiers,terminal27,linked15,ferryBoard,ferrySlips} from '../src/embarcadero-spec.js'
import {edgeDistance,shore} from '../src/chart.js'
import {onLine,routes} from '../src/navigation.js'
import {chartPosition} from '../src/crossings.js'

test('all 25 period piers sit on the paper coastline, with both shared aprons filled',()=>{
 assert.equal(cityPiers.length,25)
 assert.equal(new Set(cityPiers.map(p=>p.number)).size,25)
 for(const {number,length,at} of cityPiers){
  for(let f=0;f<length-4;f+=4)assert.ok(edgeDistance(shore.city,...at(0,f))>3,'Pier '+number)
  if(![15,17,29].includes(number)){
   assert.ok(Math.abs(edgeDistance(shore.city,...at(0,length)))<.003,'Pier '+number)
   assert.ok(edgeDistance(shore.city,...at(0,length+5))<-4.9)
  }
 }
 for(const polygon of [terminal27,linked15]){
  const xy=polygon.reduce(([x,z],[u,v])=>[x+u/polygon.length,z+v/polygon.length],[0,0])
  assert.ok(edgeDistance(shore.city,...xy)>28)
 }
})
test('ferry slips open into the Bay and all five plotted routes clear the historic timber piers',()=>{
 for(const {u,L} of ferrySlips){
  assert.ok(edgeDistance(shore.city,...ferryBoard(u,L-8))>2)
  assert.ok(edgeDistance(shore.city,...ferryBoard(u,L+6))<-5.9)
 }
 for(let n=1;n<=5;n++)for(let d=0;d<=routes[n].length;d+=14){
  const {x,z,width,angle}=onLine(n,d)
  for(const side of [-1,0,1]){
   const p=chartPosition(n,x+side*width*Math.cos(angle),z+side*width*Math.sin(angle))
   assert.ok(edgeDistance(shore.city,p.x,p.z)<-110)
  }
 }
})

import {viaducts,underFreeway} from '../src/freeway-spec.js'
import {SFA,westRoad} from '../src/west-spec.js'
import {anchors,chinatownAngle,ferry} from '../src/city-spec.js'
import {presets} from '../src/cameras.js'
test('the old freeway reaches the West Span and the clock and major tower sites are clear',()=>{
 const start=viaducts.find(v=>v.name==='Bridge').stations[0]
 const p=chartPosition(5,SFA,0)
 assert.ok(Math.hypot(p.x-start.x,p.z-start.z,westRoad(SFA)-start.y)<.03)
 for(const [name,x,z,w,d,,,,,a=chinatownAngle] of anchors)assert.equal(underFreeway(x,z,a,w,d),false,name)
 assert.equal(underFreeway(...ferry,.466,202,46),false)
 assert.ok(viaducts.find(v=>v.name==='Central').length>2200)
 const ids=presets.map(p=>p.name)
 assert.equal(ids.length,new Set(ids).size)
})
import {clockScale,dialRadius,waterfront} from '../src/waterfront.js'
import * as THREE from 'three/webgpu'
test('the four 22-foot dials have a round face even after scaling the arcade and tower',()=>{
 const bay=new THREE.Group()
 const lod=waterfront(bay)
 bay.updateMatrixWorld()
 lod(new THREE.Vector3(ferry[0],7,ferry[1]-300))
 const clock=bay.children[0].children.find(c=>c.isGroup)
 const dials=clock.children.find(c=>c.position.y===76)
 const s=dials.getWorldScale(new THREE.Vector3())
 assert.ok(dials.visible&&Math.abs(s.x-clockScale)<1e-5&&Math.abs(s.x-s.y)<1e-5&&Math.abs(s.z-s.y)<1e-5)
 assert.ok(Math.abs(2*s.x*dialRadius-22*.3048)<.001)
})
