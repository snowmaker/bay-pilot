import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {period,overhead,showTime,flight} from '../src/flypast.js'
import {fleet,sailPosition,flags,patrol,stakes} from '../src/fleet.js'

test('display flight stays separated through the diamond, fan and crossover',()=>{
 const p=Array.from({length:4},()=>new Vector3())
 const before=new Vector3(),after=new Vector3()
 for(let pass=0;pass<3;pass++)for(let i=0;i<period*30;i++){
  const t=i/30-overhead
  for(let j=0;j<4;j++){
   flight(j,pass,t,p[j])
   assert.ok(p[j].y>90)
   const v=flight(j,pass,t+.01,after).sub(flight(j,pass,t-.01,before)).length()*50
   assert.ok(v>=138&&v<259)
   for(let k=0;k<j;k++)assert.ok(p[j].distanceTo(p[k])>16.3)
  }
 }
})
test('the active pass leaves the box after clearance, with no further flyovers',()=>{
 const releasedAt=130.14
 for(let i=0;i<21;i++){
  assert.equal(showTime({t:i*period+overhead,releasedAt}),i<=7)
 }
 assert.equal(showTime({t:189,releasedAt:null}),true)
})
test('the spectator fleet swings clear of the patrol craft and the shoal marks',()=>{
 for(let t=0;t<=360;t++){
  const p=[patrol,...flags.concat(stakes).map(([x,z])=>({x,z})),...fleet.map(f=>sailPosition(f,t))]
  for(const [a,{x,z}] of p.entries()){
   for(let b=0;b<a;b++)assert.ok(Math.hypot(x-p[b].x,z-p[b].z)>21)
  }
 }
})
import {routes} from '../src/navigation.js'
import {shoal} from '../src/fleet.js'
import {chartPosition} from '../src/crossings.js'
import {shore,edgeDistance} from '../src/chart.js'
test('spectators stay outside the fairway and the shoal on a six minute swing',()=>{
 const {points}=routes[3]
 for(let t=0;t<=360;t+=2)for(const boat of fleet){
   const {x,z}=sailPosition(boat,t)
   const j=points.findIndex(p=>p.z<=z)
   if(j<=0)continue
   const a=points[j-1],b=points[j]
   const along=Math.max(0,Math.min(1,((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(b.leg*b.leg)))
   const perpendicular=(x-a.x)*(a.z-b.z)+(z-a.z)*(b.x-a.x)
   const margin=Math.abs(perpendicular)/b.leg-a.width-(b.width-a.width)*along
   assert.ok(margin>16,'vessel '+boat.id+' station '+j+' margin '+margin)
   assert.ok(Math.hypot((x-shoal.x)/(shoal.rx+13),(z-shoal.z)/(shoal.rz+13))>1,'shoal '+boat.id)
   const q=chartPosition(3,x,z)
   assert.ok(edgeDistance(shore.city,q.x,q.z)<-16&&edgeDistance(shore.alcatraz,q.x,q.z)<-16)
 }
})
