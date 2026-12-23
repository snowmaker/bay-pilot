// Actual browser input, accelerated presentation clock. This test never
// starts a level, changes the helm or awards a star through the game API.
import assert from 'node:assert/strict'
import {phones,session} from './phone-kit.mjs'
const args=process.argv.slice(2)
const list=args.filter(n=>!n.startsWith('--'))
const panel=name=>'[data-fn="'+name+'"]'
const book=from=>'#'+from+'Panel '+panel('book')
const next='#resultPanel '+panel('next')
const resume='#pausePanel '+panel('resume')
async function insetsOn({page,insets}){
 await page.evaluate(v=>{
  const root=document.documentElement,edges=['--st','--sr','--sb','--sl']
  edges.forEach((k,i)=>root.style.setProperty(k,v[i]+'px'))
  window.dispatchEvent(new Event('resize'))
  window.__advance(0)
 },insets)
}

async function first(k){
 const {id,page,rec,state,advance,tap,shot,check,center,finger,cdp}=k
 assert.ok(rec.info.coarse)
 assert.equal(rec.start.touch,true)
 assert.equal(rec.start.mode,'title')
 assert.deepEqual(rec.start.book.stars,[0,0,0,0,0,0])
 assert.ok(rec.start.graphics.density<=2)
 assert.ok(rec.start.graphics.width*rec.start.graphics.height<615000)
 if(args.includes('--insets'))await insetsOn(k)
 if(args.includes('--low'))assert.equal(rec.start.graphics.reflections,false)
 const see=async name=>{await shot(name);return check(name)}
 await see('01-title')
 await tap(panel('start'))
 const initial=await advance(.6)
 assert.equal(initial.mode,'playing')
 assert.equal(initial.level,1)
 assert.ok(initial.trim>0)
 assert.equal(initial.orders,0)
 await see('02-lesson')
 assert.equal((await state()).audio.status,'running')
 const mark=await center('#mark')
 if(cdp){
  const start=await center('#grip')
  await finger('Start',start)
  for(let j=1;j<=5;j++)await finger('Move',{x:start.x+(mark.x-start.x)*j/5,y:start.y+(mark.y-start.y)*j/5})
  assert.equal((await state()).trim,0)
  await finger('End')
 }else await tap(mark)
 const first=await advance(1.35)
 assert.equal(first.trim,0,'Guide must snap')
 assert.ok(first.ship.heading-first.aim>6,'The bow should still be catching up')
 assert.ok(first.ship.rudder<0,'The ship must be turning to port')
 await see('03-steady')
 await tap(panel('camera'))
 const chase=await advance(7)
 assert.equal(chase.cam,'chase')
 await see('04-stern')
 await tap(panel('camera'))
 const cue=await advance(15.2)
 assert.equal(cue.phase,1)
 await see('05-channel')
 await tap('#mark')
 const span=await advance(10)
 assert.equal(span.trim,0)
 await see('06-span')
 const turn=await advance(6.5)
 assert.equal(turn.phase,2)
 assert.ok(turn.trim<0,'The last leg is a right turn')
 await see('07-turn')
 await tap('#mark')
 const end=await advance(26)
 assert.equal(end.mode,'result')
 assert.equal(end.status,'won')
 assert.equal(end.stars,3)
 assert.ok(end.age>35&&end.age<84)
 rec.firstPass=end
 await see('08-result')
 await tap(book('result'))
 await see('09-logbook')
 assert.equal((await state()).book.stars[1],3)
 await tap(panel('back'))
 assert.equal((await state()).mode,'result')
}

async function later(k){
 const {rec,state,advance,tap,shot,check,center,finger,cdp}=k
 rec.later=[]
 const see=async name=>{await shot(name);return check(name)}
 const win=async n=>{
  const s=await state()
  rec.later.push(s)
  assert.equal(s.level,n)
  assert.equal(s.mode,'result','Result for '+n)
  assert.equal(s.status,'won','Win on '+n)
  assert.equal(s.stars,3,'Maximum stars on '+n)
  await see('win-'+n)
 }
 await tap(next)
 for(const [phase,at] of [1.7,15.6,33.7].entries()){
  const v=await advance(at-(await state()).age)
  assert.equal(v.phase,phase)
  if(phase===0)await see('10-fog')
  await tap('#mark')
  assert.equal((await state()).trim,0)
 }
 await advance(19)
 await win(2)
 await tap(next)
 await advance(1.7)
 await see('11-fleet')
 await tap('[data-order="0"]')
 assert.equal((await state()).bell,0)
 for(let t=0;t<40&&(await state()).ship.speed>3.26;t+=1)await advance(1,false)
 await advance(0)
 await see('12-idle')
 await tap('[data-order="1"]')
 assert.equal((await state()).bell,1)
 await advance(5)
 await see('13-hold')
 await advance(14)
 await win(3)
 await tap(next)
 await advance(1)
 await see('14-tugs')
 const tug=async n=>{
  const pos=await center('#pull')
  if(cdp)await finger('Start',pos)
  else await tap(pos)
  assert.ok((await state()).power,'Tugs working')
  for(let a=0;a<50;a++){
   const u=await state()
   const dist=n===0?u.dock.remaining:u.dock.gap-u.dock.drift
   if(dist<8)break
   await advance(Math.min(2,Math.max(.1,(dist-6)/35)),false)
  }
  const stop=await advance(0)
  assert.ok(stop.power)
  await see(n?'16-fenders':'15-swing')
  if(cdp)await finger('End')
  else await tap(pos)
  assert.ok(!(await state()).power)
 }
 await tug(0)
 for(let a=0;a<20&&(await state()).phase<2;a++)await advance(1,false)
 await advance(0)
 await tug(1)
 await advance(19)
 await win(4)
 await tap(next)
 await advance(2)
 await see('17-cranes')
 await tap('[data-order="3"]')
 assert.equal((await state()).bell,3)
 await advance(35.3)
 await see('18-pass')
 await advance(6.4)
 await see('19-ease')
 await tap('[data-order="2"]')
 assert.equal((await state()).bell,2)
 await advance(9)
 await win(5)
 rec.allStars=(await state()).book.stars
 assert.deepEqual(rec.allStars,[0,3,3,3,3,3])
 await tap(next)
 assert.equal((await state()).mode,'title')
}

async function safety(k){
 const {id,rec,page,state,advance,check,shot,tap}=k
 if((await state()).mode==='result'){
  await tap('#resultPanel '+panel('retry'))
 }else await tap(panel('start'))
 await advance(.18)
 const initial=page.viewportSize()
 await insetsOn(k)
 await advance(.12)
 const checkSafe=async name=>{await shot(name);return check(name)}
 rec.safe=(await checkSafe('safe-wheel')).safe
 await tap('#mark')
 assert.equal((await state()).trim,0)
 await tap(panel('pause'))
 const p=await advance(3)
 assert.equal(p.mode,'paused')
 await checkSafe('safe-pause')
 const audio='#pausePanel [data-fn=volume]'
 await tap(audio)
 assert.ok(!(await state()).audio.enabled)
 await tap(audio)
 assert.ok((await state()).audio.enabled)
 await tap(book('pause'))
 await checkSafe('safe-book')
 await tap(panel('back'))
 await tap(resume)
 assert.equal((await state()).age,p.age)
 await page.evaluate(()=>{['--st','--sr','--sb','--sl'].forEach(k=>document.documentElement.style.removeProperty(k))})
 const swap=id.includes('landscape')?{width:393,height:671}:{width:734,height:343}
 await page.setViewportSize(swap)
 await page.waitForFunction(size=>Math.abs(document.querySelector('main').clientWidth-size.width)<1,swap)
 await advance(.25);await checkSafe('rotate')
 await page.setViewportSize({...initial,height:initial.height-34})
 await page.waitForFunction(size=>Math.abs(document.querySelector('main').clientHeight-size.height+34)<2,initial)
 await advance(.25);await checkSafe('url-bar')
 await page.setViewportSize(initial)
 await advance(.5)
 assert.equal((await state()).trim,0)
 rec.fingers=await page.evaluate(()=>window.fingers)
 await page.reload()
 await page.waitForFunction(()=>!!window.__state)
 assert.equal((await state()).book.stars[1],3)
 await tap(book('title'))
 await check('reloaded')
}

for(const id of list.length?list:Object.keys(phones)){
 try{
  await session(id,{params:args.includes('--low')?'?manual&low':'?manual',verbose:args.includes('--verbose')},async k=>{
   await first(k)
   if(args.includes('--all'))await later(k)
   if(args.includes('--safe'))await safety(k)
  })
 }catch(err){
  process.exitCode=1
  console.error(err.stack?.slice(0,480))
 }
}
