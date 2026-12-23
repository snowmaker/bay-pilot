// Angel Island in the first years of the state park. Re-use the actual
// coast mesh to seat the works and the stands of oak on the short slopes.
import {writeFileSync} from 'node:fs'
import {masonry,lime,edge,plinth,slate,iron,ash,soot,brick} from './shore/masonry.mjs'
import {gltf} from './lib/model.mjs'
import {sides,up} from './lib/fabrication.mjs'
import {topography} from './lib/heights.mjs'
import {inCamp,blunt,stuart,knox,parade,sheds,quarters,landing,woodland,northStation} from '../src/angel-spec.js'
import {shore,edgeDistance} from '../src/chart.js'
import {rand} from '../src/kit.js'

const ground=await topography(-5460,-5900,-2780,-3090)
const {min,max,sin,cos,atan2,abs,PI,hypot,ceil}=Math,tau=PI*2
const doc=gltf(),lights=masonry(1915),east=masonry(1909),west=masonry(1863),station=masonry(1910)
const ochre=0xc5a97c,coral=0xa94d36,oxblood=0x804231,drift=0x97866c,wall=0xdaceba,olive=0x62645a,tar=0x3b332d
const avoid=[]
function plot(x,z,w,d,a=0,margin=4.5){
 avoid.push({x,z,w:w/2+margin,d:d/2+margin,c:cos(a),s:sin(a)})
}
function free(x,z){
 for(const p of avoid){
  const dx=x-p.x,dz=z-p.z
  if(abs(dx*p.c-dz*p.s)<p.w&&abs(dx*p.s+dz*p.c)<p.d)return false
 }
 return true
}
// A light roof and its eaves, with true hips at each end.
function hip(g,x,y,z,w,d,h,paint){
 const a=w/2,b=d/2,l=max(0,(w-d)*.5),ridge=s=>[x+l*s,y+h,z]
 const edge=(s,t)=>[x+s*a,y,z+t*b]
 const m=g.roof
 for(const t of sides){
  if(l>0)m.face(paint,[edge(-1,t),edge(1,t),ridge(1),ridge(-1)],t<0,[.81,.81,1,1])
  else m.face(paint,[edge(-1,t),edge(1,t),ridge(1)],t<0)
  m.face(paint,[edge(t,-1),edge(t,1),ridge(t)],t>0)
  for(const s of sides)g.plain.beam(oxblood,edge(s,t),ridge(s),.136,.125)
 }
 if(l)g.plain.box(paint,x,y+h,z,l*2+.25,.21,.222)
 g.plain.box(0xe4d9bc,x,y-.06,z,w,.185,d)
}
function smallHouse(g,x,y,z,w,d,a,n=1,red=false){
 const h=n*3.44+.35,rise=(.139+.088*g.pick())*d
 const tint=g.pick()>.53?0xe5decc:0xd2c9ac
 const material=red?coral:g.pick()>.52?0x625f58:0x755e4a
 plot(x,z,w,d,a,6)
 g.block(x,y,z,w,d,h,{a,n,paint:tint,columns:max(3,Math.round(w/3.13)),timber:true,base:6.28,door:true})
 g.at(x,y,z,a,()=>{
  hip(g,0,h+.475,0,w+1.67,d+1.39,rise,material)
  g.vista.box(material,0,h+.569+rise*.153,0,w+.47,rise*.66,d+.533)
  const z0=d*.5+1.25,to=d*.5+2.766
  g.stone.box(plinth,0,-.406,z0,w-.961,1.1,2.527)
  g.roof.box(material,0,2.997,z0,w-.39,.181,2.97,.142)
  const cols=ceil(w/3.4)
  for(let j=0;j<=cols;j++){
   const u=(w-1.21)*(j/cols-.5)
   g.plain.box(lime,u,1.531,to-.48,.146,2.881,.154)
   if(j<cols)for(const yy of [.443,1.098])g.trim.box(edge,u+(w-1.21)/cols*.5,yy,to-.46,w/cols,.085,.123)
  }
  g.stone.box(brick,w*.342,h+rise-1.22,0,.693,3.981,1.065)
  g.plain.box(iron,w*.342,h+rise+.86,0,.881,.209,1.193)
 })
}
function watch(){
 const {stone,vista,plain,trim,boards,rail,at}=lights
 const [x,y,z]=blunt
 // The 1961 watch room is a small glazed room on a braced platform,
 // with a service ladder, a separate fog signal and keeper housing.
 plot(x,z,52,62,.06,5.76)
 at(x,y,z,-.841,()=>{
  for(const s of sides)for(const t of sides){
   const foot=(i,k,h)=>[i*2.828,h,k*2.923]
   for(const m of [plain,vista]){
    m.beam(olive,foot(s,t,-13.869),foot(s,t,0),.351,.342)
    m.beam(olive,foot(s,t,-5.91),foot(-s,t,-.211),.219,.232)
    m.beam(olive,foot(s,t,-5.904),foot(s,-t,-.217),.239,.242)
   }
  }
  for(const m of [vista,plain]){
   m.box(olive,0,-.245,0,8.81,.494,9.618)
   m.box(edge,0,.554,0,5.681,1.129,6.411)
   m.box(0x303e41,0,1.89,0,5.73,1.568,6.485)
   m.box(lime,0,2.784,0,5.876,.212,6.592)
  }
  for(const s of sides){
   rail([s*4.224,.05,-4.713],[s*4.224,.05,4.713],1.062,edge,1.24)
   rail([-4.24,.05,s*4.633],[4.226,.05,s*4.633],1.062,edge,1.21)
   for(let i=-3;i<=3;i++){
    plain.box(lime,s*2.866,1.874,i*1.051,.134,1.776,.091)
    plain.box(lime,i*.936,1.874,s*3.231,.087,1.771,.121)
   }
  }
  for(let j=0;j<=6;j++)plain.box(0xc1ad90,-3.421+j*1.131,-.562,0,.201,.525,9.814)
  hip(lights,0,2.973,0,7.32,7.21,1.378,coral)
  vista.box(coral,0,3.334,0,7.223,.914,7.233)
  plain.cyl(iron,1.46,4.099,.316,.106,2.11,8)
  // Turn up the spur to the landing. Stop where the walk meets the hill.
  for(const a of [-.622,.622]){
   trim.beam(lime,[a,-.053,4.772],[a,-2.644,8.762],.143,.152)
   trim.beam(edge,[a,.997,4.772],[a,-1.638,8.762],.085,.091)
   for(let j=0;j<5;j++)trim.box(edge,a,.448-.651*j,4.791+j*.997,.085,1.143,.09)
  }
  for(let j=0;j<13;j++)plain.box(drift,0,-.16-.202*j,4.968+j*.318,1.281,.142,.326)
  for(const s of sides)for(const t of sides){
   stone.box(plinth,s*2.828,-6.31,t*2.923,.689,4.207,.718)
   trim.box(iron,s*2.828,-4.187,t*2.923,.765,.194,.755)
  }
 })
 const bx=x+10.783,bz=z+8.327
 for(const m of [stone,vista]){
  m.box(0x827e73,bx,4.86,bz,7.703,10.591,6.429)
  m.box(lime,bx,11.793,bz,7.239,3.422,5.791)
  m.box(olive,bx,13.56,bz,7.627,.33,6.31)
  m.cyl(iron,bx,14.632,bz,.79,1.983,10)
  m.cyl(0xdcdac3,bx,15.991,bz,.439,.762,12)
  m.cone(0x61493f,bx,16.558,bz,.683,.233,.416,10)
 }
 for(let j=0;j<4;j++){
  stone.box(0x867a66,bx+3.866,5.19,bz-3.013+j*2.02,.414,9.911,.414)
  plain.box(0x877865,bx-3.61+j*2.42,5.218,bz-3.11,.441,9.81,.353)
 }
 stone.box(0xbab39e,bx,9.949,bz,8.582,.619,7.413)
 rail([bx-4.116,10.246,bz-3.601],[bx+4.143,10.246,bz-3.601],.997,iron,1.45)
 for(const a of [-2.24,2.24]){
  plain.box(iron,bx+a,12.02,bz-2.923,1.53,1.273,.163)
  for(let j=0;j<6;j++)trim.box(0x706456,bx+a,11.501+j*.209,bz-3.06,1.462,.114,.129,.326)
 }
 for(const t of sides)trim.beam(edge,[bx-3.91,6.87,bz+3.641*t],[bx-3.89,9.71,bz+3.63*t],.079,.079)
 trim.box(iron,bx+3.64,11.314,bz, .094,2.523,1.526)
 for(const s of sides)trim.tube(iron,[bx+1.7,14.26,bz+s],[bx+3.874,14.26,bz+s],.32,8)
 // Cottages sit above the sand saddle toward the west end of the trail.
 for(let i=0;i<4;i++){
  const px=-3161-22.843*i,pz=-5521+4.027*i
  smallHouse(lights,px,ground(px,pz)+1.32,pz,15.344,8.88,.142,1,true)
 }
 for(const [u,h,v] of [stuart,knox]){
  plot(u,v,16,19)
  for(const m of [stone,vista]){
   m.cyl(0xb5af9c,u,h-6.45,v,4.617,13.531,8)
   m.cyl(lime,u,h+.54,v,4.834,.638,8)
   m.box(lime,u,h+1.742,v,3.891,1.891,3.712)
   m.cyl(iron,u,h+3.52,v,.707,1.754,8)
   m.cyl(0xe9dfcb,u,h+4.661,v,.462,.614,8)
  }
  plain.cyl(slate,u,h+5.054,v,.652,.178,8)
  for(const s of sides)trim.box(olive,u+1.21*s,h+1.902,v+1.875,.716,.591,.096)
 }
 // Riser to the keepers, then the long spur from the concrete landing.
 let previous,post
 for(let j=0;j<=13;j++){
  const u=-3044-j*17,v=-5612+j*7.83+.00114*j**3,y=ground(u,v)
  if(previous){
   plain.beam(drift,previous,[u,y+.068,v],3.21,.223,up)
   for(const s of sides)trim.beam(olive,[previous[0],previous[1]+.663,previous[2]+s*1.562],[u,y+.724,v+s*1.562],.085,.101)
  }
  previous=[u,y+.068,v]
  if(j%2)continue
  plain.cyl(iron,u,y+3.496,v+1.464,.162,7.93,7)
  trim.box(iron,u,y+6.92,v+1.464,.136,.141,1.46)
  const top=[u,y+6.964,v+1.464]
  if(post)for(const a of sides){
   const coord=t=>[post[0]+t*(top[0]-post[0]),post[1]+t*(top[1]-post[1])-4.31*t*(1-t),post[2]+t*(top[2]-post[2])+a*.576]
   for(let i=0;i<5;i++)trim.beam(soot,coord(i/5),coord((i+1)/5),.043,.034)
  }
  post=top
 }
}
function post(){
 const {stone,plain,trim,vista,block,at}=east
 // Upper brickwork, the long two-storey dormitory facing the quay and two
 // mess wings. Open verandas and square piers divide the dormitory bays.
 const put=(u,v,y,w,d,h,n,cols,paint=wall,extra={})=>{
  const [x,z]=inCamp(parade,u,v)
  plot(x,z,w,d,parade.a)
  block(x,y,z,w,d,h,{paint,a:parade.a,base:9.43,n,columns:cols,door:true,...extra})
  return [x,z]
 }
 const [x,z]=put(0,0,parade.y,125.84,20.156,9.17,2,35,0xddd3bd)
 at(x,parade.y,z,parade.a,()=>{
  for(const m of [stone,vista]){
   m.box(drift,0,-.725,-11.33,127.45,1.92,4.883)
   m.box(0xbbaf96,0,4.434,-11.33,126.146,.416,3.663)
   m.box(0xded3b5,0,8.946,-11.33,126.646,.641,4.31)
  }
  for(const y of [.886,5.195]){
   plain.box(0xa19888,0,y,-12.891,125.146,.148,.314)
   for(let i=-106;i<=106;i++)trim.box(ash,i*.584,y-.392,-12.913,.077,.742,.093)
  }
  for(let i=0;i<=35;i++){
   const u=(i-17.5)*3.558
   plain.box(0xc9c1ad,u,4.257,-13.097,.537,9.185,.526)
   plain.box(0xe2dbc4,u,8.329,-13.097,.888,.433,.713)
   trim.box(ash,u,.57,-13.106,.645,.522,.641)
  }
  for(let i=0;i<11;i++){
   const u=(i-5)*11.61
   stone.box(0xb8a891,u,9.797,3.761,.91,2.841,1.75)
   plain.box(0x8a7461,u,11.178,3.761,1.191,.407,1.991)
  }
  for(const s of sides){
   hip(east,s*59.65,10.13,0,15.608,24.133,2.891,coral)
   stone.box(0xcabda6,s*59.65,4.623,0,14.517,9.927,23.077)
   for(let i=-1;i<=1;i++)for(const y of [2.174,6.414]){
    plain.box(0x383c3e,s*59.65+i*3.096,y,-11.593,1.57,2.416,.152)
    plain.box(0x414844,s*66.95,y,i*5.796,.266,2.516,2.12)
   }
  }
 })
 for(const [u,v,w,d,h] of [[39,61,82.69,20.71,8.046],[5,64,17.43,35.914,8.92]]){
  const [x,z]=put(u,v,25.01,w,d,h,2,Math.ceil(w/3.941),0xe7d9c2)
  at(x,25.01+h,z,parade.a,()=>hip(east,0,.525,0,w+1.52,d+1.64,4.1,coral))
 }
 for(const u of [-96,-76]){
  const [x,z]=inCamp(parade,u,40.02)
  smallHouse(east,x,21.153,z,17.766,12.537,parade.a,2,true)
 }
 // Lower warehouses, utility plant and the square brick flue.
 for(const [u,v,w,a] of [[-18,-42,66,.422],[42,-90,35.71,.713],[-64,-50,23.576,.406]]){
  const y=v< -66?6.834:11.037
  put(u,v,y,w,14.682,5.719,1,Math.ceil(w/4.018),0xc2b69d,{style:'works',rise:1.87+a,colour:slate,base:7.57})
 }
 at(parade.x,0,parade.z,parade.a,()=>{
  for(const m of [stone,vista]){
   m.box(0x805442,8,16.132,-53.276,3.617,17.775,3.617)
   m.box(0x755345,8,26.177,-53.276,3.04,5.614,3.04)
  }
  plain.box(0x644739,8,29.221,-53.276,3.288,.526,3.288)
  for(const [i,c] of [[0,3.716],[1,3.716],[2,3.716],[3,3.16],[4,3.16]]){
   trim.box(0x43382f,8,18.28+i*2.288,-53.276,c,.165,c)
  }
  for(let j=0;j<8;j++)stone.box(0x80614b,8,26.153+.342*j,-53.276,3.079,.347,3.079)
  stone.box(0x908472,0,12.138,-6,145,7.924,21.66)
  stone.box(0xb0a592,-5,8.715,-40,142.547,4.551,44)
  stone.box(drift,42,4.717,-91,46.414,3.829,28.381)
 })
 for(const [x,z] of [[-4267,-5485],[-4239,-5494],[-4212,-5503],[-4187,-5511],[-3905,-5457],[-3880,-5468]]){
  smallHouse(east,x,ground(x,z)+1.104,z,15.102,10.519,.418,1,true)
 }
}
// Coastal edge at the parade ground. The end apron follows the shoreline.
// The old pile docks have rough sleepers and iron straps under the fenders.
function quay(g,x,y,z,a,w,d,n=7,apron=false){
 plot(x,z,w,d,a,6)
 g.at(x,y,z,a,()=>{
  const {plain,trim,stone,vista}=g
  for(const m of [stone,vista]){
   m.box(apron?0xb8ac91:0x92836a,0,-.327,0,w,.657,d)
   if(apron)m.box(0x8a806c,0,-2.711,0,w-.5,4.429,d-.32)
   else if(m===vista)m.box(0x645545,0,-2.461,0,w*.94,4.41,d*.75)
  }
  const count=ceil(w/n)
  for(let j=0;j<=count;j++){
   const u=(j/count-.5)*(w-.532)
   plain.box(tar,u,-.699,0,.525,.453,d+.09)
   for(const s of sides){
    plain.cyl(0x51473b,u,-2.342,s*(d*.5-.387),.278,6.278,7)
    if(!apron&&j<count)trim.beam(0x584939,[u,-1.176,s*(d*.5-.361)],[u+w/count,-3.775,s*(d*.5-.361)],.183,.196)
   }
   if(!(j%3)){
    trim.cyl(0x302e2a,u,.33,-d*.356,.283,.53,8)
    trim.cyl(iron,u,.624,-d*.356,.402,.145,8)
   }
  }
  if(apron){
   for(const f of [.67,2.94])plain.box(tar,0,-f,-d*.5-.058,w,.496,.487)
   for(let j=0;j<=count*2;j++){
    const u=(j/count*.5-.5)*(w-.471)
    plain.cyl(0x584a38,u,-2.517,-d*.5-.317,.396,6.571,9)
    trim.cyl(0x33322e,u,-.777,-d*.5-.317,.411,.203,9)
    if(j%2===1)continue
    plain.box(0x322f28,u,-1.994,-d*.5-.78,.634,4.491,.495)
    trim.box(iron,u,-.51,-d*.5-.78,.702,.256,.516)
   }
  }
  for(const s of sides)plain.box(0x716253,0,-.458,s*d*.5,w,.591,.242)
 })
}
function dwellings(){
 // Camp Reynolds and the officers' residences above the old military wharf.
 for(const [x,y,z,w,d,a] of sheds)smallHouse(west,x,y,z,w,d,a,2)
 for(let k=0;k<7;k++){
  const z=-3792+20.18*k,x=-3963+1.894*k,y=ground(x,z)+.953
  smallHouse(west,x,y,z,14.381,9.791,-1.69,1)
 }
 for(const [x,z,w,h,a] of [[-4031,-3740,23.141,9.312,.1],[-3983,-3654,15.61,8.32,1.271],[-4016,-3713,12.55,9.61,.118]]){
  smallHouse(west,x,ground(x,z)+.618,z,w,h,a)
 }
 quay(west,-3997,4.58,-3622,-1.529,69.317,7.86,4.21)
 // The hospital, detention barracks and bungalows east of the north point.
 for(const [x,y,z,w,d,a] of quarters)smallHouse(station,x,y,z,w,d,a)
 for(const [u,v,w,d] of [[-37,-6,73,19],[47,1,60.18,17]]){
  const [x,z]=inCamp(northStation,u,v)
  station.block(x,36.72,z,w,d,7.267,{a:northStation.a,paint:0xdcd5bf,timber:true,columns:Math.ceil(w/3.542),n:2,base:8.201,rise:3.332,colour:slate})
 }
 for(const [x,z,w,d,a,n] of [[-4952,-5394,25,9.99,-.277,1],[-4705,-5395,20.127,13.92,.981,2],[-4910,-5163,41.115,11.034,.627,2],[-4744,-4416,19,11.116,-.145,1],[-4606,-4294,26.441,14,.317,2]]){
  const y=ground(x,z)
  if(y>4)smallHouse(station,x,y+1.95,z,w,d,a,n)
 }
 // Ayala Cove. Clear the historic head of the cove except for a modest
 // excursion landing. There was no large modern marina in this channel.
 quay(station,landing[0],landing[1],landing[2]+22.64,-1.469,58.119,7.79,4.456)
 quay(station,-4856,3.826,-4416,.049,76.826,13.87,5.697)
 quay(east,-4040,4.52,-5743,.028,88.762,39.121,6.13,true)
 // Ramp to the store and a short working wall along the rock ledge.
 const start=[-4047,4.481,-5730],stop=[-4047.77,6.547,-5712]
 east.stone.beam(0xc7b89f,start,stop,10.742,.644,up)
 for(const s of sides){
  const x=s*5.583
  east.stone.beam(drift,[start[0]+x,4.763,start[2]],[stop[0]+x,6.768,stop[2]],.426,.915,up)
  east.rail([start[0]+x,5.241,start[2]],[stop[0]+x,7.179,stop[2]],.864,iron)
 }
 east.stone.beam(0xaca18f,[-4088,4.961,-5709],[-4054,5.717,-5712],1.322,3.692,up)
}
watch();post();dwellings()
function groves(){
 const rand1=rand(122470),stems=[],scree=[]
 const emit=(x,y,z,w,h,id,tone)=>stems.push(x,y,z,w,h,id,tone)
 const clusters=[]
 const cover=(x,y,z)=>{
  const north=sin(.0152*x-.004*z)*.46+cos(.0261*z+.0131*x)*.27+sin(.0429*z-.028*x)*.16
  // The south slope is dry. Favour drainages and north facing banks.
  const coomb=(ground(x+36,z)+ground(x-36,z)+ground(x,z+36)+ground(x,z-36)-4*y)*.043
  const cool=(ground(x+24,z)-ground(x-24,z))*.025
  return north+coomb+cool+(-x-3890)*.00051
 }
 for(let j=0;j<4730;j++){
  const x=-5280+2270*rand1(),z=-5764+2420*rand1(),y=ground(x,z)
  if(y<5.56||y>229||x> -3106||!free(x,z)||!woodland(x,z))continue
  const w=cover(x,y,z)
  if(w<.468&&rand1()>.047)continue
  const size=14+57*rand1(),n=4+Math.floor(13*rand1()),rate=rand1()
  clusters.push([x,z,size,n,rate])
 }
 // Denser windbreaks above the barracks, behind the dwellings and in
 // the basalt hollows. Leave the old parade grounds open.
 for(const [x,z,n,d] of [[-4011,-5452,43,220],[-4061,-3910,38,144],[-4675,-5254,57,207],[-4840,-4510,26,96],[-3540,-3968,32,233],[-3639,-5140,24,210]]){
  for(let i=0;i<n;i++)clusters.push([x+d*(rand1()-.5)*1.89,z+d*(rand1()-.5)*1.21,27,16,.842])
 }
 for(const [x0,z0,size,n,rate] of clusters){
  for(let i=0;i<n;i++){
   const theta=tau*rand1(),dist=Math.sqrt(rand1())*size
   const x=x0+cos(theta)*dist,z=z0+sin(theta)*dist*.68,y=ground(x,z)
   if(y<4||y>235||!free(x,z)||!woodland(x,z)||x> -3144&&z< -5405)continue
   const h=(4.9+9.72*rate)*(.702+.773*rand1())
   const w=h*(.864+.563*rand1())
   const tint=.374+.606*rand1()
   emit(x,y-h*.181,z,w,h,4+Math.floor(12*rand1()),tint)
   if(i%4===3)emit(x+1,y-h*.127,z+1,4.6+rand1()*4.29,h*.473,Math.floor(rand1()*4),tint*.882)
  }
 }
 for(let j=0;j<3400;j++){
  const x=-5280+2270*rand1(),z=-5764+2420*rand1(),y=ground(x,z)
  if(y<3.42||!free(x,z)||!woodland(x,z))continue
  if(y>25&&rand1()<.76)continue
  const h=2+.259*Math.sqrt(max(0,45-y))+rand1()*3.29
  emit(x,y-.235*h,z,2.21*h,h,Math.floor(rand1()*4),rand1()*.548+.531)
 }
 const add=(id,x,y,z,w,h,d,tilt,angle,roll,tone)=>scree.push(id,x,y,z,w,h,d,tilt,angle,roll,tone)
 const polygon=shore.angel
 for(let j=0;j<polygon.length;j++){
  const [x,z]=polygon[j],[u,v]=polygon[(j+1)%polygon.length],len=hypot(u-x,v-z)
  const du=(u-x)/len,dv=(v-z)/len
  const sign=edgeDistance(polygon,(x+u)/2-dv*19,(z+v)/2+du*19)>0?1:-1
  const dx=-dv*sign,dz=du*sign
  const a=atan2(-dx,-dz)
  for(let t=0;t<len;t+=10.115+19.141*rand1()){
   const p=x+t*du,q=z+t*dv
   const elevation=ground(p+dx*23,q+dz*23)
   if(elevation<3.22||!free(p,q)||p> -3085&&q< -5601)continue
   if(rand1()>.64&&p< -3250)continue
   const w=8+9*rand1(),h=.28*w+rand1()*3
   add(0,p+dx*2,.53,q+dz*2,w,h,w*.698,.39*rand1(),a+.674*rand1(),rand1()-.5,.787+rand1()*.42)
   if(elevation<9||rand1()>.53)continue
   const length=14.3+rand1()*18.8,vertical=min(24,elevation*(.88+.457*rand1()))
   add(3,p+dx*8,vertical*.184,q+dz*8,length,vertical,length*.639,.232+rand1()*.229,a+rand1()*.43-.193,rand1()*.93-.47,.842+rand1()*.447)
  }
 }
 // Lay short courses along the exposed seaward faces. Stop them below
 // the signal house and avoid spires on the grass above the cliff.
 for(const [x,y,z,bearing] of [[...blunt,2.21],[...stuart,.36],[...knox,.93]]){
  const dx=sin(bearing),dz=cos(bearing)
  for(let k=0;k<3;k++)for(let j=-17;j<=17;j++){
   const u=2.48*j+rand1()*1.52,v=3.94+k*6.83+rand1()*4.38
   const rx=x+u*dz+v*dx,rz=z-u*dx+v*dz
   const e=ground(rx,rz)
   if(e<-.4||e>y*.813||hypot(rx-blunt[0]-10.783,rz-blunt[2]-8.327)<6.88)continue
   const h=2.671+rand1()*3.713,w=6.532+7.48*rand1()
   const pitch=rand1()*.22-.413,angle=bearing+rand1()*.368-.197
   const tall=rand1()>.56
   add(tall?0:1,rx,e-h*(tall?.372:.391),rz,w,h,w*.749,pitch,angle,rand1()*.564-.242,.573+rand1()*.287)
  }
 }
 // The watch room stands over the outer end of a much larger spur.
 for(const [x,y,z,w,h,d] of [[-3020,3.3,-5656,12,10.47,12],[-3030,4.491,-5655,15,14.671,13],
  [-3037,2.512,-5661,24,12.59,17],[-3011,2.05,-5645,13,7.44,11]]){
  add(1,x,y-.965,z,w*.874,h*.771,d,.257,2.386,.106,.704)
 }
 writeFileSync('build/assets/copse.bin',new Uint8Array(new Float32Array(stems).buffer))
 writeFileSync('build/assets/shinglebank.bin',new Uint8Array(new Float32Array(scree).buffer))
 console.log(stems.length/7,'oak and brush',scree.length/11,'outcrops')
}
groves()
for(const [name,g] of Object.entries({Blunt:lights,Fort:east,Reynolds:west,Cove:station}))g.save(doc,name)
await doc.save('angel',{quantizeColor:8})
