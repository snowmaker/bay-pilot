import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ship,step,bell,helm} from '../src/sim.js'
import {routes} from '../src/navigation.js'
import {buoyLesson,wrongSide,tagText,tagLayout} from '../src/buoy-lesson.js'
import {gateOrders,keysFor,fogOrders} from './orders.mjs'
function sail(s,t,orders=gateOrders){
 while(s.t<t&&s.status==='playing'){
  for(const [at,code] of orders)if(s.ticks===Math.round(at*60)){
   if(code==='Space')helm(s,0)
   if(code==='ArrowUp')bell(s,1)
  }
  step(s,keysFor(s,orders))
 }
 return buoyLesson(s)
}
test('brass tags use the actual numbered chart buoys, fade astern and shrink on the next two pairs',()=>{
 const s=ship()
 const pair=sail(s,0)
 assert.equal(pair.kind,'full')
 assert.equal(pair.marks[0],routes[1].buoys[0])
 assert.equal(tagText(pair.marks[0],pair.kind),'KEEP GREEN ON YOUR LEFT ⬅')
 assert.equal(tagText(pair.marks[1],pair.kind),'KEEP RED ON YOUR RIGHT ➡')
 assert.equal(sail(s,42.9).opacity,1)
 const fading=sail(s,44)
 assert.equal(fading.p.number,s.course.crossings.at(-1).i)
 assert.ok(fading.opacity>0&&fading.opacity<1)
 assert.equal(sail(s,46),undefined)
 for(const [at,n] of [[82,2],[139,3]]){
  const q=sail(s,at)
  assert.equal(q.kind,'small')
  assert.equal(q.ordinal,n)
  assert.deepEqual(q.marks.map(p=>tagText(p,q.kind)),['⬅ green','red ➡'])
 }
 assert.equal(sail(s,195),undefined)
 assert.equal(sail(s,245),undefined)
})
test('outbound uses the red even number to port once, with no warnings on either reference track',()=>{
 const first=buoyLesson(ship(2))
 assert.deepEqual(first.marks.map(p=>[p.red,p.side,p.number]),[[true,-1,14],[false,1,13]])
 assert.deepEqual(first.marks.map(p=>tagText(p,first.kind)),['⬅ red','green ➡'])
 for(const level of [1,2]){
  const s=ship(level)
  for(let t=0;t<260;t+=.5){
   const view=sail(s,t,level===1?gateOrders:fogOrders)
   assert.ok(!view?.warning,level+' warning at '+t)
   if(level===2&&t>=37)assert.equal(view,undefined)
  }
 }
})
test('wrong-side warnings precede the channel penalty, including turns too tight to reach the crossing line',()=>{
 for(const [dir,duration] of [[1,1],[-1,2],[1,2.65]]){
  const s=ship()
  for(let tick=0;tick<60*19;tick++)step(s,s.t<duration?dir:0)
  const tag=buoyLesson(s)
  assert.equal(tag.warning,dir)
  const mark=tag.marks.find(m=>m.side===dir)
  assert.equal(tagText(mark,tag.kind,true),dir===1?'Wrong side! Keep red on your right':'Wrong side! Keep green on your left')
  assert.equal(s.offCourse,false)
  assert.equal(s.course.crossings.length,0)
  while(s.t<64&&s.status==='playing')step(s)
  assert.ok(s.offCourse)
 }
})
test('looking ahead never changes thrust, scores, inputs, positions or replay samples',()=>{
 for(let level=1;level<=5;level++){
  const s=ship(level)
  if(s.tugs)s.tugs[0].order=.4
  for(let i=0;i<120;i++)step(s)
  const before=structuredClone(s)
  for(let i=0;i<3;i++)wrongSide(s,routes[level].points[1])
  assert.deepEqual(s,before)
 }
})
test('edge pins stay on screen, with space on either side of the bow at 720p',()=>{
 for(const bridge of [true,false])for(const side of [-1,1]){
  for(const x of [-1250,45,190,633,671,1124,2900]){
   const tag=tagLayout(1280,720,{x,y:310},side,645,bridge)
   assert.ok(tag.x>=tag.safe&&tag.x<=1280-tag.safe)
   assert.ok((tag.edge-645)*side>=44)
   assert.ok(tag.row>150&&tag.row<390)
  }
 }
})
