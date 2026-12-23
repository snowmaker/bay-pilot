import {showBuoys} from './buoy-tags.js'
import {radioOpen,radioClear} from './fleet.js'
import {radarRange} from './scope.js'
import {showTugs} from './tow-panel.js'
import {towPrompt} from './tow-controls.js'
import {readingLesson} from './lesson.js'
import {voyages} from './voyages.js'
import {waterSpeed} from './engine.js'
import {movingHelm} from './sim.js'
import {V} from './kit.js'
const $=id=>document.getElementById(id)
export const formatTime=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
const cache={}
export function content(id,v){
 if(cache[id]===v)return
 cache[id]=v;$(id).innerHTML=v
}
export function setText(id,text){
 if(cache[id]===text)return
 cache[id]=text;$(id).textContent=text
}
const k=t=>'<kbd>'+t+'</kbd>'
const direction=(v)=>Math.round(Math.abs(v))<1?'Midships':(v<0?'Port ':'Stbd ')+Math.round(Math.abs(v))+'°'
export function prompt(s,view,keys,a){
 const t=s.t,c=s.crank?t-s.crank:99
 if(s.dents.length&&s.t-s.dents.at(-1).t<4.7)return ['Scrape &nbsp; · &nbsp; $'+s.repairs.toLocaleString('en-US')+' repairs &nbsp; · &nbsp; −1 ★']
 if(s.level===2){
  if(a.route?.danger)return ['Shore ahead &nbsp; · &nbsp; Check the chart']
  if(t<7)return ['Large echoes &nbsp; · &nbsp; Bridge piers']
  if(t<13)return ['Rings every '+radarRange(s)/4+' m &nbsp; · &nbsp; Bow points up']
  if(t<19&&Math.abs(s.wheel)>1)return [k('Space')+' &nbsp; Return to midships']
  if(t-s.lastBell<2.7)return [a.engineOrder]
 }
 if(s.level===3){
  const h=a.hold
  if(h.released){
   if(a.route.danger)return ['Shore ahead &nbsp; · &nbsp; Check the chart']
   if(s.bell<3&&s.z> -123)return [k('↑')+' &nbsp; Make half ahead']
   if(t-s.lastBell<3.3)return [a.engineOrder]
   if(s.course.next===3&&s.z< -115&&Math.abs(s.wheel)<.5)return ['Round the shoal to port']
   return ['']
  }
  if(Math.abs(s.x)>44&&!h.inside)return ['Outside the marks &nbsp; · &nbsp; '+(s.x>0?'Move to port':'Move to starboard')]
  if(s.z>h.coast+42&&s.z>89&&s.bell<=2)return s.bell<2?[k('↑')+' &nbsp; Slow ahead to the marks']:['']
  if(s.bell<0)return [k('↑')+' &nbsp; Bring her back to Stop']
  if(s.bell>1&&s.z>h.coast+4&&s.bell===2)return ['Get ready to stop the engine']
  if(s.bell>1||s.bell===1&&a.speed>3.93||s.z< -58&&s.bell>0&&(!h.valid||s.z< -65))
    return [k('↓')+' &nbsp; Ease back to Stop']
  if(!s.bell){
   if(s.z>=-50&&a.speed<=3.25||s.z>=-59&&a.speed<=2.95&&h.steady)
    return [k('↑')+' &nbsp; Very slow ahead']
   if(s.z< -50)return ['Let the ebb carry her back']
   if(t-s.lastBell<2.2)return ['Engine stopped &nbsp; · &nbsp; Still coasting']
   return ['Coast to 3 kn through water']
  }
  if(t-s.lastBell<2.3)return [a.engineOrder]
  if(!h.inside)return [s.z<0?'Past the marks &nbsp; · &nbsp; Let her drift back':'Falling astern &nbsp; · &nbsp; Come ahead']
  if(!h.steady)return ['Drifting '+h.drift+' &nbsp; · &nbsp; Aim for 0.6 kn or less']
  if(h.held<3)return ['Holding station']
 }
 if(s.level===5){
  const h=a.clearance
  if(h.cleared===4){
   if(s.z> -110)return ['All four through &nbsp; · &nbsp; Let the stern clear']
   if(a.route.danger)return ['Shore ahead &nbsp; · &nbsp; Check the chart']
   if(Math.abs(a.route.offset)>a.route.halfWidth)return [k('Tab')+' &nbsp; Outside the channel']
   if(a.route.next<=5&&s.z> -408)return ['Port turn &nbsp; · &nbsp; Steady on 056°']
   if(a.route.next<=6&&s.wheel< -9&&a.heading<104)return ['Meet the swing']
   if(s.x< -2000&&s.x> -2202)return ['Starboard turn &nbsp; · &nbsp; Steady on 074°']
   if(t-s.lastBell<2.5)return [a.engineOrder]
   return ['']
  }
  if(t>h.to)return ['Tide too high &nbsp; · &nbsp; '+k('R')+' &nbsp; Retry']
  if(t-s.lastBell<2.5)return [a.engineOrder]
  if(h.early)return [k('↓')+' &nbsp; Arriving early']
  if(h.late)return [k('↑')+' &nbsp; Running late']
  if(t-s.lastBell<7)return ['On time &nbsp; · &nbsp; Steady as she goes']
  if(h.under)return ['Crane '+h.index+' &nbsp; · &nbsp; Under the span']
  if(s.z<450)return ['Watch the crane tops']
 }
 if(s.level===4){
  if(s.tow?.mode==='ship'&&!a.docking.alongside)return [k('T')+' &nbsp; Return to tug control']
  return [towPrompt(s,a,view==='chase')]
 }
 if(s.level===1){
  const g=s.lesson
  if(!g?.call)return ['']
  const key=g.key?k(g.key)+' &nbsp; ':''
  return [key+g.call,['meet','wait'].includes(g.phase)]
 }
 return ['']
}
function positionRing(ring,world,camera){
 const g=world.ship.wing.dials.helm
 const centre=g.g.localToWorld(V()).project(camera)
 const edge=g.g.localToWorld(V(g.r*1.24,0,0)).project(camera)
 const d=Math.abs(edge.x-centre.x)*innerWidth
 ring.style.cssText='width:'+d+'px;height:'+d+'px;left:'+((centre.x+1)*50)+'%;top:'+((1-centre.y)*50)+'%'
}
let lastLevel
export function playingHUD(s,a,cam,keys,world,camera,engineIntro){
 const chase=cam==='chase'
 showBuoys(s,world,camera,!chase)
 showTugs(s,a,world,camera,chase,keys.has('ShiftLeft')||keys.has('ShiftRight'))
 const ladder=s.level===0
 $('enginePlate').hidden=ladder
 $('engineTip').hidden=ladder||!engineIntro
 if(!ladder){
  setText('engineOrder',a.engineOrder)
  setText('waterSpeed',waterSpeed(a.speed))
  $('enginePlate').classList.toggle('reverse',s.bell<0)
 }
 $('route').classList.toggle('station',s.level===3&&!a.hold.released)
 $('holdBar').hidden=!a.hold||a.hold.released
 if(s.level!==lastLevel){
  lastLevel=s.level
  $('ladderCue').hidden=!ladder
  $('legend').hidden=ladder
  $('actions').hidden=!ladder
  for(const el of document.querySelectorAll('#route .sailing i,#route .sailing #course,#route .sailing #speed'))el.hidden=ladder
  $('number').hidden=ladder
 }
 const shift=s.tow?.mode!=='tug'&&(keys.has('ShiftLeft')||keys.has('ShiftRight'))
 $('passage').hidden=ladder||!shift
 if(shift&&!ladder){
  $('passage').classList.toggle('fast',s.fast)
  const steering=movingHelm(s)||['KeyA','KeyD','ArrowLeft','ArrowRight'].some(v=>keys.has(v))
  setText('passage',s.fast?'4×  Fast forward':steering?'1×  At the wheel':readingLesson(s)?'1×  Pilot’s call':'1×  Close quarters')
 }
 if(ladder){
  const b=a.boarding
  setText('objective','Pilot station')
  setText('distance','04:48  ·  Outside the Golden Gate')
  $('chase').hidden=$('plaque').hidden=$('subtitle').hidden=$('focusRing').hidden=true
  $('grab').hidden=b.climbing
  content('grab',b.splash?'Missed it. Watch the next swell.':b.canGrab?k('Space')+' &nbsp; Grab the ladder':k('Space')+' &nbsp; Climb at the crest')
  $('grab').classList.toggle('atCrest',b.canGrab)
  return
 }
 setText('objective',voyages[s.level].title)
 $('plaque').classList.toggle('piloting',!!s.lesson?.call)
 $('plaque').classList.toggle('praise',s.lesson?.phase==='praise')
 setText('number',String(s.level).padStart(2,'0'))
 if(s.level===3&&!a.hold.released){
  const h=a.hold
  setText('distance',s.z>76?Math.round(s.z)+' m to hold':Math.floor(h.held)+' / '+h.required+' s')
  setText('speed',a.speed.toFixed(1)+' kn water')
  const ground=h.steady?a.sog:Math.max(a.sog,.61)
  setText('course',ground.toFixed(2)+' kn ground')
  $('route').classList.toggle('steady',h.valid)
  $('holdBar').classList.toggle('holding',h.valid)
  $('holdBar').firstChild.style.transform='scaleX('+(h.held/h.required)+')'
 }else{
  const job=a.docking
  const range=s.level===4&&!job.approach?Math.round(Math.abs(job.error))+'° to turn · '+Math.max(0,Math.round(job.gap))+' m to berth':
   s.level===5&&s.cleared<4?formatTime(s.t)+' · '+(s.z>0?Math.ceil(s.z)+' m to span':'Hold course'):
   Math.round(a.route.toMark).toLocaleString('en-US')+' m · '+a.route.mark
  setText('distance',range)
  setText('speed',(s.level===4?a.sog:a.speed).toFixed(1)+' kn')
  setText('course',String(Math.round(a.heading)%360).padStart(3,'0')+'°')
 }
 $('chase').hidden=!chase
 if(chase){
  setText('wheel',direction(s.wheel))
  setText('needle',direction(s.rudder))
  $('setmark').style.left=(50+s.wheel/35*49)+'%'
  $('actual').style.left=(50+s.rudder/35*49)+'%'
 }
 const [line,highlight]=prompt(s,cam,keys,a)
 content('plaque',line)
 $('plaque').hidden=!line||!!s.tow&&(!$('towIntro').hidden||!$('towToast').hidden)
 $('focusRing').hidden=!highlight||chase
 $('arc').classList.toggle('light',!!highlight&&chase)
 if(highlight&&!chase)positionRing($('focusRing'),world,camera)
 const showHint=s.hinted&&s.hintAge<6.6
 const clear=a.hold?.released&&s.t-s.releasedAt<6.6
 const patrol=s.level===3&&(s.t<6.1||clear)&&!showHint
 $('subtitle').hidden=!showHint&&!patrol
 $('subtitle').classList.toggle('wingCue',!chase||s.level===4)
 $('subtitle').classList.toggle('craneCue',s.level===5&&!chase)
 if((showHint&&!s.lesson?.key||patrol)&&s.t-s.lastHit>4.7)$('plaque').hidden=true
 if(showHint||patrol){
  setText('speaker',patrol?'Harbor patrol':'Bar pilot')
  setText('speech',patrol?(clear?radioClear:radioOpen):s.hint)
 }
 $('ask').title=s.hinted?'Ask the pilot again':'Ask the pilot · two stars maximum'
}
