// HABS CA-2785-A/B. The exposition "palaces" were designed as a
// matched pair of flying boat hangars. In 1970 they stood either side
// of the naval station's parade ground, above the east seawall.
import {sides,aft,up,right} from '../lib/fabrication.mjs'
import {orient} from '../shore/quarters.mjs'
import {hangars,roadLevel as Y,hangarWidth as W,hangarLength as D,hangarCrown as H,
 stripWidth as A,stripLength as L,stripHeight as B} from '../../src/navy-spec.js'
const pale=0xeae4d5,white=0xf2ecdd,stone=0xbab8af,seal=0xb3a894,grit=0x777265,
 blue=0x43666b,rail=0x605651,windows=0x374c58,glass=0x435965,base=0x968471,
 foot=.3048
const pylon=(o,x,z)=>{
 const {c,f}=o
 const h=(68-1/12)*foot,b=12*foot,t=9*foot
 const point=(i,j,k)=>[x+i*(k?t:b),k*h,z+j*(k?t:b)]
 for(const i of sides){
  const p=point(i,i,1),cross=[x,h+.456,z]
  c.face(pale,[point(-i,i,0),point(i,i,0),p,point(-i,i,1)],false,[.68,.68,1,1])
  c.face(pale,[point(i,i,0),point(i,-i,0),point(i,-i,1),p],false,[.68,.68,1,1])
  c.face(seal,[point(-i,i,1),p,cross])
  c.face(seal,[p,point(i,-i,1),cross])
  f.beam(white,point(0,i,0),point(0,i,1),1.21,.336)
  f.beam(white,point(i,0,0),point(i,0,1),1.21,.336,right)
 }
 c.box(white,x,h-.292,z,t*2+.49,.615,t*2+.49)
 c.box(base,x,.467,z,b*2+.297,1.504,b*2+.297)
}
// Segmental barrel vault. Standing seams follow each of the paired
// intermediate riveted ribs from one side of the shed to the other.
function vault({c,k,f},w,d,rise,wall,roof){
 const R=w*w/(8*rise)+rise/2,n=32
 const point=(i,z)=>{
  const x=w*(i/n-.5)
  return [x,wall+rise+Math.sqrt(R*R-x*x)-R,z]
 }
 for(let i=0;i<n;i++){
  const p=point(i,d*.5),q=point(i+1,d*.5)
  c.face(roof,[p,q,point(i+1,-d*.5),point(i,-d*.5)])
  for(const t of sides){
   const z=t*d*.5,a=point(i,z),b=point(i+1,z)
   c.face(pale,[[a[0],wall-.19,z],[b[0],wall-.19,z],b,a],t<0)
   k.beam(white,a,b,.353,.62,aft)
  }
  for(let j=-7;j<=7;j++){
   const z=j*d/16
   f.beam(grit,point(i,z),point(i+1,z),.073,.054)
  }
 }
}
function frames({k,f},x,b,z,w,h,m=3,n=6){
 const y=b+h/2
 k.box(glass,x,y,z+.037,w,h,.116)
 for(let i=0;i<=m;i++)f.box(pale,x+w*(i/m-.5),y,z+.127,.062,h+.12,.105)
 for(let i=0;i<=n;i++)f.box(i%3===0?white:stone,x,b+h*i/n,z+.125,w+.093,i%3===0?.123:.046,.132)
 f.box(white,x,b-.097,z+.144,w+.275,.184,.403)
}
function facade(o,no){
 const {c,f,k}=o,wall=16.029
 c.box(pale,0,(wall-1.64)*.5,0,W,wall+1.64,D)
 vault(o,W,D,H-wall,wall,no===2?0x938d7f:0x8a877e)
 for(const i of sides)for(const j of sides)pylon(o,i*(W*.5-2.961),j*(D*.5-2.952))
 for(const t of sides)orient(o,t*W/2,0,0,t*Math.PI/2,()=>{
  c.box(white,0,wall-.255,.21,D-10.448,.418,.63)
  c.box(blue,0,.339,.146,L,.824,.465)
  for(let i=-3;i<=3;i++){
   const x=L*i/7
   for(let j=-1;j<=1;j++){
    const X=x+j*10.5*foot
    frames(o,X,8.503,0,foot*9,foot*18,3,8)
    f.box(white,X,7.844,.226,9*foot,1.233,.298,-.31)
    if(j<1)c.box(white,X+5.25*foot,11.162,.109,.414,7.425,.254)
   }
   if(i<3)c.box(white,x+L/14,8.167,.191,foot*10,15.23,.361)
  }
 })
 // Flat-roofed offices on the opposite sides of the two halls.
 const wing=no===2?1:-1
 orient(o,wing*(W*.5+A),0,0,wing*Math.PI/2,()=>{
  c.box(pale,0,B/2-.61,-A/2,L,B+1.22,A+.199)
  c.box(grit,0,B,-A/2,L+.353,.204,A+.432)
  c.box(white,0,B+.362,.12,L+.379,.688,.376)
  for(let i=-9;i<=9;i++){
   if(no===3&&Math.abs(i)<=2)continue
   frames(o,i*4.172,2.309,.129,9*foot,8.5*foot,3,5)
  }
  if(no===3){
   for(const t of sides){
    c.box(white,t*14.51,5.824,-3.546,8.013,7.637,7.755)
    c.box(grit,t*14.51,9.731,-3.546,8.149,.205,7.897)
    c.box(seal,t*11.79,.41,1.382,2.46,1.215,2.018)
   }
   const R=20
   c.box(white,0,6.127,-3.506,21.361,13.914,7.924)
   for(let j=-3;j<=3;j++){
    const a=.161*j
    orient(o,Math.sin(a)*R,0,Math.cos(a)*R-R+1.13,a,()=>{
     c.box(white,0,6.443,0,3.485,13.254,4.98)
     k.box(windows,0,2.27,2.561,2.396,3.478,.246)
     f.box(rail,0,2.35,2.786,.114,3.491,.168)
     c.box(pale,0,4.431,3.048,3.993,.334,3.287)
     k.cyl(blue,0,4.594,4.423,1.801,.183,14)
     for(let i=0;i<4;i++)c.box(stone,0,.165*i,3.642-i*.241,3.731,.164,3.024)
    })
   }
  }
 })
 const z=D*.5
 if(no===2){
  c.box(white,0,7.913,z+.15,25.592,16.057,.58)
  for(let i=-1;i<=1;i++){
   k.box(windows,3.282*i,1.921,z+.611,2.99,3.76,.294)
   f.box(white,3.282*i,1.791,z+.814,.087,3.764,.098)
   f.box(white,3.282*i,2.868,z+.814,3.149,.083,.098)
  }
  for(let j=0;j<3;j++)frames(o,0,5.522+j*3.108,z+.492,16.91,8.5*foot,18,3)
  c.box(blue,0,4.407,z+1.37,18.621,.739,2.515)
  k.box(pale,0,4.783,z+1.612,18.829,.167,3.127)
  for(const t of sides)k.box(blue,t*24,1.388,-z-.103,2.133,2.843,.307)
 }else{
  for(const t of sides){
   c.box(stone,0,6.799,z*t,53.973,13.291,.297)
   for(let j=-7;j<=7;j++){
    c.box(pale,3.531*j,6.709,(z+.166)*t,3.457,13.192,.284)
    f.box(white,3.531*j,10.635,(z+.334)*t,3.402,.115,.159)
   }
   c.box(white,0,13.458,(z+.295)*t,56.132,.491,1.214)
   for(const j of sides){
    k.box(blue,j*2.202,2.291,t*(z+.429),4.329,4.751,.354)
    for(let i=0;i<5;i++)f.box(stone,j*(i*.865+.313),2.415,t*(z+.605),.069,4.477,.11)
   }
  }
  // The fire hall occupies one of the low side bays.
  orient(o,W/2,0,29.721,Math.PI/2,()=>{
   c.box(pale,0,3.126,6.166,foot*38,8.342,12.635)
   c.box(grit,0,7.31,6.166,12.032,.261,12.936)
   for(const i of sides){
    k.box(blue,i*2.596,2.327,12.554,4.689,4.897,.347)
    for(let j=0;j<4;j++)f.box(windows,i*2.596+(j-1.5)*.995,3.285,12.75,.779,.624,.074)
   }
  })
 }
}
export function halls(o){
 hangars.forEach(([x,z],i)=>orient(o,x,Y,z,0,()=>facade(o,i+2)))
 // Low storage further down the apron, still present on the 1968 sheet.
 orient(o,1299,Y,798,Math.PI/2,()=>{
  o.c.box(stone,0,2.299,0,46.866,7.74,102.529)
  vault(o,46.866,102.529,4.915,6.164,0xadaea4)
  for(let i=-4;i<=4;i++){
   for(const t of sides){
    o.k.box(blue,t*23.424,3.127,i*10.049,.34,2.694,7.484)
    o.f.box(pale,t*23.627,3.127,i*10.049,.272,.142,7.694)
   }
  }
 })
}
