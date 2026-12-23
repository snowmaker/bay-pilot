import {tugOrder,docking} from './basin.js'

export const towFast=s=>s.level===4&&s.course.next===5
export const percent=tug=>Math.round(Math.abs(tug.order)*100)
export function towStation(s){
 // Rig for the first turn with NO tension. The direction is independent
 // of effort, and survives a zero order so a tug can start again gently.
 return {mode:'tug',selected:0,dir:s.tugs.map((t,i)=>Math.sign(t.order)||(i?-1:1)),
  used:s.tugs.some(t=>t.order),lastAlert:-10,alert:'',intro:0,edits:[0,0]}
}
export function focusTug(tow,i){
 tow.mode='tug';tow.selected=i
}
export function towCommand(s,tow,i,command,delta=0){
 if(!towFast(s)||s.status!=='playing'||!s.tugs[i])return
 focusTug(tow,i)
 if(command==='select')return
 const tug=s.tugs[i],current=percent(tug)
 let value=current
 switch(command){
  case 'push':tow.dir[i]=-1;break
  case 'pull':tow.dir[i]=1;break
  case 'stop':value=0;break
  case 'step':case 'drag':value=Math.min(100,Math.max(0,current+Math.round(delta)));break
  default:return
 }
 const order=value?tow.dir[i]*value/100:0
 if(order===tug.order)return
 // One continuous trip up or down a lever counts as one correction, the
 // same as turning the wheel. A reversal or a separate stop counts anew.
 const stepped=command==='drag'||command==='step'
 const direction=stepped?Math.sign(value-current):0
 const sweep=stepped&&current>0&&tow.edits[i]===direction&&s.t-tug.last<1.5
 tugOrder(s,i,order,!sweep)
 tow.edits[i]=direction
 if(value){tow.used=true;tow.alert=''}
}
export function stopTugs(s,tow){
 const chosen=tow.selected,mode=tow.mode
 for(const i of [0,1])towCommand(s,tow,i,'stop')
 tow.selected=chosen;tow.mode=mode
}
// No clock penalty while reading the handover. The first command takes
// effect on the same input edge and cancels the remainder of the pause.
export const handoverTime=6
export function towGuidance(s,tow,key){
 if(tow.used||s.t-tow.lastAlert<4)return
 const sideways=key==='ArrowLeft'||key==='ArrowRight'
 let line=''
 if(tow.mode==='tug'){
  if(sideways&&percent(s.tugs[tow.selected])===0)
   line='The rudder won’t turn her yet. Pick 1 or 2, set the bow to Pull and the stern to Push, then use ↑ for power.'
  if(['KeyA','KeyD','KeyW','KeyS'].includes(key))
   line='You have the tugs. Use 1 or 2 to choose, ↑ ↓ for power. Press T for the wheel and engine.'
  if(key==='ArrowDown'&&!s.tugs[tow.selected].order)
   line=(tow.selected?'Stern':'Bow')+' tug is already at 0%. Press ↑ to add power.'
  if(key==='Space'&&s.tugs.every(t=>!t.order))
   line='Both tugs are stopped. Choose 1 or 2, then use ↑ for power.'
 }else if((sideways||key==='KeyA'||key==='KeyD')&&Math.abs(s.u)<.8){
  line='At this speed the rudder won’t turn her. Use the tugs. Pick 1 or 2, then ↑ for power.'
 }
 if(['Enter','NumpadEnter','KeyL'].includes(key)&&!docking(s).alongside)
  line='Let go when she’s alongside. For now, use 1 and 2 to work the tugs.'
 if(line){tow.alert=line;tow.lastAlert=s.t}
}
export function towKey(s,tow,key,shift=false){
 if(!tow||!towFast(s))return false
 towGuidance(s,tow,key)
 if(key==='KeyT'){
  tow.alert=''
  tow.mode=tow.mode==='tug'?'ship':'tug'
  return true
 }
 if(['Digit1','Digit2','Numpad1','Numpad2'].includes(key)){
  focusTug(tow,Number(key.at(-1))-1)
  return true
 }
 if(['KeyL','Enter','NumpadEnter'].includes(key)){
  if(docking(s).alongside)stopTugs(s,tow)
  return true
 }
 if(tow.mode!=='tug')return false
 const i=tow.selected
 if(key==='Space')stopTugs(s,tow)
 else if(key==='ArrowLeft'||key==='ArrowRight')towCommand(s,tow,i,key==='ArrowLeft'?'push':'pull')
 else if(key==='ArrowUp'||key==='ArrowDown')towCommand(s,tow,i,'step',(key==='ArrowUp'?1:-1)*(shift?25:10))
 else return ['KeyW','KeyS','KeyA','KeyD'].includes(key)
 return true
}
