import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ship,step,bell,snapshot} from '../src/sim.js'
import {docking} from '../src/basin.js'
import {towStation,towCommand,towKey,percent,towFast} from '../src/tug-helm.js'
import {stopped} from './orders.mjs'

test('the two tugs keep independent effort and direction through repeated selection',()=>{
 const s=stopped(ship),tow=towStation(s)
 assert.equal(towFast(ship(4)),false)
 assert.equal(towKey(ship(4),tow,'ArrowLeft'),false)
 const press=(code,shift)=>assert.ok(towKey(s,tow,code,shift))
 press('ArrowUp');press('ArrowUp',true);press('ArrowUp')
 press('Digit2');press('ArrowUp',true)
 const original=snapshot(s)
 for(let j=0;j<30;j++){
  for(const i of [0,1])towCommand(s,tow,i,'select')
  press('Digit2');press('Digit1')
 }
 assert.deepEqual(snapshot(s),original)
 assert.deepEqual(s.tugs.map(t=>t.order),[.45,-.25])
 press('ArrowLeft')
 assert.equal(s.tugs[0].order,-.45)
 press('ArrowDown',true)
 press('ArrowDown')
 assert.deepEqual(s.tugs.map(percent),[10,25])
 press('ArrowDown');press('ArrowDown')
 assert.deepEqual(s.tugs.map(percent),[0,25])
 press('ArrowUp')
 assert.equal(s.tugs[0].order,-.10)
 assert.equal(s.events.length,1)
 press('Space')
 assert.deepEqual(s.tugs.map(percent),[0,0])
 assert.equal(s.events.length,3)
 press('KeyT')
 assert.equal(tow.mode,'ship')
 for(const key of ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'])assert.equal(towKey(s,tow,key),false)
 press('Digit1')
 assert.equal(tow.mode,'tug')
 for(const key of ['KeyW','KeyA','KeyS','KeyD'])press(key)
 assert.equal(s.bell,0)
 assert.equal(s.wheel,0)
})
test('one-percent relative drags start at the held order, clamp and reverse cleanly',()=>{
 const s=stopped(ship),tow=towStation(s)
 const drag=delta=>towCommand(s,tow,0,'drag',delta)
 drag(56);drag(1);drag(0);drag(-3)
 assert.equal(s.tugs[0].order,.54)
 drag(162);drag(-1)
 assert.equal(s.tugs[0].order,.99)
 drag(-102);drag(1)
 assert.equal(s.tugs[0].order,.01)
 towCommand(s,tow,0,'stop')
 assert.equal(s.tugs[0].order,0)
})
test('keyboard-only approach, turn, stop and paired push fit the original three-star limits',()=>{
 for(const coarse of [false,true]){
  const s=ship(4)
  while(s.t<145){
   if(s.ticks===64*60||s.ticks===108.5*60)bell(s,-1)
   step(s)
  }
  assert.ok(towFast(s))
  const tow=towStation(s)
  const tap=key=>assert.ok(towKey(s,tow,key,coarse))
  function order(i,dir){
   tap('Digit'+i)
   tap(dir)
   for(let j=0;j<(coarse?4:10);j++)tap('ArrowUp')
  }
  function run(time){for(let i=0;i<Math.round(time*60);i++)step(s)}
  order(1,'ArrowRight');order(2,'ArrowLeft');run(50.4)
  tap('Space');run(10.5);assert.ok(docking(s).aligned)
  order(1,'ArrowLeft');order(2,'ArrowLeft');run(39.9)
  tap('Space');run(12)
  assert.equal(s.status,'won');assert.equal(s.stars,3)
  assert.equal(s.scrapes,0);assert.equal(s.corrections,10)
 }
})
test('Enter and L safely release both lines only when alongside',()=>{
 for(const code of ['Enter','KeyL']){
  const s=stopped(ship),tow=towStation(s)
  for(const i of [0,1])towCommand(s,tow,i,'step',40)
  towKey(s,tow,code)
  assert.deepEqual(s.tugs.map(percent),[40,40])
  s.x=110;s.yaw=Math.PI
  assert.ok(docking(s).alongside)
  towKey(s,tow,code)
  assert.deepEqual(s.tugs.map(percent),[0,0])
  assert.deepEqual(s.events,['release','release'])
 }
})
test('a low-speed steering attempt gets an immediate redirect, spaced by four seconds until power is used',()=>{
 const s=stopped(ship),tow=towStation(s)
 towKey(s,tow,'ArrowRight')
 assert.match(tow.alert,/rudder.*1 or 2.*power/)
 assert.equal(tow.lastAlert,0)
 const empty=towStation(s)
 towKey(s,empty,'Digit2')
 towKey(s,empty,'ArrowDown')
 assert.match(empty.alert,/Stern tug.*0%.*↑/)
 assert.deepEqual(s.tugs.map(percent),[0,0])
 const line=tow.alert
 s.t=3.999
 towKey(s,tow,'KeyW')
 assert.equal(tow.alert,line)
 assert.equal(tow.lastAlert,0)
 s.t=4
 towKey(s,tow,'KeyA')
 assert.match(tow.alert,/T for the wheel/)
 towKey(s,tow,'KeyT')
 s.t+=4
 assert.equal(towKey(s,tow,'ArrowLeft'),false)
 assert.match(tow.alert,/Use the tugs/)
 towKey(s,tow,'Digit2');towKey(s,tow,'ArrowUp')
 assert.equal(tow.alert,'')
 towKey(s,tow,'Space')
 s.t+=6
 towKey(s,tow,'ArrowLeft');towKey(s,tow,'KeyS')
 assert.equal(tow.alert,'')
})
