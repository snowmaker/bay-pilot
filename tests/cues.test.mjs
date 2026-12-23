import test from 'node:test'
import assert from 'node:assert/strict'
import {ship,step,snapshot,bell,helm} from '../src/sim.js'
import {prompt} from '../src/hud.js'

const idle=new Set()
const cue=(s,keys=idle)=>prompt(s,'bridge',keys,snapshot(s))[0]
// A slow reader checks the plaque every 0.1 s. They can only step the
// telegraph once a command has remained visible for their reaction time.
function follow(level,delay,start){
 const s=ship(level)
 let waiting='',since=0,cleared=null,portMet=false,starboard=null,steady=false
 const changes=[]
 while(s.status==='playing'&&s.t<354){
  if(s.t>=start&&s.ticks%6===0){
   const text=level===3&&s.releasedAt!=null&&s.t-s.releasedAt<6.6?'':cue(s)
   const key=text?.match(/<kbd>([↑↓])<\/kbd>/)?.[1]||''
   if(key!==waiting){waiting=key;since=s.t}
   if(waiting&&s.t-since>=delay){
    bell(s,key==='↑'?1:-1)
    changes.push(s.bell);waiting=''
   }
  }
  // Release at the compass readings called by the pilot, irrespective
  // of how long the engine order took. The binnacle reads whole degrees.
  if(level===5&&s.z< -139&&cleared===null)cleared=s.ticks
  if(cleared!==null){
   if(s.ticks%6===0){
    const heading=Math.round(snapshot(s).heading)
    if(!portMet&&heading<=103){helm(s,0);portMet=true}
    if(portMet&&s.x< -2128&&starboard===null)starboard=s.ticks
    if(starboard!==null&&!steady&&heading>=60){helm(s,0);steady=true}
   }
   step(s,s.ticks-cleared<120?-1:starboard!==null&&s.ticks-starboard<60?1:0)
   continue
  }
  const turn=level===3&&s.releasedAt!=null?s.ticks-Math.round((s.releasedAt+39.75)*60):-1
  if(turn===960)helm(s,0)
  step(s,turn>=0&&turn<96?-1:0)
 }
 return {s,changes}
}
test('engine plaques work for varying reaction times after the patrol order',()=>{
 for(const wait of [.4,.86,1.45,1.76,2.23,2.84,3.5]){
  const {s,changes}=follow(3,wait,6.1)
  assert.equal(s.status,'won',wait+' s reaction, orders '+changes.join(' '))
  assert.deepEqual(changes,[1,0,1,2,3])
  assert.equal(s.held,39)
  assert.equal(s.course.crossings.length,7)
  assert.equal(s.stars,3)
  assert.equal(s.scrapes,0)
 }
})
test('six telegraph reaction times still leave room for both turns after all four cranes clear',()=>{
 for(const wait of [.35,2,6,11,21,29]){
  const {s,changes}=follow(5,wait,0)
  assert.equal(s.status,'won')
  assert.deepEqual(changes,[3])
  assert.equal(s.stars,3)
  assert.equal(s.cleared,4)
  assert.ok(s.minClearance>0)
 }
})
test('hard-over cue follows the real rudder back to midships',()=>{
 const s=ship(1)
 for(let i=0;i<99;i++)step(s,1)
 assert.match(cue(s),/Space.*midships/i)
 helm(s,0);for(let j=0;j<3;j++)step(s)
 assert.doesNotMatch(cue(s),/Bow still steady|Midships now/)
 for(let i=0;i<160;i++)step(s)
 assert.doesNotMatch(cue(s),/Rudder moving|Midships now/)
})
