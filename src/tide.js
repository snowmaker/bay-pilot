import {point,DEG,ahead,clamp} from './sim.js'
import {crown,head} from './portainer.js'
import {west} from './crossings.js'
import {lowerFlange} from './west-spec.js'
// One compressed low tide. The bridge, water surface and steel are all in metres.
// The red deck lights sit on the same steel caps used for the clearance checks.
export const cargoZ=[-60,-26,8,42],deckX=-3.42,deckY=10.94
export const slack=82,margin=.127,topY=west.soffit-margin
export const scale=(topY-deckY)/crown,apexX=deckX+head*scale
export const tide=t=>2.34*(1-Math.exp(-(((t-slack)*.0171)**2)))
export const pitch=t=>.00013*Math.cos(.89*t)
export const heel=s=>.00056*Math.sin(.52*s.t)+s.r*.17
export const lowFrom=69,lowTo=95
export function loading(s){
 Object.assign(s,{x:-105,z:1320,yaw:1.9*DEG,u:4.51,shaft:3.55,bell:2,cleared:0,minClearance:null})
}
export function tidalRun(t){
 return {x:.13+.12*Math.cos(t*.062)+.166*Math.tanh((slack-t)/39),z:-.21*Math.tanh((slack-t)/41)}
}
export function capRange(s){
 return 10.885+scale*(4.25*Math.abs(Math.cos(s.yaw))+1.47*Math.abs(Math.sin(s.yaw)))
}
const baseline=(s,z)=>margin-tide(s.t)-heel(s)*apexX+pitch(s.t)*z
export function gap(s,z){
 const p=point(s,-z,apexX)
 const dx=scale*(1.47*Math.abs(Math.cos(s.yaw))+4.25*Math.abs(Math.sin(s.yaw)))
 const span=Math.min(lowerFlange(p.x-dx),lowerFlange(p.x+dx))
 return baseline(s,z)+(span-west.soffit)
}
export function inspect(s){
 const strip=capRange(s)
 let passed=0
 for(let i=0;i<cargoZ.length;i++){
  const z=cargoZ[i],p=point(s,-z,apexX)
  if(p.z< -strip)passed++
  if(Math.abs(p.z)>strip)continue
  const h=gap(s,z)
  if(s.minClearance===null||s.minClearance>h)s.minClearance=h
  if(h<=0){
   const why=baseline(s,z)>0?'Low girder':s.t<slack?'Too early':'Too late'
   s.impact={t:s.t,object:'Bridge girder',crane:i+1,f:-z,side:-1,speed:s.u,gap:h}
   s.status='crash';s.reason=why;s.events.push('crash')
   return
  }
 }
 if(passed>s.cleared)s.events.push('clear')
 s.cleared=passed
}
// Dead reckoning under the current engine order. The forecast includes shaft
// lag and the coasting time constant. Course is held at the present heading.
function crossingTimes(s){
 const c=Math.cos(s.yaw),sn=Math.sin(s.yaw),order=ahead[s.bell+4],strip=capRange(s)
 const forward=point(s,60,apexX).z-strip,aft=point(s,-42,apexX).z+strip
 let u=s.u,shaft=s.shaft,run=0,start=forward<0?s.t:null,end=aft<0?s.t:null
 for(let j=0;j<165&&end===null;j++){
  const t=s.t+j
  shaft+=(order-shaft)*.19288
  const du=(shaft-u)*(1-Math.exp(-3/(u*shaft<0?57:!s.bell?172:95)))
  const next=run+((u+.5*du)*c-s.v*sn-tidalRun(t).z)*3
  shaft+=(order-shaft)*.19288
  u+=du
  if(next>run){
   if(start===null&&next>=forward)start=t+(forward-run)/(next-run)
   if(next>=aft)end=t+(aft-run)/(next-run)
  }
  run=next
 }
 return {start,end}
}
export function crossing(s){
 const {start,end}=s.cleared===4?{start:null,end:null}:crossingTimes(s)
 const early=start!==null&&start<lowFrom,late=s.cleared<4&&(end===null||end>lowTo)
 const i=clamp(s.cleared,0,3),z=cargoZ[i]
 const top=point(s,-z,apexX),strip=capRange(s)
 return {index:i+1,level:tide(s.t),gap:gap(s,z),min:s.minClearance,
  under:Math.abs(top.z)<=strip,cleared:s.cleared,top,early,late,start,end,from:lowFrom,to:lowTo,slack}
}
