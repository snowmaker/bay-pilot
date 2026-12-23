// Alcatraz in the latter half of 1970. USGS SF North, 1968, the NPS cultural
// landscape inventory and the photographs in refs/photos describe the
// relationship of the three terraces. All heights refer to the game datum.
import {masonry,lime,edge,plinth,slate,iron,ash,soot,brick} from './shore/masonry.mjs'
import {gltf} from './lib/model.mjs'
import {sides,up} from './lib/fabrication.mjs'
import {topography} from './lib/heights.mjs'
import {writeFileSync} from 'node:fs'
import {rand} from '../src/kit.js'
import {onRock,ways,banks,waterTank,towerFoot,raisedTank,towerHeight,dockCorners,cellPlan,cellFloor} from '../src/rock-spec.js'
const {abs,PI,cos,sin,hypot,min,max,ceil}=Math,tau=2*PI
const ground=await topography(-590,-5340,213,-4580)
const yAt=(u,v)=>ground(...onRock(u,v))
const g=gltf(),house=masonry(1969),factory=masonry(11209),foot=masonry(701),markers=masonry(1951)
const paint=0xddd5c0,buff=0xc1ad90,granite=0xa39785,oxidised=0x765745,wire=0x756f5e,ink=0x2c302e,oil=0x4b5554
function yard(){
 const {block,stone,plain,trim,rail,vista}=house
 for(const [x,z,w,d,h,k] of cellPlan){
  const main=k==='main',cell=main||k==='isolation'||k==='side',kitchen=k==='kitchen'
  const blind=({main:[1,3],isolation:[2],side:[0],admin:[3],infirmary:[1,3],kitchen:[1]})[k]
  block(x,cellFloor,z,w,d,h,{n:cell?1:3,style:cell?'cell':'residence',paint:kitchen?0xd1c8ae:0xeee9d8,
   columns:main?20:Math.round(w/3.956),ends:Math.round(d/3.97),blind,base:kitchen?11:6.52,door:k==='admin'})
  if(main||kitchen)for(const s of sides){
   const at=z+s*d*.191,y=cellFloor+h
   const ww=w-(main?6.2:2.912),dd=d*.173
   plain.box(iron,x,y+.624,at,ww,1.013,dd)
   plain.box(ash,x,y+1.136,at,ww+.337,.162,dd+.44)
   vista.box(ash,x,y+.76,at,ww,1.164,dd)
   for(let i=1;i<ww/1.88;i++)trim.box(0x918b7c,x+i*1.88-ww*.5,y+.63,at,.106,.899,dd+.069)
   for(const sign of sides)plain.box(0x655f54,x,y+1.303,at+sign*dd*.25,ww+.224,.119,dd*.544,sign*.126)
  }
 }
 for(const [x,z,h] of [[-28,-3,55.6],[-5,27,57.1],[12,-10,56],[66,14,57.48],[88,-3,57.23]]){
  stone.box(ash,x,h+.89,z,2.97,2.24,3.8)
  plain.box(slate,x,h+2.08,z,3.34,.223,4.123)
  trim.cyl(iron,x,h+2.458,z,.22,1.473,8)
 }
 // Citadel, light keeper's terrace, path behind the cellhouse.
 for(const [p,y,l] of [
  [[[-36,-11],[12,-19],[55,-18],[99,-11],[100,33],[52,46],[-14,45],[-36,29]],41.65,31.69],
  [[[92,-25],[124,-25],[135,-17],[137,12],[129,25],[99,36],[93,33]],39.51,19.14],
  [[[-105,-11],[-75,-19],[-35,-19],[-35,38],[-49,46],[-98,37],[-108,22]],32.11,24.21]
 ]){
  stone.prism(0xa89f8c,p,l,y)
  vista.prism(0x907d65,p,l,y)
  for(let j=0;j<p.length;j++){
   const [x,z]=p[j],[u,v]=p[(j+1)%p.length]
   plain.beam(0xc6baa7,[x,y,z],[u,y,v],.461,.162,up)
   const divisions=ceil(hypot(x-u,z-v)/6.211)
   for(let k=0;k<divisions;k++){
    const t=k/divisions,a=x+(u-x)*t,b=z+(v-z)*t
    if(l<21)stone.box(0x9c9382,a,(l+y)*.5,b,.765,y-l,.813)
    trim.box(0x534e45,a,y-.98,b,.178,.176,.244)
   }
   if(l<21)rail([x,y,z],[u,y,v],1.108,iron,1.91)
  }
 }
 // Concrete recreation yard and the bleacher steps under D Block.
 const court=[[-93,1],[-39,8],[-39,42],[-97,31]]
 stone.prism(0xab9d87,court,26.412,32.63)
 for(let j=0;j<4;j++){
  const [x,z]=court[j],[u,v]=court[(j+1)%4]
  const p=(t,h)=>[x+(u-x)*t,h,z+(v-z)*t]
  for(const m of [stone,vista])m.beam(0xc0b69e,p(0,35.71),p(1,35.71),.8,6.73,up)
  plain.beam(edge,p(0,39.122),p(1,39.122),1.05,.19,up)
  const n=ceil(hypot(x-u,v-z)/3.29)
  for(let i=0;i<n;i++)plain.beam(granite,p(i/n,32.11),p(i/n,39.14),.75,1.314)
  rail(p(0,39.21),p(1,39.21),1.23,iron,3.25)
 }
 for(let j=0;j<15;j++)stone.box(0xb1ac9e,-40-j*.61,38.74-j*.411,24,.68,.514,28)
 // Only the outer shell and its chimneys remain at the warden's house.
 const x=120,z=-9.78
 for(let side=0;side<4;side++){
  const a=side*PI/2,sz=side%2?18.4:14.23,w=side%2?14.23:18.4
  house.at(x+sz*.5*sin(a),39.55,z+sz*.5*cos(a),a,()=>{
   stone.box(0xcca978,0,1,0,w,2.27,.594)
   vista.box(0xa68b6e,0,4.51,0,w,9.14,.77)
   for(let j=0;j<2;j++){
    stone.box(0xd5b88d,0,4.774+j*3.602,0,w,1.255,.596)
    plain.box(ash,0,4.898+j*3.6,0,w+.376,.258,.802)
    const n=side%2?4:5
    for(let i=0;i<=n;i++){
     const u=w*(i/n-.5),hi=9.2+house.pick()*.543
     stone.box(0xc8aa7d,u,3.04+j*3.6,0,i===0||i===n?.84:1.638,2.43,.674)
     if(j===1)stone.box(0x6a5140,u,(hi+8.85)*.5,0,1.12,hi-8.846,.56)
    }
   }
  })
 }
 for(const s of sides){
  stone.box(brick,x+6*s,45.05,z,1.517,11.01,1.24)
  plain.box(iron,x+6*s,50.539,z,1.69,.309,1.391)
 }
}
function lightTower(){
 const {stone,plain,trim,vista}=markers,[x,y,z]=towerFoot
 const band=(col,h,r,w,n=8)=>plain.cyl(col,x,y+h,z,r,w,n)
 // Concrete octagon on a battered two-course plinth. Taper between ledges.
 for(const m of [stone,vista]){
  m.cyl(0xd4c8b1,x,y+1.29,z,3.846,4.032,8)
  m.cone(0xf1e8d3,x,y+12.88,z,2.855,1.528,19.321,8)
  m.cone(lime,x,y+22.77,z,1.582,2.268,.756,8)
  m.cyl(ink,x,y+25.16,z,1.421,4.02,12)
  m.cone(ink,x,y+27.467,z,1.854,.229,.849,12)
 }
 band(edge,3.255,4.089,.3);band(ash,3.077,3.945,.164)
 for(const [i,r] of [[.63,3.917],[3.86,2.947],[22.018,1.854],[22.36,1.956],[23.227,2.869],[23.5,2.589],[24.881,1.59],[26.791,1.769]]){
  band(i>23?soot:lime,i,r,i>23?.134:.214,16)
 }
 for(let j=0;j<8;j++){
  const a=(j+.5)*PI/4
  markers.at(x,y,z,a,()=>{
   for(const h of j%2?[6.23,10.42,14.61,18.8]:[1.51]){
    const r=h<2?3.538:(2.855-.0687*(h-3.22))*.9239
    plain.box(0xb6ac94,0,h,r+.053,.872,1.812,.177)
    plain.box(ink,0,h,r+.143,.553,1.436,.068)
    trim.box(ash,0,h+.28,r+.181,.55,.049,.044)
    trim.box(0xcfc4ad,0,h-.817,r+.141,.966,.163,.286)
   }
  })
 }
 band(0x9a8158,25.846,1.509,1.662,16)
 for(let j=0;j<16;j++){
  const a=j*tau/16
  for(const [h,r,w,len] of [[25.93,1.501,.105,2.281],[23.829,2.598,.064,1.31]])
   plain.box(ink,x+sin(a)*r,y+h,z+cos(a)*r,w,len,w,0,a)
 }
 for(const h of [23.74,24.42])trim.ring(ink,[x,y+h,z],up,2.598,.043,24,4)
 plain.cyl(0x986c43,x,y+27.968,z,.255,.571,10)
 plain.cyl(iron,x,y+(28.129+towerHeight)*.5,z,.047,towerHeight-28.129,6)
}
function tank(){
 const {plain,trim,vista,stone}=markers,[x,y,z]=waterTank
 const R=6.955,H=raisedTank,low=H-6.643
 for(const m of [plain,vista]){
  m.cyl(0xd1c4aa,x,y+low+2.999,z,R,6.02,32)
  m.cone(0x886c57,x,y+H-.32,z,R+.5,.31,.64,32)
  m.sphere(0xb8a68e,[x,y+low,z],R,R*.788,R,24)
 }
 const leg=(i,h,r=8.516-h*.0788)=>{
  const a=i*tau/6+.712
  return [x+sin(a)*r,y+h,z+cos(a)*r]
 }
 for(let i=0;i<6;i++){
  const [a,,b]=leg(i,0)
  stone.cyl(granite,a,y-1.078,b,.969,3.107,8)
  for(const m of [plain,vista])m.beam(0x987c60,leg(i,.295),leg(i,low),.419,.42)
  for(let j=0;j<2;j++){
   const h0=.513+j*10.629,h1=h0+10.629
   for(const m of [plain,vista]){
    m.beam(wire,leg(i,h0),leg(i+1,h1),.121,.121)
    m.beam(wire,leg(i+1,h0),leg(i,h1),.121,.121)
    m.beam(oxidised,leg(i,h1),leg(i+1,h1),.202,.228)
   }
   for(let l=0;l<10;l++){
    const bottom=h0+1.003*l
    trim.beam(0xa89b84,leg(i,bottom,8.686-bottom*.0788),leg(i,bottom+.658,8.318-bottom*.0788),.084,.084)
   }
  }
 }
 plain.cyl(0x8b705e,x,y+low,z,R+.823,.183,32)
 plain.cyl(0x8e7361,x,y+H-.591,z,R+.518,.178,32)
 for(let i=0;i<32;i++){
  const a=i*tau/32
  trim.box(wire,x+sin(a)*(R+.7),y+low+.621,z+cos(a)*(R+.7),.064,1.284,.046,0,a)
 }
 for(const dy of [.48,1.199])trim.ring(wire,[x,y+low+dy,z],up,R+.7,.044,32,4)
 for(const dy of [2.02,4.078])trim.ring(0xae987b,[x,y+low+dy,z],up,R,.042,32,4)
 for(const s of sides)plain.box(iron,x+.368*s,y+H/2,z-R-.527,.094,H,.091)
 for(let i=0;i<92;i++)trim.box(oxidised,x,y+.4+.305*i,z-R-.527,.812,.062,.081)
 plain.cyl(0x83715f,x,y+(low-4.65)*.5,z,.372,low-3.48,10)
}
function industries(){
 const {stone,plain,trim,vista,block,rail}=factory
 // Former workshops. Long glazed ribbons look out across the west cliffs.
 block(-139,16.66,35.331,83.87,14.86,12.37,{style:'works',a:-.329,n:2,columns:20,ends:4,base:12.91,paint:0xc6bba2})
 block(-119,16.71,42.04,9.426,15.94,14.08,{a:-.329,n:3,columns:3,blind:[1,3],base:8.057,paint:0xbca689})
 block(-210,14.41,10.41,40.66,19.25,15.19,{a:-.347,n:3,columns:10,style:'works',base:10.19,paint:0xbcb49d})
 block(-220,14.416,-8.461,14.21,18.46,13.21,{a:-.347,n:3,columns:4,base:10.64})
 for(const [x,z,h,a,n] of [[-139,35.33,29.21,-.329,6],[-210,10.41,29.72,-.347,3]]){
  factory.at(x,h,z,a,()=>{
   for(let j=0;j<n;j++){
    const u=11.44*(j-(n-1)/2)
    plain.box(soot,u,.39,0,4.919,.704,3.97)
    for(const s of sides)plain.box(ash,u,.898,s*.975,5.145,.193,2.17,.191*s)
    trim.cyl(wire,u+3.577,.642,-4,.236,.817,8)
    trim.cyl(iron,u+3.577,1.234,-4,.442,.433,8)
   }
  })
 }
 // Laundry, powerhouse and incinerator. The stack is tapered above the
 // structural rings. Keep it smaller in projection than the water tower.
 block(-153,14.614,-42.255,27.49,14.73,10.49,{a:-.268,n:1,style:'works',columns:6,base:11.1,paint:0xc4b297})
 block(-185,12.22,-38,14.25,10.51,6.317,{a:.713,n:1,columns:3,rise:1,base:11.296})
 for(const m of [stone,vista])m.cone(granite,-138,30.9,-45,1.784,.945,39.17,16)
 for(let j=0;j<11;j++)plain.cyl(iron,-138,16.31+3.233*j,-45,1.77-.068*j,.117,16)
 plain.cyl(iron,-138,50.348,-45,1.108,.65,16)
 block(-65.76,12.01,-60.648,24.1,16.12,12.675,{a:-.097,n:3,style:'works',base:9.424,paint:0xddceb1,columns:6})
 for(const s of sides){
  plain.beam(oxidised,[-63,13.19,-52+s*1.07],[-71,20.81,-46+s*1.076],.34,.37)
  trim.beam(iron,[-63,14.31,-52+s*1.07],[-71,21.89,-46+s*1.076],.061,.061)
 }
 // Concrete ring wall below the workshop windows, drains along the water.
 const bench=[[-251,7,20],[-239,11,34],[-193,13.585,39],[-121,13.663,66],[-98,16,71]]
 for(let i=1;i<bench.length;i++){
  const a=bench[i-1],b=bench[i],point=([x,y,z],dy)=>[x,y+dy,z]
  for(const m of [stone,vista])m.beam(granite,point(a,-5.74),point(b,-5.74),1.41,11.63,up)
  plain.beam(lime,a,b,1.53,.262,up)
  rail(a,b,1.176)
 }
}
function dock(){
 const {stone,plain,trim,vista,block,rail}=foot,deck=4.988
 for(const m of [stone,vista])m.prism(granite,dockCorners,4.126,deck)
 for(const [u,v,w,d] of [[110.5,-94.6,93.86,10.83],[75.2,-75,160.23,20.91],[-19.69,-67,21.16,12.26]]){
  const start=u-w*.5,end=u+w*.5
  for(let i=0;i<=Math.floor(w/4.412);i++){
   const x=start+(end-start)*i/Math.floor(w/4.412)
   plain.box(oxidised,x,3.848,v,.677,.686,d+.559)
   for(let j=0;j<3;j++){
    const z=v+(j-1)*d*.45
    plain.cyl(0x4a3f36,x,1.21,z,.305,5.124,7)
    if(j===0)trim.cyl(ink,x,.12,z,.334,1.429,7)
   }
  }
  // Shadow beneath the landing stays visible on the reflection pass.
  vista.box(0x453e38,u,2.05,v,w,4.761,d*.73)
 }
 for(let j=0;j<7;j++){
  const [u,v]=dockCorners[j],[x,z]=dockCorners[j+1]
  plain.beam(soot,[u,4.23,v],[x,4.23,z],.385,.632,up)
  const n=Math.floor(hypot(x-u,z-v)/3.1)
  for(let i=0;i<n;i++){
   const a=u+(x-u)*i/n,b=v+(z-v)*i/n
   plain.box(oxidised,a,2.72,b,.352,5.32,.38)
   if(i%4===0){
    trim.cyl(iron,a,5.253,b+1,.196,.467,8)
    trim.cyl(soot,a,5.48,b+1,.302,.105,8)
    trim.ring(ink,[a,3.241,b-.27],[0,0,1],.491,.139,12,5)
   }
  }
 }
 // Sally port with shallow paired arch openings under the historical paint.
 block(14,5.102,-66.28,32,13.458,8.47,{n:2,columns:8,base:3.7,paint:0xcbbca4})
 block(14,5.01,-76.744,37.27,8.714,4.127,{n:1,columns:9,base:1.4,style:'works',rise:.86,colour:0x62503f})
 const entry=[14,-81.79]
 foot.at(entry[0],5.01,entry[1],PI,()=>{
  stone.box(edge,0,4.354,-.22,7.421,8.841,1.21)
  for(const x of [-1.706,1.706]){
   plain.box(ink,x,1.302,.422,3.046,2.618,.087)
   for(let i=0;i<12;i++){
    const phi=i*PI/12,p=t=>[x+cos(t)*1.526,2.592+sin(t)*.563,.47]
    plain.face(ink,[[x,2.588,.47],p(phi),p(phi+PI/12)])
   }
   trim.box(0x755c46,x,1.079,.483,1.43,2.13,.066)
   trim.box(ash,x,1.612,.529,1.187,.637,.039)
  }
  for(const s of sides)plain.box(lime,s*3.578,1.886,.422,.47,4.14,.686)
  plain.box(lime,0,4.062,.466,7.98,.278,.682)
  plain.box(ash,0,8.757,-.21,7.711,.236,1.429)
 })
 for(let i=0;i<=10;i++){
  const q=-5.83+i*3.76
  plain.box(soot,q,3.82,-82.331,.58,.58,8.136)
  plain.cyl(oxidised,q,1.499,-85.809,.358,4.314,8)
  if(i<10)trim.beam(0x644838,[q,.621,-85.88],[q+3.766,3.679,-85.88],.166,.195)
 }
 // Covered stores at the eastern half of the landing.
 for(const x of [86,88.5,112,113.442,135.7]){
  const z=-77.19-foot.pick()*2.076
  stone.box(0x826341,x,5.633,z,1.316,1.268,1.448)
  for(const s of sides)trim.box(0xaf9262,x+s*.527,5.631,z,.135,1.326,1.516)
  trim.beam(0xa48b64,[x-.526,5.13,z-.773],[x+.52,6.176,z-.773],.12,.092)
 }
 // Building 64 and the fire escapes on the ferry landing.
 block(103.88,5.372,-64.5,66.41,15.78,12.124,{n:3,columns:21,ends:5,base:1.972,paint:0xdfd7c7,door:true})
 block(137,5.396,-59.396,12.773,24.562,12.165,{n:3,columns:4,ends:7,base:2.43,paint:0xd7cbaf,a:.608})
 for(const x of [77,103,129]){
  for(const j of [0,1,2]){
   const y=5.272+j*3.97,s=j%2?1:-1
   plain.box(oil,x+s*2.23,y,-73.3,2.704,.149,2.197)
   rail([x+s*2.23-1.337,y,-74.4],[x+s*2.23+1.337,y,-74.4])
   for(const q of sides){
    const a=[x+s*2.016,y,-73.56+.721*q],b=[x-s*2.016,y+3.97,-73.56+.721*q]
    plain.beam(oil,a,b,.166,.148)
    rail(a,b,.983,oil,1.12)
   }
   for(let j=0;j<17;j++)trim.box(oil,x+s*(2.017-j*.235),y+j*.234,-73.56,.276,.063,1.492)
  }
 }
 const t=[52.181,-83.48]
 plain.box(iron,61.74,17.019,-78.79,25.1,.586,1.648,0,-.452)
 rail([51.37,17.314,-84.65],[72.1,17.314,-74.57])
 for(const s of sides)for(const q of sides){
  const p=k=>[t[0]+s*(2.69-.84*k),4.978+k*12.289,t[1]+q*(2.69-.84*k)]
  for(const m of [plain,vista]){
   m.beam(oil,p(0),p(1),.302,.304)
   m.beam(oil,p(0),p(1).map((v,i)=>i===0?2*t[0]-v:v),.169,.169)
   m.beam(oil,p(0),p(1).map((v,i)=>i===2?2*t[1]-v:v),.169,.169)
  }
 }
 const [x,z]=t
 for(const m of [plain,vista]){
  m.cyl(iron,x,17.28,z,4.436,.487,8)
  m.cyl(lime,x,18.129,z,2.693,1.33,8)
  m.cyl(ink,x,19.461,z,2.639,1.39,8)
  m.cone(0x6a6153,x,20.732,z,3.474,.181,1.344,8)
 }
 for(let i=0;i<16;i++){
  const a=i*tau/16
  if(i%2===0)plain.box(ash,x+sin(a)*2.62,19.446,z+cos(a)*2.62,.136,1.424,.129)
  trim.box(wire,x+sin(a)*4.104,17.858,z+cos(a)*4.104,.062,1.168,.068)
 }
 trim.ring(iron,[x,18.438,z],up,4.125,.07,16,5)
}
function apartments(){
 const {block,stone,plain,vista,trim,rail}=foot
 // The apartments and timber duplexes still flanked the Parade Ground.
 // The NPS removed them the following year.
 const ground=[[129,-39],[186,-39],[225,-27],[244,0],[237,32],[209,69],[134,75],[128,39]]
 for(const m of [stone,vista])m.prism(0xb5a283,ground,12.973,20.191)
 for(const [x,z,a,w] of [[124,57,.183,28],[166,55,-.17,27],[194.3,54,.326,24.8]]){
  block(x,20.512,z,w,13.33,12.868,{a,n:4,columns:8,base:5.92,paint:x===166?0xcabc9d:0xd8c9b0,door:true})
  foot.at(x,20.512,z,a,()=>{
   for(let i=0;i<4;i++){
    const dy=i*3.125
    for(const s of sides){
     plain.box(buff,s*(w*.5-.427),dy+.133,-6.89,3.063,.184,2.881)
     rail([s*w*.5-1.684,dy+.231,-8.331],[s*w*.5+.84,dy+.231,-8.331])
    }
   }
   stone.box(paint,0,13.41,0,4.88,1.317,3.128)
  })
 }
 for(const [x,z,a,w,y] of [[162,-39.77,-.19,12.984,20.342],[184,-36.21,-.203,12.117,20.342],[210,-29.743,-.323,19.56,20.342],[225,7,.761,15.6,20.342]]){
  block(x,y,z,w,10.14,6.668,{a,columns:5,n:2,rise:3.082,timber:true,paint:0xebe7d6,base:17.684,door:true})
  foot.at(x,y,z,a,()=>{
   // The seaward apartments have a concrete half-basement with daylight
   // windows and a porch on posts facing the road.
   if(z< -32){
    for(let i=-2;i<3;i++){
     const u=i*2.25
     plain.box(0x574f44,u,-1.36,-5.252,1.318,1.244,.124)
     trim.box(ash,u,-1.392,-5.372,1.39,.115,.09)
     trim.box(ash,u,-1.399,-5.372,.07,1.362,.09)
     stone.box(0x8c7d69,u-1.021,-4.263,-5.248,.491,8.42,.62)
    }
    stone.box(lime,0,-.084,-5.209,w+.397,.272,.955)
   }
   stone.box(brick,-w*.36,7.712,.5,.89,5.355,.715)
   trim.box(lime,0,2.949,6.229,w-.91,.274,2.628,.17)
   for(const s of sides)plain.box(lime,s*(w*.5-.798),1.497,7.186,.146,2.843,.154)
  })
 }
 // Access road from the dock, switchback to the main gate, garden walk.
 for(const [j,path] of ways.entries())for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],p=(pos,h)=>pos.map((k,n)=>n===1?k+h:k)
  const w=j===2?4.9:4.19
  const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz),s=j===0?-1:1
  const point=t=>[a[0]+dx*t-dz*w*.474*s/len,a[1]+(b[1]-a[1])*t,a[2]+dz*t+dx*w*.474*s/len]
  stone.beam(0xa9a193,p(a,-.232),p(b,-.232),w,.469,up)
  stone.beam(0xa09585,p(a,-6.838),p(b,-6.838),w-.219,13.646,up)
  plain.cyl(0xb6ab95,b[0],b[1]-.327,b[2],w*.514,.612,12)
  plain.beam(ash,point(0),point(1),.362,.573,up)
  if(j===2||i%2)rail(point(0),point(1),1.064,wire,3.24)
 }
}
yard();tank();lightTower();industries();dock();apartments()
for(const [name,kit] of Object.entries({Prison:house,Beacon:markers,Industries:factory,Landing:foot}))kit.save(g,name)
await g.save('alcatraz',{quantizeColor:8})

// Low garden shrubs below the main retaining wall. Sample the same
// simplified triangles on which the masonry sits so the roots stay buried.
function garden(){
 const pick=rand(701126),data=[]
 for(const [a,b,c,d,n,tall] of [
  [-76,45,-24,65,102,.085],[-8,46.3,60,55.2,209,.027],[-31,61,10,89,142,.047],[13,53,105,86,283,.16],
  [94,40,130,47,67,.18],[101,73,217,94,137,.045],[209,41,242,79,94,.073],
  [-188,41,-107,68,81,.016],[-122,22,-95,57,86,.099],
  [-189,-59,-98,-21,61,.018],[-51,-53,61,-21,142,.037],
  [64,-51,126,-29,168,.169],[129,-44,152,30,196,.22],[144,-52,181,-48,79,.19],[164,-32,201,-14,52,.075],[5,-58,56,-43,82,.047]
 ]){
  for(let j=0;j<n;j++){
   const u=a+(c-a)*pick(),v=b+(d-b)*pick(),y=yAt(u,v)
   if(y<3||!Number.isFinite(y))continue
   let ok=true
   banks(u,v,r=>{if(r<3.73)ok=false})
   if(!ok||u> -93&&u<137&&v<46&&v> -25||u>107&&u<212&&v>43&&v<67)continue
   if(u> -188&&u< -94&&Math.abs(v-(u+139)*.34-35)<8.8)continue
   const tree=pick()<tall,h=tree?4.3+pick()*6.128:1.335+pick()*3.088
   const [x,z]=onRock(u,v)
   data.push(x,y-h*(tree?.208:.312),z,h*(tree?.816+pick()*.388:1.257+.59*pick()),h,
    tree?5+Math.floor(pick()*10):Math.floor(pick()*4),.516+.483*pick())
  }
 }
 writeFileSync('build/assets/gardens.bin',new Uint8Array(new Float32Array(data).buffer))
 console.log('garden stems',data.length/7)
}
garden()
