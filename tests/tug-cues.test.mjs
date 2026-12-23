import {stopped} from './orders.mjs'
import {ship,step,snapshot} from '../src/sim.js'
import {tugOrder,docking} from '../src/basin.js'
import {towPrompt} from '../src/tow-controls.js'
import assert from 'node:assert/strict'
import {test} from 'node:test'

// React to the visible instructions, without seeing the angle, drift or speed.
// Give the player time to reach each tug and finish a pair of orders.
function follow(gap,reaction,power){
 const s=stopped(ship),queue=[]
 function pair(bow,stern){
  queue.push([s.t+reaction,0,bow],[s.t+reaction+gap,1,stern])
 }
 let last=''
 while(s.t<195&&s.status==='playing'){
  while(queue.length&&queue[0][0]<=s.t){
   const [,i,v]=queue.shift()
   tugOrder(s,i,v)
  }
  if(!queue.length&&s.ticks%3===0){
   const cue=towPrompt(s,snapshot(s),true).replaceAll('&nbsp;','')
   if(cue!==last){
    if(cue.startsWith('Pull the bow · Push'))pair(power,-power)
    if(cue.startsWith('Stop both tugs'))pair(0,0)
    if(cue.startsWith('Push both')||cue.startsWith('Nudge both'))pair(-power,-power)
    if(cue.startsWith('Small turn')){
     const order=cue.includes('Bow →')?.25:-.25
     pair(order,-order)
    }
    last=cue
   }
  }
  step(s)
 }
 return s
}
test('36 tug runs using only the prompts, including staggered releases and partial orders',()=>{
 let clean=0,three=0
 for(const power of [1,.85,.65])for(const gap of [.4,.9,1.7,2.5])for(const reaction of [.35,.85,1.45]){
  const s=follow(gap,reaction,power)
  assert.equal(s.status,'won',JSON.stringify({power,gap,reaction,state:docking(s)}))
  if(!s.scrapes)clean++
  if(s.stars===3)three++
 }
 assert.equal(clean,36)
 assert.ok(three>=8)
})
