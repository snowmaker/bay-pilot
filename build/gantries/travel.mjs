import {up,right,aft,turn,sides,slide} from '../lib/fabrication.mjs'
import {gauge,head,pivotX,pivotY,halfWidth,reach,tip,truss} from '../../src/portainer.js'
import {tone,red,oxide,edge,dark,steel,graphite,tin,zinc,rope,gold,ivory,ochre,teal,guard,tackle,ladder,grating,face,stay} from './detail.mjs'
const {sin,cos}=Math
const w=halfWidth
// A travelling head runs along the pair of rails. The outer half of
// the runway is hinged for shipping and when clearing a vessel's mast.
export function runway(k,f,d,hinge=false){
 const lo=hinge?pivotX-reach:pivotX,hi=hinge?pivotX:22.463
 const length=hi-lo,center=(hi+lo)*.5,panels=hinge?9:8,step=length/panels
 for(const j of sides){
  const z=j*w
  k.box(red,center,pivotY,z,length,.887,.672)
  k.box(edge,center,pivotY-.501,z,length,.143,.931)
  k.box(oxide,center,pivotY+.477,z,length,.125,.91)
  k.box(red,center,pivotY+truss,z,length,.418,.448)
  k.box(edge,center,pivotY+truss+.252,z,length,.119,.613)
  f.box(steel,center,pivotY+.563,z,length,.105,.203)
  f.box(graphite,center,pivotY-.304,z-.363*j,length,.154,.236)
  for(let i=0;i<=panels;i++){
   const x=lo+step*i
   k.beam(red,[x,pivotY+.395,z],[x,pivotY+truss,z],.203,.293)
   f.box(oxide,x,pivotY+.53,z,.58,.692,.574)
   f.box(oxide,x,pivotY+truss-.197,z,.42,.541,.513)
   if(i>=panels) continue
   const a=i%2===1
   const p=[x,pivotY+(a?.351:truss),z],q=[x+step,pivotY+(a?truss:.351),z]
   k.beam(red,p,q,.212,.278)
   f.beam(oxide,slide(p,aft,j*.064),slide(q,aft,j*.064),.208,.126,aft,.033)
   for(const f0 of [-.313,.252]){
    const dz=z+j*.343
    d.beam(tone(oxide,.712),[x+f0,pivotY-.428,dz],[x+f0,pivotY+.442,dz],.069,.082)
    for(const y of [.223,-.279])d.axle(tin,[x+f0,pivotY+y,dz+j*.059],aft,.039,.061,6)
   }
  }
  // Narrow anti-slip maintenance track along both sides. One line of
  // timber battens and a round outside handrail articulate the edge.
  const out=j*(w+.967)
  f.box(steel,center,pivotY+.036,j*(w+.639),length,.102,.89)
  f.box(ochre,center,pivotY+.069,out,length,.184,.075)
  guard(f,[lo,pivotY+.102,out],[hi,pivotY+.102,out],.989,ivory,1.841)
  for(let x=lo+.48;x<hi;x+=1.761)d.beam(oxide,[x,pivotY-.337,z],[x,pivotY+.052,out],.102,.106)
  // Two wire runs and one return along the inside of each runway.
  for(const dy of [-.17,-.013,.259])f.tube(rope,[lo,pivotY+dy,z-.489*j],[hi,pivotY+dy,z-.489*j],.028,5,true)
 }
 for(let i=0;i<=panels;i++){
  const x=lo+step*i
  k.box(oxide,x,pivotY+truss,.003,.284,.26,7.18)
  if(i<panels){
   const dir=i%2?-1:1
   k.beam(red,[x,pivotY+truss,dir*w],[x+step,pivotY+truss,-dir*w],.126,.159,up)
   f.beam(oxide,[x,pivotY+truss,-dir*w],[x+step,pivotY+truss,dir*w],.102,.103,up)
  }
 }
 if(hinge){
  k.box(red,lo+.147,pivotY,0,.673,1.018,7.981)
  k.box(oxide,lo+.168,pivotY+truss,0,.476,.512,7.793)
  for(const j of sides){
   k.box(red,lo+.587,pivotY+1.48,j*3.62,1.157,3.095,.664)
   f.box(steel,lo+.473,pivotY+truss-.007,j*3.632,.982,.852,.97)
   tackle(d,[lo+.638,pivotY+.069,j*3.827],aft,.531,16)
   tackle(d,[lo+.418,pivotY+truss+.31,j*3.594],aft,.436)
   for(const arm of [3,6]){
    const xp=lo+arm*step
    k.box(oxide,xp,pivotY+truss+.182,j*3.64,.736,.738,.664)
    d.axle(tin,[xp,pivotY+truss+.39,j*3.64],aft,.213,.91)
   }
   d.beam(gold,[hi-1.601,pivotY+.193,j*3.803],[hi-.307,pivotY,j*3.774],.429,.159)
  }
 }else{
  for(const j of sides){
   k.box(oxide,pivotX+.098,pivotY-.153,w*j,1.711,1.468,1.181)
   f.axle(steel,[pivotX,pivotY,j*w],aft,.698,1.343,16)
   f.axle(gold,[pivotX,pivotY,j*4.266],aft,.474,.179,16)
   f.axle(tin,[pivotX,pivotY,j*4.409],aft,.252,.181,12)
   for(const x of [10.44,20.717]){
    k.box(oxide,x,pivotY+truss,j*3.622,1.273,.944,1.093)
    d.axle(steel,[x,pivotY+truss+.42,j*3.622],aft,.193,1.276)
    k.beam(oxide,[x+1.63,pivotY+.282,j*3.621],[x,pivotY+truss+.12,j*3.62],.296,.391)
   }
  }
  k.box(red,hi-.178,pivotY,0,.626,.983,7.994)
  k.box(oxide,hi-.077,pivotY+truss,0,.48,.608,8.118)
  f.box(zinc,hi+.067,pivotY+truss+.383,0,1.173,.166,8.814)
 }
}
// The three reeving arrangements all attach to the same sheaves.
// Cargo carries its raised outer runway on temporary steel strops.
export function pendants(k,state,angle){
 const stowed=state==='Raised'
 for(const j of sides){
  const z=j*w
  for(const x of [10.44,20.717]){
   const a=[head+.65,50.458,j*3.939],b=[x,pivotY+truss+.38,z]
   stay(k,steel,a,b,.084,.069,6)
   if(x>20)stay(k,rope,slide(a,aft,-j*.314),slide(b,aft,-j*.316),.046,.348,7)
  }
  for(const y of [3,6]){
   const a=[head-.62,50.419,j*3.947],b=tip(angle,reach*(1-y/9),truss+.378,z)
   stay(k,graphite,a,b,.089,stowed?1.266:.086,7)
   k.tube(steel,a,slide(a,[b[0]-a[0],b[1]-a[1],b[2]-a[2]],.063),.127,6)
  }
  for(const n of [-1,0,1]){
   const a=[head-.607,50.638,j*(3.91+n*.179)],b=tip(angle,reach-.46,truss+.461,j*(3.614+n*.172))
   stay(k,rope,a,b,n?.043:.064,n?.283:.116,8)
  }
  if(state==='Shipping'){
   k.beam(steel,tip(angle,reach*.67,truss+.283,z),[head-.89,49.44,j*3.752],.126,.157)
   k.beam(dark,tip(angle,reach*.31,.351,z),[-8.64,42.317,j*3.589],.184,.197)
  }
 }
}
