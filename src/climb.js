import {V} from './kit.js'
import {body,hands,turn,blink} from './contact.js'
import {climbTime,boarding} from './boarding.js'
import {launchFrame,transferStep,clamp,ease,mix,height,highest,deck,guide,newel,span,sole} from './pilotage.js'

const {sin,cos,PI,floor,max,min}=Math
const qMix=(a,b,u)=>a.slerp(b,u)
// Clock zero here is the instant of a secure grip. The actor begins to
// reach before the launch peaks. The first foot crosses while the second
// is still planted in the launch. Wrist and foot phases run in opposition.
export const first=.684
export function stride(s){
 const b=boarding(s),t=s.t,c=b.climbed,boat=launchFrame(t,c)
 const start=transferStep(s.grab??t),top=highest-start
 const f=clamp((c-first)/(climbTime-first))
 // Each step is a little different. Slow at transfer and at the brow.
 const clock=f+.023*Math.sin(PI*f)-.0095*Math.sin(4*PI*f)
 const p=clock*(top+2.796)+(c<first?(c-first)*2.19:0)
 const load=ease(c,.18,.66)*(1-ease(p-top,1,2))
 const leave=.255+.357*ease(height(start)-launchFrame((s.grab??t)+.565).feet.y,.061,.351)
 return {leave,b,t,c,p,where:p+start+.035,boat,start,top,load}
}
function interval(p,side,delay=0){
 const index=floor((p-side)*.5)*2+side
 const tick=clamp((p-index-1-delay)/(1-delay))
 return {index,tick,blend:ease(tick),lift:Math.sin(PI*tick)**1.46}
}
function anchor(frame,i,k){
 const {start,t,load,where,top}=frame
 if(i>top){
   const step=i-top
   const z=step===1?.192:.192+.402*(step-1)
   return V(k*.137,deck+sole+z*.02675,z)
 }
 const r=guide(i+start,t,load,where)
 return r.add(V(k*.105,sole,-.195))
}
function grip(frame,i,k){
 const {start,t,load,where}=frame
 const n=i+start+4.5
 const h=height(n)
 const r=n>highest?newel(k,min(h,deck+.832)):guide(n,t,load,where).add(V(k*span,0,0))
 return r.add(V(k*.056,-.012,-.065))
}
// Arrange each limb before solving. A planted boot follows a single
// tread in space. A moving toe swings clear of the nosing, then lands.
function stepAt(frame,k){
 const {boat,c,p,top}=frame
 const side=k===1?0:1
 const cycle=interval(p,side,.011)
 let {index,tick,blend,lift}=cycle
 let x,shape,deckWeight=0
 if(index<0){
   const a=boat.soles[side],b=anchor(frame,side,k)
   tick=k===1?clamp((c-.188)/(first-.188)):clamp((p+frame.leave)/(1+frame.leave))
   blend=ease(tick)
   lift=sin(PI*tick)**1.52
   deckWeight=1-blend
   x=a.clone().lerp(b,ease(tick,.155,1))
   x.y=mix(a.y,b.y,ease(tick,0,.915))+.192*lift
   x.z-=.036*lift
   shape=qMix(boat.rotate.clone().multiply(turn(.054,k*.127)),turn(0,k*.025),blend)
   if(k<0){
    const heel=.745*ease(tick,.04,.334)*(1-ease(tick,.418,.823))
    x.y+=.032*heel
    shape.multiply(turn(heel))
   }
 }else{
   const a=anchor(frame,index,k),b=anchor(frame,index+2,k)
   x=a.lerp(b,blend)
   const boarding=index+2===top+1
   const over=index+2===top+2
   const walk=index>top
   const settle=boarding||over
   if(settle){
    x.z=mix(anchor(frame,index,k).z,b.z,ease(tick,.282,1))
    x.y=mix(anchor(frame,index,k).y,b.y,ease(tick,0,.741))
   }
   if(walk||settle){
    x.z-=(walk?.021:.08)*lift
    x.y+=(walk?.104:.149)*lift
    // The leading foot skips the top tread on its way to the deck.
    // Bring the toe back before the knee lifts it over the nosing.
    if(boarding)x.z-=.067*ease(tick,.011,.195)*(1-ease(tick,.36,.611))
   }else{
    // Draw the toe clear before crossing the intermediate tread.
    // Set the toe over the upper one before putting weight on it.
    x.z-=.165*ease(tick,.019,.34)*(1-ease(tick,.737,1))
    x.y=mix(height(frame.start+index)+sole,b.y,ease(tick,0,.897))+.114*lift
   }
   shape=turn(0,k*(walk?.096:.025))
 }
 x.x+=lift*k*.023
 shape.multiply(turn((index>=top-1?-.21:.154*cos(PI*tick))*lift,.132*k*lift,k*.057*lift))
 return {x,shape,lift,deckWeight,tick,index}
}
function swingAt(frame,k,shoulder,slip){
 const {boat,c,p,top,t,b}=frame
 const side=k===1?1:0
 const phase=Math.max(0,p-.068),cycle=interval(phase,side,.036)
 const {index,blend,tick}=cycle
 const stepping=1-ease(index-top,-2.5,-1)
 const lift=cycle.lift*stepping
 const leading=k<0
 const line=grip(frame,index,k).lerp(grip(frame,index+2,k),blend)
 const reached=leading?ease(c,.179,.557):ease(c,.052,.378)
 const release=ease(p-top,k===1?.81:1.17,k===1?1.92:2.16)
 const ready=ease(t,2.5,5.43)
 const balance=V(k*(.079+.132*(1-ready)),-.426+.456*ready+.042*sin(t*2.6+k),
    .178+.177*ready-.026*slip)
 balance.applyQuaternion(boat.rotate).add(shoulder)
 const gone=V(k*.045,-.487,.079-.113*k*cos(PI*p)).add(shoulder)
 if(c>first){
  // The fingers project beyond the wrist. Withdraw before lifting
  // and keep the knuckles clear through both tread crossings.
  line.z-=stepping*(.181*ease(tick,0,.217)*(1-ease(tick,.774,1))+.031*lift)
  line.y+=lift*.056
  line.x+=k*lift*.075
 }
 const x=balance.lerp(line,reached)
 if(c<first)x.z=Math.min(x.z,line.z-.193*(1-ease(reached,.796,1)))
 x.lerp(gone,release)
 const amount=(1-release)*reached
 const angle=turn(-1.053*ready+.528+.32*slip,.032*k,-k*(1.21+.16*ready))
 const held=turn(-.101-(c>first?.325*lift:0),-k*.173,-k*PI*.5)
 const end=turn(1.417,-k*.3,-k*1.43)
 const shape=qMix(angle,held,reached).slerp(end,release)
 return {x,shape,lift,close:mix(.273,.929,amount)*(1-lift*.708),amount,index,tick}
}
export function climbing(man){
 const move=body(man.rig)
 return s=>{
  const frame=stride(s),{b,t,c,p,where,boat,start,top,load}=frame
  const slip=sin(PI*b.splash/1.07),over=p-top
  const wave=boat.sea,board=boat.feet,approach=ease(t,1.8,5.32)
  const w=ease(c,.082,first)
  const cycle=max(0,p),step=sin(cycle*PI)
  const balance=.049*step+.013*sin(2*PI*cycle+.3)
  const out=ease(over,.04,2.16)
  const settle=ease(over,.666,2.29)
  const turnOff=ease(over,1.72,2.82)
  const plank=guide(start+cycle,t,load,where)
  const base=board.clone().add(V(-.02+.037*cos(t*1.7),.862-.042*wave-.136*slip+.016*sin(t*2.2),-.033*slip-.034+.06*approach))
  const climb=plank.add(V(balance,.531+.032*sin(2*PI*cycle-.3),-.456+.021*cos(cycle*2*PI-.9)))
  if(over>0){
   climb.y=height(highest)+.522+.558*ease(over,-.027,2.01)+.036*turnOff
   climb.z=-.529+.807*ease(over,-.11,2.092)+.183*ease(over,1.65,2.45)+.22*turnOff
   climb.x*=1-.591*out
  }
  const pos=base.lerp(climb,w)
  // On a rising launch the trailing boot can come almost level with
  // the hip. Start the first pull earlier so the knee clears the coat.
  const rising=ease(boat.soles[1].y-height(start+1)-sole,-.36,-.06)
  pos.y+=.087*rising*ease(c,.32,.706)*(1-ease(c,.911,1.278))
  const walk=sin(PI*cycle-.729)
  const rock=(.034*wave+.041*sin(t*2.6))*(1-w)
  const swivel=mix(-.324*(1-approach),-.101*walk*(1-.53*out),w)-.366*turnOff
  const shift=mix(.012+rock,.059*step,w)+.021*turnOff
  const align=mix(.068+.103*approach+.119*slip,.291-.117*settle+.04*cos(PI*cycle*2),w)
  // Bend from the hips and roll through the thorax. Look up at the
  // deck as the boat climbs, glance down for the first step and over
  // the shoulder at the landing.
  const chin=-.19*approach-.394*ease(t,3.3,4.65)+.439*ease(c,.152,.533)-.454*ease(c,.596,1.62)
  const gaze=chin+.752*ease(over,-1.77,.14)-.156*turnOff+.045*sin(t*1.94)
  // Find the work light on the right at the first pull, then look past
  // the upper hand to the gate. The eyes lead the turn of the neck.
  const towardLamp=ease(c,.063,.65)*(1-ease(c,5.15,7.46))
  const glance=-.319*(1-approach)+.085*sin(t*.91)*w-.321*towardLamp-.646*turnOff
  const spine=.151*step*w+.085*(1-w)*sin(t*1.5)
  move.begin(pos,turn(align*.299,swivel,shift),turn(align*.31,spine*.29,-shift*.366),
   turn(align*.337,spine*.48,-shift*.387),turn(align*.096,spine*.23,.032*step*w),
   [turn((gaze-align)*.38,glance*.433),turn((gaze-align)*.62,glance*.557,.025*sin(1.4*t))],
   turn(.217*gaze,.181*glance-.092*ease(c,.036,.29)*(1-ease(c,.32,.84))))
  move.expression(max(blink(t+.551),ease(slip,.52,.896)),.053+.221*slip)
  const report=[]
  for(const [s,k] of hands){
   const foot=stepAt(frame,k)
   // Release the trailing foot with the knee still over the launch.
   // Open the hip only as the boot comes up to the side ropes.
   const open=w*(1-settle)*(.242+.758*ease(foot.x.z-pos.z,-.28,.154))
   const knee=V(k*mix(.171,1.272,open),-.041,1)
   const pleat=.713+.287*w
   foot.miss=move.foot(s,foot.x,foot.shape,knee,pleat)
   const up=cos(PI*cycle+.331)*-k
   move.local('Clavicle_'+s,turn(.01,-k*(.178+.121*w+up*.048*w),k*(-.036+.146*w+up*.226*w)*(1-settle)))
   const shoulder=move.base('Shoulder_'+s)
   const arm=swingAt(frame,k,shoulder,slip)
   const letGo=ease(over,-.71,.73)
   // Keep the elbow low under load. Make room for the long, projecting
   // treads as each shoulder passes. Do not slide a glove along its rope.
   const spreader=min(Math.abs(shoulder.y-height(4)),Math.abs(shoulder.y-height(12)),Math.abs(shoulder.y-height(20)))
   const tuck=ease(spreader,.31,.65)*arm.amount*(1-ease(over,-3.65,-1.26))
   const under=ease(arm.x.y-shoulder.y,.09,.315)
   const clear=.18*(1-ease(spreader,.15,.473))*arm.amount
   const reach=(.422+.788*ease(arm.lift,.021,.387))*tuck*under
   const elbow=V(k*(.773+.11*arm.lift+.139*letGo),-1+.897*letGo,
     -.728-.289*arm.amount-.571*letGo-clear+reach)
   arm.miss=move.hand(s,arm.x,arm.shape,elbow,arm.close)
   report.push({s,k,arm,foot})
  }
  return {move,report,frame}
 }
}
