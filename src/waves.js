import {slipway} from './wash.js'
// Short-crested Gerstner waves in metres. Positive phase advances inbound.
// Four frequencies per instruction group keep shader size independent of
// the number of visible tiles. The lowest bands lose power inside the Gate.
import * as T from 'three/webgpu'
import {Fn,positionGeometry,modelWorldMatrix,uniform,vec2,vec3,vec4,dot,length,float,sin,cos,mix,smoothstep,exp,varyingProperty} from 'three/tsl'

const trains=[
// wavelength, amplitude, angle to axis, phase
 [182,.304,19,2.78],[137,.382,-6,.24],[99,.256,8,4.14],[91,.129,-23,5.75],
 [78,.177,36,4.0],[65,.232,1,3.02],[57,.132,-12,4.59],[53,.121,-34,2.1],
 [42,.163,22,4.48],[38,.092,63,5.83],[32.45,.106,-15,1.67],[27.2,.118,7,2.3],
 [23.32,.095,39,1.79],[19.76,.073,-44,5.53],[17.53,.061,-12,.84],[14.04,.062,3,3.41],
 [12.28,.059,16,5.55],[10.16,.045,75,4.16],[8.33,.038,-36,1.52],[7.62,.029,8,2.27],
 [6.15,.021,-2,3.14],[5.81,.021,-57,6.12],[4.72,.016,25,3.69],[3.79,.014,8,.73]
]
const conversion=trains.map(([L,A,deg,P])=>{
 const x=Math.sin(deg*Math.PI/180),z=-Math.cos(deg*Math.PI/180),k=2*Math.PI/L
 return {x,z,L,A,k,w:Math.sqrt(9.80665*k),P,Q:.795}
})
// Lagrangian surface point for tethered marks and moored small craft.
// x and z are their resting stations. The horizontal orbit keeps pace
// with the vertical one, so an object cannot bob above its trough.
const smooth=(a,b,r)=>{
 const t=Math.max(0,Math.min(1,(r-a)/(b-a)))
 return t*t*(3-2*t)
}
export const seaEnergy=level=>level===0?1.36:level===1?1:level===5?.091:.26
export function waterPoint(x,z,t,level,r=0,fine=true,out={}){
 const fetch=level===1?.265+.735*smooth(-267,1016,z):1
 const swell=seaEnergy(level)*fetch,energy=.69*swell+.31*Math.sqrt(swell)
 let dx=0,dy=0,dz=0,gx=0,gz=0,gy=1
 for(let i=0;i<(fine?24:12);i++){
  const a=conversion[i],theta=a.k*(a.x*x+a.z*z)+a.P-a.w*1.12*t
  const gain=(1-smooth(a.L*(fine?4.9:2.5),a.L*(fine?12.6:6.23),r))*a.A*(i<8?swell:energy)
  const c=gain*Math.cos(theta),v=gain*Math.sin(theta)
  dx+=c*a.x*a.Q;dy+=v;dz+=c*a.z*a.Q
  gx-=a.k*a.x*c;gz-=a.k*a.z*c;gy-=a.k*a.Q*v
 }
 out.x=x+dx;out.y=dy;out.z=z+dz
 out.pitch=Math.atan2(gz,gy);out.roll=Math.atan2(-gx,gy)
 return out
}
// The horizon has one continuous topology extending well beyond the fog.
// Use denser angular spacing where the forward lobe meets the ship's sides.
function field(rings,segs){
 const positions=[],indices=[]
 const reach=Math.log(1+17200/19)
 for(let i=0;i<=rings;i++){
  const r=(Math.exp(reach*i/rings)-1)*19
  for(let j=0;j<segs;j++){
   const u=j*2/segs-1,a=Math.PI*u*(.555+.445*u**6)
   positions.push(Math.sin(a)*r,0,-Math.cos(a)*r)
   if(!i)continue
   const l=(i-1)*segs+j,b=(i-1)*segs+(j+1)%segs
   if(i>1)indices.push(l,b,l+segs)
   indices.push(b,b+segs,l+segs)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 const normal=new Float32Array(positions.length)
 for(let i=1;i<normal.length;i+=3)normal[i]=1
 g.setAttribute('normal',new T.BufferAttribute(normal,3))
 g.setIndex(indices)
 return g
}
const fall=(r,term)=>exp(r.mul(-term))
// The first crest follows the bow waterline and peels away at the
// shoulder. Displacement, slope and foam share these same coordinates.
// The first five metres follow the knife edge. The shoulder fattens
// around the hawsepipes. By station 25 the crest is clearing the flare.
const entryRun=.335,cut=.96,spread=3.816,start=4.8,end=24.5
export function entry(width,aft){
 if(typeof aft==='number')return width-(entryRun*aft+cut+spread*smooth(start,end,aft))
 return width.sub(aft.mul(entryRun).add(cut).add(smoothstep(start,end,aft).mul(spread)))
}
function ridgeNormal(aft,dy){
 const t=aft.sub(start).div(end-start).clamp()
 return t.mul(t.oneMinus()).mul(-6*spread/(end-start)).sub(entryRun).mul(dy)
}

export function swell({boat,launch,launchAttitude,thrust,clock,gate,swellSize}){
 const axis=uniform(new T.Vector2(1,0))
 const seaState=varyingProperty('vec4','sea_state')
 const surfaceDrift=varyingProperty('vec2','ocean_drift')
 const direction=new T.Vector3()
 function displace(fine){
  return Fn(()=>{
   const grid=positionGeometry.xz
   const flat=vec2(dot(grid,vec2(axis.x,axis.y.negate())),dot(grid,axis.yx))
   const p=flat.add(modelWorldMatrix.element(3).xz)
   const r=length(grid)
   const fetch=mix(1,mix(.265,1,smoothstep(-267,1016,p.y)),gate)
   const swell=fetch.mul(swellSize)
   const energy=mix(swell,swell.sqrt(),.31)
   const total=vec3(0).toVar(),grade=vec3(0).toVar()
   for(let i=0;i<(fine?24:12);i+=4){
    const vec=fn=>vec4(...conversion.slice(i,i+4).map(fn))
    const phase=vec(a=>a.x*a.k).mul(p.x).add(vec(a=>a.z*a.k).mul(p.y)).add(vec(a=>a.P)).sub(vec(a=>a.w*1.12).mul(clock))
    const scale=vec(a=>a.A).mul(i<8?swell:energy)
    // Smooth roll-off before a wave becomes too short for the local edges.
    const gain=float(1).sub(smoothstep(vec(a=>a.L*(fine?4.9:2.5)),vec(a=>a.L*(fine?12.6:6.23)),r)).mul(scale)
    const c=cos(phase).mul(gain),s=sin(phase).mul(gain)
    const off=vec3(dot(c,vec(a=>a.x*a.Q)),dot(s,vec4(1)),dot(c,vec(a=>a.z*a.Q)))
    const normal=vec3(dot(c,vec(a=>-a.k*a.x)),dot(s,vec(a=>a.k*a.Q)),dot(c,vec(a=>-a.k*a.z)))
    total.addAssign(off)
    grade.addAssign(normal)
   }
   // The ambient waves ripple through the high standing bow wave. Warp
   // the foam by their own slope, not by the steep shoulder of the ship.
   surfaceDrift.assign(grade.xz.mul(3.45))
   const xz=p.add(total.xz),rel=xz.sub(boat.xy)
   const side=dot(rel,boat.zw),width=side.abs(),stern=dot(rel,vec2(boat.w.negate(),boat.z))
   const aft=stern.add(103.46)
   const edge=entry(width,aft),puff=sin(aft.mul(.83).sub(clock.mul(4.45)))
   const pressure=edge.add(puff.mul(.201))
   const shoulder=fall(pressure.mul(pressure),.254).mul(smoothstep(-3.32,1.56,aft))
     .mul(fall(aft.max(0),.044)).mul(thrust)
   const bow=shoulder.mul(puff.mul(.234).add(2.48))
   const roll=fall(pressure.abs(),.298).mul(smoothstep(-1,19,aft)).mul(fall(aft.max(0),.012)).mul(thrust)
   const dy=bow.mul(pressure).mul(.51).add(roll.mul(pressure.sign()).mul(.305))
   const weightX=dy.mul(side.sign()),weightZ=ridgeNormal(aft,dy)
   grade.addAssign(vec3(boat.z.mul(weightX).sub(boat.w.mul(weightZ)),0,boat.w.mul(weightX).add(boat.z.mul(weightZ))))
   // The launch is steered independently. Blend to its measured heave and
   // pitch in the inner few metres so the boat never sails through a crest.
   const surface=slipway(xz,total.y.add(bow).add(roll),grade,total,launch,launchAttitude,clock)
   seaState.assign(vec4(grade,energy))
   return vec3(flat.x.add(total.x),surface,flat.y.add(total.z))
  })()
 }
 const high=field(198,206),low=field(98,120)
 return {high,low,seaState,surfaceDrift,displace,align(camera){
  camera.getWorldDirection(direction)
  const f=Math.hypot(direction.x,direction.z)
  if(f>.001)axis.value.set(-direction.z/f,direction.x/f)
 }}
}
