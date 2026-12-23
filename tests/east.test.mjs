import test from 'node:test'
import assert from 'node:assert/strict'
import {E,YB,castings,lowRun,through,mainPiers,eastMarks,eastRoad,station,stroke,foundations,ft,join} from '../src/east-spec.js'
import {chartPosition} from '../src/crossings.js'
import {readModel,skinRange} from './model-load.mjs'
import {ship,obstacles} from '../src/sim.js'
import {fogOrders,perform} from './orders.mjs'
import * as sim from '../src/sim.js'
test('eastern pier lines and the incline follow the historic Caltrans marine foundation table',()=>{
 // Table 1 E6 to E18 projected in Bay Pilot survey axes.
 const positions=[[1610.73,-11273.9],[1571.28,-11427.01],[1528.01,-11573.93],[1485.33,-11725.95],
 [1461.61,-11817.38],[1453.82,-11906.94],[1445.54,-11995.08],[1438.16,-12082.87],
 [1431.43,-12173.54],[1426.28,-12261.81],[1418.5,-12348.91],[1410.14,-12436.32],[1405.11,-12528.26]]
 for(let i=0;i<positions.length;i++){
  const {x,z}=foundations[i+5],p=chartPosition(2,x,z)
  const miss=Math.hypot(p.x-positions[i][0],p.z-positions[i][1])
  assert.ok(miss<6.92,'E'+(i+6)+' '+miss)
 }
 assert.ok(station(E[23]).z>200)
 assert.equal(mainPiers[1]-mainPiers[0],1400*ft)
 assert.equal(eastRoad(E[2]),223.891*ft)
 assert.equal(eastRoad(E[12]),142.178*ft)
 assert.equal(eastRoad(E[7]),195.329*ft)
})
test('continuous approach from Yerba Buena through E9 and across the incline',()=>{
 assert.equal(E.length,40)
 for(const [key,n] of [['Warren',5],['Incline',14],['Viaduct',4],['Girder',16],['Special',1]])
  assert.equal(castings.filter(v=>v.name===key).length,n)
 let last=YB[0]
 for(const span of castings){
  if(last===E[1])last=E[4]
  assert.equal(span.a,last)
  const {x,z,length,angle}=stroke(span.a,span.b)
  for(const s of [-1,1]){
   const end=station(s<0?span.a:span.b)
   assert.ok(Math.hypot(end.x-x-.5*s*length*Math.cos(angle),end.z-z+.5*s*length*Math.sin(angle))<1e-8)
  }
  last=span.b
 }
 assert.equal(last,E[39])
 assert.equal(E[9]+join,castings.find(v=>v.name==='Special').b)
})
test('decoded steelwork retains its 389 foot strut and all fourteen 288 foot steel decks',async()=>{
 const {parts}=await readModel('east')
 for(const [name,len] of [['Incline',lowRun],['Warren',through],['Special',2*join],['Arm',E[4]]]){
  const {min,max}=skinRange(parts[name],()=>true)
  assert.ok(max.x-min.x>=len-.05&&max.x-min.x<len+3,name+' combined width '+(max.x-min.x))
  if(name==='Arm')assert.ok(Math.abs(max.y-ft*389.338)<.087)
 }
 const {min,max}=skinRange(parts.BentTrim,()=>true)
 assert.ok(max.z>27&&min.z< -27.01)
 assert.ok(Math.abs(skinRange(parts.BentStone,()=>true).max.y-ft*40.01)<.021)
})
test('ship contact reaches across the full timber fender without filling the channel',()=>{
 const end=eastMarks.filter(p=>p.x===E[3])
 assert.equal(end.length,3)
 for(const z of [-124,124]){
  const s=ship(2);Object.assign(s,{x:E[3],z,yaw:z>0?0:Math.PI,u:8})
  obstacles(s)
  assert.equal(s.status,'crash');assert.equal(s.reason,'Bridge pier')
 }
 const s=perform(ship(2),fogOrders,279,sim)
 assert.equal(s.status,'won');assert.equal(s.stars,3)
 assert.ok(sim.snapshot(s).route.maximum<51)
})
