import {onLine,routes} from './navigation.js'
const rad=Math.PI/180,clip=(x,a,b)=>Math.min(Math.max(x,a),b)
const angle=(v)=>Math.atan2(Math.sin(v),Math.cos(v))
// Integrate the tail of the Nomoto turn rate and the area under the rudder
// return. The pilot can estimate the heading after we order midships now.
export function settledHeading(s,wait=0){
 const ue=Math.max(.45,Math.hypot(s.u,s.shaft*.55))
 const remaining=s.r*2.2*218/ue
 const a=s.rudder*rad
 const unwind=.335*Math.log(Math.cosh(a/.335))*Math.sign(a)/(2.5*rad)
 const wash=.272*2*ue/218
 return s.yaw+remaining+wash*(unwind+Math.tanh(a/.335)*wait*3)
}
export function lead(s){
 const c=s.course,d=c.distance
 if(s.level===1&&s.z> -556){
  // The cross set peaks at midspan. Start the turn for the waterfront
  // only when there is clear water beyond the stern.
  return (-2.3-clip(c.offset*.033,-11,13))*rad
 }
 if(s.level===1)return (12.84-clip(c.offset*.026,-15,15))*rad
 const l=clip(s.u*198,400,1470)
 const target=onLine(s.level,d+l)
 const bearing=Math.atan2(target.x-s.x,s.z-target.z)
 const correction=s.level===1?1.55:0
 return bearing-correction*rad
}
export function createLesson(s){
 s.lesson={acted:false,met:false,praise:-100,south:false,opened:false,last:0,call:'',key:''}
}
// An early glance before the turn is useful too. If the chart is still
// open, point out how to read it. Folding it away ends that instruction.
export function showChart(s,open){
 const g=s.lesson
 if(!g)return
 g.opened=open
 if(g.phase==='chart')chartCall(s)
}
function chartCall(s){
 const g=s.lesson
 g.chartAt??=s.t
 const call=g.opened?'The red track is ours. Follow the pencil line.':
   g.read?'':'Check your position against the pencil line.'
 if(call!==g.call)g.last=s.t
 if(g.opened)g.read=true
 g.phase=call?'chart':'steady';g.key=g.read?'':'Tab';g.call=call
}
export function readingLesson(s){
 const g=s.lesson
 if(!g)return false
 if(g.key&&g.key!=='Tab')return true
 // Give each new line a little real reading time even if Shift is held.
 return (g.phase==='buoys'||g.phase==='praise'||g.phase==='chart')&&s.t-g.last<2.25
}
export function coach(s){
 const g=s.lesson
 if(!g)return
 const now=s.t,w=s.wheel
 if(g.key==='Space'&&Math.abs(w)<.05){
   g.response=clip(now-g.last,.14,1.75);g.recent=now
 }
 const predicted=settledHeading(s,g.response??.40)
 const target=lead(s),error=angle(target-predicted)/rad
 const speak=(call,key='',phase='look')=>{
   if(g.call!==call){g.last=now;g.call=call}
   g.key=key;g.phase=phase
 }
 if(s.u<1.45)return speak('She needs water past the rudder. Give her a kick ahead.','↑','power')
 if(Math.abs(w)>.05){
  if(w< -1.5)g.acted=true
  if(s.z< -350&&w>1.5)g.south=true
  if(Math.sign(w)!==Math.sign(error)||Math.abs(error)<.6||Math.abs(w)>29){
    g.ordered=now
    return speak('Now she’s turning. Ease her back to midships.','Space','meet')
  }
  // A tap can leave less than a degree on the wheel. A half-minute
  // instruction to wait in that case looks like an unresponsive control.
  if(now-s.lastChange>.6&&Math.abs(w)<2&&Math.abs(error)>4){
   return w<0?speak('A little more port. Hold the left arrow.','←','port'):
     speak('A little more starboard. Hold the right arrow.','→','starboard')
  }
  if(Math.abs(w)>=Math.min(g.response>.85?4:8,Math.max(2,Math.abs(error)*.62))||now-s.lastChange>.48){
   if(now-s.lastChange>.6&&Math.abs(w-s.rudder)<.02)
    return speak('Hands off the wheel. Watch the bow swing.','','swing')
   return speak('Let go of the arrow. Watch the rudder catch up.','','wait')
  }
 }
 if(g.acted&&!g.met&&Math.abs(w)<1&&s.r<-.0009){
   g.met=true;g.praise=now;g.lastOrder=now
 }
 if(g.south&&!g.rounded&&Math.abs(w)<1&&s.r>.0009){
   g.rounded=true;g.praise=now;g.lastOrder=now
 }
 if(now-g.praise<4.9&&Math.abs(w)<1){
  return speak(g.rounded?'That’s the turn. Let her settle on the City Front.':'That’s it. You’ve got the feel. Watch her keep swinging.','','praise')
 }
 // A slow response can leave the rudder hard over after midships. Use
 // the quiet part of the existing settling interval to explain the marks.
 // A new helm order or an unsafe heading still gets the first word.
 const since=now-(g.recent??-30)
 const settling=Math.abs(w)<.05&&since<11&&Math.abs(error)<12
 if(g.met&&!g.rounded&&now-g.praise<12&&(Math.abs(error)<8||settling))
   return speak('Keep her between the two lights. Green on your left, red on your right.','','buoys')
 if(now<4&&Math.abs(w)<.1)return speak('Watch the bow staff against the green light.','','align')
 const tolerance=(s.z> -556?4:4.3)+(g.response>1?1.45:0)
 const plot=s.z< -1070&&s.z> -2120&&g.rounded&&(g.chartAt===undefined||now-g.chartAt<12)
 if(settling){
   // Normally wait for a steady course. If frequent helm orders have
   // already consumed half the chart lesson, use the next long pause.
   if(plot&&s.z< -1600&&since>=1.5&&(since<6||g.phase==='chart'))return chartCall(s)
   return speak('Let the swing ease.')
 }
 if((!g.acted||Math.abs(error)>tolerance||Math.abs(w)>.05)&&Math.abs(error)>.65){
  if(error<0)return speak(!g.met?'Tide’s setting you south. Hold the left arrow for port.':'Bring her a touch to port. Hold the left arrow.','←','port')
  return speak(s.z< -350&&!g.rounded?'Clear of the Gate. Hold right for the City Front.':'Bring her a touch to starboard. Hold the right arrow.','→','starboard')
 }
 if(Math.abs(w)>.1)return speak('Midships. Give her time to answer.','Space','meet')
 if(!g.met&&!g.acted)return speak('Hold the left arrow for a touch of port.','←','port')
 if(plot)return chartCall(s)
 if(s.z< -3980&&s.level===1)return speak('Keep the last pair either side of the bow.','','finish')
 speak('','','steady')
}
