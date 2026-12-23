// Separate checks for the things the deterministic watch cannot exercise:
// visibility changes, surface restoration, ordinary frame pacing and input
// after rotation. No mouse commands or JavaScript events to steer the ship.
import assert from 'node:assert/strict'
import {session} from './phone-kit.mjs'
const live=process.argv.includes('--live')
const devices=process.argv.slice(2).filter(n=>!n.startsWith('--'))
const total=Number(process.env.SAMPLE_MS||10000)
async function play(k){
 const {rec,tap,page,state,shot,check,id}=k
 await tap('[data-fn=start]')
 await page.waitForFunction(()=>window.__state().mode==='playing')
 await tap('#mark')
 const measure=await page.evaluate(async ms=>{
  const t0=performance.now()
  const start=__state(),times=[],states=[]
  let previous=t0,next=0
  await new Promise(done=>requestAnimationFrame(function sample(t){
   if(t>previous)times.push(t-previous)
   previous=t
   if(t-t0>next){states.push([Math.round(t-t0),__fps,__state().graphics.tier]);next+=1000}
   if(t-t0<ms)requestAnimationFrame(sample);else done()
  }))
  const region=times.slice(Math.floor(times.length*.4))
  const sort=region.slice().sort((a,b)=>a-b)
  const samplems=region.reduce((a,b)=>a+b,0)/region.length
  return {states,totalFrames:times.length,meanMs:samplems,meanFps:1000/samplems,
   median:sort[Math.floor(sort.length*.5)],p90:sort[Math.floor(sort.length*.90)],start,end:__state()}
 },total)
 rec.performance=measure
 assert.ok(measure.totalFrames>2)
 assert.equal(measure.end.trim,0)
 assert.ok(measure.end.age>0)
 assert.equal(measure.end.audio.status,'running')
 console.log('Frame sample',id,measure.meanFps.toFixed(1),measure.median.toFixed(1)+' ms median',measure.totalFrames,measure.end.graphics.tier)
 await shot('live');await check('live')
 await tap('[data-fn=pause]')
 const end=await state()
 await page.waitForTimeout(300)
 assert.equal(end.age,(await state()).age)
 assert.equal(end.mode,'paused')
}
async function life(k){
 const {rec,page,advance,check,tap,shot,state,finger,center,cdp}=k
 await tap('[data-fn=start]')
 await advance(.55)
 const info=await page.evaluate(()=>{
  const mobile=document.getElementById('watch'),css=getComputedStyle
  return {action:css(document.querySelector('#sea')).touchAction,over:css(document.body).overscrollBehavior,select:css(mobile).userSelect,
   full:!!document.fullscreenEnabled,rootWidth:document.documentElement.scrollWidth,rootHeight:document.documentElement.scrollHeight,
   dims:[window.innerWidth,window.innerHeight],desk:document.querySelector('#hud'),callout:css(mobile).webkitTouchCallout}
 })
 rec.surfaces=info
 assert.equal(info.action,'none')
 assert.ok([undefined,'none',''].includes(info.over))
 assert.equal(info.desk,null)
 assert.ok(info.rootHeight<=info.dims[1]+1&&info.rootWidth<=info.dims[0]+1)
 await tap('#mark')
 const start=await advance(2)
 assert.ok(start.ship.rudder<0)
 const mark=await center('#mark')
 if(cdp){
  const other={x:mark.x-107,y:mark.y+2}
  await finger('Start',mark)
  await finger('Start',mark,other)
  const fast=await advance(1)
  assert.ok(fast.quick)
  assert.equal(fast.course,start.course)
  await finger('End')
  assert.ok(!(await state()).grip)
  // Keep one finger down through a turn, up to the next mark.
  await finger('Start',mark)
  const near=await advance(10.7)
  assert.ok(!near.quick)
  await finger('End')
  await tap('#mark')
 }
 await advance(.4)
 // Playwright has no background-tab API in WebKit. Deliver the browser
 // visibility event with the same hidden state and verify time stays still.
 await page.evaluate(()=>{
  Object.defineProperty(document,'hidden',{value:true,configurable:true})
  document.dispatchEvent(new Event('visibilitychange'))
 })
 const bg=await state()
 assert.ok(bg.paused)
 assert.equal((await advance(15)).age,bg.age)
 await page.evaluate(()=>{
  delete document.hidden
  document.dispatchEvent(new Event('visibilitychange'))
 })
 await tap('[data-fn=resume]')
 await advance(.2)
 assert.equal((await state()).mode,'playing')
 rec.visibility=true
 const prior=await state()
 const hasLoss=await page.evaluate(()=>{
  const gl=document.getElementById('sea').getContext('webgl2')
  const ext=gl.getExtension('WEBGL_lose_context')
  window.__checkLoss=ext
  if(ext)ext.loseContext()
  return !!ext
 })
 if(hasLoss){
  await page.waitForFunction(()=>window.__state().graphics.lost)
  await shot('surface-lost')
  assert.ok((await state()).paused)
  await page.evaluate(()=>window.__checkLoss.restoreContext())
  await page.waitForFunction(()=>!window.__state().graphics.lost)
  await check('recovered')
  const recovered=await state()
  rec.restore={before:prior.ship,after:recovered.ship,age:recovered.age}
  assert.deepEqual(prior.ship,recovered.ship)
  assert.equal(prior.age,recovered.age)
  await tap('[data-fn=resume]')
  await advance(.5)
  await shot('surface-restored')
  assert.equal((await state()).mode,'playing')
 }else rec.restore='extension missing'
 await tap('[data-fn=pause]')
 const f='#pausePanel [data-fn=full]'
 const offered=await page.locator(f).isVisible()
 assert.equal(info.full,offered)
 if(offered){
  await tap(f)
  await page.waitForFunction(()=>!!document.fullscreenElement)
  await check('fullscreen')
  await tap(f)
  await page.waitForFunction(()=>!document.fullscreenElement)
  rec.fullscreen='entered and exited'
 }else rec.fullscreen='unavailable, hidden'
 console.log(rec.id,'visibility',rec.visibility,'loss',hasLoss,rec.fullscreen)
}
for(const id of devices.length?devices:['pixel7-portrait','iphone15-portrait']){
 try{
  await session(id,{params:live?'':'?manual'},live?play:life)
 }catch(err){console.log(err.stack?.slice(0,590));process.exitCode=1}
}
