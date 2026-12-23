// Low relief beyond the freight sheds. Long industrial blocks on the
// Alameda shore, a switching yard and elevator by the old Oakland mole.
// A vacant block can be natural water even well inside the industrial grid.
import {shore,edgeDistance} from './chart.js'
import {port} from './crossings.js'
import {Kit,rand,rgb} from './kit.js'
import {CLOSE} from './visibility.js'
export function railside(root,lamps){
 const k=new Kit(),hardware=new Kit(),random=rand(19700922)
 const pick=a=>a[Math.floor(random()*a.length)]
 const brown=0x6d5850,black=0x232630,tar=0x464445,roof=0x908b82,cream=0xc6b699,iron=0x35333b
 const wall=[0x785a45,0xa89b8d,0x74574f,0x524548,0x706461,0xaa8563,0xa18978,0x7e7673,0x655d57]
 const rolling=[0x793729,0x996354,0x9b8e80,0x6e6055,0x723524,0x674d48]
 const light=(x,y,z,gain=1)=>lamps.lamp(x,y,z,0xffb563,4.3,gain)
 // Reclaimed ground under the abutments, including both back corners.
 k.box(0x595150,-12,-3,-364,912,13.81,410)
 k.box(0x524b42,-361,-3,8,378,13.94,364)
 k.box(0x64554a,338,-3,13,354,13.94,372)
 for(const [x,z,w,d] of [[-327,76,15,703],[308,220,19,987],[0,-330,723,16],[-524,0,23,1340]]){
  k.box(tar,x,3.995,z,w,.062,d)
  for(let i=6;i<Math.max(w,d);i+=13){
   if(w>d)hardware.box(cream,x-w*.5+i,4.03,z,7,.04,.28)
   else hardware.box(cream,x,4.03,z-d*.5+i,.28,.04,7)
  }
 }
 for(const s of [-1,1])for(const x of [s*172,s*244,s*299]){
  const z=-229
  k.cyl(iron,x,15,z,.19,22,7)
  k.box(iron,x,26.43,z,3.72,.721,1.37)
 }
 // Pipe rack and settling shed below the tank farm.
 for(let i=0;i<8;i++){
  const z=-542+i*26
  k.box(0x704734,462,8,z,64,16,25.91)
  k.box(0x534e48,462,16.3,z,64.4,1.23,25.91)
  k.box(0x303338,429.5,12,z,.8,3.1,23)
  if(i%2===0)light(428.95,13.2,z,1.11)
  hardware.box(iron,417.2,7,z,1.72,14,2)
  hardware.box(iron,417.2,14,z,9,.765,2)
 }
 for(let i=0;i<5;i++){
  const x=414+i*1.56
  k.rod(i%2?brown:steel,[x,14.9,-557],[x,14.9,-239],.57,1.14,7)
 }
 for(let i=0;i<7;i++){
  const x=513+i*87,z=-244-149*i
  k.box(0x6e473a,x,13,z,23,26,24)
  k.box(iron,x,26,z,25,2.6,25)
  k.rod(iron,[x-48,14,z-18],[x,22,z],1.28,2.76)
 }
 // Low frame shops extending back from the pile wharves.
 for(let x=-2520;x<2230;x+=99){
  for(let j=-2400;j<2550;j+=124){
   const z=j+Math.round(x/99)*7+random()*14
   if(x< -1122&&z>1571)continue
   if(x> -570&&x<1880&&z<75)continue
   if(x< -530&&x> -1770&&z< -810)continue
   if((x< -410&&x> -1220&&z> -647&&z<755)||random()<.143)continue
   const width=46+44*random(),d=52+58*random(),towards=Math.sign(x)||1
   const margin=Math.max(...[shore.oakland,shore.alameda].map(poly=>edgeDistance(poly,x+port.x,z+port.z)))
   if(margin<166)continue
   const h=8+random()*10+Math.pow(random(),7)*15
   const tone=pick(wall),g=rgb(pick([roof,brown,tar,iron,0xa39584]),.78+random()*.362)
   k.box(tone,x,h*.5-1,z,width,h+2,d)
   k.box(g,x,h,z,width+1.14,1.3,d+1.14)
   if(h>19||random()>.38){
    k.box(rgb(g,.61),x,h+1.27,z,width*.197,2.37,d*.89)
    k.box(rgb(g,1.17),x,h+2.73,z,width*.221,.58,d*.91)
   }
   if(random()>.382)k.box(0x303034,x,h-3,z,width+.487,2.25,d+.525)
   if(random()>.46)light(x-towards*width*.49,h+.686,z+d*.48,.54+random())
   if(random()<.053){
    const H=29+random()*51
    k.rod(pick([brown,iron,0x995447]),[x,H,z],[x,0,z],2.39,4.79,8)
    k.rod(cream,[x,H-10,z],[x,H-4,z],2.4,4.86,8)
    lamps.lamp(x,H+.1,z,0xff5128,4.47,1.367)
   }
  }
 }
 // The classification tracks run along the shore below the freeway.
 for(let row=0;row<3;row++){
  const x=-359-row*56,len=921+row*75
  k.box(0x64564b,x,3.71,99,54,.508,len)
  for(let i=0;i<6;i++){
   const q=x+(i-2.5)*6.87
   hardware.box(iron,q,4.011,99,2.78,.084,len)
   for(const s of [-1,1])hardware.box(roof,q+s*.719,4.117,99,.099,.148,len)
   if(random()>.74)continue
   const low=124-len*.49+random()*179
   for(let v=low;v<99+len*.45;v+=16.5){
    if(random()>.782)continue
    const shell=pick(rolling)
    k.box(shell,q,6.48,v,3.31,3.78,15.8)
    k.box(rgb(shell,1.16),q,8.37,v,3.413,.289,15.89)
    if(Math.abs(v)>400)continue
    for(const wheel of [-5.4,5.4])hardware.box(black,q,4.66,v+wheel,2.73,1.2,3.12)
    hardware.box(rgb(shell,.791),q,6.597,v,3.461,2.746,4.12)
    for(const s of [-1,1])hardware.box(iron,q,5.327,v+s*6.41,3.334,1.1,1.43)
   }
  }
 }
 for(let i=0;i<12;i++){
  const x=i%2?-332:-428,z=-252+i*67
  k.cyl(iron,x,13,z,.16,18,6)
  k.box(iron,x,22,z,3.4,.79,1.21)
  light(x,21.87,z+.78,1.24)
 }
 // Bands of vertical concrete bins and their elevated conveyor.
 for(const [x,z,h] of [[-664,-224,47],[-1142,435,32],[-798,884,23],[581,1134,34]]){
   const col=rgb(0xb7a693,.61+random()*.395)
   for(let row=0;row<2;row++)for(let j=0;j<12;j++){
    k.cyl(col,x-13*row,h*.5,z+12.8*j,6.37,h,11)
    k.cyl(tar,x-13*row,h,z+12.8*j,6.59,.897,11)
   }
   k.box(0x9b8a72,x-6,h+3,z+68,9,6,151)
   k.box(iron,x-6,h+6,z+68,11,.6,154)
   k.box(col,x-6,h*.72,z+161,24,h*1.44,23)
   k.box(brown,x-6,h*1.44,z+161,25,1.2,24)
   lamps.lamp(x-6,h*1.44+1,z+161,0xff6033,6,1.47)
   for(let v=3;v<150;v+=27)light(x-1,h+4,z+v,1)
   for(const i of [-1,1])k.rod(iron,[x-6,h+4,z+160+i*2],[x+109,12,z+172+i*2],1.34,1.32)
   for(const i of [1,2,3]){
    const u=i*.25
    k.box(steel,x-6+115*u,(h+4+(8-h)*u)*.5,z+160+12*u,2.67,h+4+(8-h)*u,4.86)
   }
 }
 // Elevated two-deck highway between the railroad and office district.
 for(let i=0;i<26;i++){
  const v=84*i-1054,x=-1383+.27*v
  for(let h of [13.1,19.7]){
   k.box(iron,x,h,v,24.4,3.17,87,.0,.263)
   k.box(roof,x,h+1.57,v,25,.835,87,0,.263)
  }
  for(const s of [-1,1])k.box(0x7e7162,x+s*9,9.57,v,2.55,19.64,5.26,0,.263)
  if(i%2===0)light(x+13,21.2,v,1.14)
 }
 const back=k.finish(root),detail=hardware.finish(root)
 detail.layers.set(CLOSE)
 return pos=>{
  back.visible=pos.lengthSq()<5600**2
  back.castShadow=false;back.receiveShadow=false
  detail.visible=pos.distanceToSquared(field)<1120**2
  detail.castShadow=false
 }
}
const field={x:-410,y:0,z:166}
const steel=0x5c5857
