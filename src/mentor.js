import {coastDistance} from './fleet.js'
import {integrate,wrap,DEG} from './sim.js'
import {onLine,routes} from './navigation.js'
import {crossing} from './tide.js'
import {docking} from './basin.js'

// H runs two short dead-reckoning trials in memory, never touching the real
// wheel or the replay. Look at the gap with this helm and with it centred.
export function forecast(s,midships){
 const ahead={...s,wheel:midships?0:s.wheel}
 for(let j=0;j<464&&ahead.z>0;j++){
  ahead.t+=.25;integrate(ahead,.25)
  if(Math.abs(ahead.yaw)>Math.PI*.68)break
 }
 return ahead
}
function followChannel(s){
 const c=s.course,r=routes[s.level]
 if(!c||!r)return 'Keep the marks either side of her.'
 const reach=Math.min(c.distance+Math.max(267,s.u*92),r.length)
 const p=onLine(s.level,reach)
 const bearing=Math.atan2(p.x-s.x,s.z-p.z)
 const yaw=s.yaw+s.r*36,delta=wrap(bearing-yaw)/DEG
 const dir=delta<0?'port':'starboard'
 const opposite=delta<0?'starboard':'port'
 if(c.danger)return 'Shore ahead. Hard '+dir+' and give her a kick ahead.'
 if(s.u<1.32)return 'She needs water past the rudder. Give her a kick ahead.'
 if(Math.abs(s.wheel)>4&&Math.sign(s.wheel)!==Math.sign(delta))return 'That’s enough '+opposite+'. Midships and let her swing.'
 if(Math.abs(s.r)>.004&&s.r*delta<0)return 'Meet her with a touch of '+dir+'. Mind the swing.'
 if(Math.abs(delta)>25)return 'Make the turn to '+dir+' now. Steady as she comes.'
 if(Math.abs(delta)>6)return 'A touch of '+dir+'. Think where she’ll be in half a minute.'
 if(s.level===2&&s.z> -1850&&s.bell<3)return 'Give her half ahead. Round the island to port at the far end.'
 if(s.level===2)return 'Little echoes are buoys. Outbound, keep red to port.'
 return 'She’s lined up. Give her room to settle.'
}
function atBridge(s){
 const fog=s.level===2,spare=fog?112:446
 if(s.z< -152)return followChannel(s)
 if(s.z< -34)return 'The bow’s clear. Keep an eye on the stern.'
 if(s.u<1.45)return 'Hardly any water on that rudder. Give her a kick ahead.'
 const future=forecast(s,true),now=forecast(s,false)
 const toward=future.x>0?'port':'starboard'
 const off=Math.abs(future.x)>spare
 const turn=Math.abs(s.r)>.004||Math.abs(s.rudder)>12
 if(off&&s.z<340&&s.z>110&&Math.abs(future.x)<(fog?246:698)){
  return 'Mind that pier. Hard '+toward+' and a kick ahead to bite.'
 }
 if(off&&Math.abs(s.wheel)>6&&Math.sign(future.x)===Math.sign(s.wheel))return 'She’s swinging. Meet her. Give her a touch of '+toward+'.'
 if(Math.abs(s.wheel)>3&&(Math.abs(now.x)>spare||turn)&&Math.abs(future.x)<Math.abs(now.x)){
  return 'That’s plenty of wheel. Midships now, and let her answer.'
 }
 if(off&&turn&&s.r*future.x<0)return 'Right idea. Give her a little more '+toward+', then midships.'
 if(off&&turn)return 'She’s coming round fast. Meet her with a little '+toward+'.'
 if(off&&fog)return future.x>0?'Ebb’s setting us right. A little port now, then midships.':'Mind that port horn. Starboard a touch, then midships.'
 if(off)return future.x>0?'The south tower’s closing. Give her a little port.':'Mind the north tower. A little starboard now.'
 if(Math.abs(s.r)>.0025)return 'She’s still swinging. A little opposite helm will check her.'
 if(Math.abs(s.r)>.001&&Math.abs(s.wheel)<1)return 'The bow’s still moving. Give her a moment to settle.'
 if(fog)return 'Keep the two big echoes either side of your line. Easy on the wheel.'
 if(s.z<430)return 'Look along the rail. When we’re through, mind that long stern.'
 if(s.corrections>0&&Math.abs(future.x)<142)return 'She’s lined up. Let the tide take her through.'
 return 'Tide’s setting you south. Aim a hair left of the green light.'
}
export function pilotLine(s){
 let line
 if(s.level===5){
  const h=crossing(s)
  if(h.cleared===4){
   if(s.z> -112)line='Four through. Let the stern clear before you turn.'
   else if(s.course.danger||Math.abs(s.course.ratio)>.77)line=followChannel(s)
   else if(s.z> -685&&s.yaw>-.454)line=s.wheel> -21?'Twenty-five degrees of port wheel now. Watch for one-oh-three on the compass.':'Meet her at one-oh-three. She’ll swing on down to fifty-six.'
   else if(s.wheel< -8&&s.yaw<=-.454)line='Midships. Give her time to settle on fifty-six.'
   else if(s.x< -1950&&s.x> -2380&&s.yaw< -1.13)line=s.wheel>8?'Ease to midships at sixty. Let her swing round to seventy-four.':'A little starboard here. Come round to seventy-four for the harbor.'
   else line=followChannel(s)
  }
  else if(s.t>h.to)line='Missed the tide. Next time give her half ahead a little sooner.'
  else if(h.early)line='We’re early. Take a notch off before we lose a crane.'
  else if(h.late)line=s.bell<3?'Give her half ahead. Get all four through while the water’s low.':'Run her up a notch. That last crane has to clear too.'
  else if(Math.abs(s.r)>.005)line='Check the swing, then hold her steady. We haven’t much to spare.'
  else line='Right on time. Mind the green light, and keep her there.'
 }
 else if(s.level===3){
  if(s.releasedAt!=null){
   if(s.u<2.9&&s.bell<3)line='The box is open. Half ahead now.'
   else if(s.z> -137&&s.z<0)line='Stand by for port wheel as we clear those flags.'
   else line=followChannel(s)
  }
  else if(s.z>coastDistance(s)+12&&s.z>71)line=s.bell<2?'Slow ahead to the marks. Don’t fight the tide too soon.':'Take her to Stop about a ship’s length from the yellow box.'
  else if(s.z< -56)line='Stop the engine. Let the ebb bring you back to the marks.'
  else if(s.z>59)line='Falling astern. Slow ahead till you’ve made up the ground.'
  else if(Math.abs(s.x)>40)line='Bring her back between the yellow cans. Easy ahead.'
  else if(s.bell>1||s.bell===1&&s.u>2.02)line='Take the way off her. Stop now, very slow ahead when she makes three knots.'
  else if(s.bell<=0)line=s.u>1.8?'Coast a little. Very slow ahead when she makes three knots.':'Very slow ahead. Just enough to hold against the ebb.'
  else line='Steady as she goes. Let the tide do half the work.'
 }
 else if(s.level===4){
  const d=docking(s),[bow,stern]=s.tugs
  const working=bow.order||stern.order
  if(d.approach){
   const room=s.z-d.runout
   if(room< -18)line='Too much way on. Use reverse to slow her down.'
   else if(!s.bell&&room<17)line='Hold her there. Let the tugmen take the way off her.'
   else if(room<12)line='Stop the engine. The tugs will do the rest.'
   else if(s.z<475)line='Very slow ahead now. Give that bow time to settle.'
   else line='Slow ahead to the second pair, very slow ahead from there.'
  }
  else if(!s.turned&&d.angle<65)line='Pull the bow, push the stern. Let go with twenty degrees to run.'
  else if(!s.turned&&d.remaining>5)line='She’ll coast through the last twenty degrees. Give her room.'
  else if(!s.turned||Math.abs(s.r)>.004)line=working?'Let go both tugs. She’ll finish the turn herself.':'Patience. There’s still a little swing in her.'
  else if(d.gap<=d.drift+6&&working)line='Stop both tugs. Let her coast onto the fenders.'
  else if(s.z>16||s.z< -16)line=s.z>0?'We’re too far out. A short burst astern to line up the berth.':'Give her a touch ahead. Line up the ends.'
  else if(!d.aligned)line='Bow and stern aren’t square. Nudge the end farthest from the dock.'
  else if(s.x<65)line='Bring her over easy. Set both tugs to Push.'
  else if(d.alongside)line='All easy. Hold her there till the lines are fast.'
  else line='Ease the tugs a little. Get each end close to the checks.'
 }
 else line=atBridge(s)
 return line
}
export function hint(s){
 if(s.status!=='playing'||!s.level)return
 s.hinted=true;s.hintAge=0;s.hintTime=s.t||.01
 s.hint=pilotLine(s);s.events.push('hint')
}
