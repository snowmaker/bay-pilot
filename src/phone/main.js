import {soundscape} from '../sound.js'
import {KNOT,DEG,clamp} from '../sim.js'
import {newWatch,sail,setCourse,orderSpeed,workTugs} from './passage.js'
import {coastalView} from './render.js'
import {cargo} from './art.js'
import {panel} from './ui.js'

const query=new URLSearchParams(location.search)
const bookKey='bayPilot.shortWatches.1'
function read(){
 const book={stars:[0,0,0,0,0,0],volume:true}
 try{
  const saved=JSON.parse(localStorage.getItem(bookKey))
  if(saved){
   for(let i=1;i<6;i++)book.stars[i]=clamp(saved.stars[i]|0,0,3)
   book.volume=saved.volume!==false
  }
 }catch{}
 return book
}
const g={book:read(),p:newWatch(),time:0,mode:'title',cam:'bridge',quick:false,gripping:false,latched:false}
const sounds=soundscape(g.book)
const curtain=document.getElementById('departure')
const report=(message,n)=>{
 curtain.querySelector('small').textContent=message
 const track=curtain.querySelector('[role=progressbar]')
 track.setAttribute('aria-valuenow',String(n))
 track.firstElementChild.style.width=n+'%'
}
const reload=()=>{
 if(curtain.querySelector('button'))return
 const b=document.createElement('button')
 b.textContent='Reload the game';b.style.marginTop='20px';b.onclick=()=>location.reload()
 curtain.append(b)
}
const save=()=>{try{localStorage.setItem(bookKey,JSON.stringify(g.book))}catch{}}
const buzz=n=>{if(navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate(n)}
const {app,sea,rim,settings,update,resize,draw}=panel(g)
const gl=sea.getContext('webgl2',{antialias:true,alpha:false,stencil:false,powerPreference:'low-power',preserveDrawingBuffer:false})
const slim=query.has('low')||query.get('quality')==='low'
let manual=query.has('manual'),renderer,assets,lost=false,dirty=true,resizing=true
let last=0,frames=0,stamp=0,arrival=0,back='title',grip=null
let tier=slim?2:0,slow=0,fast=0,density=1,framesAtTier=0
const visible=()=>!lost&&!document.hidden&&renderer
const active=()=>g.mode==='playing'||g.mode==='title'||g.mode==='arrival'
function scale(){
 const w=app.clientWidth,h=app.clientHeight
 const cap=[610000,409000,263000,160000][tier]
 density=Math.min(devicePixelRatio,1.55,Math.sqrt(cap/(w*h)))
 const x=Math.round(w*density),y=Math.round(h*density)
 if(sea.width!==x)sea.width=x
 if(sea.height!==y)sea.height=y
}
function size(){
 const v=visualViewport
 const w=Math.round(v?.width||innerWidth),h=Math.round(v?.height||innerHeight)
 if(w<1||h<1)return
 resize(w,h);scale()
 resizing=false;dirty=true
}
function adjust(rate){
 if(manual||g.mode!=='playing'||slim||framesAtTier<.9)return
 // Use sustained performance, not the shader compilation frames. Keep
 // instrument text, hit targets and the chart at full CSS resolution.
 slow=rate<26?slow+1:0;fast=rate>49?fast+1:0
 if((slow>=2&&tier<3)||(fast>=9&&tier>0)){
  tier+=slow>=2?1:-1
  scale();slow=fast=framesAtTier=0
 }
}
function paint(dt=.12){
 if(resizing)size()
 if(!visible())return
 const {p,mode,cam,time}=g
 const camera=mode==='title'||mode==='book'&&back==='title'?'title':cam
 renderer.view.lowerInset=g.inset||0
 renderer.view.upperInset=g.upper||0
 renderer.view.station=g.station
 const {triangles,calls}=renderer.render(p.s,camera,time,sea.width,sea.height,tier<2)
 draw(dt,renderer.view)
 window.__tris=triangles;window.__calls=calls
 dirty=false
}
function stopGrip(latch=false){
 const previous=grip
 grip=null;g.gripping=g.quick=false
 if(previous&&app.hasPointerCapture(previous.id))app.releasePointerCapture(previous.id)
 if(g.p.pressed&&!latch)workTugs(g.p,false)
 g.latched=latch&&g.p.pressed
 dirty=true
}
function screen(mode){
 stopGrip()
 g.mode=mode;last=performance.now()
 if(mode!=='playing'&&mode!=='arrival')sounds.silence()
 update();dirty=true
}
function start(n){
 if(!renderer||lost)return
 stopGrip()
 g.p=newWatch(n);g.cam='bridge';g.time=0
 screen('playing')
}
function finish(){
 const p=g.p,win=p.s.status==='won'
 if(win){
  g.book.stars[p.level]=Math.max(g.book.stars[p.level]||0,p.s.stars)
  save()
 }
 if(!manual)buzz(win?[14,70,25]:58)
 arrival=0
 screen('arrival')
}
function step(dt){
 const {p,mode,cam}=g
 if(!active()||lost)return
 g.time+=dt
 if(mode==='playing'){
  const hold=grip?.active&&grip.phase===p.phase
  const steady=p.route&&p.trim===0&&p.age-p.lastWin>1.25&&p.distance>140
  const tide=p.level===5&&p.s.z>360&&!p.forecast.early&&!p.forecast.late&&p.age-p.orderAt>1.5
  g.quick=!!(hold&&(steady||tide))
  // Time compression drops out at the marks. The ship keeps the last
  // chosen heading. Only a new touch can follow a new recommendation.
  sail(p,dt*(g.quick?2:1))
  if(p.level===4&&!p.pressed)g.latched=false
  if(grip&&p.phase!==grip.phase){
   g.quick=false;grip.active=false
   grip.phase=p.phase;grip.changed=false
   grip.startAt=grip.x
  }
  if(p.s.status!=='playing')finish()
 }else if(mode==='arrival'){
  arrival+=dt
  if(arrival>1.04)screen('result')
 }
 sounds.update({s:p.s,mode:g.mode,cam})
 p.s.events.length=0
}
function frame(now){
 if(!visible()){last=0;return}
 // The slow harbor panorama can idle at 30 Hz. A tap wakes it immediately.
 if(!manual&&!dirty&&g.mode==='title'&&now-last<32)return
 const dt=last?clamp((now-last)*.001,0,.125):0
 last=now
 if(!manual&&active())step(dt)
 if(dirty||!manual&&active()){
  paint(manual?.12:dt)
  if(!manual){
   frames++;framesAtTier+=dt
   if(now-stamp>=1000){
    const rate=frames*1000/(now-stamp)
    window.__fps=Math.round(rate*10)/10;adjust(rate)
    frames=0;stamp=now
   }
  }
 }
}
let pending=0
function schedule(){
 if(!pending&&!document.hidden&&!lost)pending=requestAnimationFrame(now=>{
  pending=0;frame(now)
  if(!manual&&active()||dirty)schedule()
 })
}
const refresh=()=>{dirty=true;schedule()}
function wake(){sounds.unlock()}
function touch(fn,n){
 if(!visible())return
 wake()
 const {level,s}=g.p
 switch(fn){
  case 'start':start(1);break
  case 'book':back=g.mode;screen('book');break
  case 'choose':start(n);break
  case 'next':if(s.status==='won'&&level===5)screen('title')
   else start(level+(s.status==='won'?1:0));break
  case 'camera':g.cam=g.cam==='bridge'?'chase':'bridge';break
  case 'retry':start(level);break
  case 'back':screen(back);break
  case 'pause':screen('paused');break
  case 'resume':screen('playing');break
  case 'volume':
   g.book.volume=!g.book.volume
   if(g.book.volume)wake();else sounds.silence()
   save();settings();break
  case 'full':
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
   else document.documentElement.requestFullscreen().catch(()=>{})
   break
 }
 refresh()
}

function handle(e,first){
 if(!grip||g.mode!=='playing'||grip.id!==e.pointerId)return
 const {p}=g,x=e.clientX-grip.left
 grip.x=x
 if(grip.kind==='wheel'){
  // Keeping a thumb down across a waypoint is fine. The next deliberate
  // sweep (rather than touch jitter) takes the new course.
  if(!grip.active&&Math.abs(x-grip.startAt)<5)return
  grip.active=true
  const trim=p.trim
  const target=rim.xOf(p.aim)
  const finger=x+grip.offset
  const value=Math.abs(finger-target)<=Math.max(24,grip.w*.065)?p.aim:rim.bearing(finger)
  if(value!==p.course||first&&!p.adjusted){
   setCourse(p,value,!grip.changed)
   grip.changed=true
   if(trim!==0&&p.trim===0)buzz(12)
  }
 }else if(grip.kind==='detents'){
  const before=p.s.bell
  orderSpeed(p,Math.floor(5*x/grip.w))
  if(before!==p.s.bell)buzz(14)
 }else if(first&&grip.kind==='pull'){
  workTugs(p,true);buzz(22)
 }
 refresh()
}
app.addEventListener('pointerdown',e=>{
 if(g.mode!=='playing'||grip||e.button!==0)return
 const el=e.target.closest('#wheel,#detents,#pull')
 if(!el||el.disabled)return
 e.preventDefault()
 wake()
 if(el.id==='pull'&&g.latched){stopGrip();buzz(16);refresh();return}
 const {left,width:w}=el.getBoundingClientRect()
 let offset=0
 if(el.id==='wheel'){
  const d=rim.xOf(g.p.course)+left-e.clientX
  if(Math.abs(d)<15&&Math.abs(rim.xOf(g.p.aim)+left-e.clientX)>24)offset=d
  g.gripping=true
 }
 grip={id:e.pointerId,kind:el.id,left,w,offset,phase:g.p.phase,active:true,age:g.p.age,when:performance.now()}
 app.setPointerCapture(e.pointerId)
 handle(e,true)
})
app.addEventListener('pointermove',e=>{if(grip)handle(e,false)})
for(const name of ['pointerup','pointercancel','lostpointercapture']){
 app.addEventListener(name,e=>{
  if(grip?.id!==e.pointerId)return
  const latch=name==='pointerup'&&grip.kind==='pull'&&g.p.age-grip.age<.32&&
   (manual||performance.now()-grip.when<355)
  stopGrip(latch);refresh()
 })
}
app.addEventListener('click',e=>{
 const b=e.target.closest('[data-fn]')
 if(b)touch(b.dataset.fn,Number(b.dataset.id))
})
for(const name of ['contextmenu','dragstart','selectstart','gesturestart','gesturechange','gestureend','dblclick']){
 document.addEventListener(name,e=>e.preventDefault(),{passive:false})
}
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false})
document.addEventListener('touchend',wake,{passive:true,capture:true})
document.addEventListener('pointerdown',wake,{passive:true,capture:true})
function reshape(){
 if(grip||g.latched)stopGrip()
 resizing=true;refresh()
}
addEventListener('resize',reshape)
addEventListener('orientationchange',reshape)
visualViewport?.addEventListener('resize',reshape)
document.addEventListener('fullscreenchange',()=>{settings();reshape()})
function suspend(){
 if(g.mode==='playing')screen('paused')
 else if(g.mode==='arrival')screen('result')
 sounds.silence();last=0
 refresh()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else reshape()})
addEventListener('pagehide',suspend)
addEventListener('pageshow',reshape)
sea.addEventListener('webglcontextlost',e=>{
 e.preventDefault();lost=true
 suspend();curtain.hidden=false
 report('Restoring the view',28)
 setTimeout(()=>{if(lost)reload()},4500)
})
function failure(error){
 lost=true
 sounds.silence();curtain.hidden=false
 report(!gl?'3D needs WebGL 2 in your browser':'Couldn’t open the harbor',0)
 reload()
 console.error('Bay Pilot',error)
}
sea.addEventListener('webglcontextrestored',()=>{
 try{
  if(!assets)return location.reload()
  renderer=coastalView(gl,assets.geometry,assets.images)
  lost=false;tier=Math.max(tier,2)
  size();paint();curtain.hidden=true;refresh()
 }catch(err){failure(err)}
})

function state(){
 const {mode,p,cam,quick,time}=g,{s}=p
 return {touch:true,mode,level:p.level,cam,age:p.age,time,phase:p.phase,progress:p.progress,quick,
  status:s.status,stars:s.stars,reason:s.reason,ship:{x:s.x,z:s.z,yaw:s.yaw,heading:s.yaw/DEG,speed:s.u/KNOT,rudder:s.rudder,shaft:s.shaft,wheel:s.wheel,r:s.r},
  aim:p.aim,course:p.course,trim:p.trim,orders:p.orders,distance:p.distance,held:p.held,power:p.pressed,latched:g.latched,
  t:s.t,bell:s.bell,dock:p.dock,forecast:p.forecast,book:g.book,grip:grip?.kind,
  paused:mode==='paused',frozen:manual,audio:sounds.state(),graphics:{mode:'mobile',api:'webgl2',tier,reflections:tier<2,density,
   width:sea.width,height:sea.height,lost,triangles:window.__tris,calls:window.__calls}}
}
async function boot(){
 if(!gl)throw Error('WebGL 2 unavailable')
 report('Gathering the crew',23)
 assets=await cargo(report)
 if(lost)return
 renderer=coastalView(gl,assets.geometry,assets.images)
 update();size();paint()
 report('Ready to sail',100)
 Object.assign(window,{
  __fps:0,__level:n=>{start(clamp(n|0,1,5));paint()},
  __state:state,__cams:[{name:'bridge'},{name:'chase'}],
  __setCam:p=>{g.cam=(p?.name||p)==='chase'?'chase':'bridge';paint()},
  __advance:(dt=0,present=true)=>{
   manual=true
   let n=clamp(Number(dt)||0,0,180)
   while(n>1e-7&&active()&&!lost){const stepSize=Math.min(.1,n);step(stepSize);n-=stepSize}
   if(present)paint(Math.max(dt,.08))
   return state()
  },
  __freeze:()=>{manual=true},__play:()=>{last=performance.now();manual=false;refresh()}
 })
 curtain.hidden=true
 stamp=last=performance.now();refresh()
}
boot().catch(failure)
