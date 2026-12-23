import {V} from './kit.js'
import {clamp} from './sim.js'
import {buoyLesson,tagText,tagLayout} from './buoy-lesson.js'

const $=id=>document.getElementById(id)
const pos=V(),bow=V()
function drawTag(el,b,kind,warning,w,h,staff,world,camera,belowLamp){
 const alert=b.side===warning
 el.hidden=!kind&&!alert
 if(el.hidden)return
 const lamp=world.buoy?.(b)
 if(lamp)lamp.localToWorld(pos.set(0,4.54,0))
 else pos.set(b.x,4.54,b.z)
 pos.applyMatrix4(camera.matrixWorldInverse)
 const behind=pos.z>=-.1
 if(!behind)pos.applyMatrix4(camera.projectionMatrix)
 const pin={x:behind?(pos.x<0?0:w):w*(1+pos.x)/2,y:behind?h*.48:h*(1-pos.y)/2}
 const {x,y,edge,row,limit,safe}=tagLayout(w,h,pin,b.side,staff,belowLamp)
 const off=behind||pin.x<safe||pin.x>w-safe||pin.y>h*.52
 const face=el.querySelector('span')
 const variant=[b.number,kind,alert,w,h].join('-')
 if(el.dataset.variant!==variant){
  el.dataset.variant=variant
  el.dataset.number=b.number
  el.dataset.color=b.red?'red':'green'
  el.classList.toggle('warning',alert)
  el.classList.toggle('short',!alert&&kind!=='full')
  face.querySelector('b').textContent=tagText(b,kind,alert)
  face.querySelector('em').textContent=b.number
  el.tagWidth=face.offsetWidth
 }
 el.classList.toggle('outside',off)
 // A full label normally grows away from its lamp. Near the frame
 // boundary it slides back in and the short leader follows the lamp.
 const width=el.tagWidth
 const left=b.side<0
 const body=left?clamp(edge-width,safe,limit-width-32):clamp(edge,limit+32,w-width-safe)
 const attach=clamp(x,body+17,body+width-17)
 const dx=attach-x,dy=row-y
 el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'
 face.style.transform='translate('+(body-x).toFixed(1)+'px,calc('+(row-y).toFixed(1)+'px - 50%))'
 const leader=el.querySelector('i')
 leader.style.width=Math.hypot(dx,dy).toFixed(1)+'px'
 leader.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'
}
export function showBuoys(s,world,camera,bridge){
 const layer=$('buoyLesson'),lesson=buoyLesson(s)
 layer.hidden=!lesson
 if(!lesson)return
 const {marks,kind,warning,opacity}=lesson
 const w=innerWidth,h=innerHeight
 const staff=world.ship.root?world.ship.root.localToWorld(bow.set(0,25.64,-105.58)).project(camera).x:0
 layer.dataset.station=marks[0].station
 layer.style.opacity=opacity
 $('buoyRule').hidden=!(kind==='full'||kind==='outbound')
 $('outboundRule').hidden=kind!=='outbound'
 $('inboundRule').hidden=kind!=='full'
 // On the outbound bridge the radar fills the lower port window.
 // Lead up from the lights to leave its bearings visible throughout.
 const belowLamp=bridge&&s.level!==2
 for(const [i,b] of marks.entries())drawTag($('buoy'+i),b,kind,warning,w,h,(1+staff)*w/2,world,camera,belowLamp)
}
