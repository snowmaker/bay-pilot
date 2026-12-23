// Pacific Lark. Ground tackle on the forecastle, steam winches aft,
// signal staff, breakwater and deck leads. Dimensions are in metres.
import {restore,record,bake} from './lib/occlude.mjs'
import {gltf} from './lib/model.mjs'
import {Stock,V,pi,turn,sides,up,right,aft,slide,rgb} from './lib/fabrication.mjs'
import {mix,section} from '../src/lines.js'
import {rand} from '../src/kit.js'
const rng=rand(89899),ship=gltf()
const cast=0x393938,gray=0x515558,coal=0x171e1f,cream=0xe8dab7,ochre=0xd3a04f,paint=0x91442e,
 maroon=0x673429,oil=0x534737,twine=0xb7a073,green=0x576c5a,yellow=0xe2a732,rail=0xf0e7cf,steel=0x8c8d84
const black=0x0c1216,silver=0xb8b2a3,slate=0x272d32
function deck(x,z){
 const [,w,,h]=section(z)
 return h+.212*(1-(x/w)**2)*Math.min(1,w/6)
}
function valve(k,p,n,size,colour=yellow){
 const [x,y,z]=p
 k.ring(colour,p,n,size,.024,16,5)
 for(let j=0;j<3;j++){
  const a=j*pi/3
  const d=[Math.sin(a)*size,Math.cos(a)*size,0]
  const u=n[0]?[0,d[0],d[1]]:n[1]?[d[0],0,d[1]]:d
  k.tube(colour,slide(p,u,-1),slide(p,u,1),.018,5,true)
 }
 k.axle(cast,p,n,size*.22,.15,7)
}
function cableDrum(k,dir,x,y,z,length,r,shade){
 for(let i=0;i<length/.0886;i++){
  const u=i/(length/.0886)
  const radius=r+.0081*Math.sin(12*u)+.008*rng()
  k.ring(rgb(shade,.84+.27*rng()),[x+length*(u-.5)+.048,y,z],right,radius,.0474,15,5)
 }
 // Short end whipped onto the second wrap.
 for(let j=0;j<3;j++){
  const p=x+dir*(length*.5-.114-j*.083)
  k.ring(twine,[p,y,z],right,r+.078,.043,15,5)
 }
}
function holdfast(k,x,y,z,w,d){
 k.box(maroon,x,y+.086,z,w+.23,.325,d+.218)
 k.box(paint,x,y+.264,z,w,.16,d)
 for(const a of sides)for(const b of sides){
  k.cyl(oil,x+(w/2-.114)*a,y+.34,z+(d/2-.103)*b,.047,.084,7)
 }
}
function windlass(k,d,where,scale,powered){
 const [x,y,z]=where
 const color=powered?paint:0x596366
 holdfast(k,x,y,z,5.83,2.27)
 const q=y+1.48
 k.axle(oil,[x,q,z],right,.249,6.66,16)
 // Three bearings carry a common shaft. Inboard is the cable lifter,
 // then two separate drums, clutch, brake band and outboard warping end.
 for(const f of [-2.217,-.874,.934,2.265]){
  const u=x+f
  for(const a of sides)k.beam(color,[u,y+.335,z+a*.744],[u,q,z],.215,.18,right)
  k.box(color,u,y+.854,z,.183,.941,.89)
  k.axle(color,[u,q,z],right,.37,.252,12)
  d.axle(oil,[u,q,z],right,.286,.272,12)
 }
 for(const f of [-1.594,.038,1.58]){
  const p=x+f,len=f===.038?1.461:.961
  const shade=powered&&f<0?cast:f===.038?twine:green
  const r=f<0?.827:.73
  k.axle(shade,[p,q,z],right,r-.094,len,14)
  for(const sign of sides){
   k.axle(color,[p+sign*len*.5,q,z],right,r+.19,.094,20)
   d.ring(0x704b32,[p+sign*(len*.5+.033),q,z],right,r+.145,.041,20,6)
   d.axle(oil,[p+sign*(len*.5+.055),q,z],right,r*.61,.062,12)
  }
  if(powered&&f<0){
   d.ring(cast,[p,q,z],right,r,.089,16,6)
   for(let j=0;j<12;j++){
    const a=j*pi/6
    d.box(gray,p,q+Math.cos(a)*r,z+Math.sin(a)*r,.464,.134,.182,a)
   }
  }else cableDrum(d,1,p,q,z,len-.117,r,shade)
 }
 for(const side of sides){
  const p=x+side*2.66
  k.axle(color,[p,q,z],right,.62,.729,16)
  d.axle(gray,[p+side*.32,q,z],right,.642,.11,16)
  d.axle(cast,[p+side*.395,q,z],right,.356,.129,14)
  d.axle(steel,[p+side*.493,q,z],right,.223,.149,12)
  for(let j=0;j<8;j++){
   const a=j*pi/4
   d.axle(oil,[p+side*.391,q+.494*Math.cos(a),z+.494*Math.sin(a)],right,.038,.101,6)
  }
  d.tube(color,[p,y+.3,z+.96],[p,q+.143,z+.947],.071)
  d.tube(gray,[p,q-.21,z+.44],[p,q+.331,z+1.064],.05)
  valve(d,[p,q+.17,z+1.029],aft,.297)
 }
 for(let i=0;i<3;i++){
  const p=x+1.42+i*.27
  d.tube(oil,[p,y+.224,z-1],[p,y+1.41+i*.107,z-1.042],.022)
  d.sphere(i===1?yellow:coal,[p,y+1.41+i*.107,z-1.042],.057)
 }
}
function spool(k,d,x,z){
 const h=deck(x,z)
 holdfast(k,x,h,z,1.706,1.72)
 for(const [base,y,r,col] of [[.307,.759,.626,cast],[.758,.94,.716,gray],[.941,1.56,.497,oil],[1.56,1.628,.619,steel],[1.628,1.779,.727,cast]]){
  k.cyl(col,x,h+(base+y)/2,z,r,y-base,16)
 }
 for(let j=0;j<6;j++)d.ring(green,[x,h+1.006+j*.089,z],up,.541,.054,16,5)
 for(let j=0;j<6;j++)d.cyl(gray,x+.517*Math.sin(j*pi/3),h+1.797,z+.517*Math.cos(j*pi/3),.051,.09,6)
}
function coil(k,x,y,z,n,s,col){
 const path=[]
 for(let i=0;i<=n*15;i++){
  const phi=i*turn/15,r=.222+i*.00608
  path.push([x+s*r*Math.cos(phi),y+.064+.014*Math.cos(1.34*phi),z+r*Math.sin(phi)])
 }
 k.pipe(col,path,.048,5,path.length)
}
// Raised starboard and port chain guides above the rotating wildcats.
function chain(k,d,s){
 const x=3.352*s,z=-98.75,h=deck(x,z)
 k.cyl(maroon,x,h+.212,z,.848,.66,18)
 d.ring(oil,[x,h+.512,z],up,.633,.126,19,8)
 k.cyl(black,x,h+.54,z,.574,.035,16)
 const n=22,end=-91.73
 for(let j=0;j<n;j++){
  const t=j/(n-1),base=h+.63+(1-(1-t)**4)*.487+t*.802
  const p=[x,base,mix(z,end,t)],odd=j%2===0
  const pts=[]
  for(let i=0;i<10;i++){
   const u=i/10*turn,l=Math.sin(u)*.112
   pts.push([x+(odd?l:0),base+(odd?0:l),p[2]+.231*Math.cos(u)])
  }
  d.pipe(rgb(cast,.76+.44*rng()),pts,.055,7,12,true)
  d.rod(gray,slide(p,odd?right:up,-.109),slide(p,odd?right:up,.109),.031)
 }
 holdfast(k,x,h-.364,-96.47,1.526,1.558)
 for(let j of sides)k.box(paint,x+.374*j,h+.736,-96.5,.202,1.683,.721)
 k.axle(gray,[x,h+1.174,-96.47],right,.193,1.17,12)
 for(const f of [1,1.89]){
  const u=x+s*f
  let last
  for(let j=0;j<5;j++){
   const z=-97.92+j*.944,b=deck(u,z)
   d.cyl(yellow,u,b+.51,z,.026,1,6)
   if(last)d.tube(yellow,last,[u,b+1,z],.028,6)
   last=[u,b+1,z]
  }
 }
}
function cowling(k,d,x,z,r,high){
 const h=deck(x,z),top=h+high
 k.box(0x8c8573,x,h+.442,z,2.44*r,1.06,2.44*r)
 k.cyl(cream,x,h+high*.5,z,r*.842,high,20)
 k.cyl(cream,x,top-.127,z,r,.941,20)
 k.cyl(black,x,top+.384,z,r*.973,.48,20)
 k.cone(rail,x,top+.76,z,r*1.038,r*.69,.273,20)
 for(let j=0;j<3;j++)d.ring(0xcebb93,[x,top+.182+j*.181,z],up,r,.049,16,6)
}
function grating(k,x,y,z,w,d){
 k.box(0x493323,x,y-.068,z,w,.124,d)
 for(let j=-w/2;j<w/2;j+=.098)k.box(oil,x+j,y,z,.037,.056,d)
 for(let j=-d/2;j<d/2;j+=.423)k.box(steel,x,y,z+j,w,.078,.046)
}
// Brass lamp, metal screen and mounting plate.
function lantern(k,x,y,z,r=.195){
 k.cyl(cast,x,y-r*1.09,z,r*1.26,r*.58,12)
 k.cyl(0xffe1a8,x,y,z,r,r*1.76,16)
 k.cyl(oil,x,y+r*1.008,z,r*1.16,r*.48,12)
 k.cone(maroon,x,y+1.451*r,z,r*1.17,r*.48,r*.51,12)
 for(let i=0;i<5;i++){
  const a=turn*i/5
  k.cyl(oil,x+r*Math.sin(a),y,z+r*Math.cos(a),r*.071,r*2,6)
 }
}
const fore=new Stock('enamel'),aftDeck=new Stock('enamel')
const close=new Stock('detail'),rear=new Stock('detail')
for(const s of sides){
 const axes=[[s,0,0],up,aft]
 const p=[s*4.951,deck(s*4.951,-91.76),-91.76]
 const q=[s*6.15,deck(s*6.15,98.51),98.51]
 fore.place(p,...axes,k=>close.place(p,...axes,d=>windlass(k,d,[0,0,0],1,true)))
 aftDeck.place(q,...axes,k=>rear.place(q,...axes,d=>windlass(k,d,[0,0,0],1,false)))
 chain(fore,close,s)
 spool(fore,close,s*1.707,-101.55)
 spool(aftDeck,rear,s*2.927,104.36)
 cowling(fore,close,s*9.478,-87.18,.721,2.054)
 cowling(aftDeck,rear,s*10.36,91.55,.631,2.15)
 // Plated forecastle breakwater, swept aft. Stiffeners, teak capping,
 // cable trays, mushroom ventilators and the small deck access hatches.
 for(let j=0;j<12;j++){
  const pt=(i,w,o)=>[s*i*1.014,10.84+w,-85.53+i*.281+o+.24*w]
  const h=3.941-j*.059
  fore.face(0xbbab86,[pt(j,0,0),pt(j,h,0),pt(j+1,h-.059,0),pt(j+1,0,0)],s<0,[.469,.97,.941,.452])
  fore.face(0x976343,[pt(j,0,.11),pt(j,h,.11),pt(j+1,h-.059,.11),pt(j+1,0,.11)],s>0)
  fore.rod(cream,pt(j,h,.041),pt(j+1,h-.059,.041),.127,.251)
  fore.beam(cream,pt(j+.01,.03,.1),pt(j+.01,h+.041,-.01),.13,.14)
  fore.beam(maroon,pt(j+.01,.03,1.67),pt(j+.01,h-.26,.21),.139,.14)
  close.box(oil,...pt(j+.55,2.85,-.039),.436,.195,.11,-.24,-s*.285)
 }
 close.pipe(rail,[[0,14.41,-84.999],[s*5.67,14.07,-83.442],[s*11.68,13.74,-81.74]],.05,6)
 for(const [z,x] of [[-87.15,5.218],[91.63,3.495]]){
  const y=deck(x,z),k=z<0?fore:aftDeck,d=z<0?close:rear
  k.box(0x78392c,x*s,y+.323,z,2.32,.794,2.48)
  k.box(steel,x*s,y+.787,z,2.377,.164,2.616)
  for(let j=-2;j<=2;j++)d.box(gray,s*x+j*.464,y+.892,z,.071,.119,2.41)
  for(let j of sides)d.box(oil,x*s,y+.603,z+j*1.29,.831,.151,.152)
 }
 coil(close,7.658*s,deck(7.658,-88.71),-88.71,6,1.2,twine)
 coil(rear,8.637*s,deck(8.637,102.476),102.476,8,1.67,s>0?green:twine)
 coil(rear,11.685*s,deck(11.685,100.85),100.85,5,1.43,green)
 rear.pipe(s>0?green:twine,[[s*7.65,13.409,98.52],[s*7.63,13.257,99.023],[s*7.49,12.235,99.625],[s*7.34,11.53,100.18],[s*7.33,11.329,101.02],[s*7.82,11.39,101.731],[s*8.92,11.382,101.445],[s*10.08,11.393,101.754],[s*10.404,11.423,102.48]],.054,7,31)
 close.pipe(twine,[[s*5.03,14.107,-91.76],[s*5.144,13.876,-92.45],[s*5.334,12.963,-93.39],[s*5.86,12.106,-94.37],[s*7.017,12.016,-94.04],[s*8.478,11.861,-91.03]],.058,6,16)
 // Steering flat access and two aft mooring lockers.
 const x=11.44*s,z=95.66,y=deck(x,z)
 aftDeck.box(0x4f453a,x,y+.55,z,2.02,1.14,3.54)
 aftDeck.box(0x635846,x,y+1.2,z,2.127,.255,3.679)
 for(const a of [-1,0,1]){
  rear.box(0x82756a,x+.86*a,y+1.341,z,.114,.053,3.66)
  rear.box(steel,x+1.027*s,y+.657,z+1.33*a,.083,1.123,.09)
 }
 grating(rear,6.25*s,11.49,96.327,5.476,1.162)
}
const mast=fore,d=close
// The upper end of the jackstaff and its pennant stay clear of the rigging.
const fz=-105.7
mast.cone(cream,0,19.63,fz,.217,.106,13.25,16)
mast.cyl(ochre,0,14.16,fz,.32,2.242,16)
mast.cyl(slate,0,13.34,fz,.647,.598,16)
for(let j=0;j<3;j++)mast.cyl(0x9b2d1b,0,22.7+j*1.337,fz,.158,.683,12)
mast.box(black,0,24.107,fz,2.518,.128,.148)
lantern(mast,0,26.434,fz,.201)
for(const s of sides){
 d.tube(gray,[0,21.788,fz],[s*3.9,12.984,-103.04],.024,5)
 d.tube(ochre,[s*1.257,24.104,fz],[0,25.27,fz],.027,6)
}
// Buff foremast with cargo-light platform, yardarm, ladder and stays.
const z=-87.229
mast.cyl(paint,0,11.6,z,1.142,.58,20)
mast.cone(ochre,0,17.129,z,.718,.532,11.158,20)
mast.cyl(coal,0,22.917,z,.554,.552,20)
mast.cyl(cream,0,20.469,z,1.43,.206,18)
mast.cyl(cast,0,20.608,z,1.494,.084,18)
d.ring(cream,[0,21.66,z],up,1.392,.039,24,5)
d.ring(cream,[0,21.17,z],up,1.392,.024,24,5)
for(let j=0;j<12;j++){
 const a=turn*j/12
 d.cyl(cream,1.392*Math.sin(a),21.124,z+1.392*Math.cos(a),.031,1.077,5)
 d.beam(ochre,[.35*Math.sin(a),19.11,z+.35*Math.cos(a)],[1.34*Math.sin(a),20.37,z+1.34*Math.cos(a)],.129,.094)
}
mast.axle(ochre,[0,20.27,z],right,.127,8.39,14)
mast.axle(cream,[0,18.28,z],right,.109,6.45,12)
for(const s of sides){
 for(const x of [1.352,3.72]){
  mast.box(cast,s*x,20.09,z+.253,.583,.523,.458)
  mast.box(cream,s*x,20.12,z+.46,.509,.401,.06)
 }
 d.tube(gray,[s*4.195,20.27,z],[0,23.09,z],.038,7)
 d.tube(oil,[s*4.195,20.27,z],[s*8.16,12.24,-93.66],.034,6)
 d.tube(gray,[s*.343,22.942,z],[s*12.127,11.03,-82.316],.044,6)
 d.tube(steel,[s*.343,19.841,z],[s*8.718,11.941,-94.818],.039,6)
 d.tube(cream,[s*.258,11.55,z-.811],[s*.258,21.149,z-.811],.041,6)
 d.tube(cream,[s*.78,11.57,z-.33],[s*.81,21.639,z-.331],.064,6)
 for(const x of [.81,1.19,1.57])d.cyl(gray,s*x,18.81,z,.038,1.114,6)
}
for(let i=0;i<32;i++)d.axle(cream,[0,11.856+i*.293,z-.811],right,.029,.589,6)
lantern(mast,0,23.412,z,.229)
// Ensign, stern lamp and aft vent cowls.
aftDeck.cyl(coal,0,12.38,107.1,.291,1.67,12)
aftDeck.cone(0x81583a,0,15.958,107.1,.137,.065,8.652,14)
rear.sphere(ochre,[0,20.286,107.1],.127)
for(const s of sides){
 rear.tube(oil,[0,17.552,107.1],[s*3.997,11.88,106.987],.022,5)
}
aftDeck.box(oil,0,13.393,107.42,.19,.156,.79)
lantern(aftDeck,0,13.76,107.71)
holdfast(aftDeck,0,deck(0,94.28),94.28,2.925,5.235)
aftDeck.box(0xd5c098,0,12.039,94.28,2.347,.962,4.545)
aftDeck.box(rail,0,12.595,94.28,2.479,.176,4.649)
for(let j=-3;j<=3;j++)rear.box(gray,0,12.688,94.28+j*.637,2.367,.104,.107)
const machinery=[fore,aftDeck,close,rear]
record('tackle',machinery)
bake(machinery,[...machinery,...restore('deck')],{n:32,r:2.61,slope:1.47})
for(const [name,model] of [['Forecastle',fore],['Quarterdeck',aftDeck],['ForeDetail',close],['AftDetail',rear]])ship.part(name,model)
await ship.save('windlass')
