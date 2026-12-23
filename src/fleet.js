import {motion,clamp,point,pier,touch,KNOT} from './sim.js'
export const station={rx:48,rz:69,limit:.60,duration:39,line:-146}
export const flags=[[-54,-146],[54,-146],[-54,146],[54,146]]
export const patrol={x:-104,z:-79}
export const radioOpen='Pacific Lark, hold between the yellow marks. Airshow in progress.'
export const radioClear='Pacific Lark, you’re clear. Come ahead and take the east channel.'
export const shoal={x:262,z:-577,rx:120,rz:308}
export const stakes=Array.from({length:5},(_,i)=>{
 const a=(i-2)*.675
 return [shoal.x-(shoal.rx+13)*Math.cos(a),shoal.z+(shoal.rz+14)*Math.sin(a)]
})
export const fleet=Array.from({length:31},(_,n)=>{
 const side=n%2?1:-1
 return {x:side*(147+(n*79)%421),z:(n*119)%503-237,colour:(n*23+Math.floor(n/4)*11+(n*n)%7)%5,phase:n*12.52,id:n}
})
// A second line lies outside the exit fairway. Keep boats out of the
// shallow ellipse even at the far end of their anchors' swinging circles.
for(const [x,z,colour] of [
  [-162,-292,3],[-191,-365,2],[-229,-466,1],[-249,-527,0],[-319,-608,4],
  [-387,-683,1],[-473,-753,0],[128,-337,0],[127,-394,2],[90,-675,3],
  [99,-579,1],[111,-631,0],[81,-726,2],[89,-829,1],[124,-796,0]
]){
 const id=fleet.length
 fleet.push({x,z,colour,phase:id*12.52,id})
}
export function sailPosition(q,t){
 return {x:q.x+6.3*Math.cos(q.phase+t*.042),z:q.z+8.1*Math.sin(q.phase+t*.069),yaw:2.84+q.phase+.392*Math.sin(7.638*q.id)+Math.sin(t*.061)*.28}
}
export function onStation(s){
 Object.assign(s,{x:-1,z:470,yaw:0,u:4.12,shaft:3.55,bell:2,held:0,releasedAt:null})
}
export function ebb(s){
 return {x:-.058+.035*Math.sin(s.t*.151+s.z*.004),z:1.462+.11*Math.sin(s.t*.149)+.07*Math.cos(s.t*.241)+.052*Math.sin(s.x*.04)}
}
// Estimate the coast after ordering Stop. Exponential drag against a
// mean ebb, plus the residual thrust while the shaft winds down.
export function coastDistance(s){
 const target=1.462,u=Math.max(s.u,target)
 return 172*(u-target-target*Math.log(u/target))+7*Math.max(0,s.shaft)
}
export function holdState(s){
 const {vx,vz,sog}=motion(s)
 const offset=Math.hypot(s.x/station.rx,s.z/station.rz)
 const inside=offset<=1,steady=sog/KNOT<=station.limit
 const released=s.releasedAt!=null
 return {held:s.held,required:station.duration,released,releasedAt:s.releasedAt,inside,steady,
    valid:steady&&inside&&!released,offset,coast:coastDistance(s),
    drift:vz<-.04?'ahead':vz>.04?'astern':vx<0?'port':'starboard'}
}
export function holding(s){
 for(const v of fleet){
  if(Math.abs(v.x-s.x)>128||Math.abs(v.z-s.z)>128)continue
  const p=sailPosition(v,s.t)
  pier(s,p.x,p.z,6.35,'Sailboat',Infinity)
 }
 pier(s,patrol.x,patrol.z,8.51,'Harbor patrol',Infinity)
 for(let i=-96;i<=104;i+=20){
  const p=point(s,i),x=(p.x-shoal.x)/(shoal.rx+14),z=(p.z-shoal.z)/(shoal.rz+14)
  const q=x*x+z*z
  if(q<1){
   const h=Math.hypot(x/shoal.rx,z/shoal.rz)||1
   touch(s,x/shoal.rx/h,z/shoal.rz/h,1,i,'Aground')
   return
  }
 }
 if(s.releasedAt!=null||s.status!=='playing')return
 const h=holdState(s)
 s.held=clamp(s.held+(h.valid?1:-.60)/60,0,h.required)
 if(s.held>=h.required-1e-8){
   s.held=h.required
   s.releasedAt=s.t
   s.events.push('released')
 }else if(s.z<station.line||s.z>865){
   s.status='missed'
   s.reason=s.z>865?'Swept astern':'Crossed the patrol line'
 }
}
