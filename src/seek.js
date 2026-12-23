// Named camera studies use the same steering, bridge collision checks,
// history and tide as play. Times are absolute simulation ticks. They
// affect a camera seek only. There is no automatic helm during play.
import {bell,helm,STEP,step} from './sim.js'
import {tugOrder} from './basin.js'
const passages={
  gate:{wheel:[[270,330,-1],[5880,5940,1]],events:[[608,0],[6286,0]]},
  fog:{wheel:[[60,120,-1],[10260,10380,-1]],events:[[780,0],[810,'engine',3],[11280,0]]},
  patrol:{wheel:[[10080,10176,-1]],events:[[2700,'engine',1],[2718,'engine',0],[5640,'engine',1],[8280,'engine',2],[8292,'engine',3],[11040,0]]},
  cranes:{wheel:[[5220,5340,-1],[14280,14340,1]],events:[[480,'engine',3],[6861,0],[14880,0]]},
  tugs:{events:[[3840,'engine',1],[6510,'engine',0],
    [8700,'tug',0,1],[8700,'tug',1,-1],[11724,'tug',0,0],[11724,'tug',1,0],
    [12354,'tug',0,-1],[12354,'tug',1,-1],[14748,'tug',0,0],[14748,'tug',1,0]]}
}
export function seek(s,p){
 if(p.bell!==undefined)bell(s,p.bell-s.bell)
 const end=Math.round((p.time||0)/STEP)
 if(s.level===0&&p.grab!==undefined&&p.grab<=p.time)s.grab=p.grab
 const {events=[],wheel=[]}=passages[p.passage]||{}
 let j=0,i=0
 while(s.status==='playing'&&s.ticks<end){
  while(events[j]?.[0]===s.ticks){
   const [,set,k,order]=events[j++]
   if(set==='tug')tugOrder(s,k,order)
   else if(set==='engine')bell(s,k-s.bell)
   else helm(s,set)
  }
  while(i<wheel.length&&wheel[i][1]<=s.ticks)i++
  const crank=wheel[i]
  step(s,crank&&s.ticks>=crank[0]?crank[2]:0)
 }
 s.events.length=0
 return s
}
