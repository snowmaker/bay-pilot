// A pair of 84-foot ship-assist tugs. Same yard, different stack colours.
// A modest sheer aft, a lifted forefoot and a rope mat on the cutwater.
import {Fitting} from './lib/turning.mjs'
import {up,aft,right,sides,pi,turn,slide,rgb,surface,unit} from './lib/fabrication.mjs'
import {sections,doghouse} from './lib/boats.mjs'
import {windscreen,running,frame,doubleBitt,lifering,patch,bollardFoul,tyre,porthole} from './lib/marine.mjs'
import {coxswain} from './lib/hand.mjs'
import {bake} from './lib/occlude.mjs'
import {gltf} from './lib/model.mjs'
const {sin,cos}=Math,gl=gltf(),fwd=[0,0,-1],left=[-1,0,0]
const iron=0x363432,steel=0x696563,black=0x17191a,rubber=0x202021,tar=0x2c2926,boot=0x753225,white=0xeae1c9,cream=0xc2b49a,
 chrome=0xa3977f,lead=0x484345,oxide=0x704937,rope=0x846744,hemp=0xafa17d,planks=0x7f674e,door=0x563c2e,bronze=0x86714c
const shell=new Fitting('enamel',3.23),cast=new Fitting('iron',2.88),trim=new Fitting('trim',2.11)
const tint=new Fitting('hue',2.83),optics=new Fitting('lens'),glass=new Fitting('glass'),crew=new Fitting('cloth')
const launch=sections([
 [-12.8,.206,3.132],[-12.68,1.084,3.061],[-11.9,2.233,2.872],[-10.71,3.17,2.703],[-8.36,3.919,2.56],
 [-6.14,4.281,2.397],[-3.81,4.367,2.213],[.43,4.392,1.94],[4.9,4.295,1.706],
 [8.91,3.97,1.609],[10.39,3.342,1.619],[11.92,2.161,1.716],[12.61,1.197,1.827],[12.8,.21,1.86]
],{keel:-2.37,fore:1.28,run:-1.35,entry:.292,round:4.15})
const {width,height,tag,at}=launch
launch.shell(shell,{n:58,m:15,cap:lead,coat:0x262629,boot,trim:chrome,hue:0x403c38,rub:black,thick:.14})
for(const s of sides){
 const curve=Array.from({length:57},(_,j)=>-12.786+j*25.572/56)
 const rail=(z,h,zInset)=>at(z,s,1-zInset/width(z),h)
 const coords=(h,inset=0)=>curve.map(z=>rail(z,h,inset))
 shell.pipe(0x49362d,coords(-.553,-.027),.13,6)
 shell.pipe(black,coords(.062,-.093),.143,7)
 tint.pipe(white,coords(.209,.028),.051,6)
 // Raised bulwark along the sides with an open notch at the stern.
 const top=z=>.846-.436*Math.min(1,Math.max(0,(z-6)/4))
 patch(shell,surface(56,1,(i,j)=>{
  const z=curve[i]
  return [rail(z,j?top(z):.036,.114),[z,j],rgb(0x4a3831,j?1:.57)]
 },s>0))
 patch(shell,surface(56,1,(i,j)=>{
  const z=curve[i]
  return [rail(z,j?top(z):.036,.181),[z,j],rgb(lead,j?1:.5)]
 },s<0))
 shell.pipe(0x232022,curve.map(z=>rail(z,top(z),.15)),.094,6)
 for(let z=-11.9;z<12;z+=1.47){
   trim.beam(iron,rail(z,.083,.323),rail(z,top(z),.18),.106,.17)
   if(z> -10&&z<6){
    const a=rail(z,.239,.076)
    trim.box(black,...a,.058,.208,.568,0,s*.036)
   }
 }
 for(let i=0;i<12;i++){
  const z=-10.26+i*1.842,r=.674+.11*Math.sin(i*2.31)**2
  const p=at(z,s,1,-.38-.136*Math.cos(i*1.81));p[0]+=s*.28
  tyre(trim,p,s,r,14)
  for(const d of [-1,1]){
   trim.tube(oxide,rail(z+d*.37,top(z),.16),[p[0],p[1]+r*.624,p[2]+d*.139],.039,5)
   trim.tube(black,rail(z+d*.364,top(z),.163),rail(z+d*.42,.172,.39),.04,5)
  }
 }
 for(const z of [-10.9,-9,6,9.4])doubleBitt(cast,s*(width(z)-.75),height(z)+.01,z,1.481)
 // Bow and stern fairleads cut through the bulwark near the chest.
 for(const z of [-8.6,-4.81,-1,2.79,5.8,9.1]){
  const p=rail(z,.531,.101),u=[0,0,-s],n=[s,0,0]
  cast.box(black,...p,.095,.293,.512)
  frame(trim,p,u,up,n,.571,.311,.119,chrome,.043,.057)
 }
}
// Plaited bow pudding. Full section at the knuckle and a softer return
// behind the shoulder. Each collar lies across all four horizontal hawsers.
const band=t=>[Math.sin(t)*2.716,2.395-.142*(1-cos(t)),-10.819-2.168*cos(t)]
const Q=(t,d,h)=>{
 const [x,y,z]=band(t)
 return [x+sin(t)*d,y+h,z-cos(t)*d]
}
for(let k=0;k<6;k++){
 const points=Array.from({length:29},(_,i)=>Q((i/14-1)*1.167,.033,.327*k-.703))
 cast.pipe(k%2?0x302b24:0x403832,points,.242,8)
}
for(let i=0;i<=54;i++){
 const t=(i/27-1)*1.123
 const color=i%9===2?rubber:i%3===0?0x55493b:0x433f35
 trim.pipe(color,[Q(t,-.094,-.89),Q(t,.192,-.81),Q(t+.027,.291,-.43),Q(t+.012,.268,.029),Q(t-.011,.276,.649),Q(t-.013,.195,1.059),Q(t,-.113,1.098)],.058,5)
}
for(const s of sides){
 cast.cyl(tar,.469*s,3.36,-10.381,.171,1.426,10)
 cast.cyl(chrome,.469*s,4.061,-10.381,.257,.129,12)
 cast.ring(0x5c5045,[.468*s,3.853,-10.378],up,.22,.047,12,5)
}
cast.tube(iron,[-.71,3.83,-10.378],[.71,3.83,-10.378],.089)
cast.box(black,0,3.787,-11.972,1.115,.741,.421)
cast.box(chrome,0,4.133,-11.977,1.253,.123,.558)
cast.axle(iron,[0,3.839,-12.164],right,.124,1.173)
for(let j=0;j<12;j++)trim.ring(rope,[2.5,2.549+.038*j,-7.482],up,.449-.023*j,.038,15,5)
// The lower house ends just abaft the fiddley. Narrow bulwark walks
// lead back to the capstan and towing drum on the open afterdeck.
const plan=(rows,a,b)=>rows.map(([z,r])=>[[z,r,a],[z,r,b]])
const foundation=[[-6.847,1.64],[-6.25,2.39],[-5.55,2.67],[4.79,2.67],[5.083,2.29]]
doghouse(tint,plan(foundation,1.63,4.342),0xffffff,0xd5d5d5,0x8d8d8d,.072)
doghouse(shell,plan(foundation.map(([z,x])=>[z,x+.154]),4.343,4.524),cream,iron,0x685947,.055)
for(const s of sides){
 for(let i=0;i<6;i++)porthole(trim,glass,[2.689*s,3.697,-5.12+1.784*i],[s,0,0],.263)
 // Daylight, chain drain and two wheelhouse doors on each beam.
 for(const z of [-3.94,2.948]){
  const x=2.713*s
  cast.box(cream,x,3.253,z,.113,1.812,.834)
  cast.box(door,x+s*.063,3.258,z,.044,1.681,.756)
  cast.box(black,x+s*.093,3.746,z,.063,.519,.525)
  trim.tube(bronze,[x+s*.14,3.137,z-.243],[x+s*.14,3.137,z-.087],.031)
 }
 for(const y of [2.549,4.219])cast.box(0x46392c,2.706*s,y,-.548,.092,.086,10.18)
 const k=s>0?fwd:aft,n=[s,0,0]
 lifering(trim,[s*2.881,3.311,.511],k,up,n,.47,0xd95122)
 // Inclined ladder, grab rails and deck housings.
 for(const j of sides)trim.tube(cream,[s*3.614,2.02,2.49+j*.394],[s*2.903,5.435,2.49+j*.394],.038)
 for(let i=0;i<9;i++)cast.box(steel,s*(3.57-i*.067),2.213+.277*i,2.49,.294,.066,.84,0,0,s*.039)
}
// Caged bronze lamps under the eaves and aft above the towing drum.
for(const [x,y,z] of [[2.972,4.096,2.122],[-2.972,4.096,2.122],[0,4.122,5.348],[.03,6.896,-3.81]]){
 const a=x>2?1:x< -2?-1:0
 cast.tube(bronze,[x-a*.353,y+.118,z-(a?0:.284)],[x,y+.118,z],.043)
 cast.cyl(bronze,x,y+.107,z,.143,.12,12)
 optics.cyl(0xffbd6f,x,y-.054,z,.09,.207,12)
 trim.ring(bronze,[x,y-.115,z],up,.095,.016,13,5)
 for(const s of sides)trim.tube(bronze,[x+s*.097,y-.145,z],[x+s*.097,y+.086,z],.013,6)
}
// Curved three-light bridge front with blind corner panels behind.
const house=[[-5.53,1.54],[-4.842,2.201],[-4.368,2.241],[-.952,2.241],[-.682,2.037]]
const lid=house.map(([z,w])=>[z+(z< -3?-.178:.17),w+.198])
doghouse(shell,plan(house,4.45,5.724),white,black,planks,.056)
doghouse(shell,plan(house,6.99,7.29),cream,lead,white,.044)
doghouse(shell,plan(lid,7.239,7.407),tar,black,0x58483c,.067)
for(const s of sides){
 cast.box(white,s*2.146,6.29,-4.725,.246,1.581,.262)
 cast.box(white,s*1.501,6.299,-5.409,.173,1.427,.23)
 cast.box(white,s*2.154,6.33,-.823,.241,1.736,.47)
 windscreen(trim,glass,[s*1.863,6.368,-5.22],[s*.727,0,-.686],up,[s*.686,0,-.727],.875,1.221,false,cream)
 for(const z of [-4.087,-2.793,-1.5]){
  const n=[s,0,0],u=[0,0,-s]
  windscreen(trim,glass,[s*2.248,6.369,z],u,up,n,1.151,1.237,false,white)
  cast.box(white,2.197*s,6.33,z-.631,.14,1.507,.147)
 }
 // Walkway and ventilator horns.
 const paths=[[2.887*s,-5.071],[2.924*s,-3.691],[2.93*s,-2.269],[2.93*s,-.909],[2.919*s,.633],[2.895*s,1.676]]
 for(const [i,[x,z]] of paths.entries()){
  trim.tube(cream,[x,4.41,z],[x,5.48,z],.033,6)
  if(i)for(const y of [5.01,5.47])trim.tube(cream,[paths[i-1][0],y,paths[i-1][1]],[x,y,z],.031,6)
 }
 cast.box(white,s*2.774,4.507,-1.537,.63,.222,7.333)
 cast.cyl(cream,1.611*s,5.07,.21,.332,1.346,13)
 cast.axle(cream,[s*1.784,5.694,.21],right,.373,.93,15)
 cast.axle(black,[s*2.263,5.694,.21],right,.297,.038,15)
 cast.box(tar,s*2.27,7.629,-2.525,.569,.503,1.43)
 running(cast,optics,[s*2.424,7.71,-3.193],s>0?0x0eab58:0xff2810,.174)
 for(let j=0;j<2;j++){
  const z=4.552-j*1.272
  cast.cyl(cream,s*2.397,5.442,z,.071,1.845,9)
  if(j)cast.tube(cream,[s*2.395,6.318,z],[s*2.395,6.318,4.552],.054,6)
 }
}
for(let i=-1;i<=1;i++){
 windscreen(trim,glass,[i*1.015,6.369,-5.554],left,up,fwd,.913,1.233,i!==0,white)
 for(const s of sides)cast.box(white,i*1.012+s*.509,6.357,-5.483,.138,1.474,.14)
}
for(let i=-1;i<=1;i++)windscreen(trim,glass,[i*1.293,6.369,-.697],right,up,aft,1.18,1.21,false)
cast.box(0x42362d,0,4.99,-4.783,3.314,1.02,.981)
cast.axle(lead,[0,5.528,-4.391],aft,.092,.497,14)
cast.axle(bronze,[0,5.528,-4.146],aft,.109,.107,14)
cast.ring(door,[0,5.528,-4.149],aft,.352,.032,25)
for(let j=0;j<6;j++)cast.tube(bronze,[0,5.528,-4.149],[.421*cos(j*turn/6),5.528+.421*sin(j*turn/6),-4.149],.026)
cast.cyl(black,-1.256,5.697,-4.636,.283,.541,12)
cast.cyl(bronze,-1.256,6.058,-4.636,.319,.186,12)
cast.box(cream,0,7.54,-4.44,1.154,.277,.722)
cast.cyl(lead,.794,7.714,-4.54,.152,.69,9)
cast.axle(black,[.797,8.071,-4.544],aft,.366,.468,16)
optics.axle(0xc8bb98,[.797,8.071,-4.804],aft,.277,.075,16)
// One tapered funnel, shield band and exhaust pipe. A higher mast carries
// a pair of clear towing lights and aerials on a short yardarm.
cast.cone(black,0,5.28,1.904,1.513,1.338,1.76,21)
tint.cone(0xf2f2f2,0,7.051,1.904,1.3,1.205,3.289,23)
cast.cone(white,0,7.941,1.904,1.286,1.251,.46,25)
cast.cyl(black,0,9.114,1.904,1.233,1.111,24)
cast.cyl(lead,0,9.706,1.904,1.36,.171,27)
cast.cyl(black,0,9.906,1.904,.808,.336,23)
cast.cyl(iron,0,10.11,1.904,.518,.183,22)
cast.cyl(0x090908,0,10.205,1.904,.463,.01,18)
for(const s of sides){
 for(let j=0;j<11;j++)cast.box(tar,s*1.354,6.018+.13*j,1.904,.184,.051,.48)
 cast.cyl(cream,s*1.482,7.512,3.24,.102,5.853,9)
 cast.pipe(black,[[s*1.49,4.664,2.28],[s*1.49,4.855,2.697],[s*1.48,5.456,3.21],[s*1.48,6.19,3.231]],.243,7)
 trim.tube(black,[s*1.482,10.21,3.239],[0,12.419,-2.053],.011,5)
 trim.tube(black,[0,13.281,-2.051],[s*2.249,7.317,-4.168],.013,5)
}
cast.cyl(white,0,10.167,-2.026,.108,5.884,11)
cast.cyl(black,0,13.069,-2.026,.085,1.055,9)
cast.cyl(black,0,14.731,-2.026,.033,2.251,7)
cast.axle(white,[0,10.121,-2.026],right,.077,4.453,9)
for(const s of sides)trim.tube(white,[s*1.692,10.099,-2.026],[0,9.288,-2.026],.044,6)
for(const y of [11.496,12.841]){
 trim.axle(black,[0,y,-2.144],aft,.064,.672,8)
 running(cast,optics,[0,y+.209,-2.421],0xffe1b4,.153)
}
cast.axle(cream,[-.389,8.139,-3.055],aft,.164,1.16,11)
cast.axle(black,[-.389,8.139,-3.65],aft,.114,.075,12)
// Tow drum, dual gypsies, warp wound in helical layers.
cast.box(lead,0,1.942,6.777,4.12,.532,2.873)
cast.axle(iron,[0,3.104,6.803],right,.843,2.583,18)
for(let i=0;i<23;i++)trim.ring(i%3?0x806e59:0xb3a082,[-1.063+i*.097,3.104,6.803],right,.871,.054,18,6)
for(const s of sides){
 cast.axle(black,[s*1.183,3.104,6.803],right,1.127,.168,22)
 cast.box(iron,1.436*s,2.51,6.813,.312,1.401,1.72)
 cast.axle(oxide,[s*1.659,3.107,6.803],right,.521,.741,18)
 cast.axle(tar,[s*2.052,3.107,6.803],right,.646,.159,19)
 cast.tube(cream,[s*1.23,1.657,9.621],[s*1.18,2.759,9.685],.17,9)
}
cast.tube(iron,[-1.381,2.587,9.685],[1.381,2.587,9.685],.19,12)
cast.axle(iron,[0,2.204,10.928],up,.361,1.033,12)
cast.axle(chrome,[0,2.792,10.928],up,.522,.168,12)
cast.tube(cream,[0,1.967,12.292],[0,5.344,12.71],.04,7)
running(cast,optics,[0,4.837,12.644],0xffdfa1,.153)
for(const [pose,yaw,angle,pos] of [['steer',-.656,pi,[0,4.554,-3.684]],['watch',.264,1.957,[3.254,2.324,-4.591]],['watch',-.316,-2.714,[-2.712,1.709,7.763]]]){
 const man=await coxswain(yaw,.718,{pose,hat:pose==='steer'?white:black,jacket:pos[0]<0?0x993f21:0x152339})
 crew.place(pos,[cos(angle),0,-sin(angle)],up,[sin(angle),0,cos(angle)],k=>patch(k,
  {position:man.positions,normal:man.normals,color:man.colors,uv:new Array(man.count*2).fill(0),index:man.indices}))
}
bake([shell,cast,trim,tint,crew],[shell,cast,trim,tint,crew],{n:25,r:1.842,bias:.006,trim:.016,slope:1.27})
for(const [name,m] of Object.entries({Sheer:shell,Outfit:cast,Details:trim,Stripe:tint,Windows:glass,Bulbs:optics,Deckhands:crew})){
 if(m!==shell&&m!==cast&&m!==tint)gl.part(name,{position:m.positions,index:m.indices,normal:m.normals,color:m.colors},m.name)
 else gl.part(name,m)
 console.log(name,Math.round(m.indices.length/3))
}
await gl.save('tugs')
