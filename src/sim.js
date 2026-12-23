import {engineOrders} from './engine.js'
import {westMarks} from './west-spec.js'
import {halfEast,eastMarks} from './east-spec.js'
import {startCourse,assess,currentLeg} from './navigation.js'
import {createLesson,coach,readingLesson} from './lesson.js'
import {loading,inspect,crossing,tidalRun} from './tide.js'
import {holding,holdState,onStation,ebb} from './fleet.js'
import {north,west,chartPosition} from './crossings.js'
import {assist,basinWalls,mooring,docking} from './basin.js'
import {boarding,boardingTick} from './boarding.js'
import {grade} from './voyages.js'
import {shore,edgeDistance} from './chart.js'
/* Distances in metres, speed in m/s, angle in radians unless marked °.
   World +X is south (starboard inbound), -Z east. Heading 0 here = inbound.
   Real-time input, 3 seconds of ship motion per play second. */
export const DEG=Math.PI/180, KNOT=.514444, L=218, B=31, STEP=1/60, RATE=3
export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), mix=(a,b,t)=>a+(b-a)*t
export const approach=(x,y,step)=>x+clamp(y-x,-step,step)
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const deg360=a=>(a/DEG+3600)%360
export const ahead=[-4.8,-3.4,-2.1,-1,0,1.45,3.55,6.45,8.9]
export const bells=['Full astern','Half astern','Slow astern','Dead slow astern','Stop','Dead slow ahead','Slow ahead','Half ahead','Full ahead']
export const gatePiers=[-640,640]
export function flow(s){
  const {x,z,level,t}=s
  if(level===5)return tidalRun(t)
  if(level===3)return ebb(s)
  if(level===2){
   const run=Math.exp(-((z-315)**2)/353000-(x*x)/182000)
   const shear=Math.exp(-((Math.abs(x)-halfEast)**2)/4800-(z*z)/62000)
   return {x:.404+.59*run+.11*Math.sin(t*.097)+shear*.71*Math.sin(z*.023),z:-.53-.56*run+shear*.72}
  }
  if(level===4)return {x:-.006+.007*Math.cos(z/28),z:.004+.009*Math.sin(x/33)}
  const jet=Math.exp(-((z-275)**2)/1050000-(x*x)/830000)
  const shore=Math.exp(-((Math.abs(x)-850)**2)/50000-(z*z)/600000)
  return {x:.18+.60*jet+shore*1.05*Math.sin(z/222+t/68),z:-.23-.9*jet+shore*(.6+Math.cos(z/222+t/68))}
}
export function point(s,f=0,b=0){
  return {x:s.x+f*Math.sin(s.yaw)+b*Math.cos(s.yaw),z:s.z-f*Math.cos(s.yaw)+b*Math.sin(s.yaw)}
}
export function motion(s){
  const c=Math.cos(s.yaw),n=Math.sin(s.yaw),current=flow(s)
  const vx=s.u*n+s.v*c+current.x,vz=-s.u*c+s.v*n+current.z
  return {vx,vz,current,sog:Math.hypot(vx,vz),track:Math.atan2(vx,-vz)}
}
export function helm(s,deg) {
  const prev=s.wheel
  s.wheel=clamp(deg,-35,35)
  if (Math.abs(s.wheel-prev)<1e-6) return
  const dir=Math.sign(s.wheel-prev)
  if (dir!==s.lastDir || s.t-s.lastChange>.48) {
    s.corrections++
    s.lastDir=dir
  }
  s.lastChange=s.t
  if(!s.crank && Math.abs(s.wheel)>14) s.crank=s.t || STEP
}
export function bell(s,by){
  const old=s.bell
  s.bell=clamp(old+by,-4,4)
  if(old!==s.bell){
    if(s.t-s.lastBell>1.25||s.bellDir!==Math.sign(by))s.corrections++
    s.lastBell=s.t;s.bellDir=Math.sign(by)
    s.events.push('bell')
  }
}
export function ship(level=1){
  const s={level,x:-185,z:1570,yaw:9*DEG,u:6.45,v:0,r:0,wheel:0,rudder:0,bell:3,shaft:6.45,
    t:0,ticks:0,history:[],events:[],status:'playing',repairs:0,scrapes:0,hinted:false,
    dents:[],offCourse:false,corrections:0,lastChange:-10,lastBell:-10,crank:0,lastHit:-10,stars:0,fast:false}
  if(level===2)Object.assign(s,{x:-70,z:1295,yaw:3.95*DEG,u:4.58,shaft:3.55,bell:2})
  if(level===3)onStation(s)
  if(level===4)mooring(s)
  if(level===5)loading(s)
  if(level===0)Object.assign(s,{x:110,z:2470,yaw:0,u:4.45,shaft:4.45,bell:2,misses:0,splash:0})
  startCourse(s)
  if(level===1)createLesson(s)
  record(s)
  return s
}
export function integrate(s,h=STEP) {
  const dt=h*RATE
  s.rudder=approach(s.rudder,s.wheel,2.5*dt)
  s.shaft=mix(s.shaft,ahead[4+s.bell],1-Math.exp(-dt/7))
  // Inertia under power, a longer coast and stronger braking in reverse.
  const braking=s.u*s.shaft<0
  const drive=(s.shaft-s.u)/(braking?57:(!s.bell?172:95))
  s.u+=dt*(drive-.083*Math.abs(s.r)*s.u)
  // Saturating lift at hard over. Prop wash sustains helm authority from rest.
  const wash=.55*s.shaft,ue=Math.hypot(s.u,wash)
  const T=2.2*L/Math.max(ue,.45)
  const K=2*ue/L,delta=s.rudder*DEG
  const lift=.272*Math.tanh(delta/.335)
  const reverse=clamp((s.u+Math.max(0,wash)*.74+.1)/.8,-.65,1)
  const steady=K*lift*reverse
  s.r+=dt*(steady-s.r)/T
  if(s.level===4)assist(s,dt)
  s.yaw+=s.r*dt
  // Leeway towards the outside of a turn puts the pivot ahead of midships.
  const wind=.064*Math.cos(s.yaw+.25)*(.92+.25*Math.sin(s.t*.14))
  if(s.level!==4)s.v+=dt*(-.185*L*s.r+wind-s.v)/8.5
  const {vx,vz}=motion(s)
  s.x+=vx*dt
  s.z+=vz*dt
}
export function snapshot(s){
  const {current,sog,track,vx,vz}=motion(s)
  return {level:s.level,route:currentLeg(s),lesson:s.lesson,clearance:s.level===5?crossing(s):undefined,hold:s.level===3?holdState(s):undefined,tugs:s.tugs?.map(t=>({order:t.order,power:t.power,arm:t.f})),
    docking:s.level===4?docking(s):undefined,boarding:s.level===0?boarding(s):undefined,status:s.status,t:s.t,x:s.x,z:s.z,reason:s.reason,offCourse:s.offCourse,crossingX:s.crossingX,impact:s.impact,heading:deg360(s.yaw+Math.PI/2-north(s.level)),
    yaw:s.yaw,speed:s.u/KNOT,throughWater:s.u,sog:sog/KNOT,track:deg360(track+Math.PI/2-north(s.level)),vx,vz,
    rate:s.r/DEG*RATE,sway:s.v,current,wheel:s.wheel,rudder:s.rudder,engine:s.bell,
    telegraph:bells[4+s.bell],engineOrder:engineOrders[4+s.bell],rpm:s.shaft*12,corrections:s.corrections,scrapes:s.scrapes,
    repairs:s.repairs,hinted:s.hinted,stars:s.stars,replayFrames:s.history.length,fast:s.fast}
}
function record(s){
  const {t,x,z,yaw,u,v,r,wheel,rudder,shaft,bell}=s
  const frame={t,x,z,yaw,u,v,r,wheel,rudder,shaft,bell}
  if(s.tugs)frame.tugs=s.tugs.map(({order,power})=>({order,power}))
  if(s.level===5)frame.cleared=s.cleared
  s.history.push(frame)
}
export function touch(s,nx,nz,penetration,f,object,threshold=4.7){
  const {vx,vz}=motion(s)
  const impact=-(nx*(vx+f*s.r*Math.cos(s.yaw))+nz*(vz+f*s.r*Math.sin(s.yaw)))
  const side=nx*Math.cos(s.yaw)+nz*Math.sin(s.yaw)
  const contact={t:s.t,f,side:side>0?-1:1,object,speed:Math.max(0,impact),nx,nz}
  if(impact>threshold||object==='Aground') {
    s.impact=contact
    s.status='crash';s.reason=object;s.events.push('crash')
    return
  }
  if(s.t-s.lastHit>9) {
    s.scrapes++;s.repairs+=500+Math.round(200*Math.max(0,impact))
    s.events.push('scrape');s.dents.push(contact)
  }
  s.lastHit=s.t
  s.x+=nx*penetration;s.z+=nz*penetration
  const impulse=Math.max(.003,impact*.23)
  s.r+=clamp(impulse*side*f/12000,-.003,.003)
  s.v+=impulse*side
  s.u+=impulse*(nx*Math.sin(s.yaw)-nz*Math.cos(s.yaw))
}
// Taper the contact envelope towards the stem. Spacing prevents tunnelling
// at the fastest engine order, including four simulated steps per frame.
export function pier(s,x,z,r,name,threshold){
  if(Math.hypot(s.x-x,s.z-z)>r+116)return
  for(let i=0;i<=25;i++){
    const f=-98+i*8,rad=f>74?15.35-(f-74)*.398:f< -82?15.35+(f+82)*.27:15.35
    const p=point(s,f),dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)
    if(d<r+rad)touch(s,d?dx/d:1,d?dz/d:0,r+rad-d,f,name,threshold)
    if(s.status!=='playing')return
  }
}
export function obstacles(s){
  if(s.level===3){
    holding(s)
    if(s.status!=='playing')return
  }
  if(s.level===4&&s.z<=96)return basinWalls(s)
  if(s.level>=2){
    if(s.level===5){
     inspect(s)
     if(s.status==='crash')return
    }
    if(s.level===2&&Math.abs(s.z)<425)for(const {x,z,r} of eastMarks){
      if(Math.abs(s.x-x)<135)pier(s,x,z,r,'Bridge pier',3.04)
      if(s.status!=='playing')return
    }
    if(s.level===5&&Math.abs(s.z)<165)for(const {x,z,r} of westMarks){
      if(Math.abs(s.x-x)<135)pier(s,x,z,r,'Bridge pier',3.04)
      if(s.status!=='playing')return
    }
    {
     for(const coast of [shore.oakland,shore.treasure,shore.city,shore.alameda,shore.alcatraz,shore.angel,shore.marin]){
      const p=chartPosition(s.level,s.x,s.z)
      if(edgeDistance(coast,p.x,p.z)<-135)continue
      for(let f=-96;f<=96;f+=24){
       const loc=point(s,f)
       const test=(dx,dz)=>{
        const w=chartPosition(s.level,loc.x+dx,loc.z+dz)
        return edgeDistance(coast,w.x,w.z)
       }
       const d=test(0,0)
       if(d<=-19)continue
       const dx=d-test(1,0),dz=d-test(0,1),l=Math.hypot(dx,dz)||1
       touch(s,dx/l,dz/l,d+19,f,'Aground',3.73)
       if(s.status!=='playing')return
      }
     }
    }
    if(s.level===4)basinWalls(s)
    return
  }
  if(Math.abs(s.z)<165){
    for(const side of [-1,1]){
      pier(s,640*side,0,36.3,side>0?'South tower':'North tower')
      for(const x of [795,914,978])pier(s,x*side,0,x>950?27:17,'Approach pier')
      if(s.status!=='playing')return
    }
  }
  {
    for(const land of [shore.marin,shore.city,shore.alcatraz,shore.angel,shore.treasure]){
      if(edgeDistance(land,s.x,s.z)<-135)continue
      for(let f=-96;f<=96;f+=32){
        const p=point(s,f),d=edgeDistance(land,p.x,p.z)
        if(d>-21){
          const dx=d-edgeDistance(land,p.x+1,p.z),dz=d-edgeDistance(land,p.x,p.z+1),l=Math.hypot(dx,dz)||1
          touch(s,dx/l,dz/l,21+d,f,'Aground')
          if(s.status!=='playing')return
        }
      }
    }
  }
}
export function movingHelm(s){
 return Math.abs(s.wheel)>9||Math.abs(s.rudder-s.wheel)>.5
}
export function calm(s){
  // Dropping out before the bow reaches an obstacle leaves time to
  // countersteer and avoids accelerating through the edge of a shoal.
  if(s.level===0||movingHelm(s))return false
  if(s.level===4)return s.z>551&&s.bell===2&&!s.course.danger&&Math.abs(s.course.ratio)<.5&&Math.abs(s.r)<.0027
  if(s.level===3){
    if(s.course.danger||Math.abs(s.course.ratio)>.71||Math.abs(s.r)>.0037)return false
    if(s.releasedAt==null)return s.z>267&&s.bell<=2
    return s.z< -802&&currentLeg(s).remaining>253
  }
  if(s.level===5){
    if(s.course.danger||Math.abs(s.course.ratio)>.68||Math.abs(s.r)>.0036)return false
    if(s.z>476)return Math.abs(s.x)<185&&s.bell===3
    return s.cleared===4&&s.x< -686&&s.x> -1663&&currentLeg(s).remaining>392
  }
  if(s.level===2){
    if(s.course.danger||Math.abs(s.course.ratio)>.74||Math.abs(s.r)>.0037)return false
    if(s.z>635)return Math.abs(s.x)<166
    return s.z< -323&&(s.z> -1830||s.z< -2750)&&currentLeg(s).remaining>282
  }
  if(readingLesson(s))return false
  if(s.z< -263){
    if(s.z> -1000||Math.abs(s.r)>.005||Math.abs(s.course.ratio)>.72||currentLeg(s).remaining<314)return false
    for(const poly of [shore.marin,shore.city,shore.alcatraz,shore.treasure])if(edgeDistance(poly,s.x,s.z)>-233)return false
    return true
  }
  if(s.z<=283||Math.abs(s.x)>=800||Math.abs(s.r)>=.009)return false
  {
   for(const poly of [shore.marin,shore.city])if(edgeDistance(poly,s.x,s.z)>-238)return false
  }
  return true
}
export function step(s,axis=0) {
  if(s.status!=='playing')return
  s.t=++s.ticks*STEP
  if(!s.level){
    boardingTick(s,STEP*RATE)
    if(s.ticks%6===0)record(s)
    return
  }
  if(axis)helm(s,s.wheel+axis*13*STEP)
  const wasX=s.x,wasZ=s.z
  integrate(s)
  obstacles(s)
  // Score the traffic lane at the span itself. The tide may keep moving
  // midships sideways for several seconds while the stern comes through.
  if(wasZ>0&&s.z<=0&&(s.level===1||s.level===2||s.level===5)){
    s.crossingX=mix(wasX,s.x,wasZ/(wasZ-s.z))
    const limit=s.level===2?halfEast:s.level===5?west.half:gatePiers[1]
    s.sideSpan=Math.abs(s.crossingX)>limit
    s.offCourse||=s.sideSpan
  }
  const passed=assess(s,wasX,wasZ,flow)
  if(s.lesson&&s.ticks%3===0)coach(s)
  const clear=passed&&(s.level!==5||s.cleared===4&&s.minClearance!==null)
  if(s.status==='playing' && clear){
    s.status='won';s.stars=grade(s)
    s.events.push('won')
  }
  if(s.ticks%6===0||s.status!=='playing')record(s)
}

// Fixed-rate history is shared by the paper track and the replay. A terminal
// sample can be less than a tenth of a second after the preceding regular one.
export function sample(s,t){
 const frames=s.history
 const i=clamp(Math.floor(t*10),0,frames.length-1)
 const a=frames[i],b=frames[Math.min(i+1,frames.length-1)]
 const k=clamp((t-a.t)/(b.t-a.t||1),0,1)
 const out={...s}
 const previous=k===1?b:a
 for(const key of Object.keys(a)){
  if(key==='tugs')out.tugs=s.tugs.map((u,j)=>({...u,order:previous.tugs[j].order,power:mix(a.tugs[j].power,b.tugs[j].power,k)}))
  else out[key]=key==='bell'||key==='cleared'?previous[key]:mix(a[key],b[key],k)
 }
 return out
}
