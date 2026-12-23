import test from 'node:test'
import assert from 'node:assert/strict'
import {fronts,waterfront,landfall,cargoLanding} from '../src/seventh.js'
import {shore,edgeDistance} from '../src/chart.js'
import {chartPosition} from '../src/crossings.js'
import {point} from '../src/sim.js'
import {loads,sheds,pads,tracks,reservoirs} from '../src/outer-layout.js'
import {deliveryLines} from '../src/tugs.js'
import {routes} from '../src/navigation.js'
import {readModel} from './model-load.mjs'
import {Vector3} from 'three/webgpu'
test('paper shoreline and grounding edge follow all six pile wharf faces',()=>{
 for(const key of Object.keys(fronts)){
  const {at,l,local}=waterfront(key)
  for(let q=10;q<l-10;q+=14){
   for(const u of [-2,0,2]){
    const [x,,z]=at(u,0,q)
    assert.ok(Math.abs(edgeDistance(shore.oakland,x,z)-u)<1e-6,key+' '+q)
    const [a,b]=local(x,z)
    assert.ok(Math.hypot(a-u,b-q)<1e-5)
   }
  }
 }
})
test('delivery is next to the last channel mark, parallel, with four ropes on real bollards',()=>{
 const berth=landfall(1),mark=routes[5].points.at(-1)
 assert.ok(Math.hypot(berth.z-mark.z,berth.x-mark.x)<452)
 for(let i=0;i<=10;i++){
  const side=landfall(i/10)
  for(let f=-82;f<84;f+=14){
   const p=point(side,f,15.5),{x,z}=chartPosition(5,p.x,p.z)
   const [u,v]=waterfront('Delivery').local(x,z)
   assert.ok(u< -1.96&&u>-12.15)
   assert.ok(Math.abs(v-(cargoLanding+24*(1-i/10)-f))<1e-6)
  }
 }
 const lines=deliveryLines()
 assert.equal(lines.length,4)
 for(const {z,to} of lines){
  const p=chartPosition(5,to.x,to.z)
  const [u,v]=waterfront('Delivery').local(p.x,p.z)
  assert.ok(Math.abs(u-1.11)<.001&&Math.sign(v-cargoLanding)===Math.sign(z))
  assert.ok(pads.some(a=>a.side==='Delivery'&&a.bitt&&Math.abs(Math.abs(a.v+2.427-v)-.584)<.01))
 }
})
test('compressed pavement faces up and follows the flood wall',async()=>{
 const {parts}=await readModel('outer')
 const p=new Vector3(),n=new Vector3()
 for(const name of ['FrontQuay','BaseQuay','SouthQuay','Mole']){
  const part=parts[name],attrs=part.geometry.attributes
  let top=0,wall=0
  for(let i=0;i<attrs.normal.count;i++){
   p.fromBufferAttribute(attrs.position,i).applyMatrix4(part.matrixWorld)
   n.fromBufferAttribute(attrs.normal,i).transformDirection(part.matrixWorld)
   assert.ok(n.y>-.01,name+' reversed vertex '+i)
   if(n.y>.99){top++;assert.ok(p.y>4.98&&p.y<5.169)}
   if(Math.abs(n.y)<.01){
    wall++
    assert.ok(Math.abs(edgeDistance(shore.oakland,p.x,p.z))<.036,name+' '+p.toArray().join(' '))
   }
  }
  assert.ok(top>60&&(name==='Mole'||wall>60))
 }
})
test('freight and sidings stay on land and keep the transit houses clear',()=>{
 const stores=sheds.map(([k,z,x,d,w])=>({local:waterfront(k).local,z,x,d,w}))
 const cylinders=[]
 for(const [x,v,n,r] of reservoirs)for(let j=0;j<n;j++){
  const [a,,b]=waterfront('Army').at(x,0,v+j*(2*r+5))
  cylinders.push([a,b,r])
 }
 const clear=(x,z)=>{
  assert.ok(edgeDistance(shore.oakland,x,z)>6.2)
  for(const t of stores){
   const [a,b]=t.local(x,z)
   assert.ok(a<t.x-2.25||a>t.x+t.w+2.25||b<t.z-2.25||b>t.z+t.d+2.25)
  }
 }
 for(const {p:[x,,z]} of loads)clear(x,z)
 for(const path of tracks)for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[a,b]=path[j]
  const len=Math.hypot(a-x,b-z)
  for(let u=0;u<len;u+=7.3){
   const X=x+(a-x)*u/len,Z=z+(b-z)*u/len
   clear(X,Z)
   for(const [c,d,r] of cylinders)assert.ok((c-X)**2+(d-Z)**2>(r+1.97)**2)
  }
 }
})
