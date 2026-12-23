import {V} from './kit.js'
import {percent,towCommand,stopTugs} from './tug-helm.js'

const $=id=>document.getElementById(id)
const names=['Bow','Stern']
function lever(name,i){
 return `<article class="tugUnit" id="lever${i}" data-unit="${i}" aria-label="${name} tug">
  <button class="tugName" data-tow="select"><kbd>${i+1}</kbd> ${name} tug <strong>0%</strong></button>
  <div class="leverBody">
   <div class="leverTrack" role="slider" aria-label="${name} tug power" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" title="Drag up or down to change effort"><i></i></div>
   <div class="tugOrders">
    <button data-tow="push" aria-label="${name} tug push">← Push</button><button data-tow="pull" aria-label="${name} tug pull">Pull →</button>
    <button class="increment" data-tow="less" aria-label="Reduce ${name.toLowerCase()} power by 10%" title="Shift-click for 25%">−10%</button><button class="increment" data-tow="more" aria-label="Increase ${name.toLowerCase()} power by 10%" title="Shift-click for 25%">+10%</button>
    <button class="letGo" data-tow="stop" aria-label="Let go ${name.toLowerCase()} tug">Let go · 0%</button>
   </div>
  </div>
 </article>`
}
export function bindTugs(active,getState,engage){
 $('tugUnits').innerHTML=names.map(lever).join('')
 const panel=$('towing'),drags=new Map()
 // Markers are selection targets, even on a second click or slight drag.
 // No screen coordinate ever represents a commanded power.
 panel.addEventListener('click',e=>{
  const button=e.target.closest('[data-tow]')
  if(!button||!active())return
  button.blur()
  const cmd=button.dataset.tow
  if(cmd==='switch'){engage('KeyT');return}
  if(cmd==='all'){
   const s=getState()
   if(s.tow.mode==='tug')engage('Space')
   else{stopTugs(s,s.tow);engage()}
   return
  }
  if(cmd==='finish'){engage('KeyL');return}
  const unit=button.closest('[data-unit]')
  if(!unit)return
  const i=Number(unit.dataset.unit),s=getState()
  engage(i?'Digit2':'Digit1')
  if(cmd==='more'||cmd==='less')
   towCommand(s,s.tow,i,'step',(cmd==='more'?1:-1)*(e.shiftKey?25:10))
  else towCommand(s,s.tow,i,cmd)
 })
 for(const i of [0,1]){
  const rail=$('lever'+i).querySelector('.leverTrack')
  rail.addEventListener('pointerdown',e=>{
   if(!active()||e.button!==0)return
   e.preventDefault()
   engage(i?'Digit2':'Digit1')
   rail.setPointerCapture(e.pointerId)
   const s=getState()
   drags.set(e.pointerId,{s,y:e.clientY,started:false,remainder:0,scale:100/(rail.clientHeight-18)})
  })
  const move=e=>{
   const d=drags.get(e.pointerId)
   if(!active()||!d||d.s!==getState())return
   const delta=d.y-e.clientY
   if(!d.started&&Math.abs(delta)<3)return
   d.started=true
   const change=d.remainder+delta*d.scale
   const step=Math.round(change)
   d.y=e.clientY
   d.remainder=change-step
   if(step){
    towCommand(d.s,d.s.tow,i,'drag',step)
    engage()
   }
  }
  rail.addEventListener('pointermove',move)
  rail.addEventListener('pointerup',e=>{move(e);drags.delete(e.pointerId)})
  for(const ev of ['pointercancel','lostpointercapture'])
   rail.addEventListener(ev,e=>drags.delete(e.pointerId))
 }
 return ()=>drags.clear()
}
function label(el,text){if(el.textContent!==text)el.textContent=text}
export function showTowNotice(s){
 const tow=s.tow
 const intro=tow.intro>0
 const message=tow.alert&&!tow.used&&s.t-tow.lastAlert<3.75?tow.alert:''
 $('towIntro').hidden=!intro
 $('towToast').hidden=!message
 label($('towToast'),message)
 $('towing').classList.toggle('makeFast',intro)
}
export function showTugs(s,a,world,camera,chase,coarse){
 const tow=s.tow
 $('towing').hidden=$('towKeys').hidden=!tow
 const controlling=tow?.mode==='tug'
 $('legend').classList.toggle('tugControl',controlling)
 if(!tow)return
 showTowNotice(s)
 const step=coarse?'25%':'10%'
 if($('towPanel').dataset.step!==step){
  $('towPanel').dataset.step=step
  for(const button of $('towPanel').querySelectorAll('.increment')){
   const raise=button.dataset.tow==='more',i=button.closest('[data-unit]').dataset.unit
   label(button,(raise?'+':'−')+step)
   button.setAttribute('aria-label',(raise?'Increase ':'Reduce ')+names[i].toLowerCase()+' power by '+step)
  }
 }
 $('towing').classList.toggle('byShip',!controlling)
 label($('controlMode'),controlling?'Tug control':'Ship control')
 label($('switchText'),controlling?'Ship':'Tugs')
 label($('keyMode'),controlling?'Ship control':'Tug control')
 $('stopBoth').hidden=a.docking.alongside
 $('stopBoth').querySelector('kbd').hidden=!controlling
 $('releaseBoth').hidden=!a.docking.alongside
 for(const [i,tug] of s.tugs.entries()){
  const selected=i===tow.selected,v=percent(tug),pull=tow.dir[i]>0
  const unit=$('lever'+i),marker=$('tug'+i)
  const box=unit.querySelector('.tugName'),slider=unit.querySelector('.leverTrack')
  unit.classList.toggle('chosen',selected&&controlling)
  box.setAttribute('aria-pressed',String(selected&&controlling))
  unit.querySelector('[data-tow="push"]').setAttribute('aria-pressed',String(!pull))
  unit.querySelector('[data-tow="pull"]').setAttribute('aria-pressed',String(pull))
  label(unit.querySelector('strong'),v+'%')
  if(unit.dataset.power!==String(v)){
   unit.dataset.power=v
   unit.style.setProperty('--effort',v+'%')
   slider.setAttribute('aria-valuenow',v)
  }
  marker.hidden=!chase
  if(!chase)continue
  const p=world.tugs.rigs[i].model.localToWorld(V(0,5,0)).project(camera)
  const x=(1+p.x)*innerWidth/2,y=(1-p.y)*innerHeight/2
  marker.style.left=x+'px';marker.style.top=y+'px'
  marker.style.setProperty('--thrust',v*.57+'px')
  marker.classList.toggle('port',!pull);marker.classList.toggle('off',!v)
  marker.setAttribute('aria-pressed',String(selected&&controlling))
  label(marker.querySelector('strong'),v?(pull?'Pull ':'Push ')+v+'%':names[i]+' tug')
 }
}
