import assert from 'node:assert/strict'
import {ship,step,helm,motion,DEG} from '../src/sim.js'
let clean=0,won=0,three=0
for(const delay of [.06,.15,.26,.32,.48,.54,.63,.8,1.1,1.2,1.34,1.4]){
 const s=ship();let last='',next='',due=0,action=''
 while(s.status==='playing'&&s.t<325){
  const q=s.lesson.key
  if(q!==last){due=s.t+delay;next=q;last=q}
  if(s.t>=due&&next!==action){action=next;if(action==='Space')helm(s,0)}
  step(s,action==='←'?-1:action==='→'?1:0)
 }
 if(s.status==='won'){won++;if(!s.scrapes)clean++;if(s.stars===3)three++}
 console.log(delay.toFixed(2),'s to follow the prompt,',s.status,s.stars,'stars,',s.corrections,'orders')
}
console.log(won,'of 12 passed,',clean,'clean,',three,'three-star')
assert.equal(won,12);assert.equal(clean,12);assert.ok(three>=10)
const s=ship()
for(let i=0;i<180;i++)step(s,i<60?-1:0)
const start=s.yaw
helm(s,0)
for(let i=0;i<480;i++)step(s)
assert.ok(start-s.yaw>DEG*1.2)
const track=ship()
for(let i=0;i<62*60;i++)step(track)
const m=motion(track)
assert.ok(m.track-track.yaw>DEG*3)
