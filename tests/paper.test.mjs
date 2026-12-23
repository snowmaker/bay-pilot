import {test} from 'node:test'
import assert from 'node:assert/strict'
import {routes} from '../src/navigation.js'
import {lettering} from '../src/lettering.js'
import {project} from '../src/pilot-chart.js'
import {north} from '../src/crossings.js'
import {voyages} from '../src/voyages.js'
import {contours} from '../src/contours.js'
import {outsideOrders,fogOrders,perform} from './orders.mjs'
import * as sim from '../src/sim.js'

const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
function inspect(n,s){
 const route=routes[n],chart=project(route,s)
 const {marks,lights,compass}=lettering(n,route,chart,s?.history)
 assert.deepEqual(marks.map(v=>v.number),route.points.slice(1).map(p=>p.number))
 assert.equal(lights.length,route.buoys.length)
 const onPaper=(x,y)=>x>51&&x<1228&&y>137&&y<721
 for(const {x,y,u,v,number} of marks){
  assert.ok(onPaper(u,v)&&onPaper(x,y),'interior mark '+number)
  assert.ok(dist([u,v],compass)>82,'turn label clears compass')
  for(const m of marks)if(number!==m.number)assert.ok(dist([u,v],[m.u,m.v])>43)
  for(const {x:i,y:j,label} of lights){
   assert.ok(dist([u,v],[i,j])>33,'light symbol is visible')
   assert.ok(dist([u,v],label)>34,'buoy number is visible')
  }
 }
 for(const {m,x,y,label} of lights){
  assert.ok(onPaper(...label))
  assert.ok(dist(label,[x,y])>24&&dist(label,[x,y])<45)
  assert.equal(m.red,m.number%2===0)
  assert.equal(m.side*(route.outbound?-1:1),m.red?1:-1)
  assert.ok((label[1]-y)*m.side>0)
 }
 const [a,b]=route.points
 assert.ok(Math.abs(dist(chart.to(a),chart.to(b))-b.leg*chart.scale)<1e-6,'metre scale is constant')
 const [ox,oy]=chart.pos(0,0),angle=north(n)+chart.turn
 const [cx,cy]=chart.pos(-Math.cos(north(n)),-Math.sin(north(n)))
 assert.ok(Math.abs((cx-ox)/chart.scale-Math.sin(angle))<1e-7)
 assert.ok(Math.abs((cy-oy)/chart.scale+Math.cos(angle))<1e-7)
}
test('five single-sentence briefs, legible light and turn numbers, scale and true north',()=>{
 for(const n of [1,2,3,4,5]){
  const job=voyages[n].job
  assert.equal(job.match(/[.!?](?: |$)/g)?.length,1)
  inspect(n)
 }
})
test('red-track chart callouts leave room for the paired buoy numbers after a missed turn and a side-span recovery',()=>{
 for(const orders of [fogOrders,outsideOrders,fogOrders.slice(0,3)]){
  const s=perform(sim.ship(2),orders,380,sim)
  assert.notEqual(s.status,'playing')
  inspect(2,s)
 }
})
test('ground contour vertices remain inside the source DEM',()=>{
 assert.ok(contours.length>100)
 for(const [height,...curve] of contours){
  assert.ok(height>0&&curve.length>=4&&curve.length%2===0)
  for(let i=0;i<curve.length;i+=2)assert.ok(curve[i]>=0&&curve[i]<=900&&curve[i+1]>=0&&curve[i+1]<=1404)
 }
})
