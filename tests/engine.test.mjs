import test from 'node:test'
import assert from 'node:assert/strict'
import {ship,bell,snapshot,step} from '../src/sim.js'
import {engineOrders,waterSpeed} from '../src/engine.js'
import {readBook,saveBook} from '../src/ledger.js'

test('all nine engine orders have plain labels and measured speed lags the lever',()=>{
 const s=ship()
 const initial=snapshot(s)
 assert.equal(initial.engineOrder,'Half ahead')
 assert.equal(waterSpeed(initial.speed),'12.5 kn')
 bell(s,-7)
 for(let i=0;i<9;i++){
  const a=snapshot(s)
  assert.equal(a.engine,i-4)
  assert.equal(a.engineOrder,engineOrders[i])
  if(i<4)assert.match(a.engineOrder,/astern \(reverse\)$/)
  if(i===4)assert.equal(a.engineOrder,'Stop')
  if(i>4)assert.match(a.engineOrder,/ahead$/)
  assert.equal(a.speed,initial.speed)
  if(i<8)bell(s,1)
 }
 assert.equal(new Set(engineOrders).size,9)
 assert.equal(s.events.filter(e=>e==='bell').length,9)
 bell(s,-6)
 assert.equal(snapshot(s).engineOrder,'Slow astern (reverse)')
 step(s)
 assert.ok(snapshot(s).speed>12)
 assert.equal(waterSpeed(-.03),'0.0 kn')
 assert.equal(waterSpeed(-1.62),'−1.6 kn')
})
test('engine plaque is new for legacy logbooks, then remembered without changing scores',()=>{
 let saved=JSON.stringify({unlocked:3,stars:[0,2,3],best:[0,341,275]})
 globalThis.localStorage={getItem:()=>saved,setItem:(k,v)=>{saved=v}}
 const book=readBook()
 assert.equal(book.engineLesson,false)
 book.engineLesson=true
 saveBook(book)
 assert.deepEqual(readBook(),book)
})
