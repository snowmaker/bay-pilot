import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readModel} from './model-load.mjs'
import {climbing} from '../src/climb.js'
import {boarding,crestAt,period} from '../src/boarding.js'

// Two missed crests widen the window. If the launch is still rising, the
// pilot can catch a lower step with his first foot as the other boot rises.
test('the first pull clears a rising launch without a kick or foot slip',async()=>{
 const pose=climbing(await readModel('pilot'))
 let covered=0
 for(const swell of [0,1,2,3,4,6,7,11,26]){
  const mid=crestAt+swell*period
  for(const offset of [-84,-80,-78,-77,-76,-75,-71,-62,-54,-48,-43,-29]){
   const grab=Math.round(mid*60+offset)/60
   if(!boarding({t:grab,splash:0,misses:2}).canGrab)continue
   covered++
   const last={}
   for(let i=0;i<=87;i++){
    const {move,report}=pose({grab,t:grab+i/60,splash:0,misses:2})
    for(const {s,foot,arm} of report){
     const knee=move.position['Knee_'+s]
     if(i)assert.ok(knee.distanceTo(last[s])<.113,'knee jumped at '+grab+' + '+i+'/60')
     last[s]=knee.clone()
     assert.ok(move.position['Wrist_'+s].distanceTo(arm.x)<.00025)
     assert.ok(move.position['Ankle_'+s].distanceTo(foot.x)<.00025)
    }
   }
  }
 }
 assert.ok(covered>=100)
})
