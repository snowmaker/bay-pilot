// Short watches use the same hull, tide, engine lag, clearances and tug arms
// as the long game. All distances in metres. Seconds below are simulation
// seconds except for "age", which follows the player's wall clock.
import {ship,integrate,DEG,KNOT,STEP,clamp,bell,motion,pier,gatePiers} from '../sim.js'
import {routes} from '../navigation.js'
import {tugOrder,docking,basinWalls} from '../basin.js'
import {eastMarks} from '../east-spec.js'
import {holdState,holding} from '../fleet.js'
import {inspect,crossing} from '../tide.js'

export const watches=[
 null,
 {title:'The Golden Gate',place:'Bonita Reach',time:'06:12',goal:'Bring her under the bridge and turn for the city.',pace:1.92},
 {title:'Into the fog',place:'East Span',time:'22:40',goal:'Follow the lights out of Oakland. Keep red on your left.',pace:1.96},
 {title:'Hold her here',place:'Fleet Week',time:'14:05',goal:'Balance the ebb inside the yellow marks for ten seconds.',pace:1.68},
 {title:'Two tugs',place:'Oakland',time:'18:35',goal:'Turn her around and ease her to the striped pier.',pace:5.37},
 {title:'Inches to spare',place:'West Span',time:'06:02',goal:'Slip four cranes through at low water and slow down for Oakland.',pace:1.9}
]
export const speeds=['Stop','Idle','Slow','Half','Full']
export const limit=28
const marks=(level,...indices)=>indices.map(i=>({...routes[level].points[i]}))
const gates={
 1:[...marks(1,1,2),{x:231,z:-985,width:216,name:'City Front',number:4}],
 2:[...marks(2,1,3,4)],
}
export function pairs(level){
 if(!gates[level])return []
 return routes[level].buoys.filter(b=>level===1?b.station===1:b.station===1||b.station===2)
  .concat(gates[level].at(-1).width?[false,true].map((red)=>{
    const p=gates[level].at(-1),side=(level===2?!red:red)?1:-1
    return {x:p.x+side*p.width,z:p.z,side,red,number:level===1?3+Number(red):9+Number(red),station:p.number}
  }):[])
}
export function newWatch(level=1){
 const s=ship(level)
 if(level===1)s.yaw=14*DEG
 if(level===2){s.bell=3;s.u=s.shaft=5.95;s.x=-124;s.yaw=10*DEG}
 if(level===3)Object.assign(s,{z:87,u:2.38,shaft:2.23})
 if(level===4)Object.assign(s,{x:-5,z:0,bell:0,u:0,shaft:0,tow:{},course:{next:5}})
 s.history.length=0
 const p={s,level,age:0,phase:0,course:s.yaw/DEG,aim:0,trim:0,orderAt:-10,lastWin:-10,orders:0,
  held:0,pressed:false,trip:0,band:0,clock:0,started:false,adjusted:false,best:0,
  missed:0,results:[],route:gates[level],trace:[],start:{x:s.x,z:s.z},
  nextRead:0,grace:0,stopAt:0,autoBrake:false,stopError:0}
 readInstruments(p)
 sample(p)
 return p
}

function sample(p){
 const {s}=p,f={x:s.x,z:s.z,yaw:s.yaw,t:s.t,u:s.u,r:s.r}
 s.history.push(f)
 if(s.ticks%24===0||s.status!=='playing')p.trace.push(f)
}
// A pilot meets the swing with opposite helm. The angular motion still
// comes only from the rudder and propeller wash. No rotation is imposed.
export function steerTo(s,course){
 const err=course-s.yaw/DEG
 const rate=s.r/DEG
 const anticipation=rate*18.7+s.rudder*.061
 return clamp((err-anticipation)*2.9,-29,29)
}
function intercept(s,goal,angle){
 const a={...s}
 for(let j=0;j<200&&a.z>goal.z;j++){
  a.wheel=steerTo(a,angle)
  const dt=clamp((a.z-goal.z)/(Math.max(1,a.u)*3),.01,.52)
  integrate(a,dt)
  a.t+=dt
 }
 return a.x-goal.x
}
// Solve for the heading that would split the next pair with *this* tide,
// drift and current rate of turn. Keep the advice steady near the marks.
export function suggested(s,goal){
 let lo=-limit+2,hi=limit-2
 for(let j=0;j<8;j++){
  const m=(lo+hi)*.5
  if(intercept(s,goal,m)>0)hi=m
  else lo=m
 }
 return Math.round((lo+hi)*.5)
}
const clampCourse=n=>Math.round(clamp(n,-limit,limit)*2)/2
export function setCourse(p,value,first=true){
 if(!p.route||p.s.status!=='playing')return
 if(first){p.orders++;p.orderAt=p.age}
 const snap=Math.abs(value-p.aim)<(p.level===1?4.3:3.3)
 p.course=clampCourse(snap?p.aim:value)
 if(Math.abs(p.course-p.s.yaw/DEG)>1)p.started=true
 if(p.started&&snap&&!p.adjusted){p.adjusted=true;p.lastWin=p.age}
 p.trim=p.course-p.aim
}
export function orderSpeed(p,n){
 const {s}=p
 if(s.status!=='playing'||p.level===4)return
 n=clamp(Math.round(n),p.route?2:0,4)
 if(s.bell===n)return
 bell(s,n-s.bell)
 p.started=true;p.orderAt=p.age;p.orders++
 if(p.level===3&&n===0)p.phase=Math.max(1,p.phase)
 if(p.level===3&&n===1&&p.phase>=1)p.phase=2
 if(p.level===5)p.forecast=crossing(s)
}
export function workTugs(p,on){
 if(p.level!==4||p.s.status!=='playing'||p.pressed===on)return
 if(on&&(p.autoBrake||p.phase%2))return
 p.pressed=on
 if(on){p.started=true;p.orderAt=p.age;p.orders++}
 const s=p.s
 if(!on){
  const d=docking(s)
  const gap=p.phase===0?d.remaining:d.gap-d.drift
  if(gap<(p.phase===0?23:14)){
   p.stopAt=p.age;p.stopError=Math.abs(gap)
   p.phase++
  }
 }
 tugOrder(s,0,on?(p.phase===0?1:-1):0)
 tugOrder(s,1,on?-1:0)
}
function finish(p,stars,reason=''){
 const {s}=p
 if(s.status==='won')return
 s.status=stars?'won':'missed'
 s.reason=reason;s.stars=stars
 s.events.push(stars?'won':'scrape')
}
function tugTick(p){
 const s=p.s,d=docking(s)
 if(!p.phase||p.phase===2){
  // The crews check a dangerous overrun, costing a precision star.
  const remain=!p.phase?d.remaining:d.gap-d.drift
  if(p.pressed&&remain< -1.3){workTugs(p,false);p.autoBrake=true;p.missed++}
  return
 }
 if(p.phase===1){
  // Short counter-pulls align the stern. Never translate the hull by hand.
  const n=clamp((d.error-s.r/DEG*18.6)*.045,-.58,.58)
  const power=Math.abs(n)<.012?0:n
  tugOrder(s,0,power,false);tugOrder(s,1,-power,false)
  if(Math.abs(d.error)<1.5&&Math.abs(d.rate)<.27){
   tugOrder(s,0,0,false);tugOrder(s,1,0,false)
   p.results.push({label:'Turn',error:p.stopError})
   p.phase=2;p.lastWin=p.age;p.autoBrake=false
  }
 }else if(p.phase===3){
  const error=d.gap-5.7-d.drift
  const power=clamp(-error*.084,-.6,.65)
  const order=Math.abs(error)<1.18?0:power
  tugOrder(s,0,order,false);tugOrder(s,1,order,false)
  if(d.alongside&&d.stopped){
   tugOrder(s,0,0,false);tugOrder(s,1,0,false)
   p.results.push({label:'Berth',error:d.gap})
   finish(p,Math.max(1,3-p.missed-(p.orders>6?1:0)))
  }
 }
}
function steerTick(p){
 const {s,route}=p
 const goal=route[p.phase]
 s.wheel=steerTo(s,p.course)
 if(s.z>goal.z)return
 const delta=s.x-goal.x,ratio=Math.abs(delta)/goal.width
 const heading=Math.abs(s.yaw/DEG-p.aim)
 const neat=ratio<=.56&&heading<11&&Math.abs(p.course-p.aim)<4.3
 p.results.push({label:goal.name,error:Math.round(delta),ratio,neat,heading})
 p.best=Math.max(p.best,ratio)
 if(ratio>1)p.missed++
 s.events.push('clear')
 if(p.phase===route.length-1){
  if(!p.started||p.missed>1||ratio>1.28){
   finish(p,0,!p.started?'The tide carried you outside the channel.':'Outside the channel')
  }else{
   const clean=p.results.filter(r=>r.neat).length
   finish(p,p.missed?1:Math.max(1,clean-(p.orders>8?1:0)))
  }
  return
 }
 p.phase++
 p.lastWin=p.age;p.adjusted=false
 p.nextRead=0
}
function runTick(p,pace){
 const s=p.s
 s.ticks++;s.t=s.ticks*STEP
 if(p.route)steerTick(p)
 if(p.level===4)tugTick(p)
 if(p.level===5)s.wheel=steerTo(s,1.25)
 if(s.status!=='playing')return
 integrate(s,STEP)
 if(p.level===1&&Math.abs(s.z)<160)for(const x of gatePiers)pier(s,x,0,36.3,'Bridge tower',3)
 if(p.level===2&&Math.abs(s.z)<225)for(const b of eastMarks){
  if(Math.abs(b.x-s.x)<135)pier(s,b.x,b.z,b.r,'Bridge pier',3.04)
 }
 if(p.level===3){
  holding(s)
  const h=holdState(s)
  p.held=clamp(p.held+(h.valid&&s.bell===1?1:-.4)*STEP/pace,0,10)
  if(p.held>=9.999){
   s.events.push('clear');finish(p,3-(p.orders>4?1:0)-(p.age>48?1:0))
  }

 }
 if(p.level===4)basinWalls(s)
 if(p.level===5){
  inspect(s)
  if(s.cleared===4){
   if(!p.phase){p.phase=1;p.lastWin=p.age}
   const easy=s.bell<=2
   if((s.z< -158&&easy)||s.z< -480||p.age-p.lastWin>12)
    finish(p,Math.max(1,3-(p.orders>4?1:0)-(p.orders>7?1:0)-(easy?0:1)))
  }
  if(s.status==='playing'&&s.t>96&&s.cleared<4)finish(p,0,'The tide rose too far.')
 }
 if(s.status==='playing'&&s.scrapes>0)finish(p,0,s.dents[0]?.object||'Contact')
 if(p.age>110&&s.status==='playing')finish(p,0,'The watch is over.')
 if(s.ticks%6===0)sample(p)
}
function readInstruments(p){
 const s=p.s
 if(p.route){
  const m=p.route[p.phase]
  if(!p.nextRead){
   // Allow time to read the cue, reach the rim and make a sweep.
   const a={...s}
   for(let j=0;j<8;j++){
    a.wheel=steerTo(a,p.course);integrate(a,.38);a.t+=.38
   }
   // Enter the flood on the south half and leave room to turn
   // after the bridge on the fog run.
   const bias=(p.level===1?[30,41,0]:[2,35,40])[p.phase]
   const next=suggested(a,{...m,x:m.x+bias})
   p.aim=p.level===1&&p.phase===1?clamp(next,-7,-4):next
   p.nextRead=s.t+1.6
  }
  p.trim=p.course-p.aim
  p.distance=Math.max(0,Math.round(s.z-m.z))
  p.progress=clamp((p.start.z-s.z)/(p.start.z-p.route.at(-1).z),0,1)
 }
 if(p.level===3){
  p.hold=holdState(s);p.progress=p.held/10
  p.over=motion(s).sog/KNOT
 }
 if(p.level===4){
  p.dock=docking(s)
  p.progress=p.phase<2?.5*p.dock.angle/180:.5+.5*clamp(1-p.dock.gap/118,0,1)
 }
 if(p.level===5){
  if(!p.forecast||s.t>=p.nextRead||s.status!=='playing'){
   p.forecast=crossing(s);p.nextRead=s.t+.2
  }
  p.progress=clamp((p.start.z-s.z)/(p.start.z+165),0,1)
 }
}
export function sail(p,seconds){
 const {s}=p
 if(s.status!=='playing')return
 // Let a new pilot find the lever. Skip the long wait for engine
 // revolutions to fall. Always count a real ten seconds in the box.
 p.clock+=seconds
 while(s.status==='playing'){
  let pace=watches[s.level].pace
  if(s.level===3){
   if(!p.started&&p.age<18)pace*=.49
   else if(p.phase===1&&s.bell===0&&s.u>1.74)pace*=1.63
  }
  if(s.level===4&&p.pressed){
   const d=docking(s),bend=p.phase===0
   const remaining=bend?d.remaining:d.gap-d.drift
   // The distant part of the turn is easy to anticipate. Close to the
   // release point, give a thumb two seconds of green in either phase.
   pace*=.38+.62*clamp((remaining-(bend?22:14))/27,0,1)
  }
  if(p.clock<STEP/pace-1e-9)break
  p.clock-=STEP/pace
  p.age+=STEP/pace
  runTick(p,pace)
  if(p.route&&!p.nextRead&&s.status==='playing')readInstruments(p)
 }
 readInstruments(p)
 if(s.status!=='playing')sample(p)
}
