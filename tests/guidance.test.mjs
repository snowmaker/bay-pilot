import test from 'node:test'
import assert from 'node:assert/strict'
import {ship,step,helm,calm} from '../src/sim.js'
import {showChart} from '../src/lesson.js'
import {routes} from '../src/navigation.js'
import {direct} from '../src/cameras.js'
import {Group,PerspectiveCamera,Vector3} from 'three/webgpu'
import {gateOrders,keysFor} from './orders.mjs'

function sail(s,t){
 while(s.status==='playing'&&s.t<t){
  if(gateOrders.some(([at,name])=>name==='Space'&&s.ticks===Math.round(at*60)))helm(s,0)
  step(s,keysFor(s))
 }
 return s.lesson
}
test('the chart call responds to Tab whether the player looks early or waits for the order',()=>{
 for(const early of [true,false]){
  const s=ship(1)
  if(early)showChart(s,true)
  const g=sail(s,128)
  assert.equal(g.phase,'chart')
  if(!early){
   assert.equal(g.key,'Tab')
   showChart(s,true)
  }
  assert.match(g.call,/red track.*pencil/)
  assert.equal(g.key,'')
  showChart(s,false)
  assert.equal(g.call,'')
  sail(s,131.5)
  assert.equal(g.call,'')
  assert.equal(g.key,'')
  sail(s,310)
  assert.equal(s.stars,3)
 }
})
test('a tiny tap earns a clear second invitation before any praise',()=>{
 const s=ship(1)
 sail(s,4.4)
 for(let i=0;i<5;i++)step(s,-1)
 for(let i=0;i<90;i++)step(s)
 assert.equal(s.lesson.key,'←')
 assert.match(s.lesson.call,/more port/)
 assert.equal(s.lesson.met,false)
 assert.equal(s.course.helmUsed,false)
})
test('the cue changes from the needle to the bow once the rudder has caught up',()=>{
 const s=ship(1)
 assert.equal(sail(s,5.4).phase,'wait')
 assert.equal(sail(s,7.4).phase,'swing')
 assert.equal(sail(s,10.1).key,'Space')
 assert.equal(sail(s,11.6).phase,'praise')
})
test('the real wing view frames a green buoy to port and a red buoy to starboard throughout the explanation',()=>{
 const s=ship(1),root=new Group()
 const first=routes[1].buoys.filter(b=>b.station===1)
 assert.equal(first.length,2)
 let samples=0
 for(let t=12;t<=24;t+=.25){
  if(sail(s,t).phase!=='buoys')continue
  samples++
  root.position.set(s.x,0,s.z)
  root.rotation.y=-s.yaw
  for(const aspect of [4/3,16/9,21/9]){
   const camera=new PerspectiveCamera(58,aspect,.22,20500)
   direct({s,mode:'playing',cam:'bridge'},camera,{ship:{root}},s)
   for(const b of first){
    const p=new Vector3(b.x,4.54,b.z).project(camera)
    const x=p.x*(b.red?1:-1)
    assert.ok(x>.16&&x<(b.red?.86:.58),'buoy '+b.number+' clears the bow, the pilot and the screen edge at '+t)
    assert.ok(p.y>.02&&p.y<.28&&p.z<1)
   }
  }
 }
 assert.ok(samples>=26)
})
// Drive only from the visible keys. Each delay is in real seconds, independent
// of the rate of the ship clock. The first case holds Shift the entire time.
test('the buoy and chart lesson stay readable through fast forward and irregular reactions',()=>{
 for(const [first,fast,delays] of [[0,true,[.32,.4,1.2,.36,.55]],[18,false,[.14,1.01,.35,.86,1.45]],[0,false,[2.12,1.98,1.57,1.41,2.55]]]){
  const s=ship(1)
  let frame=0,due=0,pressed='',last='',order=0
  const seen={}
  while(s.status==='playing'&&s.t<320){
   const g=s.lesson,now=frame++/60
   seen[g.phase]=(seen[g.phase]||0)+1
   if(last!==g.key){
    last=g.key;due=Math.max(first,now)+delays[order++%delays.length]
   }
   if(now>=due&&pressed!==last){
    pressed=last
    if(last==='Space')helm(s,0)
    if(last==='Tab')showChart(s,true)
   }
   const axis=pressed==='←'?-1:pressed==='→'?1:0
   for(let n=0;n<(fast&&!axis?4:1);n++){
    step(s,axis)
    if(!calm(s))break
   }
  }
  assert.equal(s.status,'won')
  assert.equal(s.scrapes,0)
  assert.ok(s.lesson.rounded&&s.lesson.met)
  assert.ok(seen.buoys>=180,'show the buoy rule for at least three real seconds')
  assert.ok(seen.chart>=175,'leave time to compare the track with the pencil line')
  assert.ok(s.stars>=2)
 }
})

// These four runs used to omit one call entirely. The wheel can reach its
// stop while a slow player reads a prompt. The ship is then still swinging
// even after the player sees the midships cue and obeys it.
test('slow responses leave time for the buoy rule and chart without suppressing the next helm order',()=>{
 for(const index of [36,41,95,96]){
  const s=ship(1)
  let seed=(index*1931159+3117)%2147483647
  const delay=()=>1.33+1.52*(seed=seed*16807%2147483647)/2147483647
  let key='',action='',due=0,now=0,previous='',run=0
  const read={buoys:0,chart:0}
  while(s.status==='playing'&&s.t<320){
   const g=s.lesson
   run=g.phase===previous?run+1:1
   previous=g.phase
   if(Object.hasOwn(read,g.phase))read[g.phase]=Math.max(run,read[g.phase])
   if(g.key!==key){key=g.key;due=now+delay()}
   if(now>=due&&key!==action){
    action=key
    if(action==='Space')helm(s,0)
   }
   now+=1/60
   step(s,action==='←'?-1:action==='→'?1:0)
  }
  assert.equal(s.status,'won')
  assert.equal(s.scrapes,0)
  assert.ok(s.lesson.met&&s.lesson.rounded)
  assert.ok(read.buoys>=180,'red right returning, run '+index)
  assert.ok(read.chart>=180,'paper course, run '+index)
 }
})
