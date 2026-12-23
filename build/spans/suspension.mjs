// Pier W5 and its three companions. HAER CA-32, sheets 9, 10 and 12.
// The posts are hollow cross-shaped cells. The lacing on the concealed
// faces of the diagonals is visible from the water looking up.
import {sides,up,aft,right,slide,between,unit,gap,cross,taper,iron,steel,web,neutral,flash,shadow,pan,galv,bare} from './steel.mjs'
import {ft,lane,tall,short,westRoad,W5,W6} from '../../src/west-spec.js'
const base=40*ft
const sample=(a,b,n,j)=>a+(b-a)*j/n
// Broad twin plates joined by open diagonals. Place the plates on the two
// outside faces normal to traffic, as in the recorded low water views.
function xbrace(k,f,a,b,w,thick){
 const d=unit(a,b),v=cross(d,right),l=gap(a,b)
 const n=Math.max(6,Math.round(l/1.27))
 for(const s of sides){
  const p=slide(a,right,s*thick*.452),q=slide(b,right,s*thick*.452)
  k.beam(steel,p,q,w,thick*.096,right)
  for(const j of sides){
   const g=(w-.14)*j*.5
   k.beam(iron,slide(p,v,g),slide(q,v,g),.146,.317,right)
  }
  const edge=(t,z)=>slide(slide(between(a,b,t/n),v,(w-.22)*s*.5),right,z*(thick-.32)*.5)
  for(let i=0;i<n;i++){
   f.beam(galv,edge(i,i%2?1:-1),edge(i+1,i%2?-1:1),.167,.136,v)
   if(i%4===0)f.beam(iron,edge(i,1),edge(i,-1),.218,.147,v)
  }
  const connection=slide(between(a,b),right,s*(thick+.112)*.5)
  f.beam(iron,slide(connection,d,-1.94),slide(connection,d,1.94),w+.115,.184,right)
  for(const t of [.07,.19,.338,.675,.82,.93]){
   const pin=slide(between(p,q,t),right,s*.13)
   f.beam(neutral,slide(pin,d,-.107),slide(pin,d,.107),w-.16,.058,right)
  }
 }
}
function cruciform(k,f,cap,side,mid){
 const z=y=>side*sample(83.125*ft*.5,lane,cap-base,y-base)
 const w=y=>sample(30*ft,17.98*ft,cap-base,y-base)
 const d=y=>sample(20*ft,13.014*ft,cap-base,y-base)
 const xwidth=y=>w(y)*.448
 const zdepth=y=>d(y)*.459
 const pt=(y,x=0,t=0)=>[x,y,z(y)+t]
 // A narrow spine carries the stiffener cells on the north and south
 // faces. The longer flange runs parallel to the roadway.
 taper(k,steel,pt(base),pt(cap),xwidth(base),d(base),xwidth(cap),d(cap))
 taper(k,0xa6a6a6,pt(base+.014),pt(cap-.013),w(base),zdepth(base),w(cap),zdepth(cap))
 for(const s of sides){
  for(const [xx,zz] of [[.5,.229],[.224,.5],[.224,.229]]){
   for(const j of sides){
    const chord=y=>pt(y,s*(w(y)*xx-.053),j*(d(y)*zz-.055))
    k.beam(iron,chord(base),chord(cap),.211,.217)
    const seam=y=>pt(y,s*(w(y)*xx-.19),j*(d(y)*zz-.02))
    f.beam(galv,seam(base),seam(cap),.147,.115)
   }
  }
  for(const t of [-.14,.14]){
   const stitch=y=>pt(y,s*(w(y)*.5+.015),t*d(y))
   f.beam(iron,stitch(base),stitch(cap),.071,.114)
  }
  const h=cap-base
  for(let j=1;j<Math.round(h/5.3);j++){
   const y=sample(base,cap,Math.round(h/5.3),j)
   const wide=j%3===0
   f.box(wide?0xa7a7a5:0x95969a,...pt(y,s*.5*w(y)),.159,wide?.382:.102,zdepth(y)+.107)
   f.box(wide?0xaaa9a7:iron,...pt(y,0,s*.5*d(y)),xwidth(y)+.07,wide?.38:.114,.151)
   if(wide)for(const u of sides){
    f.box(iron,...pt(y,s*xwidth(y)*.5,u*d(y)*.36),.143,.36,d(y)*.264)
    f.box(iron,...pt(y,s*w(y)*.36,u*zdepth(y)*.5),w(y)*.272,.36,.119)
   }
  }
 }
 // Goose-neck hold-down bolts and gussets over the plinth.
 k.box(neutral,...pt(base+.121),9.975,.242,7.122)
 k.box(steel,...pt(base+.627),9.426,1.041,5.891)
 for(const s of sides){
  const gusset=(i,turn)=>{
   const x=turn?s*4.72:i,q=turn?i:s*3.09
   const p=pt(base+.27,x,q),h=pt(base+1.79,x*(turn?.94:1),q*(turn?1:.93))
   f.beam(galv,p,h,.49,.192,turn?aft:right)
   f.axle(0x767270,pt(base+.559,x*(turn?1.027:1),q*(turn?1:1.065)),up,.079,.74,7)
  }
  for(let i=-6;i<=6;i++)gusset(i*.681,false)
  for(let i=-4;i<=4;i++)gusset(i*.63,true)
  const x=2.22*s
  // Rockers either side of the slip joint at the floor.
  k.box(iron,...pt(mid-8.9,x,-side*.99),.835,7.78,1.77)
  const anchor=pt(mid-10.15,x, -side*1.91)
  const bolt=pt(mid-6.57,x,-side*1.91)
  for(const h of [anchor,bolt]){
   f.axle(neutral,h,aft,.631,1.93,12)
   f.axle(flash,h,aft,.289,2.221,10)
  }
  for(const j of sides){
   f.beam(galv,slide(anchor,aft,.796*j),slide(bolt,aft,.796*j),1.126,.221)
  }
 }
 // Saddle chairs, cable seat and safety rail. The main cable has the
 // same tangent at each end of the curved casting.
 k.box(steel,...pt(cap),5.98,.523,4.244)
 k.box(neutral,...pt(cap+.745),4.42,1.16,2.51)
 k.tube(iron,pt(cap+1.15,-2.47),pt(cap+1.15,2.47),.704,12)
 for(const s of sides){
  f.beam(galv,pt(cap+.28,2.03*s),pt(cap+.98,2.73*s),.295,1.841,aft)
  for(let i=-4;i<=4;i++){
   f.box(steel,...pt(cap+.852,i*.465,s*1.324),.137,1.148,.225)
   f.box(flash,...pt(cap+.465,i*.465,s*1.41),.141,.204,.593)
  }
  for(let i=-2;i<=2;i++)f.box(iron,...pt(cap+.792,1.334*i,s*1.954),.079,1.155,.075)
  for(const h of [.702,1.371])f.box(galv,...pt(cap+h,0,s*1.954),5.514,.077,.073)
 }
 k.cyl(shadow,0,cap+2.17,z(cap),.329,.79,10)
 k.cyl(0xbc3923,0,cap+2.688,z(cap),.273,.39,8)
}
export function portal(k,f,inner=true){
 const cap=inner?tall:short,mid=westRoad(inner?W5:W6),y=base+6.593
 const truss=mid-12.79,v=mid+6.097,ledge=cap-6.095
 for(const s of sides)cruciform(k,f,cap,s,mid)
 for(const [h,w,d] of [[y,3.632,3.286],[truss,3.8,3.62],[ledge,2.96,2.716],[cap-.56,1.176,2.414]]){
   const extent=h===y?12.52:h===truss?11.42:lane
   k.box(steel,0,h,0,d,w,extent*2)
   for(const s of sides){
    k.box(iron,0,h+s*w*.465,0,d+.392,.232,2*extent)
    for(let i=-4;i<=4;i++)f.box(neutral,d*.5*s,h,i*2.03,.088,w-.223,.161)
   }
 }
 for(const [bottom,top,num,w,d] of [[y,truss,2,2.839,3.396],[v,ledge,3,2.347,2.817]]){
  const x=h=>sample(83.125*ft*.5,lane,cap-base,h-base)
  for(let i=0;i<num;i++){
   const a=sample(bottom,top,num,i),b=sample(bottom,top,num,i+1)
   for(const s of sides)xbrace(k,f,[0,a,x(a)*s],[0,b,-x(b)*s],w,d)
  }
 }
 // Decorative gallery. Four openings and frame knuckles at the posts.
 const gapZ=(lane-1.37)*.5
 for(let j=-1;j<=1;j++){
  const z=j*gapZ,m=(cap+ledge)*.5
  k.box(steel,0,m,z,2.328,cap-ledge,1.053)
  for(const s of sides){
   k.box(iron,s*1.155,m,z,.284,cap-ledge,1.351)
   f.box(flash,0,cap-1.27,z,.389,.419,1.398)
  }
 }
}

import {clipped,jacket} from './piers.mjs'
import {W1,W2,W3,W4,YBA,SFA,hinges} from '../../src/west-spec.js'
const concrete=0xaaa597,grout=0x807970,form=0x918b81
function lampStandard(k,f,x,z){
 const s=Math.sign(z)
 k.box(web,x,6.68,z,2.67,1.29,2.27)
 k.cyl(shadow,x,8.08,z,.193,1.94,8)
 f.cyl(iron,x,8.955,z,.433,.321,10)
 k.cyl(0xbd382e,x,9.326,z,.301,.587,9)
 f.box(bare,x,7.58,z-s*.411,1.056,.947,.578)
 for(const v of sides){
  for(let j=-1;j<=1;j++)f.box(iron,x+v*1.462,7.004,z+j,.056,1.338,.071)
  for(const y of [7.55,6.995])f.box(galv,x+v*1.462,y,z,.064,.073,2.15)
 }
}
export function foundation(k,f,c,cofferdam=false){
 const w=cofferdam?8.02:12.025,d=cofferdam?18.52:28.43
 jacket(c,f,w,d,6.096,cofferdam?.61:4.098)
 c.prism(form,clipped(w-.113,d-.11,cofferdam?.561:4.083,cofferdam?.914:6.578),5.964,6.199)
 c.prism(concrete,clipped(7.731,18.947,2.064,2.901),6.197,7.618)
 for(const s of sides){
  const pos=[0,7.599,s*83.125*ft*.5]
  c.place(pos,right,up,aft,()=>{
   c.prism(form,clipped(6.219,5.618,1.12,1.47),0,2.57)
   c.prism(concrete,clipped(5.847,4.729,.882,1.151),2.57,base-pos[1])
   c.prism(grout,clipped(5.898,4.82,.923,1.217),base-pos[1]-.342,base-pos[1]-.221)
  })
  if(!cofferdam)lampStandard(k,f,0,s*(d-1.652))
  else k.box(iron,0,12.314,s*17.115,1.738,1.843,1.049)
 }
 // Iron handrails and cleats along the access ledge on top of the timber.
 for(const s of sides){
  for(let i=-8;i<=8;i++)f.box(neutral,s*(w-.361),6.763,i*1.857,.085,1.161,.084)
  for(const h of [6.741,7.313])f.box(iron,s*(w-.361),h,0,.114,.076,29.832)
  for(const z of [-13.62,0,13.62]){
   f.box(web,s*(w-.868),6.224,z,.86,.175,1.16)
   for(const j of sides)f.cyl(bare,s*(w-.868),6.413,z+.304*j,.212,.461,8)
  }
 }
}
export function moran(k,f,c){
 // W4 is a double gravity anchorage, a battered solid carrying the
 // traffic through the sheet-steel boxes enclosing both A-frames.
 jacket(c,f,31.68,18.82,6.09,1.972)
 c.prism(form,clipped(31.55,18.67,1.896,3.135),5.86,6.193)
 const road=westRoad(W4),seat=226.7*ft
 c.box(0x928a7d,0,12.747,0,55.84,13.12,26.85)
 c.box(0xa6a090,0,16.816,0,56.591,1.54,27.124)
 taper(c,concrete,[0,19.19,0],[0,seat,0],55.924,26.88,51.818,25.42)
 c.box(form,0,seat-.54,0,52.136,1.12,25.96)
 c.box(0x635e58,0,seat-.21,0,49.22,.418,23.24)
 for(const s of sides){
  lampStandard(k,f,0,s*16.718)
  const d=s*11.619
  k.box(0x919295,0,(seat+85.85)/2,d,51.803,85.85-seat,3.958)
  for(let i=-3;i<=3;i++){
   const x=i*7.33
   k.box(steel,x,77.461,d+s*.062,1.788,17.517,4.53)
   f.box(iron,x,86.261,d+s*.061,1.964,.279,4.706)
   for(const y of [71.31,77.142,82.716])f.box(iron,x,y,d+s*2.412,1.991,.149,.166)
  }
  // Dark bands at formwork lifts and a recessed inspection chase
  // running from the lower deck to the foot of the anchorage.
  for(let j=1;j<=11;j++){
   const z=(13.44-.732*j/12)*s
   c.box(j%3?0x979182:0x82796c,0,19.19+(seat-19.19)*j/12,z,55.795-4.097*j/12,j%3?.091:.183,.097)
  }
  const h=seat-6.18
  c.box(0x4c4744,s*26.159,6.18+h*.5,0,1.462,h,.886)
  c.box(0x4f4b48,s*27.93,12.57,0,.438,12.83,1.178)
  for(const j of sides){
   taper(c,form,[s*27.97,19.19,j*8.355],[s*25.909,seat,j*8.355],.316,1.711,.312,1.709)
   k.tube(web,[s*25.765,81.25,j*lane],[s*27.111,83.43,j*lane],.495,9)
  }
 }
}
export function anchor(k,f,c,west){
 const x=west?SFA:YBA,sgn=west?1:-1,road=westRoad(x)
 const v=sgn*11.22
 c.box(form,v,(road-12)*.5,0,28.643,road-6,25.506)
 c.box(concrete,v,road-10.934,0,29.14,3.262,26.569)
 for(const t of sides){
  for(const j of sides){
   c.box(concrete,v+j*13.71,(road-11.464)*.5,11.35*t,2.614,road-9.123,4.143)
   c.box(0x817970,v+j*14.742,(road-14.25)*.5,10.99*t,1.01,road-13.972,2.452)
  }
  c.box(0x79766e,v,road-4.49,11.629*t,28.416,10.135,2.094)
  for(let i=-3;i<=3;i++)c.box(concrete,v+i*4.282,road-4.48,t*11.614,1.091,10.182,2.595)
  if(!west){
   // Cable splay turns into the rock at the island anchorage.
   const a=[0,road-.85,t*lane],b=[-18,road-13,t*lane]
   k.tube(iron,a,b,1.187,10)
   k.tube(steel,a,[-6.13,road-5.279,t*lane],1.495,10)
   f.axle(flash,a,aft,.871,2.706,12)
  }
 }
 c.box(0x635e59,v,road-.627,0,28.59,1.196,20.137)
 c.box(0x504f4c,v,road-8.88,0,28.59,1.41,20.137)
}
export function passing(k,f,c){
 const y=westRoad(W1)
 jacket(c,f,12.02,28.43,6.11,3.89)
 c.prism(form,clipped(11.98,28.33,3.86,6.22),5.976,6.235)
 c.prism(concrete,clipped(8.643,16.988,2.31,3.088),6.214,8.417)
 for(const s of sides){
  lampStandard(k,f,0,s*26.78)
  taper(k,steel,[0,8.4,s*12.184],[0,y+.48,s*lane],6.942,5.184,3.471,3.81)
  k.box(iron,0,y-5.056,lane*s,4.85,9.339,4.132)
  k.box(galv,0,y-.318,lane*s,4.412,1.193,3.897)
  f.axle(flash,[0,y-.36,s*lane],aft,.557,4.258,12)
 }
 k.box(iron,0,15.646,0,4.51,4.182,24.1)
 k.box(steel,0,y-12.42,0,3.419,3.61,22.13)
 for(const v of sides)for(let i=0;i<2;i++){
  const a=[0,15.773+(y-28.74)*i*.5,(12-i)*v],b=[0,15.77+(y-28.74)*(i+1)*.5,-(11-i)*v]
  xbrace(k,f,a,b,2.663,3.384)
 }
}
