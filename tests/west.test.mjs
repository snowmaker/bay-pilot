import assert from 'node:assert/strict'
import test from 'node:test'
import {Vector3} from 'three/webgpu'
import {readModel} from './model-load.mjs'
import {chartPosition,west} from '../src/crossings.js'
import {westRoad,lowerFlange,depth,soffit,W6,W5,W4,W3,W2,ft,lane,inner,outer,tall,short,pitch,runs,floors,curve} from '../src/west-spec.js'
import {seating} from '../src/span.js'
import {ship,step} from '../src/sim.js'
import {gap,slack,inspect} from '../src/tide.js'
test('the four western suspension towers fall on the 1968 quadrangle within its stroke width',()=>{
 const pins=[[W6,2689.61,-9328.53],[W5,3168.06,-8810.13],[W3,3685.23,-8252.67],[W2,4167.20,-7730.72]]
 for(const [x,X,Z] of pins){
  const pos=chartPosition(5,x,0)
  assert.ok(Math.hypot(X-pos.x,Z-pos.z)<5.94)
 }
 for(const [a,b] of [[W6,W5],[W3,W2]])assert.ok(Math.abs(b-a-2310*ft)<1e-7)
 assert.equal(west.half,W5)
 assert.equal(westRoad(W5),257.561*ft)
 assert.equal(lane*2,66*ft)
 for(const [a,b,h,g,d,n] of runs){
  const r=[a,b,h,g,d,n]
  assert.ok(Math.abs(curve(r,a)-h)<1e-7)
  assert.ok(Math.abs(curve(r,b)-g)<1e-7)
  assert.ok(Math.abs(curve(r,(a+b)*.5)-((g+h)/2-d))<1e-7)
 }
 assert.equal(floors.filter(q=>q.x>W6&&q.x<W5).length,77)
})
test('the entire approach is joined with a 170 foot interruption at the double anchorage',()=>{
 for(let j=1;j<floors.length;j++){
  const a=floors[j-1],b=floors[j]
  if(a.r<W4&&b.l>W4){assert.ok(Math.abs((b.l-a.r)/ft-170)<1e-6);continue}
  assert.ok(Math.abs(b.l-a.r)<1e-7)
  assert.ok(Math.abs(a.y+a.slope*pitch/2-b.y+b.slope*pitch/2)<1e-7)
 }
 assert.ok(Math.abs(lowerFlange(0)-soffit)<1e-7)
 assert.ok(lowerFlange(-230)<soffit-1)
})
test('decoded lower steel and wind flanges follow the same clearance plane as the tide',async()=>{
 const {parts}=await readModel('west')
 for(const m of ['Floor','FloorTrim','Wind','WindTrim','Web','WebTrim']){
  const {matrixWorld,geometry}=parts[m]
  const attr=geometry.attributes.position,p=new Vector3()
  let min=Infinity
  for(let j=0;j<attr.count;j++)min=Math.min(min,p.fromBufferAttribute(attr,j).applyMatrix4(matrixWorld).y)
  assert.ok(min>=-depth-.001,m+' bottom '+min)
  if(m==='Wind'||m==='Floor')assert.ok(Math.abs(min+depth)<.001)
 }
 for(const {x,y,slope,sx} of floors.filter(a=>a.x>=W6&&a.x<=W5)){
  const transforms=seating(x,y,0,0,sx,slope)
  for(const dx of [-pitch/2,0,pitch/2]){
   const p=new Vector3(dx,-depth,0).applyMatrix4(transforms)
   assert.ok(Math.abs(p.y-lowerFlange(p.x))<1e-6)
  }
 }
 for(const [name,h] of [['High',tall],['Low',short]]){
  const m=parts[name],p=new Vector3()
  let top=0
  for(let i=0;i<m.geometry.attributes.position.count;i++)top=Math.max(top,p.fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(m.matrixWorld).y)
  assert.ok(top>h+2.8&&top<h+3)
 }
})
test('at low slack the first crane can still catch the low incline near the island',()=>{
 const s=Object.assign(ship(5),{x:0,z:60,t:slack,yaw:0})
 assert.ok(gap(s,-60)>.11)
 s.x=-240
 inspect(s)
 assert.equal(s.reason,'Low girder')
 assert.equal(s.impact.crane,1)
 for(const x of [...inner,...outer]){
  const bad=Object.assign(ship(5),{x,z:125,yaw:0,u:6})
  for(let i=0;i<50&&bad.status==='playing';i++)step(bad)
  assert.equal(bad.status,'crash')
  assert.equal(bad.reason,'Bridge pier')
 }
})
