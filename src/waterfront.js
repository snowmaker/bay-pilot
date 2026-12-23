import {Kit,panel,group} from './kit.js'
import {pioneer,ferry} from './city-spec.js'
import {ground} from './coast.js'
import {Lamps} from './lamps.js'

const sand=0xcdbda0,stone=0xb3a58c,base=0x77634f,dark=0x332f30,iron=0x564f43,shutter=0x33414b
const plaster=0xeee3c3,moss=0x525950,deep=0x373b37,sides=[-1,1]
export const hill=pioneer,quay=ferry
function arch(k,x,y,z,w,h,c,flip){
 const r=w*.5,cy=y+h-r
 const pts=[[x-r,y,z],[x+r,y,z]]
 for(let j=0;j<=6;j++)pts.push([x+Math.cos(Math.PI*j/6)*r,cy+Math.sin(Math.PI*j/6)*r,z])
 panel(k,c,pts,flip)
}
// The faces are the only circular components in the tapered square tower.
// Give them their own uniform scale so all four dials remain 22 ft across.
export const clockScale=.553*.624
export const dialRadius=22*.3048/(2*clockScale)
function clock(k,face){
 const n=face*Math.PI/2,c=Math.cos(n),s=Math.sin(n),r=dialRadius
 const pos=(x,y,z)=>[c*x+s*z,y,c*z-s*x]
 for(const [colour,ratio,z] of [[base,1.151,15.26],[sand,1.1,15.57],[0x151c20,1,15.96],[0xf4e5be,.744,16.294]]){
  k.rod(colour,pos(0,0,z),pos(0,0,z+.32),r*ratio,2*r*ratio,48)
 }
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6,p=(rho,ofs=0,z=16.575)=>pos(r*rho*Math.sin(a)+ofs*Math.cos(a),r*rho*Math.cos(a)-ofs*Math.sin(a),z)
  // Light porcelain numerals on the black minutes ring.
  k.rod(plaster,p(.756),p(.955),j%3===0?.351:.173)
  if(j%3===0||j%5===2)for(const side of sides)k.rod(plaster,p(.756,.64*side),p(.955,.64*side),.153)
  if(j%3===1)k.rod(plaster,p(.756,-.48),p(.952,.282),.192)
 }
 for(const [hand,rho] of [[6.2/12,.496],[.2,.78]]){
  const a=2*Math.PI*hand,point=t=>pos(r*t*Math.sin(a),r*t*Math.cos(a),16.98)
  k.rod(dark,point(-.103),point(rho),.327)
  k.rod(dark,point(.109),point(.398),.502)
 }
 k.rod(iron,pos(0,0,16.84),pos(0,0,17.67),.719,1.438,12)
}
function tower(k,b,dials,light){
 k.box(stone,0,56,0,29.6,73,29.6)
 for(const a of sides)for(const c of sides){
  k.box(plaster,14.51*a,60,14.51*c,1.81,64,1.81)
  k.box(base,14.51*a,42,14.51*c,2.28,2.88,2.28)
 }
 // Recessed louvres and a frieze below the four clock faces.
 for(const s of sides){
  b.box(base,0,50.25,14.96*s,15,15,.5)
  b.box(sand,0,50.36,15.23*s,13.38,13.64,.5)
  for(const i of [-1,0,1]){
   arch(b,i*3.34,46.04,s*15.56,2.54,9.18,iron,s<0)
   b.box(iron,i*3.34+2,50.21,s*15.53,.26,9.48,.31)
  }
  b.box(plaster,0,57.64,s*15.59,19,1.07,1.83)
  b.box(iron,0,42.6,s*15.59,19,1.53,1.83)
 }
 for(let i=0;i<4;i++)clock(dials,i)
 for(const a of sides){
  for(const i of [-3,-2,-1,0,1,2,3]){
   b.box(dark,i*3.579,91.831,a*15.132,2.35,1.8,.285)
   b.box(dark,a*15.132,91.831,i*3.579,.285,1.8,2.35)
  }
  for(const i of [-1,1]){
   b.box(base,i*9.62,49.188,a*14.891,1.247,29.235,.45)
   b.box(sand,i*10.689,48.891,a*14.981,.759,31.453,.634)
   b.box(base,a*14.891,49.188,i*9.62,.45,29.235,1.247)
   b.box(sand,a*14.981,48.891,i*10.689,.634,31.453,.759)
   for(const v of [37.21,52.49]){
    b.box(dark,a*14.893,v,i*7.461,.464,5.152,1.31)
    b.box(dark,i*7.461,v,a*14.893,1.31,5.152,.464)
   }
  }
 }
 for(const [y,w,h,col] of [[61,31,.84,sand],[89.87,30.8,2.2,base],[91.48,33,.96,sand],[93.78,34.42,1.4,iron],
  [95.2,32,1.14,plaster],[104.7,26.5,18.6,dark],[114.53,31,2.02,iron],[116.45,30,1.64,plaster],
  [119,22,4,stone],[121,23,1.6,deep],[123,16,4,stone],[125,17,.96,base]])k.box(col,0,y,0,w,h,w)
 for(const s of sides)for(const i of [-2,-1,0,1,2]){
  k.box(sand,s*13.37,104.7,i*6.25,2,18.8,1.51)
  k.box(sand,i*6.25,104.7,s*13.37,1.51,18.8,2)
 }
 k.cyl(iron,0,127,0,8.1,4.2,8)
 k.cyl(dark,0,132,0,5.52,6.7,12)
 for(let j=0;j<10;j++){
  const a=j*Math.PI/5
  b.cyl(sand,6.04*Math.sin(a),132,6.04*Math.cos(a),.579,7.08,6)
 }
 k.cyl(deep,0,136,0,6.6,1.42,8)
 k.cyl(moss,0,138.2,0,4.4,3.2,8)
 k.cyl(base,0,142.21,0,1.77,6.4,8)
 k.cyl(dark,0,150,0,.42,13,6)
 light.lamp(0,155,0,0xff4f2c,3,.64)
}
export function waterfront(parent){
 const root=group(parent,quay[0],0,quay[1]),k=new Kit(),d=new Kit(),lights=new Lamps()
 root.rotation.y=.466
 root.position.y=1.592
 root.scale.set(.553,.485,.793)
 // Wide apron with a line of iron sheds to either side of the clock.
 k.box(base,0,1,11,411,8,148)
 k.box(iron,0,4.76,-36,411,2,61)
 k.box(stone,0,16,0,365,24,54)
 // Blind arcades on the hall ends, granite sill, deep reveals and vertical
 // jointing on the sandstone pilasters. Ribs on both roofs catch low sun.
 for(const s of sides){
  k.box(base,s*182.733,5.89,0,1.73,4.36,53.91)
  for(let i=-2;i<=2;i++){
   const z=i*9.76
   d.box(sand,s*182.96,17,z,1.098,18.539,8.97)
   d.box(iron,s*183.54,16.94,z,.61,14.64,6.989)
   d.box(0x273d45,s*183.84,16.42,z,.321,13.68,6.415)
   d.box(stone,s*184.15,16.92,z,.53,15.4,.457)
   for(let j=0;j<3;j++)d.box(base,s*184.15,12+j*4.56,z,.614,.351,6.38)
  }
 }
 for(let j=-42;j<=42;j++)for(const s of sides)d.box(0x67655a,j*4.098,31.667,s*15.54,.171,.271,10.926)
 for(let j=-19;j<=19;j++){
  if(Math.abs(j)<2)continue
  const x=j*9.079
  d.box(0x9b9688,x,36.965,0,8.991,.388,9.943)
  d.box(0x5a6460,x,37.193,0,8.89,.257,8.867)
  for(const i of [-1,0,1])d.box(sand,x+i*2.998,37.36,0,.198,.185,9.869)
 }
 k.box(iron,0,28,0,371,1.57,56.8)
 k.box(moss,0,30,0,359,3.21,42)
 k.box(deep,0,33,0,350,2.8,19)
 k.box(sand,0,33.68,0,349,1.6,18.6)
 k.box(moss,0,35.53,0,351,2.37,21)
 for(const s of sides){
  for(const y of [5.5,15.93,26.7]){
   k.box(sand,0,y,s*26.91,368,1.11,2.57)
   k.box(iron,0,y-.66,s*26.81,368,.65,2.05)
  }
  for(let j=-18;j<=18;j++){
   const x=j*9.6
   if(Math.abs(j)<3||Math.abs(j)>16)continue
   d.box(plaster,x+4.8,16.326,s*27.574,1.091,20.877,.825)
   d.box(iron,x+4.8,15.318,s*27.747,1.693,.716,.877)
   d.box(sand,x+4.8,16.091,s*27.889,1.893,.716,1.258)
   for(const n of [0,1]){
    const z=s*27.34,y=6.13+n*10.4
    arch(d,x,y,z,7.6,9.23,base,s<0)
    arch(d,x,y,z+s*.06,6.47,8.58,n?shutter:dark,s<0)
    if(n){
     d.box(stone,x,y+3.7,z+s*.235,.341,7.38,.37)
     d.box(0x797265,x,y+4.097,z+s*.411,6.274,.35,.387)
     for(const a of sides)d.box(0x796e5d,x+a*1.738,y+3.699,z+s*.165,.23,7.26,.195)
    }else{
     d.box(0x41504d,x,y+2.785,z+s*.182,6.328,5.473,.185)
     d.box(0x262f30,x,y+3.615,z+s*.313,5.428,2.438,.12)
     d.box(0x877865,x,y+3.779,z+s*.469,.295,7.22,.194)
    }
   }
  }
  for(const x of [-174,0,174]){
   const w=x===0?49:23,h=x===0?31:26
   k.box(sand,x,6+h*.5,s*28,w,h,8.4)
   k.box(iron,x,5.6+h,s*28,w+3,2.08,10.7)
   k.box(plaster,x,7+h,s*28,w+2,1,10.2)
   for(const a of sides)k.box(stone,x+a*w*.49,h*.5+6,s*32.4,1.53,h,1)
   for(let j=x?0:-1;j<=(x?0:1);j++){
    const cx=x+14.5*j
    arch(d,cx,7,s*32.39,12,21,base,s<0)
    arch(d,cx,7,s*32.64,10.5,20,dark,s<0)
    d.box(stone,cx,17.7,s*32.94,10.8,1.35,.48)
    d.box(iron,cx,12,s*32.86,9.64,9.81,.31)
    for(const j of sides)d.box(shutter,cx+2.33*j,13.22,s*33.14,3.81,6.38,.41)
    d.box(sand,cx,26.67,s*33.04,1.41,3.1,.47)
    for(let j=-1;j<=1;j++)d.box(base,cx+3.04*j,21.32,s*33.02,.56,j?6.58:7.91,.37)
    d.box(base,cx,21.54,s*33.37,10.13,.58,.45)
    if(s<0)lights.lamp(cx+6,14.54,-34,0xffbd74,4.33,1.22)
   }
  }
 }
 for(let j=-19;j<=19;j++)d.box(0x4f392c,j*10.46,2.5,-66.58,1.65,11,1.91)
 // Slip bridges with heavy rub rails and pairs of oak landing piles.
 for(const s of sides){
  d.box(iron,s*28,6.24,-51,24,1.56,55)
  d.box(0x605148,s*28,7.06,-52,22,.72,52)
  for(const side of sides){
   const x=s*28+side*10.96
   d.box(dark,x,7.75,-64,1.43,1.76,32)
   for(const z of [-49,-62,-79]){
    d.box(dark,x,4.66,z,1.68,14.82,1.79)
    d.box(sand,x,11.68,z,1.77,1.86,1.88)
   }
   lights.lamp(x,13.12,-79,0xffbd74,4.33,.95)
  }
  for(const x of [3,49,83,115,148,181]){
   const h=x===3?26:16
   d.box(iron,s*x,h*.5+6.29,-64,.81,h,.82)
   d.box(sand,s*x,h+6.4,-64,1.36,1.96,1.36)
   lights.lamp(s*x,6.66+h,-64,0xffd894,5.23,1.23)
  }
 }
 const clockwork=group(root,0,15,8),m=new Kit(),b=new Kit(),hot=new Lamps()
 clockwork.scale.set(.624,.913,.434)
 const dials=new Kit()
 clockwork.scale.z=clockScale/.793
 tower(m,b,dials,hot)
 m.finish(clockwork)
 const casing=b.finish(clockwork)
 casing.layers.set(1)
 const faces=dials.finish(clockwork)
 faces.position.y=76;faces.scale.y=clockScale/(.485*.913)
 faces.layers.set(1)
 hot.finish(clockwork,4960)
 k.finish(root)
 const extra=d.finish(root);extra.layers.set(1)
 const l=lights.finish(root,2700)
 return eye=>{
  const dist=eye.distanceToSquared(root.position)
  extra.visible=dist<2650**2;casing.visible=faces.visible=dist<4000**2;l.m.visible=dist<4600**2;l.intensity.value=.246
 }
}

export function coit(parent){
 const [x,z]=hill,h=ground('city',x,z)
 const root=group(parent,x,h,z),k=new Kit()
 // The terrain sampler already places the greenery on the slope. Keep the
 // observation gallery separate from the stand of trees to avoid popping.
 k.cyl(base,0,-7,0,38,27,16)
 k.cyl(stone,0,8,0,28,9,16)
 k.cyl(0xd9caac,0,51,0,13,91,16)
 for(let j=0;j<16;j++){
  const a=j*Math.PI/8,x=Math.sin(a),z=Math.cos(a)
  k.box(j%2?sand:plaster,12.93*x,54.2,12.93*z,1.51,81,1.8,0,a)
  k.box(sand,x*14.83,103,z*14.83,2.94,17,2.13,0,a)
 }
 k.cyl(0xe4dabe,0,94.14,0,16.42,4.17,16)
 k.cyl(dark,0,103,0,14.51,15.22,16)
 k.cyl(plaster,0,112,0,16.38,4.76,16)
 k.cyl(stone,0,114.61,0,16.82,1.28,16)
 k.cyl(iron,0,115.18,0,13.14,.73,16)
 const beacon=k.finish(root)
 beacon.scale.set(.484,.557,.484)
 return beacon
}
