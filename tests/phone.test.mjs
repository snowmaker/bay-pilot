import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newWatch,setCourse,sail,orderSpeed,workTugs,watches,pairs} from '../src/phone/passage.js'
import {lesson} from '../src/phone/coach.js'
import {lens} from '../src/phone/view.js'
import {DEG} from '../src/sim.js'
import {readFileSync} from 'node:fs'
const run=(n,onStep,dt=.13)=>{
 const p=newWatch(n)
 while(p.s.status==='playing'&&p.age<112){
  onStep?.(p)
  sail(p,dt)
 }
 assert.ok(p.age<111)
 return p
}
function follow(n,delay,dt){
 let phase=-1,act=delay
 return run(n,p=>{
  if(phase!==p.phase){phase=p.phase;act=p.age+delay}
  if(p.age>=act){
   setCourse(p,p.aim)
   act=Infinity
  }
 },dt)
}

test('All five short watches have an end and require the player',()=>{
 for(let i=1;i<watches.length;i++){
  const p=run(i,null,.4)
  assert.notEqual(p.s.status,'won',watches[i].title)
  assert.equal(p.orders,0)
  assert.ok(p.trace.length>=40)
 }
})
test('The gold mark moves the wheel, not the bow, and the real helm meets the swing',()=>{
 const p=newWatch(1),s=p.s
 const start=s.yaw
 setCourse(p,p.aim+.7)
 assert.equal(p.trim,0)
 assert.equal(s.yaw,start)
 assert.equal(s.rudder,0)
 sail(p,1)
 assert.ok(s.rudder<0&&s.yaw<start&&s.yaw/DEG>12)
 sail(p,11)
 assert.ok(s.yaw/DEG<7&&s.rudder>0)
 assert.ok(p.trace.length>35)
})
test('Casual, early and late first turns pass without overriding the current',()=>{
 for(const delay of [.2,1.75,3.5,6,9.8]){
  const p=follow(1,delay,.093)
  assert.equal(p.s.status,'won')
  assert.equal(p.s.stars,3)
  assert.ok(p.age>36&&p.age<82)
  assert.equal(p.orders,3)
  assert.ok(p.s.scrapes===0)
  assert.equal(p.results.length,3)
  assert.ok(p.results.some(a=>Math.abs(a.error)>15))
 }
})
test('Fixed time steps keep the same wake and heading at 15 and 60 Hz',()=>{
 const simulate=dt=>{
  const p=newWatch(1)
  for(let i=0;i<3;i++){
   if(i)setCourse(p,p.aim)
   for(let j=0;j<12*dt;j++)sail(p,1/dt)
  }
  return [p.s.ticks,p.s.x,p.s.z,p.s.yaw,p.s.r,p.s.u,p.s.v]
 }
 assert.deepEqual(simulate(15),simulate(60))
})
test('Outbound fog uses red on the left and the east channel really needs steering',()=>{
 for(const red of [true,false]){
  const a=pairs(1).find(b=>b.red===red),b=pairs(2).find(b=>b.red===red)
  assert.equal(a.side,red?1:-1)
  assert.equal(a.side,-b.side)
  assert.equal(a.number%2,red?0:1)
  assert.equal(b.number%2,red?0:1)
 }
 for(const d of [1,2,4]){
  const p=follow(2,d,.12)
  assert.equal(p.s.status,'won')
  assert.equal(p.s.stars,3)
  assert.equal(p.s.scrapes,0)
 }
 assert.equal(run(2,null,.2).s.status,'crash')
})
test('Dropping the engine order does not stop the ship instantly',()=>{
 const p=newWatch(3)
 const before=p.s.u
 orderSpeed(p,0)
 sail(p,.4)
 assert.equal(p.s.bell,0)
 assert.ok(p.s.u>before*.92)
 assert.ok(p.s.events.includes('bell'))
})
test('Stop and idle can hold the patrol box for ten seconds',()=>{
 const p=run(3,p=>{
  if(p.age<2)return
  if(!p.phase)orderSpeed(p,0)
  if(p.s.bell===0&&p.s.u<1.67)orderSpeed(p,1)
 })
 assert.equal(p.s.stars,3)
 assert.ok(p.held>=9.99)
 assert.ok(p.hold.valid)
 assert.ok(p.over<.61)
 assert.equal(p.orders,2)
})
test('A tug tap cannot instantly teleport the hull. Early release and a second pull work.',()=>{
 const p=newWatch(4)
 assert.deepEqual(p.s.tugs.map(t=>t.order),[0,0])
 workTugs(p,true)
 assert.deepEqual(p.s.tugs.map(t=>t.order),[1,-1])
 sail(p,.7)
 workTugs(p,false)
 assert.ok(p.s.r>0)
 assert.deepEqual(p.s.tugs.map(t=>t.order),[0,0])
 assert.equal(p.phase,0)
 assert.ok(p.s.yaw/DEG<9)
 workTugs(p,true)
 assert.equal(p.pressed,true)
})
test('A well-timed tug release earns three stars and a late one gets a safe catch',()=>{
 for(const late of [false,true]){
  const p=run(4,p=>{
   if(p.phase%2===1)return
   const remaining=p.phase===0?p.dock.remaining:p.dock.gap-p.dock.drift
   if(!p.pressed)workTugs(p,true)
   if(!late&&remaining<7)workTugs(p,false)
  },.065)
  assert.ok(p.dock.alongside&&p.dock.stopped)
  assert.equal(p.s.status,'won')
  assert.equal(p.s.stars,late?1:3)
  assert.equal(p.orders,2)
 }
})
test('A Half order earns clearance. A full engine strikes a real girder early.',()=>{
 for(const n of [3,4]){
  const p=run(5,p=>{if(p.age>2&&!p.started)orderSpeed(p,n)})
  if(n===3){
   assert.equal(p.s.cleared,4)
   assert.ok(p.s.minClearance>.015&&p.s.minClearance<.15)
   assert.equal(p.s.status,'won')
  }else{
   assert.equal(p.s.status,'crash')
   assert.equal(p.s.reason,'Too early')
  }
 }
})
test('Portrait and wide bridge lenses contain both Golden Gate piers at departure',()=>{
 const p=newWatch(1),cam=lens()
 for(const [w,h] of [[393,659],[375,667],[412,839],[734,343],[863,360]]){
  cam.set(p.s,'bridge',w,h,0)
  for(const x of [-640,640]){
   const [u,v]=cam.project(x,67,0,w,h)
   assert.ok(u>=0&&u<=w&&v>60&&v<h-100,w+'×'+h+' '+x+' at '+[u,v])
  }
 }
})
test('No keyboard guidance is visible in the mobile copy',()=>{
 const folder=new URL('../src/phone/',import.meta.url)
 const forbidden=/\b(?:WASD|press Space|click|Escape|Enter|keyboard|Shift|Tab|telegraph)\b|[↑↓←→]/i
 for(const file of ['ui.js','coach.js','icons.js','marks.js']){
  const src=readFileSync(new URL(file,folder),'utf8')
  for(const [text] of src.matchAll(/'[^'\n]+'/g))assert.doesNotMatch(text,forbidden,file+' '+text)
 }
 for(let i=1;i<=5;i++){
  const p=newWatch(i)
  assert.doesNotMatch(watches[i].goal,forbidden)
  assert.doesNotMatch(JSON.stringify(lesson(p,false,false)),forbidden)
 }
})

test('One good tap and ignoring the next turns cannot earn a perfect passage',()=>{
 const p=run(1,p=>{if(!p.orders&&p.age>1.4)setCourse(p,p.aim)})
 assert.ok(p.s.stars<3)
 assert.equal(p.results.filter(r=>r.neat).length,1)
})
test('Fleet Week leaves time to read the coach and still finish the flypast',()=>{
 for(const delay of [0,6,10,15]){
  const p=run(3,p=>{
   if(p.age<delay)return
   const action=lesson(p,false,false).order
   if(action!==-1)orderSpeed(p,action)
  })
  assert.equal(p.s.status,'won','delay '+delay)
  assert.equal(p.s.stars,3,'delay '+delay)
  assert.ok(p.age<46)
 }
})
test('Oakland arrival rewards easing the engine after all four cranes have cleared',()=>{
 const p=run(5,p=>{
  if(!p.started&&p.age>=2)orderSpeed(p,3)
  if(p.s.cleared===4&&p.age-p.lastWin>2)orderSpeed(p,2)
 })
 assert.equal(p.s.stars,3)
 assert.equal(p.s.cleared,4)
 assert.equal(p.s.bell,2)
 assert.equal(p.orders,2)
 const fast=run(5,p=>{if(p.age>=2&&!p.started)orderSpeed(p,3)})
 assert.equal(fast.s.stars,2)
})
