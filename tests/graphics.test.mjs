import test from 'node:test'
import assert from 'node:assert/strict'
import {quality,pacing} from '../src/graphics.js'

test('Pixel limits hold for a high-DPI monitor and option keys cycle in both directions of quality',()=>{
 const p=quality('garbage')
 assert.equal(p.mode,'auto')
 for(const setting of ['auto','high','low']){
  assert.equal(p.mode,setting)
  assert.ok(3840*2160*p.ratio(3840,2160,2)**2<3.81e6)
  assert.ok(p.ratio(1366,768,1)<=1)
  assert.equal(p.reflections,setting!=='low')
  p.next()
 }
 assert.equal(p.mode,'auto')
})
test('Steady pressure can select cheaper water, short hitches do not, the game returns to detail slowly',()=>{
 const p=quality('auto')
 const original=p.ratio(1280,720,1)
 const run=(n,ms)=>{let changes=0;for(let i=0;i<n;i++)changes+=+p.frame(ms/1000);return changes}
 assert.equal(run(600,16.7),0)
 assert.equal(run(7,180),0)
 assert.equal(run(180,16.7),0)
 assert.ok(run(300,38)>0)
 assert.ok(p.ratio(1280,720,1)<original)
 assert.equal(p.reflections,false)
 assert.equal(run(90,16.7),0)
 assert.ok(run(2000,16.7)>0)
 assert.equal(p.reflections,true)
 assert.equal(p.ratio(1280,720,1),original)
})
test('Fixed picture modes retain the selected reflection and scale',()=>{
 for(const mode of ['low','high']){
  const p=quality(mode),q=p.ratio(1920,1080,1.5)
  for(let i=0;i<500;i++)assert.equal(p.frame(.17),false)
  assert.equal(p.reflections,mode==='high')
  assert.equal(p.ratio(1920,1080,1.5),q)
 }
})
test('Automatic detects a slow WebGL presenter even when the display runs at 120 Hz',()=>{
 let tick=0,latency=7,alive=0,peak=0
 const gl={
  TIMEOUT_EXPIRED:1,SYNC_GPU_COMMANDS_COMPLETE:2,flush(){},
  fenceSync(){alive++;peak=Math.max(peak,alive);return {done:tick+latency}},
  deleteSync(){alive--},clientWaitSync(f){return tick<f.done?1:0}
 }
 const pacer=pacing({backend:{isWebGLBackend:true},getContext:()=>gl}),p=quality()
 const run=n=>{
  let changes=0
  for(let i=0;i<n;i++,tick++){
   if(!pacer.ready())continue
   if(p.submission(tick*1000/120))changes++
   pacer.submitted()
  }
  return changes
 }
 const initial=p.ratio(1280,720,1)
 assert.equal(run(600),2)
 assert.equal(peak,2)
 assert.equal(p.reflections,false)
 assert.ok(p.ratio(1280,720,1)<initial)
 latency=1
 run(1600)
 assert.equal(p.reflections,true)
 assert.equal(p.ratio(1280,720,1),initial)
})
test('a pause and duplicate timestamps have no weight in a fresh observation window',()=>{
 const p=quality()
 for(let i=0;i<59;i++)assert.equal(p.submission(i*50),false)
 p.restart()
 for(let i=0;i<60;i++){
  const now=103000+i*50
  for(const t of [now,now,now-4,NaN])assert.equal(p.submission(t),false)
 }
 assert.equal(p.submission(106000),true)
 assert.equal(p.reflections,true)
})
