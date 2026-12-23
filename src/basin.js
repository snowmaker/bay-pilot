import {edges} from './terminal.js'
import {clamp,wrap,point,motion,touch,DEG} from './sim.js'
export const basin={west:-150,quay:129,head:-157,mouth:209,berthZ:0,berthLength:253}
export const tugArms=[74,-74]
const inertia=(.27*218)**2
const force=.0225
export function mooring(s){
 Object.assign(s,{x:-7,z:1116,yaw:0,u:3.55,shaft:3.55,bell:2,v:0,r:0,
   tugs:tugArms.map(f=>({f,order:0,power:0,last:-10})),turned:false,tied:0})
}
// Positive orders pull to starboard. A towline and a fender both act
// across the beam. Positive moment turns the bow to starboard.
export function tugOrder(s,i,requested,initial=true){
 const tug=s.tugs?.[i]
 if(!tug||s.status!=='playing')return
 const v=clamp(requested,-1,1)
 if(tug.order===v)return
 if(initial)s.corrections++
 if(!v&&tug.order)s.events.push('release')
 tug.order=v;tug.last=s.t
}
export function assist(s,dt){
 let forceSum=0,moment=0,reserve=0
 for(const tug of s.tugs){
  tug.power+=(tug.order-tug.power)*(1-Math.exp(-dt/2.35))
  const F=tug.power*force
  forceSum+=F;moment+=F*tug.f
  reserve+=force*Math.sqrt(Math.max(0,1-tug.power**2))
 }
 // With the propeller stopped the escorts check headway. Transverse
 // orders spend the same bollard pull and always take precedence.
 const brake=Math.min(.039,reserve)
 if(!s.bell)s.u-=dt*clamp(s.u/51,-brake,brake)
 const damping=Math.abs(moment)>.35?23:16
 s.r+=dt*(moment/inertia-s.r/damping)
 const wind=.00061*Math.cos(s.yaw+.4)
 s.v+=dt*(forceSum+wind-s.v/22)
}
// Integral of u / (hull drag + escort deceleration), including the
// saturated high-speed leg and the last few shaft revolutions.
export function coast(s){
 const u=Math.abs(s.u),lim=.039*51,k=.039*172
 const hard=u>lim?172*(u-lim-k*Math.log((u+k)/(lim+k))):0
 return Math.sign(s.u)*(hard+Math.min(u,lim)/(1/51+1/172))+s.shaft*1.58
}
export function docking(s){
 const fwd=point(s,81),aft=point(s,-81),error=wrap(Math.PI-s.yaw)
 const toBerth=basin.quay-15.5
 const bowGap=toBerth-fwd.x,sternGap=toBerth-aft.x
 const {sog,vx}=motion(s)
 const stopped=Math.abs(s.r)<.0035&&sog<.63
 const gap=toBerth-s.x
 const aligned=Math.abs(error)<.15
 const alongside=aligned&&Math.abs(s.z)<18.5&&Math.max(bowGap,sternGap)<9.4&&Math.min(bowGap,sternGap)>-1
 return {approach:s.course.next<5,runout:coast(s),gap,bowGap,sternGap,aligned,alongside,stopped,error:error/DEG,angle:Math.abs(wrap(s.yaw))/DEG,
  drift:Math.max(0,23*vx),
  remaining:Math.abs(error/DEG)-Math.max(0,Math.sign(error)*s.r/DEG*18.8),
  finalAngle:Math.abs(wrap(s.yaw+18.8*s.r))/DEG,rate:s.r/DEG*3,tied:s.tied}
}
export function basinWalls(s){
 const {west,head,quay,mouth}=basin
 for(let f=-98;f<=102;f+=10){
  const p=point(s,f),w=f>74?15.5-(f-74)*.39:f< -82?15.5+(f+82)*.27:15.5
  if(p.z>mouth){
   for(let i=0;i<2;i++){
    const legs=edges[i]
    for(const q of legs)if(p.z<=q.limit){
     const separation=(p.x-q.x-q.w*(p.z-q.z))*q.nx
     if(separation<w){
      touch(s,q.nx,q.nz,w-separation,f,i?'Alameda wharf':'Oakland wharf',3.5)
      if(s.status!=='playing')return
     }
     break
    }
   }
   continue
  }
  if(p.x>quay-w){
   // A gentle landing on the timber fenders is the job. Absorb the
   // last bit of lateral speed without charging for paint.
   const sideSpeed=motion(s).vx+f*s.r*Math.cos(s.yaw)
   if(sideSpeed<.94&&Math.abs(s.u)<.9&&Math.abs(wrap(Math.PI-s.yaw))<.32){
    s.x-=p.x-(quay-w)
    if(sideSpeed>0){
     s.v-=sideSpeed*Math.cos(s.yaw)*.15
     s.r-=sideSpeed*f*Math.cos(s.yaw)/31000
    }
   }else touch(s,-1,0,p.x-quay+w,f,'Oakland quay',3.5)
  }
  if(p.x<west+w)touch(s,1,0,west+w-p.x,f,'West wharf',3.5)
  if(p.z<head+w)touch(s,0,1,head+w-p.z,f,'North wharf',3.5)
  if(s.status!=='playing')return
 }
 const d=docking(s)
 if(d.angle>145)s.turned=true
 // While a player is working a line, leave time for the final release.
 // Coasting in with both orders already at zero needs no confirmation.
 const free=!s.tow||s.tugs.every(t=>!t.order)
 s.tied=free&&d.alongside&&d.stopped?s.tied+1/60:0
}
