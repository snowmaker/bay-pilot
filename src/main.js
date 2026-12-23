import {radioOpen,radioClear} from './fleet.js'
import {loadHarbor} from './lading.js'
import {printTrack} from './postcard.js'
import {quality,labels,pacing} from './graphics.js'
import {soundscape} from './sound.js'
import {downloadChart} from './postcard.js'
import {overhead} from './overhead.js'
import {bindTugs,showTowNotice} from './tow-panel.js'
import {towKey,towStation,towFast,handoverTime} from './tug-helm.js'
import {board} from './boarding.js'
import {seek} from './seek.js'
import * as T from 'three/webgpu'
import {ship,STEP,step,bell,helm,snapshot,calm} from './sim.js'
import {createScene} from './scene.js'
import {hint} from './mentor.js'
import {showChart} from './lesson.js'
import {playingHUD} from './hud.js'
import {wheelControls} from './inputs.js'
import {displayState,direct,presets} from './cameras.js'
import {readBook,entry,saveBook} from './ledger.js'
import {cards} from './cards.js'

const $=id=>document.getElementById(id),q=new URLSearchParams(location.search)
const game={chart:false,expanded:false,s:null,book:readBook(),mode:'title',age:0,elapsed:0,cam:'bridge',preset:null}
const picture=quality(q.get('quality')||game.book.graphics)
const sounds=soundscape(game.book)
const renderer=new T.WebGPURenderer({canvas:$('bay'),antialias:true,forceWebGL:q.has('gl')})
const camera=new T.PerspectiveCamera(58,1,.22,20500)
camera.layers.enable(1);camera.layers.enable(3)
let world,above,pacer,acc=0,last=0,stamp=0,frames=0,release
let manual=q.has('manual'),dirty=true,stillFrame=false
const keys=new Set()
function stage(mode){
 if(mode==='pause'||mode==='title'||mode==='brief'||mode==='result'||mode==='logbook')sounds.silence()
 if(mode==='playing')picture.restart()
 game.mode=mode;game.age=0;keys.clear();release?.();dirty=true
}
function reset(level=1,mode='playing'){
 sounds.silence()
 game.s=ship(level)
 game.engineIntro=0
 game.chart=game.expanded=false;game.elapsed=acc=0;game.cam='bridge';game.preset=null
 $('chartKey').setAttribute('aria-pressed','false')
 stage(mode)
}
function resize(){
 const width=innerWidth,height=innerHeight
 renderer.setPixelRatio(picture.ratio(width,height,devicePixelRatio))
 world?.ocean.setReflection(picture.reflections)
 renderer.setSize(width,height,false)
 camera.aspect=width/height;camera.updateProjectionMatrix()
 dirty=true
}
function action(name,n){
 const {s,book,mode}=game
 switch(name){
  case 'home':reset(1,'title');break
  case 'start':if(book.unlocked===1||book.stars[5])reset(0);else reset(book.unlocked,'brief');break
  case 'intro':reset(0);break
  case 'bypass':reset(1,'brief');break
  case 'board':board(s);break
  case 'book':reset(1,'logbook');break
  case 'voyage':if(n>=1&&n<=book.unlocked)reset(n,'brief');break
  case 'begin':case 'retry':reset(s.level);break
  case 'next':if(s.level>=5)reset(1,'logbook');else reset(s.level+1,'brief');break
  case 'chart':
   game.chart=!game.chart;game.expanded=false
   $('chartKey').setAttribute('aria-pressed',String(game.chart))
   showChart(s,game.chart);break
  case 'expand':game.expanded=!game.expanded;break
  case 'view':release?.();game.cam=game.cam==='chase'?'bridge':'chase';game.preset=null;break
  case 'tow':engageTug('KeyT');break
  case 'hint':hint(s);sounds.say(s.hint);break
  case 'graphics':{
   book.graphics=picture.next();saveBook(book)
   resize();syncGraphics();break
  }
  case 'audio':{
   book.volume=!book.volume
   if(book.volume)sounds.unlock()
   else sounds.silence()
   saveBook(book)
   syncVolume();break
  }
  case 'pause':if(mode==='playing')stage('pause');break
  case 'resume':if(mode==='pause')stage('playing');break
  case 'skip':stage('result');break
  case 'print':if(mode==='result'||mode==='crash'&&s.course)downloadChart(s);break
 }
}
const rudderKeys=['ArrowLeft','ArrowRight','KeyA','KeyD']
function clearRudder(){
 for(const code of rudderKeys)keys.delete(code)
}
function engageTug(key,shift=false){
 const s=game.s
 if(!s.tow||game.mode!=='playing')return false
 if(!key){wake();return true}
 const handled=towKey(s,s.tow,key,shift)
 if(handled||key==='KeyC'||key==='Tab'||key==='KeyH')s.tow.intro=0
 showTowNotice(s)
 if(!handled)return false
 // Keys already held during a mode switch cannot turn the wheel on return.
 clearRudder()
 wake()
 return true
}
function control(key,shift=false){
 const {mode,s}=game
 if(mode==='aboard'&&(key==='Space'||key==='Enter')){stage('brief');return}
 if(key==='KeyG'){action('graphics');return}
 if(key==='KeyM'){action('audio');return}
 if(key==='Escape'||key==='KeyP'){
  if(mode==='pause')action('resume')
  else if(mode==='playing')action('pause')
  else if(mode==='brief'||mode==='logbook')action('home')
  else if(mode==='arrival')action('skip')
  return
 }
 if(key==='KeyR'&&mode!=='title'&&mode!=='logbook'){action('retry');return}
 if((key==='Space'||key==='Enter')&&mode!=='playing'){
  action(({title:'start',brief:'begin',pause:'resume',replay:'retry',crash:'retry',arrival:'skip',result:'next'})[mode])
  return
 }
 if(mode!=='playing')return
 if(s.level===0){
  if(key==='Space')action('board')
  if(key==='Enter')action('bypass')
  return
 }
 if(engageTug(key,shift))return
 if(key==='Tab')action('chart')
 if(key==='KeyC')action('view')
 if(key==='KeyH')action('hint')
 if(key==='Space'){
  // Midships cancels the current turn, even if the arrow comes up a
  // beat later. A fresh press can turn the wheel again immediately.
  clearRudder()
  helm(s,0)
 }
 if(key==='KeyW'||key==='ArrowUp')bell(s,1)
 if(key==='KeyS'||key==='ArrowDown')bell(s,-1)
}
function tick(){
 const {s,mode}=game
 if(mode==='pause')return
 game.elapsed+=STEP;game.age+=STEP
 if(mode==='aboard'&&game.age>=3.25)stage('brief')
 if(mode==='replay'&&game.age>=6.8)stage('crash')
 if(mode==='arrival'&&game.age>=7)stage('result')
 if(mode!=='playing')return
 if(s.tow?.intro>0){
  s.tow.intro=Math.max(0,s.tow.intro-STEP)
  return
 }
 if(s.tow?.alert&&s.t-s.tow.lastAlert>=3.75)s.tow.alert=''
 if(game.engineIntro>0)game.engineIntro-=STEP
 if(s.hinted)s.hintAge+=STEP
 if(s.level===3&&!s.ticks&&!game.preset)sounds.say(radioOpen)
 const axis=s.tow?.mode==='tug'?0:Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
 s.fast=!axis&&(keys.has('ShiftLeft')||keys.has('ShiftRight'))&&calm(s)
 for(let i=0;i<(s.fast?4:1);i++) {
  if(i)game.elapsed+=STEP
  step(s,axis)
  if(towFast(s)&&!s.tow){
   s.tow=towStation(s)
   clearRudder()
   release?.()
   if(!game.preset){
    s.tow.intro=handoverTime
    game.cam='chase'
    if(game.chart)action('chart')
   }
  }
  if(s.releasedAt===s.t)sounds.say(radioClear)
  if(!calm(s))s.fast=false
  if(s.status==='boarded'){
   const leftover=acc
   reset(1,'aboard');acc=leftover
   sounds.say("Pilot’s aboard. She’s yours.")
   break
  }
  if(s.status==='missed'){stage('crash');break}
  if(s.status==='won'){entry(game.book,s);stage('arrival');break}
  if(s.status==='crash'){stage('replay');break}
 }
}
function advance(seconds){
 acc+=seconds
 while(acc>=STEP-1e-9){acc-=STEP;tick()}
}
function syncGraphics(){
 const el=$('picture')
 if(el){
  el.textContent='Picture · '+labels[picture.mode]
  el.title='Change the picture quality · G'
 }
}
function syncVolume(){
 const audible=game.book.volume
 document.body.classList.toggle('muted',!audible)
 for(const el of document.querySelectorAll('[data-action="audio"]')){
  el.title=(audible?'Mute':'Enable sound')+' · M'
  el.setAttribute('aria-label',el.title);el.setAttribute('aria-pressed',String(audible))
 }
}
let painted=-1,inked
function draw(){
 const {s,mode,cam,preset,elapsed}=game
 sounds.update(game)
 const shown=displayState(game)
 world.update(shown,elapsed)
 direct(game,camera,world,shown)
 world.forView(shown,camera,elapsed)
 $('hud').hidden=!!preset
 $('live').hidden=mode!=='playing'
 const stats=!preset&&mode==='playing'?snapshot(s):null
 renderer.info.reset()
 above(game,stats?.clearance)
 world.render(camera)
 pacer.submitted()
 window.__tris=renderer.info.render.triangles
 window.__calls=renderer.info.render.drawCalls
 if(stats){
  // Teach the engine in the lull after the first steering lesson, or
  // at the first change of order if the pilot tries it sooner.
  if(!game.book.engineLesson&&s.level&&!stillFrame&&(s.t-s.lastBell<2||s.level===1&&s.t>=22&&s.t<40&&!s.lesson.key)){
   game.book.engineLesson=true
   game.engineIntro=7
   saveBook(game.book)
  }
  playingHUD(s,stats,cam,keys,world,camera,game.engineIntro>0)
 }
 $('inset').hidden=!game.chart||!stats||!s.level
 if(!$('inset').hidden){
   $('inset').classList.toggle('big',game.expanded)
   if(s!==inked||Math.abs(painted-s.t)>.28){
    printTrack($('chart'),s,'inset')
    inked=s;painted=s.t
   }
 }
 if(cards(game)){syncVolume();syncGraphics()}
 if(mode==='aboard'){
  const light=Math.min(1,game.age/.69)
  $('card').style.setProperty('--handoff',light*light*(3-2*light))
 }
 s.events.length=0
 dirty=false
}
let wasActive=false
// Read the old key state up to each input edge. Two keyboard events
// between consecutive pictures must still turn the wheel. The rAF stamp
// may precede an event already processed, so never move the clock back.
function elapse(now){
 if(manual||document.hidden||!(now>last))return
 const dt=Math.min(.25,(now-last)*.001)
 last=now;advance(dt)
}
function frame(now){
 if(!document.hidden){
  elapse(now)
  if(dirty||(!manual&&game.mode!=='pause'&&pacer.ready())){
   if(!wasActive){stamp=now;frames=0;picture.restart()}
   if(!manual&&game.mode==='playing'&&picture.submission(now))resize()
   draw()
   frames++
   if(now-stamp>=1000){window.__fps=Math.round(frames*10000/(now-stamp))/10;stamp=now;frames=0}
  }
 }
 wasActive=!manual&&!document.hidden&&game.mode!=='pause'
 requestAnimationFrame(frame)
}
// Public shot names can be visited in any order. Reconstruct each scripted
// passage with the same simulation steps as play, without writing a score.
function seekShot(p){
 reset(p.level)
 const s=game.s
 seek(s,p)
 if(towFast(s))s.tow=towStation(s)
 if(p.chart&&s.level)action('chart')
 game.elapsed=game.age=s.t
 s.events.length=0
}
function setCam(p){
 if(p==='telegraph')p='engine' // Preserve previously published camera commands.
 if(typeof p==='string')p=presets.find(v=>v.name===p)
 if(!p||(!p.mode&&(!Array.isArray(p.pos)||!Array.isArray(p.look))))return false
 if(p.mode&&p.mode!=='chase'&&p.mode!=='bridge')return false
 if(p.level!==undefined){
  if(!Number.isInteger(p.level)||p.level<0||p.level>5||!(Math.abs(p.time||0)<3600))return false
  seekShot(p)
 }else if(p.mode&&game.mode==='title')reset(1)
 if((p.still??!!p.name)){
  stillFrame=true;manual=true;keys.clear();release?.()
 }
 if(p.mode){game.cam=p.mode;game.preset=null}
 else game.preset=p
 draw()
 return true
}
function jump(n){
 if(!Number.isInteger(n)||n<0||n>5)return false
 if(stillFrame){manual=q.has('manual');stillFrame=false}
 reset(n);draw();last=performance.now()
 return true
}
function wake(){
 if(manual&&!q.has('manual')){manual=stillFrame=false;last=performance.now()}
 dirty=true
}
function setup(){
 syncVolume()
 new ResizeObserver(([entry])=>{
  const height=entry.target.offsetHeight
  if(height)$('live').style.setProperty('--keys-height',height+'px')
 }).observe($('legend'))
 addEventListener('pointerdown',sounds.unlock,{passive:true,capture:true})
 addEventListener('keydown',sounds.unlock,{passive:true,capture:true})
 const freeWheel=wheelControls($('bay'),camera,world.ship.wing,()=>game.mode==='playing'&&game.s.level>0&&game.cam==='bridge'&&!game.preset,()=>game.s)
 const freeTows=bindTugs(()=>game.mode==='playing'&&!!game.s.tow&&!game.preset,()=>game.s,engageTug)
 release=()=>{freeWheel();freeTows()}
 $('hud').addEventListener('click',e=>{
  if(e.target.closest('#sister')&&CRANE_GAME_URL.startsWith('CRANE_')){
    e.preventDefault();$('sisterNote').hidden=false;return
  }
  const btn=e.target.closest('[data-action]')
  if(btn&&!btn.disabled){wake();action(btn.dataset.action,+btn.dataset.level);btn.blur()}
 })
 addEventListener('resize',resize)
 addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if((e.code==='Enter'||e.code==='Space')&&e.target.matches?.('button,a')&&!e.target.closest('#towing'))return
  if(e.code==='Enter'&&e.target.closest?.('#towing'))e.preventDefault()
  if(e.code.startsWith('Arrow')||e.code==='Space'||(e.code==='Tab'&&game.mode==='playing'&&game.s.level&&!e.shiftKey))e.preventDefault()
  if(e.repeat||e.code==='Tab'&&e.shiftKey)return
  const mode=game.mode
  if(mode==='playing')elapse(e.timeStamp)
  wake()
  if(mode!==game.mode&&e.code!=='KeyR')return
  keys.add(e.code);control(e.code,e.shiftKey)
 })
 addEventListener('keyup',e=>{
  if(!keys.has(e.code))return
  if(game.mode==='playing')elapse(e.timeStamp)
  keys.delete(e.code)
 })
 // Give a dragged wheel, a tug and a stepped telegraph the same clock.
 const edge=e=>{if(game.mode==='playing')elapse(e.timeStamp)}
 for(const type of ['pointerdown','pointerup','pointermove'])addEventListener(type,e=>{
  if(type!=='pointermove'||e.buttons)edge(e)
 },{capture:true,passive:true})
 addEventListener('blur',()=>{keys.clear();release?.()})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)sounds.silence()
  if(document.hidden&&game.mode==='playing'&&!manual)stage('pause')
  last=performance.now()
 })
}
async function start(){
 await renderer.init()
 pacer=pacing(renderer)
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.14
 resize()
 const onProgress=(name,u)=>{
  $('reading').textContent=name
  $('loadBar').style.width=(3+94*u)+'%'
  $('loadPct').textContent=Math.round(u*100)+'%'
 }
 const assets=await loadHarbor(renderer,onProgress)
 onProgress('Stand by for the pilot',1)
 world=createScene(assets,renderer,picture)
 world.ocean.setReflection(picture.reflections)
 above=overhead(renderer,world,camera)
 reset(1,'title')
 setup()
 // ?views= selects a camera reel for short local reviews. Named shots
 // outside the reel remain available by name through __setCam.
 const viewList=new Set(['bridge','chase',...(q.get('views')||'').split(',')])
 const reel=q.has('views')?presets.filter(c=>viewList.has(c.name)):presets
 Object.assign(window,{
  __cams:reel,__setCam:setCam,__fps:0,__tris:0,
  __level:jump,
  __state:()=>({...snapshot(game.s),tow:game.s.tow,mode:game.mode,chart:game.chart,age:game.age,frozen:manual,shot:game.preset?.name??null,paused:game.mode==='pause',cam:game.cam,
   unlocked:game.book.unlocked,audio:sounds.state(),graphics:{mode:picture.mode,reflections:picture.reflections,calls:window.__calls,triangles:window.__tris,
    width:renderer.domElement.width,height:renderer.domElement.height},backend:renderer.backend.isWebGPUBackend?'WebGPU':'WebGL2'}),
  __advance:(t,render=true)=>{manual=true;if(Number.isFinite(t)&&t>=0)advance(t);if(render)draw();return window.__state()},
  __play:()=>{last=performance.now();manual=stillFrame=false},__freeze:()=>{manual=true;stillFrame=false},
 })
 draw()
 $('loading').hidden=true
 last=stamp=performance.now()
 requestAnimationFrame(frame)
}
start().catch(e=>{
 console.error(e)
 $('loading').innerHTML='<h1>Bay Pilot</h1><em id="problem"></em>'
 $('problem').textContent=location.protocol==='file:'?'Serve the Bay Pilot folder over HTTP to load the ship and scenery.':'Could not open the harbor. Check the assets folder and enable WebGPU or WebGL 2, then reload.'
})
