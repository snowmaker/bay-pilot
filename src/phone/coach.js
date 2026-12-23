import {clamp} from '../sim.js'
import {speeds} from './passage.js'

export function lesson(p,pressed,quick,latched=false){
 const {s,level,phase}=p
 if(p.route){
  let goal=p.route[phase].name
  const meters=p.distance
  const left=p.trim>0,ready=p.trim===0
  const move=left?'left':'right'
  const tide=level===1?'The tide’s pulling right.':'Follow the lights in the fog.'
  const action=phase===0?tide:phase===1?'Line up with the span.':level===1?'Now turn for the city.':'Bring her clear of the island.'
  let message='Slide '+move+' to the gold mark'
  if(!p.started&&p.age>4.5)message='Or tap the gold mark'
  let hint=action
  if(ready){
   const first=p.age-p.lastWin<3.4
   const near=meters<147
   const gate=phase===1
   const on='Hold the wheel to sail faster.'
   message=first?'That’s it. Feel her swing.':near?(gate?'Here comes the bridge!':phase===0?'Between the buoys':'Almost there!'):
      gate?'Steady through the span':phase===0?(level===1?'Red on your right':'Red on your left'):'On course for '+goal
   hint=first?'Let go. The bow will catch up.':near?(phase===2?'Keep her steady.':'Watch for the next gold mark.'):
     (quick?'Sailing twice as fast.':on)
   if(quick&&!near)message='Steady as she goes'
   if(pressed&&first)hint='Keep holding to sail faster.'
  }else if(p.age-p.orderAt<4&&!pressed)message='Tap the gold mark to steer'
  return {goal,meter:meters+' m',message,hint,ready,step:phase+1}
 }
 if(level===3){
  const slow=s.u<=1.69
  const moving=s.bell!==1
  const missed=s.z< -65
  const needsStop=!p.phase||s.bell>1||s.bell===1&&s.u>2.05
  const coasting=!slow&&s.bell===0
  const settled=p.hold.valid&&s.bell===1
  const message=missed?'You’re past the box':needsStop?'Tap Stop to slow down':coasting?'Good. Let her coast.':
   moving?'Now tap Idle':settled?'Holding steady!':'Let the ebb catch her'
  const hint=missed?'Tap Stop and let the tide bring her back.':needsStop?'Stay between the yellow markers.':
   coasting?'Wait until she’s down to 3.3 knots.':moving?'Match the current to stay still.':settled?'Count ten seconds for the flyby.':'Hold station for ten seconds.'
  return {goal:'Fleet Week',meter:p.held.toFixed(1)+' / 10 s',message,hint,ready:settled,order:missed||needsStop?0:coasting?-1:1}
 }
 if(level===4){
  const d=p.dock,turn=phase<2,coast=phase%2===1
  const remain=turn?d.remaining:d.gap-d.drift
  const target=turn?21:13,stop=p.pressed&&remain<target
  const message=coast?(turn?'Checking the swing':'Easy alongside'):
    stop?'Let go now!':!p.pressed?(turn?'Turn her around':'Move in sideways'):'Wait for the green band'
  const hint=coast?'The tugs are easing her in.':stop?(latched?'Tap again to stop the tugs.':'Lift your thumb. She’ll keep moving.'):
    p.pressed?(latched?'Tap again when the needle hits green.':'Release as the needle reaches green.'):(turn?'Hold, or tap once to start the tugs.':'Push her to the striped pier.')
  return {goal:'Oakland',meter:turn?Math.round(d.angle)+'° / 180°':Math.max(0,Math.round(d.gap))+' m to berth',message,hint,ready:stop||coast,
    tug:coast?'Settling…':stop?(latched?'Tap to stop':'Let go'):p.pressed?(latched?'Tap to stop':'Keep holding'):turn?'Hold to turn':'Hold to push',
    needle:clamp(1-remain/(turn?180:119),0,1),coast}
 }
 const f=p.forecast
 const clear=s.cleared===4,inSpan=f.under||s.cleared>0,early=f.early,late=f.late
 if(clear&&s.bell>2)return {goal:'Oakland',meter:'4 of 4 clear',message:'Tap Slow for Oakland',hint:'All four through. Ease the engine.',ready:false,order:2}
 const order=late?Math.min(4,s.bell+1):early?Math.max(0,s.bell-1):s.bell
 const ready=!(early||late)
 const message=clear?'All four are clear!':inSpan?'Watch the clearance':!ready?'Tap '+speeds[order]+(order>1?' ahead':''):p.age-p.orderAt<3?'Right on time':'Aiming for low water'
 const hint=clear?'Take her into Oakland.':inSpan?(s.cleared+' of 4 cranes through.'):
   !ready?(late?'At this speed we’ll arrive too late.':'Slow down or we’ll hit the span.'):s.z>360&&p.age-p.orderAt>2?(quick?'Sailing twice as fast.':'Hold '+speeds[s.bell]+' to sail faster.'):'Keep this speed to clear all four cranes.'
 const meter=inSpan?Math.round(Math.max(0,100*(s.minClearance??f.gap)))+' cm clear':Math.max(0,Math.round(s.z))+' m'
 return {goal:'Bay Bridge',meter,message,hint,ready,order:inSpan?-1:order}
}
export function summary(p){
 const {s,level,results}=p
 const win=s.status==='won'
 if(!win){
  if(level===5)return 'Try Half ahead early to catch low water.'
  if(level===4)return 'Release each time the needle reaches green.'
  if(level===3)return 'Stop early, then idle against the ebb.'
  return 'Touch the gold mark early. She takes her time.'
 }
 if(p.route){
  const error=Math.max(...results.map(r=>Math.abs(r.error)))
  if(s.stars===3)return 'A steady hand. '+p.orders+' course '+(p.orders===1?'change.':'changes.')
  if(p.missed)return 'Outside the buoys once. Give her an earlier turn.'
  if(p.orders>8)return 'Try fewer turns of the wheel.'
  const late=results.find(r=>!r.neat&&r.ratio<=.56)
  return late?'Meet the mark at '+late.label+' a little earlier.':'Up to '+error+' m off course. Turn a little earlier.'
 }
 if(level===3)return 'Ten seconds still against the ebb.'
 if(level===4)return p.missed?'The tugs helped you stop. Release a little earlier.':'A clean turn and a soft landing.'
 if(s.bell>2)return 'Next time ease the engine after the span.'
 return 'All four through with '+Math.round(s.minClearance*100)+' cm to spare.'
}
