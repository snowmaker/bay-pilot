import {towPosition} from './towage.js'
import * as T from 'three/webgpu'
import {uniform,texture,smoothstep,max} from 'three/tsl'
import {RATE,flow} from './sim.js'

// A ship-local patch of the world surface records the last 45 seconds of
// aeration. Use the recorded yaw and translation at every sample. A vessel
// can swing back into its own wake. Even in replay the foam remains afloat
// and drifts with the water instead of turning with the camera.
// Two metres per texel. Moving the patch sixteen metres never shifts
// a mark between texels, even through a turn or during a replay.
const N=384,span=768,pixels=N/span
export function wakeTrace(){
 const bytes=new Uint8Array(N*N*4),tow={}
 const map=new T.DataTexture(bytes,N,N,T.RGBAFormat)
 map.magFilter=map.minFilter=T.LinearFilter
 const origin=uniform(new T.Vector2())
 const read=pos=>{
  const uv=pos.sub(origin).mul(1/span)
  const fade=smoothstep(.425,.497,max(uv.x.abs(),uv.y.abs())).oneMinus()
  return texture(map,uv.add(.5)).mul(fade)
 }
 let last=null,tick,previous
 function stamp(x,z,r,force,band){
  if(force<=.004)return
  x=(x-origin.value.x)*pixels+N*.5-.5
  z=(z-origin.value.y)*pixels+N*.5-.5
  r*=pixels
  if(x< -r||z< -r||x>N+r||z>N+r)return
  const side=1/(r*r),left=Math.max(0,Math.ceil(x-r)),right=Math.min(N-1,x+r)
  const top=Math.max(0,Math.ceil(z-r)),bottom=Math.min(N-1,z+r)
  const scale=Math.min(1,force)*255
  for(let j=top;j<=bottom;j++){
   const line=1-(j-z)**2*side
   let i=(j*N+left)*4+band
   for(let k=left;k<=right;k++,i+=4){
    const d=line-(k-x)**2*side
    if(d>0)bytes[i]=Math.max(bytes[i],scale*d*d)
   }
  }
 }
 function update(s){
   const time=Math.floor(s.t*10),frames=s.history
   if(last===frames&&time===tick&&previous===s.docked&&time>0)return
   last=frames;tick=time;previous=s.docked
   const sin=Math.sin(s.yaw),cos=Math.cos(s.yaw)
   // Use available distance aft when under way. At low speed keep
   // working room for the bow tug to swing through a complete circle.
   const trailing=56+Math.max(0,Math.min(1,s.u/6.75))*98
   origin.value.set(Math.round((s.x-trailing*sin)/16)*16,Math.round((s.z+trailing*cos)/16)*16)
   bytes.fill(0)
   map.needsUpdate=true
   if(s.docked||s.level===0)return
   const current=flow(s),count=Math.min(time,frames.length-1)
   const first=time===0?s:frames[0],u=Math.max(first.u,0)
   const vx=u*Math.sin(first.yaw),vz=-u*Math.cos(first.yaw)
   for(let n=0;n<=445;n+=2){
    const extra=Math.max(0,n-count)*.1
    const a=n===0?s:n>=count?first:frames[count-n]
    const elapsed=n*.1,t=Math.min(n,count)*.1*RATE
    const x=a.x+current.x*t-extra*vx*RATE,z=a.z+current.z*t-extra*vz*RATE
    if(Math.abs(x-s.x)>670||Math.abs(z-s.z)>670)break
    const sn=Math.sin(a.yaw),cs=Math.cos(a.yaw),travel=elapsed*RATE
    if(a.tugs){
     for(let i=0;i<2;i++){
      towPosition(a,i,tow)
      const distance=12.64+Math.min(6,elapsed)*(tow.power>0?-1.346:1.78)
      const xx=tow.x+x-a.x,zz=tow.z+z-a.z
      const intensity=(Math.abs(tow.power)*.754+Math.min(.45,Math.abs(a.r)*77+Math.abs(a.u)*.178))*Math.exp(-elapsed/13)
      stamp(xx+distance*tow.aftX,zz+distance*tow.aftZ,5.49+elapsed*.47,intensity,2)
      if(elapsed<8&&tow.follow>.18)for(const side of [-1,1]){
        const u=3.74+elapsed*1.07
        stamp(xx+side*u*tow.aftZ-6*tow.aftX,zz-side*u*tow.aftX-6*tow.aftZ,3.265+elapsed*.277,intensity*.62,2)
      }
     }
    }
    if(Math.abs(a.u)<.13&&Math.abs(a.shaft)<.29)continue
    const speed=Math.abs(a.u),rate=Math.min(1,speed*.18),distance=travel*speed
    const drift=Math.min(580,distance)*.093
    // Central screw-race and twin separated shoulder waves. At the bow
    // and transom the pairs originate at different beam widths.
    // Measure turbulent meander from the instant the screw passed this
    // parcel. The two shoulders curl around older water from the inner race.
    const birth=s.t-elapsed
    const eddy=Math.sin(birth*2.977+elapsed*.646)+.46*Math.sin(birth*5.731)
    const swing=Math.min(1,elapsed*.434)*eddy*(.885+drift*.072)
    // A single screw disturbs a growing surface patch. The wash is
    // concentrated at the transom and diffuses towards the two shoulders.
    const spread=1-Math.exp(-distance*.041)
    const race=13.7+spread*(6.73+eddy*1.23)+drift*.506
    const foam=Math.min(1,(speed*.42+Math.abs(a.shaft)*.58)*.166)
    stamp(x-100.8*sn+swing*cs,z+100.8*cs+swing*sn,race,
     foam*(1-spread*.223)*Math.exp(-elapsed*.112),0)
    if(elapsed>27)continue
    const fade=Math.min(1,(27-elapsed)*.2)
    for(let i=-1;i<=1;i+=2){
      const curl=2.94*spread*Math.exp(-distance*.013)
      const pulse=Math.sin(1.724*birth+i*1.986)
      const wake=i*(13.66+drift*.781-curl)+swing*.62+pulse*Math.min(elapsed*.544,1.763)
      const width=5.96+drift*.477+spread*(4.78+pulse*1.53)
      stamp(x-82.6*sn+wake*cs,z+82.6*cs+wake*sn,width,rate*fade*Math.exp(-elapsed*.097),1)
      // Only forward-moving samples leave a bow trail. The shaft and
      // the stern wash continue to churn even while backing down.
      if(a.u<=0)continue
      const wave=i*(5.86+distance*.237+swing*.409)
      stamp(x+92*sn+wave*cs,z-92*cs+wave*sn,9.34+drift*.256,rate*fade*Math.exp(-elapsed*.106),3)
    }
   }
 }
 return {read,update,map,origin}
}
