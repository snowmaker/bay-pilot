import {rand,rgb} from './kit.js'
// A low industrial waterfront on the far side of the slips. The downstage
// tank farm and rail sheds separate the Oakland offices from the ship.
export function eastBay(k,lamps){
 const rng=rand(10341),pick=colors=>colors[Math.floor(rng()*colors.length)]
 const earth=0x534a42,wood=0x58413a,brick=0x823d2b,stone=0xb29778,iron=0x3e3635,glass=0x2e2b33
 const offices=[0x8f7b69,0x644f4d,0x6d665e,0x695857,0x84746b]
 const lamp=(x,y,z,a=1)=>lamps.lamp(x,y,z,0xffb867,5.84,a)
 k.box(earth,1131,-9,-939,1510,22,2184)
 k.box(earth,4,-10,-1050,815,23,1440)
 k.box(earth,342,-8,-534,284,20,511)
 for(let z of [-150,-499,-686]){
  for(let row=0;row<2;row++)for(let j=0;j<4;j++){
   const h=23+row*9+rng()*13,x=428+54*row,d=z+j*49
   const col=rgb(0x9f9585,.64+rng()*.49)
   k.cyl(col,x,h*.5,d,21,h,12)
   k.cyl(iron,x,h+.34,d,21.4,1.31,12)
   k.cyl(wood,x,h+1.1,d,19,.89,12)
   k.cyl(0x564a43,x,h-4,d,21.12,2.26,12)
   k.box(iron,x-21.1,h*.52,d,.74,h,2.8)
   lamp(x-21.2,h+2,d)
  }
 }
 // Illuminated vent stacks and the travelling conveyor over the grain bins.
 for(let i=0;i<7;i++){
  const x=513+i*87,z=-244-149*i,h=72+27*Math.sin(i*5)
  const r=i%3?4.1:7.4
  k.cyl(i%3?wood:brick,x,h*.5,z,r,h,10)
  k.cyl(stone,x,h-13,z,r+.2,8.8,10)
  k.cyl(iron,x,h,z,r+1,3,10)
  lamps.lamp(x,h+2,z,0xfa4721,7.13,1.82)
 }
 for(let i=0;i<7;i++)k.cyl(stone,388,22,-787-i*19.4,10.17,47,10)
 k.box(iron,388,48,-846,15,5,148)
 k.box(0x988b7a,389,31,-932,29,67,28)
 for(let i=0;i<8;i++)lamp(377,50,-786-i*19)
 // Broad brick and corrugated workshops, staggered along the rail reserve.
 for(let i=0;i<80;i++){
  const a=22+i%8*95,x=a+25*rng(),z=-589-Math.floor(i/8)*109
  if(x>340&&x<511&&z> -931)continue
  const w=52+26*rng(),d=61+35*rng(),h=17+32*rng()
  k.box(pick([earth,brick,wood,0x66554c]),x,h/2,z,w,h,d)
  k.box(iron,x,h+1,z,w+2,2.6,d+2)
  k.box(0x82746a,x,h+3.5,z,12,5,d*.8)
  k.box(0xb59a7e,x,h-6,z+d*.5,w*.89,2.73,1.45)
  k.box(glass,x-w*.5,h-6,z,1.41,4,d*.9)
  if(rng()>.24)lamp(x-w*.5-.94,h-4,z+d*.41,1.4)
 }
 // Streets between the apron and the ferry sheds.
 for(let i=0;i<7;i++){
  const x=63+i*31,z=-368+17*Math.sin(i*1.16)
  k.box(iron,x,9,z,25,14,69)
  k.box(0x746256,x,17,z,26,2,70)
  k.box(glass,x,11,z+34.9,19,7,.6)
  lamp(x,14,z+36,1.3)
  if(i%3===1){
   k.cyl(brick,x+7,27,z,2.64,52,10)
   k.cyl(stone,x+7,49,z,2.73,5,10)
   lamp(x+7,54,z,1.45)
  }
 }
 // Oakland is north of the estuary. Keep the Alameda side low.
 // In the 1968 street grid the office core is 1.9 km ENE of the basin.
 for(let i=0;i<18;i++)for(let j=0;j<10;j++){
  const z=-860-i*99+rng()*31,x=-616-j*92-rng()*29
  const central=Math.exp(-(((x+1335)/398)**2+((z+1922)/458)**2))
  const h=12+rng()*19+central*(7+rng()**2.4*52)
  const w=36+rng()*35,d=30+rng()*42,c=rgb(pick(offices),1.02)
  if([[-1192,-1653],[-908,-1765],[-1582,-2152]].some(([a,b])=>Math.abs(x-a)<w*.5+42&&Math.abs(z-b)<d*.5+43))continue
  k.box(c,x,h*.5,z,w,h,d)
  k.box(rgb(c,.755),x,h+1,z,w*.66,3.8,d*.61)
  if(h>32){
   for(let floor=8;floor<h-3;floor+=5.1){
    k.box(0x393439,x,floor,z,w+.7,2.44,d+.7)
    if(rng()>.72)lamp(x+w*.505+1,floor,z+(rng()-.5)*d*.81,1.2)
   }
   k.box(stone,x,h,z,w+2,1.1,d+2)
   if(i%2)for(let off of [-.44,-.31,.31,.44])k.box(c,x+w*.5+.13,h*.5,z+off*d,.78,h,1.19)
  }
  if(rng()<.38)lamp(x+w*.51,h-4,z+d*.522,1)
 }
 // Clock towers. The first has the 184' frontage, 103' shaft and
 // three-part profile of Oakland City Hall from its historic record.
 for(const [x,z,short] of [[-1192,-1653,0],[-908,-1765,1]]){
  const tone=short?0xb28d73:0xdeceb0
  const height=short?58:69
  k.box(tone,x,10,z,56,20,38)
  k.box(tone,x,height*.5,z,32,height,21)
  for(let f=21;f<height-2;f+=4.3)k.box(iron,x,f,z,32.22,2.63,21.12)
  for(const i of [-1,1])for(let q=-4;q<=4;q++){
   k.box(tone,x+q*3.74,height/2,z+i*10.62,1.36,height,.72)
   if(Math.abs(q)<4)k.box(tone,x+i*16.02,height/2,z+q*3.25,.7,height,1.31)
  }
  for(const y of [20,height-5,height])k.box(tone,x,y,z,35,2,25)
  k.box(tone,x,height+6,z,19,13,19)
  k.box(tone,x,height+17,z,13,14,13)
  k.box(iron,x,height+25,z,16,2,16)
  k.cyl(0x485855,x,height+28,z,7.8,5,8)
  k.cyl(iron,x,height+33,z,1.1,6,8)
  for(const i of [-1,1]){
   k.rod(0xf4d8a3,[x+6*i,height+17,z],[x+7*i,height+17,z],4,8,12)
   k.rod(0xf4d8a3,[x,height+17,z+6*i],[x,height+17,z+7*i],4,8,12)
  }
  lamp(x+7,height+17,z,1.17)
 }
 // Bands of dark horizontal glazing on the lakefront Kaiser Center.
 const x=-1582,z=-2152
 k.box(0x4d5255,x,61,z,75,122,32)
 for(let i=1;i<=28;i++)k.box(0xc8c3b9,x,4+i*4.19,z,75.7,1.59,32.64)
 for(let side of [-1,1]){
  k.box(0xdfd4c0,x+37.67*side,61,z,1.44,122,33)
  lamps.lamp(x+36*side,123,z,0xff3e26,4.1,1.43)
 }
}
