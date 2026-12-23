import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ship,step,snapshot,bell} from '../src/sim.js'
import {towStation,towKey,towFast} from '../src/tug-helm.js'
import {towPrompt} from '../src/tow-controls.js'

// Steer off the live cues, with a reaction time, a delay between key
// taps and an extra pause to reach for the other tug. Never set force
// directly. Follow the same three moves as the printed tug card.
function play(gap,reaction,interval,coarse){
 const s=ship(4)
 while(!towFast(s)&&s.t<150){
  if(s.ticks===64*60||s.ticks===108.5*60)bell(s,-1)
  step(s)
 }
 assert.ok(towFast(s))
 s.tow=towStation(s)
 const commands=[]
 function add(key,shift=false,delay=interval){
  const at=commands.length?commands.at(-1).at+delay:s.t+reaction
  commands.push({at,key,shift})
 }
 function raise(i,power){
  add('Digit'+(i+1),false,gap)
  if(Math.sign(power)!==s.tow.dir[i])add(power<0?'ArrowLeft':'ArrowRight')
  const large=coarse||Math.abs(power)===.25
  for(let j=0;j<Math.abs(power*100)/(large?25:10);j++)add('ArrowUp',large)
 }
 let last=''
 while(s.t<300&&s.status==='playing'){
  while(commands.length&&commands[0].at<=s.t){
   const {key,shift}=commands.shift()
   assert.ok(towKey(s,s.tow,key,shift))
  }
  if(!commands.length&&s.ticks%3===0){
   const cue=towPrompt(s,snapshot(s),true).replace(/<[^>]+>/g,'')
   if(cue!==last){
    if(cue.startsWith('Pull the bow · Push')){raise(0,1);raise(1,-1)}
    if(cue.startsWith('Stop both tugs'))add('Space')
    if(cue.startsWith('Push both')||cue.startsWith('Nudge both')){
     // Split the bow increase around the stern order to keep her parallel.
     raise(0,-.5);raise(1,-1);raise(0,-.5)
    }
    if(cue.startsWith('Small turn')){
     const order=cue.includes('Bow →')?.25:-.25
     raise(0,order);raise(1,-order)
    }
    if(cue.startsWith('Enter'))add('Enter')
    last=cue
   }
  }
  step(s)
 }
 return s
}
test('48 keyboard dockings with measured gaps, 10% and 25% taps and a balanced push',()=>{
 for(const coarse of [true,false])for(const gap of [.25,.6,1.25,2])
  for(const reaction of [.35,1,1.6])for(const interval of [.15,.35]){
   const s=play(gap,reaction,interval,coarse)
   assert.deepEqual([s.status,s.stars,s.scrapes],['won',3,0],JSON.stringify({coarse,gap,reaction,interval,t:s.t}))
  }
})
