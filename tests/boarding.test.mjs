import test from 'node:test'
import assert from 'node:assert/strict'
import {ship,step,snapshot} from '../src/sim.js'
import {board,boarding,climbTime,crestAt,period} from '../src/boarding.js'
const to=(s,t)=>{while(s.t<t&&s.status==='playing')step(s)}
test('board from a rising deck or wait for the next swell',()=>{
 for(const attempt of [0,1,2]){
  const s=ship(0)
  assert.equal(boarding(s).canGrab,false)
  to(s,crestAt-.6)
  assert.ok(snapshot(s).boarding.crest)
  for(let i=0;i<attempt;i++){
   to(s,crestAt+(i+.5)*period)
   board(s)
   assert.ok(boarding(s).splash>0)
   assert.equal(s.status,'playing')
  }
  to(s,crestAt+attempt*period)
  board(s)
  assert.equal(boarding(s).climbing,true)
  to(s,s.t+climbTime+.1)
  assert.equal(s.status,'boarded');assert.equal(s.stars,0)
 }
})
