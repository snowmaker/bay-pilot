import {seaman} from './crewman.js'
import {V} from './kit.js'
import {body,turn,hands,blink} from './contact.js'
import {wingDeck} from './helm-layout.js'

const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
export function onWatch(man){
 const move=body(man.rig)
 return (s,t)=>{
  const since=s.t-(s.hintTime??-30)
  const cue=s.lesson?.call?s.t-s.lesson.last:99
  const asking=ease(since*2.13)*ease((5.2-since)*1.42)
  const askingTurn=s.lesson?.phase==='praise'?.58:.148
  const ask=Math.max(asking,ease(cue*2.3)*ease((2.7-cue)*1.02)*askingTurn)
  const words=since<4.6?since:cue, duration=since<4.6?4.27:Math.min(3.35,(s.lesson?.call?.length??0)*.062)
  const voice=ease(words*6)*ease((duration-words)*6)
  const speech=.74*voice*(.143+.713*Math.sin(13.41*words+.619*Math.sin(10.54*words))**2)*(.46+.56*Math.cos(4.072*words)**2)

  const swell=Math.sin(t*.731+.12),breath=Math.sin(t*1.696+.38)
  const survey=.151*Math.sin(t*.393)+.085*Math.cos(.733*t+.18)
  const look=survey*(1-ask)-1.056*ask
  const nod=.073*ask*Math.sin(since*4.08)+.018*Math.sin(1.133*t)
  move.begin(V(.012+swell*.011,.931+.003*breath,.058+.004*swell),
   turn(.032,-.09,.012*swell),turn(.115+swell*.011,-.047,-.018),turn(.14+breath*.009,-.051,.02),
   turn(.112,ask*-.14,.015*swell),[turn(-.128,look*.357),turn(-.28+nod,look*.647,-.018*swell)],
   turn(.055+.023*swell,look*.111+.032*Math.sin(2.58*t)))
  move.expression(blink(t),speech)
  for(const [side,dx] of hands){
    move.foot(side,V(.163*dx,.099,.038*dx-.024),turn(.004,dx*.104),V(.26*dx,0,1))
    move.local('Clavicle_'+side,turn(0,-dx*.147,-dx*.151))
    move.hand(side,V(.236*dx,.9488,.499),turn(-.052,0,0),V(.763*dx,-1,-.333),.069+.003*breath)
    move.palm(side)
  }
  return move
 }
}
export function pilot(parent,assets){
 const man=seaman(parent,assets)
 const {figure}=man
 figure.position.set(9.466,wingDeck+.054,58.746)
 figure.rotation.y=Math.PI
 const pose=onWatch(man)
 return {figure,update(s,t){pose(s,t);man.sync()}}
}
