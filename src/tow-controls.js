import {engineOrders as bells} from './engine.js'
// Compare the available water with the coast at today's shaft speed.
// A little extra water gives the pilot time to change the engine speed.
export function approachBell(s,d){
 const room=s.z-d.runout
 if(s.bell>=1&&room>8)return s.z>444?2:1
 if(s.bell<0&&room< -5)return s.u>.3?-3:-1
 if(s.bell===0){
  if(room>17)return s.z>444?2:1
  if(room< -18)return s.u>.3?-3:-1
 }
 return 0
}
export function towPrompt(s,a,chase){
 const d=a.docking,orders=s.tugs.map(t=>t.order)
 if(d.approach){
  const engine=approachBell(s,d)
  if(s.bell!==engine)return '<kbd>'+(s.bell>engine?'↓':'↑')+'</kbd> &nbsp; '+bells[engine+4]+(engine?'':' &nbsp; · &nbsp; Check her way')
  if(s.bell===0)return 'Engine stopped &nbsp; · &nbsp; Tugs checking headway'
  if(Math.abs(s.x+5)>50)return 'Stay between the marks &nbsp; · &nbsp; <kbd>Tab</kbd> Chart'
  if(s.z<158)return 'Stand by to stop'
  if(s.t-s.lastBell<4||s.z<522&&s.bell===2)return bells[s.bell+4]+' &nbsp; · &nbsp; Basin ahead'
  if(s.t<7)return 'Keep the red buoys to starboard'
  return ''
 }
 if(!chase&&!s.turned&&d.angle<4&&!orders.some(Boolean))return '<kbd>C</kbd> &nbsp; See both tugs in chase view'
 if(d.alongside)return orders.some(Boolean)?'<kbd>Enter</kbd> &nbsp; Let go alongside':d.stopped?'Holding alongside…':'Let her settle at the berth'
 if(!s.turned&&d.angle<25){
  if(orders[0]&&!orders[1])return orders[0]>0?'Push the stern · 2  ←  ↑':'Pull the stern · 2  →  ↑'
  if(!orders[0]&&orders[1])return orders[1]>0?'Push the bow · 1  ←  ↑':'Pull the bow · 1  →  ↑'
  if(orders[0]*orders[1]>0)return 'Opposite directions turn her · Pull bow, push stern'
  if(Math.abs(d.rate)<.3&&d.angle<4)return orders[0]?'Keep turning · Watch the stern swing':'Pull the bow · Push the stern · 100%'
 }
 // With a slow turn, allow time for the first few steps of power to
 // take effect. A second stop cue here would cancel the requested nudge.
 if(s.turned&&orders[0]*orders[1]<0&&Math.abs(d.error)<28&&Math.max(...orders.map(Math.abs))<=.5){
  const side=Math.sign(orders[0]),coast=d.rate*18.8/3
  if(side*(d.error-coast)>1.1)return 'Hold the small turn'
  return 'Stop both tugs · Space'
 }
 if(d.angle<111&&!s.turned&&Math.abs(d.rate)>.3)return 'Keep turning · Watch the stern swing'
 if(d.remaining>3.5&&d.error*d.rate>0&&Math.abs(d.rate)>.56&&orders[0]*orders[1]<0)return 'Keep turning &nbsp; · &nbsp; '+Math.round(d.remaining)+'° until release'
 if(Math.abs(d.rate)>.64&&(orders[0]||orders[1]))return 'Stop both tugs · Space'
 if(Math.abs(d.rate)>.48)return 'Let the swing ease'
 if(Math.abs(d.error)>4.5){
   if(orders[0]||orders[1])return 'Stop both tugs · Space'
   return d.error>0?'Small turn · Bow → Pull · Stern ← Push':'Small turn · Bow ← Push · Stern → Pull'
 }
 if(d.gap<Math.max(9,d.drift+4)&&(orders[0]||orders[1]))return 'Stop both tugs · Space'
 if(d.gap>10&&(orders[0]>=0||orders[1]>=0)&&s.v>-.32)return 'Push both tugs · Build power evenly'
 if(Math.abs(s.z)>18&&d.gap<=11)return s.z<0?'Very slow ahead to line up':'Very slow astern (reverse) to line up'
 if(d.gap>11&&orders.some(Boolean))return 'Stop both about '+Math.round(Math.max(9,d.drift+3))+' m from the berth'
 if(!d.alongside&&s.v>-.19)return 'Nudge both tugs · Push'
 return 'Let her coast to the fenders'
}
