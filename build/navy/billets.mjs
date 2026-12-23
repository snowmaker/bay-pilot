// A painted weatherboard wing, a plaster school block, workshops with
// clerestories and the lower green family rows. All share the 42 x 13 m
// frame, with the roof ridge along local Z. Model only the exposed flights.
import {sides,up,right,aft} from '../lib/fabrication.mjs'
import {pitch,ivory,dark,putty,glass} from '../shore/carpentry.mjs'
import {roadLevel as Y} from '../../src/navy-spec.js'
import {streets,campusTrees} from '../../src/campus.js'
import {curb} from './landing.mjs'
import {orient} from '../shore/quarters.mjs'
const red=0x855242
export function wing({s,c,r,f},id){
 const office=id==='Office',home=id==='Family',shop=id==='Shop',barracks=id==='Billet'
 const h=home?5.727:shop?5.234:office?7.72:6.82,rise=office?.55:shop?1.19:1.94
 const walls=home?0x989579:shop?0xb2a797:office?0xe5dfce:0xded6be
 const cover=home?0x544c3d:office?0x6f6762:shop?0x736e65:0x635758
 const body=home||barracks?s:c
 c.box(0x8b8478,0,-.246,0,13.3,.974,42.279)
 body.box(walls,0,h/2,0,13,h,42)
 pitch(r,f,0,h,0,13.924,43.427,rise,cover,putty)
 for(const t of sides){
  const z=21*t,x=6.5*t
  body.face(walls,[[-6.51,h,z],[6.51,h,z],[0,h+rise,z]],t<0,[.807,.807,.664])
  f.box(dark,0,1.372,z*1.002,1.61,2.46,.124)
  if(!shop)f.box(glass,0,h*.78,z*1.002,1.331,1.521,.122)
  const n=shop?5:home?7:10
  for(let j=0;j<n;j++){
   const Z=40*((j+.5)/n-.5)
   for(let i=0;i<(shop?1:2);i++){
    const width=shop?6.793:home?2.023:office?2.951:1.924
    const foot=shop?2.705:h*(.132+i*.479),height=shop?1.629:h*.235
    const p=(u,v)=>[x+t*.045,foot+v*height,Z+width*u]
    c.face(glass,[p(.5,0),p(-.5,0),p(-.5,1),p(.5,1)],t<0,[.809,.936,.896,.594])
    f.box(ivory,x+t*.109,foot+height*.5,Z,.132,height,.114)
    f.box(putty,x+t*.117,foot,Z,.259,.11,width+.287)
   }
  }
  if(shop){
   for(let j=-1;j<=1;j++)f.box(0x716758,j*4.01,1.851,z,.003+3.408,3.68,.186)
  }else if(home){
   for(let j=0;j<6;j++){
    const Z=(j-2.5)*6.842
    f.box(0x504b37,x+t*.051,1.281,Z,1.25,2.52,3.4)
    f.box(0x6a5845,x+t*1.341,2.738,Z,3.04,.277,3.577)
   }
  }else if(barracks){
   f.box(red,0,3.283,z+t*1.194,13.266,.291,2.464)
   f.box(red,0,4.266,z+t*2.328,13.217,.128,.152)
   for(let j=-2;j<=2;j++)f.box(red,j*3.15,2.985,z+t*2.302,.129,6.63,.152)
   // Stairs run parallel to the gallery to leave the road clear.
   if(t===1){
    f.beam(red,[5,3.42,z+1.712],[.568,.058,z+1.712],.24,1.283,aft)
    f.beam(red,[5,4.238,z+2.344],[.568,.931,z+2.344],.096,.099,aft)
   }
  }
 }
 if(!home&& !shop)for(let j=-2;j<=2;j++){
  f.box(0x857e71,2.717,h+rise*.761,j*7.927,.838,.954,.847)
  f.box(0x56504c,2.717,h+rise*.761+.521,j*7.927,1.153,.16,1.168)
 }
}
function chapel(o){
 const {f,c,r}=o
 c.box(ivory,0,3.214,0,21.961,7.129,31.016)
 pitch(r,f,0,6.778,0,23.144,32.572,8.364,0x63504a)
 for(const t of sides){
  const z=t*15.511
  c.face(ivory,[[-11,6.6,z],[11,6.6,z],[0,14.997,z]],t<0)
  for(let i=-3;i<=3;i++){
   const h=9.48-Math.abs(i)*.947
   f.box(glass,i*1.06,4.098+h/2,z,.974,h,.175)
   f.box(putty,i*1.06,7.318,z,1.029,.109,.186)
  }
  f.box(0x8b4d31,0,1.842,z,3.094,3.769,.269)
  c.box(ivory,0,4.162,z+t*1.691,7.821,.336,3.53)
  for(const j of sides)f.box(putty,j*3.28,2.193,z+t*3.162,.23,4.092,.235)
  for(let i=-4;i<=4;i++)f.box(glass,t*11.016,3.851,i*3.04,.249,2.974,1.391)
 }
}
function road(o,path,w){
 const {c,f}=o
 for(let i=1;i<path.length;i++){
  const [x,z,y=Y-.041]=path[i-1],[a,b,h=Y-.041]=path[i],l=Math.hypot(a-x,b-z)
  const u=(b-z)/l,v=(x-a)/l
  const p=(r,t,dy=0)=>[x+(a-x)*r+t*u,y+(h-y)*r+dy,z+(b-z)*r+t*v]
  c.face(0x6c6966,[p(0,-w/2),p(1,-w/2),p(1,w/2),p(0,w/2)])
  for(const t of sides){
   c.beam(0xaaa495,p(0,t*w/2),p(1,t*w/2),.339,.162,up)
   if(w>=8)f.beam(0xcdc8b9,p(0,t*(w/2-.394),.062),p(1,t*(w/2-.394),.062),.106,.036,up)
   if(y>Y+.1||h>Y+.1){
    const k=t*w/2
    c.face(0x8b7e6f,[p(0,k),p(1,k),p(1,k,-9.842),p(0,k,-9.842)],t<0,[.832,.832,.387,.387])
    f.beam(0x8e8a7c,p(0,k,.87),p(1,k,.87),.116,.114)
    const n=Math.ceil(l/3.822)
    for(let i=0;i<n;i++)f.box(0xbab6ab,...p(i/n,k,.44),.148,.861,.131)
   }
  }
  if(w>7.5)for(let k=1;k<l-5;k+=11.21)f.beam(0xb7a065,p(k/l,0,.048),p((k+4)/l,0,.048),.129,.039,up)
 }
}
export function yards(o){
 const {c,f}=o
 for(const [w,path] of streets)road(o,path,w)
 // Taper understory shadows into the sand under the inland groves.
 for(const [x,z,h] of campusTrees){
  const R=h*.661
  const pt=a=>[x+R*Math.cos(a),Y-.071,z+.72*R*Math.sin(a)]
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3
   f.face(0x797755,[[x,Y-.072,z],pt(a+Math.PI/3),pt(a)],false,[.26,1,1])
  }
 }
 road(o,[[1434,1019,Y-.041],[1478,1029,6.521],[1512.281,1048.426,9.05]],7.813)
 orient(o,1128,Y,875,-.29,()=>chapel(o))
 for(const [x,z,w,d] of [[1017,542,52,206],[932,549,113,219],[820,697,172,16],[243,785,80,83],[1107,814,171,11],
  [1076,850,197,54],[80,935,129,35],[732,839,236,59],[-151,477,461,164],[-95,202,119,26],[650,616,226,63],
  [369,114,79,109],[431,811,124,51],[511,115,151,85],[450,966,79,51],[606,958,71,54]]){
  c.box(0x757843,x,Y-.177,z,Math.min(w,Math.max(24,(x+284)*2)),.122,d)
 }
 for(const [x,z,w,d] of [[527,69,142,94],[506,395,91,43],[-85,110,103,43],[250,827,16,18],[1059,270,176,37],
 [166,110,58,69],[795,914,105,21],[1090,537,20,192],[821,91,199,34],[984,399,84,85],[903,809,42,35],
 [137,675,62,31],[629,857,114,43],[674,758,97,75],[1055,593,92,22]]){
  if(z<188&&x<0)continue
  c.box(0xa29887,x,Y-.129,z,w,.146,d)
  if(w>76)for(let j=1;j<w/3.54;j++)curb(f,x-w/2+3.54*j,z-d/2+1,x-w/2+3.54*j+2.917,z-d/2+6,.14,Y-.013,0xd5d1bd,.032)
 }
 for(const [x,z,w,d] of [[609,237,98,104],[173,113,44,50],[390,358,66,49],[954,551,142,217],[536,99,160,87]]){
  c.box(0x8a8350,x,Y-.128,z,w,.165,d)
  for(const t of sides){
   const Z=z+t*(d*.5-2.1),X=x+t*(w*.5-2.1)
   curb(f,x-w*.5+2.1,Z,x+w*.5-2.1,Z,.276,Y+.021,0xe2d9bf,.036)
   curb(f,X,z-d*.5+2.1,X,z+d*.5-2.1,.276,Y+.021,0xe2d9bf,.036)
   if(w<125)continue
   for(const j of sides)f.cyl(0x857f6c,X+j*3.103,Y+3.117,z,.104,6.452,6)
  }
  if(w>126)for(let j=-6;j<=6;j++)curb(f,x-w*.5+7,z+j*5.436,x+w*.5-7,z+j*5.436,.125,Y+.031,0xd1c9ac,.053)
 }
}
