import {inlay} from '../lib/inlay.mjs'
// Yerba Buena (Goat Island) light station. The lens has a 95-foot focal
// plane. Keep the signal building, tower and duplex on separate terraces.
import {Stock,up,right,aft,sides} from '../lib/fabrication.mjs'
import {putty,ivory,dark,glass,shale,oxide,door,cottage,porch,windowPane} from './carpentry.mjs'
import {ground} from './topo.mjs'
import {lightStation,focal,plinth,keeper,signal} from '../../src/island-spec.js'
const [cx,cz]=lightStation
const point=(a,r,h)=>[cx+r*Math.sin(a),plinth+h,cz+r*Math.cos(a)]
const white=0xf6f4ea,rib=0x2e302f,brass=0xa88045
function tower({s,f,c,k}){
 const y=plinth,t=Math.PI/4,p=(i,r,h)=>point(t*(i-.5),r,h)
 const cyl=(o,col,r,h,d,n=8)=>o.cyl(col,cx,y+h,cz,r,d,n)
 // Octagonal shoulder boards, dark painted corner battens, a pair of
 // corbels at each corner and a freestanding lantern with cast-iron cap.
 c.prism(0xe7dece,Array.from({length:8},(_,i)=>[p(i,2.086,0)[0],p(i,2.086,0)[2]]),y-4.012,y+.032)
 for(let i=0;i<8;i++){
  const a=t*i,u=[Math.cos(a),0,-Math.sin(a)],v=[Math.sin(a),0,Math.cos(a)]
  const r=1.933,m=r*Math.cos(t/2)
  s.face(white,[p(i,r,.018),p(i+1,r,.018),p(i+1,r,4.542),p(i,r,4.542)],false,[.84,.84,.716,.716])
  f.place(point(a,m,0),u,up,v,g=>{
   g.box(putty,0,.219,0,1.526,.241,.13)
   if(i===0){
    door(g,0,.034,0,0x333939)
    g.box(dark,0,2.723,.11,1.263,.521,.197)
    for(const j of sides)g.beam(dark,[j*.786,2.838,.09],[0,3.184,.09],.118,.295,aft)
    inlay(g,white,0,2.72,.224,.973,.292,'1875')
   }else if(i%2===0){
    windowPane(g,0,1.82,0,.559,1.601,dark)
    g.box(dark,0,2.774,.078,.873,.103,.211)
    g.box(dark,0,1.004,.078,.931,.157,.241)
   }
   g.box(rib,0,4.221,.044,1.61,.183,.242)
  })
  const j=i+1
  f.beam(dark,p(i,1.924,.18),p(i,1.924,4.26),.171,.171,u)
  f.beam(dark,p(i,1.991,3.533),p(i,2.298,4.322),.198,.17,u)
  f.beam(rib,p(i,2.253,4.354),p(j,2.253,4.354),.17,.277,v)
  f.beam(dark,p(i,2.383,4.571),p(j,2.383,4.571),.132,.183,v)
  f.tube(rib,p(i,2.27,4.552),p(i,2.27,5.622),.035,7)
  for(let k=0;k<3;k++)f.tube(rib,p(i,2.27,4.894+k*.321),p(j,2.27,4.894+k*.321),.022,5)
  f.tube(rib,p(i,2.27,4.734),p(j,2.27,5.489),.012,4)
 }
 cyl(c,dark,2.343,4.5,.157,16)
 cyl(s,white,1.383,5.033,.938,12)
 for(const [h,r,w] of [[4.689,1.405,.091],[5.483,1.4,.099],[6.855,1.4,.164],[6.967,1.462,.089]])cyl(f,putty,r,h,w,12)
 for(let i=0;i<12;i++){
  const a=Math.PI*i/6
  f.tube(putty,point(a,1.368,5.473),point(a,1.368,6.953),.041,6)
 }
 // Open between the glazed mullions so the physical lens and its rings
 // remain visible from the sea and in close photography.
 cyl(f,brass,.312,5.655,.416,24)
 f.sphere(0xf8dc9b,[cx,focal,cz],.361,.444,.361,22)
 for(let j=-6;j<=6;j++)cyl(f,j%2?0xa79867:0xd1bf86,.409-.00447*j*j,6.208+.065*j,.046,24)
 k.cone(oxide,cx,y+7.244,cz,1.476,.274,.543,12)
 cyl(f,dark,.28,7.586,.22)
 f.sphere(rib,point(0,0,7.813),.214,.196,.214,12)
 cyl(f,rib,.026,8.215,.665)
}
function walk({c,f},path,width=1.525,rails=false){
 for(let j=0;j<path.length-1;j++){
  const [x,y,z]=path[j],[a,b,d]=path[j+1]
  const dx=a-x,dz=d-z
  const n=Math.max(1,Math.ceil(Math.abs(y-b)/.178))
  const l=Math.hypot(dx,dz),u=[dx/l,0,dz/l],v=[-dz/l,0,dx/l]
  const p=(t,h=0,r=0)=>[x+t*dx+r*v[0],y+t*(b-y)+h,z+t*dz+r*v[2]]
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,point=p(t)
   const h=Math.max(.419,point[1]-ground(point[0],point[2])+1.36)
   c.box(0xb6b4a5,point[0],point[1]-h*.5,point[2],l/n+.035,h,width,0,Math.atan2(-dz,dx))
  }
  if(rails){
   f.tube(putty,p(0,.932,.47*width),p(1,.932,.47*width),.035,6)
   const count=Math.ceil(l/2.55)
   for(let i=0;i<=count;i++)f.tube(dark,p(i/count,-.13,.47*width),p(i/count,.96,.47*width),.031,5)
  }
 }
}
export function station(o){
 const {k,s,c,f,r}=o
 tower(o)
 // Signal-house coal store and boiler room, with seaward horn and tanks.
 const [x,y,z]=signal
 cottage(o,x,y,z,6.52,9.72,3.95,1.86,{entry:0,tile:oxide,sunk:4.22,loft:false})
 for(const t of sides){
  cottage(o,x+t*5.443,y,z+1.03,4.26,6.47,3.117,.991,{entry:0,tile:oxide,sunk:4.02,bays:1,loft:false,sideBays:1})
  c.box(0xf3efdf,x+t*9.18,y-3.466,z+.06,.463,7.77,13.96)
 }
 c.box(0xf0eddc,x,y-2.31,z-.28,18.734,4.62,13.681)
 c.box(0xc5c2ae,x,y-4.24,z-7.005,18.842,9.284,.57)
 for(let j=0;j<2;j++){
  const b=x-3.726+j*7.593
  f.axle(0xb0ae9b,[b,y+1.137,z-5.601],right,.623,3.422,16)
  for(const d of sides){
   f.axle(0x7a746d,[b+d*1.098,y+1.137,z-5.601],right,.655,.152,16)
   f.box(putty,b+d*1.094,y+.289,z-5.602,.278,.692,1.36)
  }
 }
 f.cyl(0x88735b,x+1.13,y+5.642,z-3.169,.255,3.513)
 f.axle(0x5e564b,[x+1.13,y+7.02,z-3.62],aft,.316,1.126)
 f.axle(0x3b3937,[x+1.13,y+7.02,z-4.173],aft,.551,.185)
 f.box(white,cx-6.662,plinth+.344,cz,2.687,3.641,2.418)
 f.box(oxide,cx-6.662,plinth+2.275,cz,2.995,.251,2.639)
 f.box(putty,cx-6.662,plinth+1.065,cz+1.23,1.303,2.123,.062)
 f.box(0x65665c,cx-6.662,plinth+1.01,cz+1.28,1.051,1.996,.061)
 f.box(0xafa487,cx-6.662,plinth+.088,cz+1.434,1.587,.171,.673)
 f.cyl(0x5e5552,cx-7.284,plinth+2.616,cz-.1,.101,.571)
 f.cone(0x635b57,cx-7.284,plinth+2.962,cz-.1,.219,.042,.183,10)
 // South-facing Gothic duplex above the tower and its porch.
 const [u,h,v]=keeper
 cottage(o,u,h,v,17.731,11.219,4.86,4.61,{bays:7,tile:oxide,chimney:true,sunk:5.2})
 porch(o,u,h,v-5.574,17.781,2.74)
 for(const t of sides){
  cottage(o,u+4.12*t,h,v+8.52,7.528,7.623,4.051,2.835,{bays:3,front:false,sideBays:2,sunk:4.128})
  f.box(putty,u+t*3.529,h+6.581,v-5.602,.139,3.511,.242)
 }
 const w=6.281
 s.face(ivory,[[u-w*.5,h+4.182,v-6.014],[u+w*.5,h+4.182,v-6.014],[u,h+8.681,v-6.014]],true)
 for(const t of sides)f.beam(white,[u+t*w*.528,h+4.131,v-6.074],[u,h+8.8,v-6.074],.21,.26)
 f.place([u,h+5.66,v-6.011],[-1,0,0],up,[0,0,-1],g=>{
  for(let i=-1;i<=1;i++)windowPane(g,i*.976,0,0,.717,1.681)
 })
 // Stairway traversing the steep bank to the fog station.
 walk(o,[[u,h-1.454,v-10.941],[-935.7,32.075,-320.182],[-930.65,27.646,-345.701],[-924.59,24.507,-361.26],[cx,plinth+.146,cz+3.111]],1.824,true)
 walk(o,[[cx,plinth+.146,cz+3.111],[cx+4.443,22.071,cz+3.862],[cx+3.982,20.797,cz-2.803],[x+8.282,y+.145,z+5.856]],1.517,true)
}
