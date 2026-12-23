import * as T from 'three/webgpu'
import {V} from './kit.js'
import {helm,bell,wrap,DEG,clamp} from './sim.js'
const caster=new T.Raycaster(),inv=new T.Matrix4(),ray=new T.Ray()
export function inFace(camera,e,object){
 const x=e.clientX/innerWidth*2-1,y=1-e.clientY/innerHeight*2
 caster.setFromCamera({x,y},camera)
 object.updateWorldMatrix(true,false)
 ray.copy(caster.ray).applyMatrix4(inv.copy(object.matrixWorld).invert())
 const d=-ray.origin.z/ray.direction.z
 const p=ray.at(d,V())
 return {angle:Math.atan2(p.x,p.y),r:d>0?p.length():Infinity,x:p.x,y:p.y}
}
export function wheelControls(canvas,camera,wing,active,getState){
 let drag=null
 function target(e){
  const hub=inFace(camera,e,wing.wheel.parent)
  if(hub.r<.56)return {kind:'wheel',...hub}
  const rim=inFace(camera,e,wing.dials.engine.object)
  if(rim.r<.313&&Math.abs(rim.angle)<136*DEG)return {kind:'telegraph',...rim}
  if(rim.r<.445 && Math.abs(wrap(rim.angle-getState().bell*30*DEG))<.32)return {kind:'telegraph',...rim}
  return null
 }
 function order(e){
  const f=inFace(camera,e,wing.dials.engine.object)
  if(f.r<.068||Math.abs(f.angle)>147*DEG)return
  const s=getState(),notch=clamp(Math.round(f.angle/(30*DEG)),-4,4)
  if(notch!==s.bell)bell(s,notch-s.bell)
 }
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||!active()||drag)return
  const hit=target(e)
  if(!hit)return
  const s=getState()
  if(hit.kind==='wheel'&&hit.r<.104){helm(s,0);return}
  drag={...hit,pointer:e.pointerId}
  canvas.setPointerCapture(e.pointerId)
  canvas.style.cursor='grabbing'
  if(hit.kind==='telegraph')order(e)
  e.preventDefault()
 })
 canvas.addEventListener('pointermove',e=>{
  if(!active()){canvas.style.cursor='';drag=null;return}
  if(!drag){
   const t=target(e)
   canvas.style.cursor=t?t.kind==='telegraph'||t.r<.104?'pointer':'grab':''
   return
  }
  if(e.pointerId!==drag.pointer)return
  const s=getState()
  if(drag.kind==='telegraph')order(e)
  else{
   const hit=inFace(camera,e,wing.wheel.parent)
   if(hit.r<.057)return
   const dx=wrap(hit.angle-drag.angle)
   helm(s,s.wheel+dx/(DEG*12));drag.angle=hit.angle
  }
 })
 function release(e){
  if(!drag||e.pointerId===drag.pointer){drag=null;canvas.style.cursor=''}
 }
 for(const event of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(event,release)
 return ()=>{drag=null;canvas.style.cursor=''}
}
