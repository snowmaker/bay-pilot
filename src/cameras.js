import {onRock} from './rock-spec.js'
import {quayPt} from './navy-spec.js'
import {landfall,waterfront} from './seventh.js'
import {chartPosition,localPosition} from './crossings.js'
import {point,sample,mix,clamp,DEG} from './sim.js'
import {V} from './kit.js'
import {eye,aim} from './wing.js'

function pierCamera(key,p,l){
 const project=([x,y,z])=>{
  const [a,,b]=waterfront(key).at(x,y,z)
  const local=localPosition(5,a,b)
  return [local.x,y,local.z]
 }
 return {level:5,time:289,passage:'cranes',pos:project(p),look:project(l)}
}
function crossShot(name,pos,look,fov,source=2,level=5){
 const project=([x,y,z])=>{
  const bay=chartPosition(source,x,z),v=localPosition(level,bay.x,bay.z)
  return [v.x,y,v.z]
 }
 return {name,level,time:4.27,pos:project(pos),look:project(look),fov}
}
function navalShot(name,pos,look,fov,level=5){
 const project=([x,y,z])=>{
  const bay=quayPt(x,z),v=localPosition(level,bay.x,bay.z)
  return [v.x,y,v.z]
 }
 return {name,pos:project(pos),look:project(look),level,fov,time:4.27}
}
function rockShot(name,pos,look,fov){
 const project=([u,y,v])=>{
  const [x,z]=onRock(u,v)
  return [x,y,z]
 }
 return {name,level:1,time:36,pos:project(pos),look:project(look),fov}
}
export const presets=[
 {name:'bridge',mode:'bridge',still:true},
 {name:'chase',mode:'chase',still:true},
 {name:'firstorder',mode:'bridge',level:1,passage:'gate',time:4.28},
 {name:'midships',mode:'bridge',level:1,passage:'gate',time:10.05},
 {name:'steady',mode:'chase',level:1,passage:'gate',time:11.6},
 {name:'buoys',mode:'bridge',level:1,passage:'gate',time:17.95},
 {name:'firstturn',mode:'bridge',level:1,passage:'gate',time:97.94},
 {name:'pencil',mode:'bridge',level:1,passage:'gate',time:129,chart:true},
 navalShot('barracks',[376,58,270],[208,8,331],36),
 navalShot('causeway',[1547,106,1356],[1211,12,889],34),
 navalShot('schools',[213,319,-806],[559,0,448],37),
 navalShot('finger',[1442,91,-248],[1060,9,152],34),
 navalShot('breakwater',[703,16,-255],[850,8,-82],38),
 {name:'pierheads',mode:'chase',level:2,passage:'fog',time:145.72},
 {name:'radarfix',mode:'bridge',level:2,passage:'fog',time:134.38},
 navalShot('crescent',[1283,50,1046],[1283,11,902],33),
 navalShot('hangars',[1581,70,263],[1271,7,485],38),
 navalShot('clerestory',[1272,7,910],[1283,12,891],55),
 navalShot('palace',[1177,14,346],[1252,16,403],34),
 navalShot('field',[1473,287,1227],[931,6,595],47),
 {name:'helm',level:1,local:true,pos:[11.383,28.796,59.974],look:[10.904,28.27,58.714],fov:51},
 {name:'engine',level:1,local:true,pos:[11.29,28.762,59.636],look:[11.847,28.397,58.69],fov:36},
 {name:'profile',level:1,local:true,pos:[10.27,29.17,57.89],look:[9.45,28.86,58.46],fov:39},
 {name:'watch',level:1,local:true,pos:[11.29,29.12,58.91],look:[9.57,28.74,58.44],fov:43},
 {name:'trailer',level:1,local:true,pos:[148,32,163],look:[0,15,24],fov:46},
 {name:'crissy',level:1,pos:[683,39,-1619],look:[1937,17,-1490],fov:33},
 {name:'command',level:1,pos:[1080,216,-1894],look:[2246,30,-1663],fov:38},
 {name:'westfield',level:1,pos:[1479,62,-913],look:[1751,11,-736],fov:29},
 {name:'runway',level:1,pos:[1883,124,-2057],look:[1934,5,-1360],fov:34},
 {name:'ways',level:1,pos:[1411,18,-796],look:[1661,9,-774],fov:24},
 {name:'doyle',level:1,pos:[1596,65,-1540],look:[2155,32,-1243],fov:34},
 {name:'rotunda',level:1,pos:[1862,86,-2636],look:[2180,24,-2409],fov:29},
 {name:'fort',level:1,pos:[846,41,360],look:[892,60,0]},
 {name:'seawall',level:1,pos:[914,10,184],look:[1026,16,16],fov:24},
 {name:'eastfort',level:1,pos:[1006,9,-287],look:[1041,23,-7],fov:24},
 {name:'sallyport',level:1,pos:[1081,7,-79],look:[1053,12,-26],fov:29},
 {name:'bastion',level:1,pos:[923,9,-112],look:[1040,14,-16],fov:24},
 {name:'parade',level:1,pos:[1083,49,-76],look:[1041,9,-4],fov:48},
 {name:'keepers',level:1,pos:[1182,22,-181],look:[1082,15,-25],fov:30},
 {name:'casemate',level:1,pos:[1039,7.28,-13],look:[1035,14,7],fov:54},
 {name:'fore',level:1,local:true,pos:[50,7,-134],look:[-1,4,-95],fov:37},
 {name:'lashings',level:1,local:true,pos:[9.43,20.26,54.6],look:[-3.28,14.23,45.3],fov:48},
 {name:'forecastle',level:1,local:true,pos:[19.5,25.4,-115.1],look:[-.42,14.65,-93],fov:44},
 {name:'boatdeck',level:3,local:true,pos:[48,23,40],look:[0,24,73],fov:47},
 {name:'casing',level:1,local:true,pos:[-37,25,122],look:[0,23,78],fov:42},
 {name:'davit',level:1,local:true,pos:[35,22,68],look:[10,22.1,77],fov:32},
 {name:'quarterdeck',level:1,local:true,pos:[-13,20,119],look:[0,14,99],fov:44},
 {name:'bowlook',level:1,time:7.9,passage:'gate',local:true,pos:[32,32,-120],look:[2,0,-91],fov:39},
 {name:'counter',level:1,time:7.9,passage:'gate',local:true,pos:[21,32,162],look:[-8,0,109],fov:58},
 {name:'overwake',level:1,time:7.9,passage:'gate',local:true,pos:[-183,357,162],look:[0,5,50],fov:46},
 {name:'sternwash',level:1,time:7.9,passage:'gate',local:true,pos:[-132,166,498],look:[0,16,42],fov:45},
 {name:'cutwater',level:1,local:true,pos:[39,6,-154],look:[-1,13,-98],fov:35},
 {name:'stern',level:1,local:true,pos:[18,16,160],look:[0,17,98]},
 {name:'carnelian',level:1,pos:[3050,91,-5920],look:[3761,157,-6169],fov:21},
 {name:'derrick',level:1,pos:[3183,109,-6237],look:[3498,106,-6287],fov:29},
 {name:'eastfront',level:1,pos:[3159,154,-7881],look:[2997,17,-6838],fov:46},
 {name:'sheds',level:1,pos:[2491,18,-7106],look:[2795,8,-6877],fov:36},
 {name:'slips',level:1,pos:[3215,82,-7072],look:[3650,32,-7087],fov:43},
 {name:'southramp',level:1,pos:[3654,255,-7436],look:[4415,19,-7099],fov:49},
 {name:'ferry',level:1,pos:[3332,29,-7446],look:[3555,30,-7116],fov:25},
 {name:'northpoint',level:1,pos:[1549,183,-6060],look:[2189,15,-6412],fov:48},
 {name:'market',level:1,pos:[3341,18,-8047],look:[3670,92,-6271],fov:20},
 {name:'telegraphhill',level:1,pos:[1771,39,-6791],look:[2660,93,-6083],fov:24},
 {name:'skyline',level:1,pos:[2130,157,-7412],look:[3567,127,-6250],fov:42},
 {name:'embarcadero',level:1,pos:[2960,75,-7570],look:[3505,94,-7040],fov:36},
 {name:'glide',level:1,time:72.25,passage:'gate',local:true,pos:[-169,24,196],look:[27,42,0],fov:44},
 {name:'angel',level:1,pos:[-1922,31,-4816],look:[-3535,105,-4347],fov:39},
 {name:'rostrum',level:1,pos:[-4032,38,-6130],look:[-4051,26,-5542],fov:28},
 {name:'bluntlight',level:1,pos:[-2843,18,-5886],look:[-3152,31,-5574],fov:31},
 {name:'campwest',level:1,pos:[-3855,74,-3163],look:[-4072,29,-3786],fov:29},
 {name:'knoxdeep',level:1,pos:[-3152,57,-3441],look:[-3650,42,-3740],fov:29},
 {name:'northridge',level:1,pos:[-5270,158,-6076],look:[-4753,40,-5291],fov:32},
 {name:'fisherman',level:1,pos:[-5718,95,-4374],look:[-4698,40,-4344],fov:32},
 {name:'watchroom',level:1,pos:[-2950,16,-5710],look:[-3030,13,-5645],fov:28},
 {name:'eastgarrison',level:1,pos:[-4068,32,-5779],look:[-4065,23,-5581],fov:29},
 {name:'highport',level:1,time:69.9,passage:'gate',local:true,pos:[-193,76,173],look:[34,46,-10],fov:41},
 {name:'waterline',level:1,time:74.23,passage:'gate',local:true,pos:[75,11,173],look:[0,41,0],fov:48},
 {name:'cityfront',level:1,time:209,passage:'gate',local:true,pos:[-117,46,128],look:[80,25,0],fov:46},
 {name:'marin',level:1,pos:[-321,170,373],look:[-621,55,-10],fov:49},
 rockShot('landing64',[158,26,-259],[59,27,-48],34),
 rockShot('wardens',[237,48,-117],[84,43,8],29),
 rockShot('prison',[214,17,316],[14,29,25],31),
 rockShot('tank',[-174,48,-129],[-67,41,-7],29),
 rockShot('cellblock',[54,58,159],[27,45,14],31),
 rockShot('boiler',[-355,38,120],[-137,27,0],30),
 rockShot('broadside',[-183,57,-403],[5,28,-19],35),
 rockShot('dockgate',[39,10,-132],[20,12,-72],34),
 {name:'rock',level:1,pos:[373,112,-4587],look:[-204,36,-4941],fov:32},
 {name:'boarding',mode:'bridge',level:0,time:1.83},
 {name:'tender',level:0,time:3.21,local:true,pos:[28.24,3.84,-15.685],look:[19.664,2.437,-.034],fov:32},
 {name:'climb',mode:'bridge',level:0,time:9.55,grab:6.8},
 {name:'reach',mode:'bridge',level:0,time:13.484,grab:6.8},
 {name:'aboard',mode:'bridge',level:0,time:18.1,grab:6.8},
 {name:'ladder',mode:'bridge',level:0,time:6.6},
 {name:'launch',level:0,time:6.6,local:true,pos:[32,3,-27],look:[17,4,-5],fov:42},
 {name:'estuary',mode:'bridge',level:4,time:48,passage:'tugs'},
 {name:'escort',level:4,time:76,passage:'tugs',local:true,pos:[113,47,175],look:[-18,19,-21],fov:52},
 {name:'sable',level:4,time:67,passage:'tugs',local:true,pos:[63,7.52,-88],look:[23,5.2,-63],fov:36},
 {name:'juneau',level:4,time:83,passage:'tugs',local:true,pos:[54,11,109],look:[24,4.81,86],fov:39},
 {name:'towline',level:4,time:154,passage:'tugs',local:true,pos:[35,7.12,-103],look:[32,5.05,-74],fov:43},
 {name:'press',level:4,time:234,passage:'tugs',local:true,pos:[26,5.362,-89],look:[15.57,6.24,-74],fov:46},
 {name:'check',level:4,time:121,passage:'tugs',local:true,pos:[40,22,117],look:[26,3,82],fov:46},
 {name:'trailers',level:4,time:114,passage:'tugs',pos:[172,13,-286],look:[249,6,-233],fov:54},
 {name:'apron',level:4,time:83,passage:'tugs',pos:[47,32,538],look:[-144,12,427],fov:39},
 {name:'fenders',level:4,time:216,passage:'tugs',pos:[62,13,-174],look:[137,12,-16],fov:45},
 {name:'basin',mode:'chase',level:4,time:145,passage:'tugs'},
 {name:'quay',level:4,time:145,passage:'tugs',pos:[-92,97,-213],look:[23,34,16],fov:51},
 {name:'pivot',level:4,time:190,passage:'tugs',pos:[-50,284,61],look:[0,2,0],fov:54},
 {name:'fog',level:2,passage:'fog',mode:'bridge',time:19},
 crossShot('warren',[944,58,68],[768,62,-4],52),
 crossShot('trussrun',[880,115,-327],[1478,53,34],40),
 crossShot('eastspan',[-386,61,486],[36,59,0],39),
 crossShot('skyway',[-456,154,136],[3,62,-14],45),
 crossShot('incline',[1345,65,297],[764,48,5],37),
 crossShot('eyebars',[291,104,38],[233,93,0],58),
 crossShot('bents',[3,9,126],[211,52,0],44),
 crossShot('transom',[-182,5,78],[-214,27,0],47),
 crossShot('september',[-2627.14,490.21,-138.87],[-1767.88,242.26,-37.92],21.469,5,3),
 crossShot('fleetpier',[-1410,19,-341],[-1237,7,-137],38,5),
 crossShot('quarters',[-1434,48,144],[-1312,28,165],42,5),
 crossShot('tenderbase',[-1105,22,-441],[-1164,5,-321],39,5),
 crossShot('isle',[-1803,157,-375],[-1251,14,-98],38,5),
 crossShot('goat',[-911,9.8,-578],[-928,24,-370],29,5),
 crossShot('comet',[-788,57,-478],[-937,19,-354],33,5),
 crossShot('signal',[-957,21,-436],[-927,19,-387],39,5),
 crossShot('lens',[-926.51,27.461,-362.318],[-917.38,26.48,-372.93],43,5),
 crossShot('porch',[-938,37.8,-343],[-940,40.87,-305],32,5),
 crossShot('westportal',[-743,73,5],[-829,67,0],42,5),
 crossShot('eastportal',[-1078,68,-6],[-992,66,0],36,5),
 crossShot('underpass',[-1045,55.12,7.9],[-984,54.93,2],46,5),
 crossShot('viaduct',[-1104,86,-212],[-996,62,16],41,5),
 crossShot('tunnel',[-822,67.5,-4],[-987,66,3],49,5),
 crossShot('cut',[-616,139,106],[-860,65,3],42,5),
 crossShot('switchback',[-1475,32,-177],[-1281,45,0],46,5),
 crossShot('trespass',[-1135,352,-510],[-1002,54,6],56,5),
 crossShot('westspan',[-292,35,545],[163,68,0],38,5),
 crossShot('gallery',[311,162,14],[374,142,-6],46,5),
 crossShot('moran',[561,20,77],[781,47,0],44,5),
 crossShot('chairs',[3.03,80.12,13.2],[4.45,80.78,10.08],39,5),
 crossShot('w5',[247,11,195],[380,73,-4],43,5),
 crossShot('windbrace',[-91,37,1],[59,84,0],51,5),
 crossShot('doublebridge',[-493,248,-634],[598,71,12],48,5,3),
 crossShot('rincon',[1292,61,278],[2077,68,-47],34,5),
 crossShot('shoe',[331,7,59],[360,25,0],49,5),
 crossShot('barge',[315,10,645],[203,48,12],41,2,3),
 {name:'channelspan',level:2,passage:'fog',time:70.227,pos:[-178,9,143],look:[-39,31,14],fov:49},
 {name:'cantilever',level:2,time:19,pos:[-371,101,476],look:[26,61,-16],fov:50},
 {name:'plotter',local:true,level:2,time:36.81,passage:'fog',pos:[10.667,28.946,59.933],look:[10.136,28.57,59.052],fov:42},
 {name:'bank',mode:'chase',level:2,passage:'fog',time:48},
 {name:'greenlight',mode:'bridge',level:2,passage:'fog',time:60.5},
 {name:'horns',mode:'chase',level:2,passage:'fog',time:71.25},
 {name:'fleet',level:3,mode:'bridge',passage:'patrol',time:116.4},
 {name:'bell',level:1,time:21,pos:[215.06,2.4,1068.4],look:[214.6,2.32,1058],fov:39},
 {name:'hold',level:3,time:120,passage:'patrol',pos:[-48,3.72,-134],look:[-54,4,-146],fov:43},
 {name:'patrol',level:3,time:116.245,passage:'patrol',pos:[-95.5,2.29,-91.2],look:[-104,2.43,-79],fov:35},
 {name:'coxswain',level:3,time:116.245,passage:'patrol',pos:[-91.7,6.834,-80.39],look:[-104,2.157,-79],fov:43},
 {name:'sloop',level:3,time:116.25,passage:'patrol',pos:[-168,7,-220],look:[-146,7.553,-229],fov:44},
 {name:'regatta',level:3,time:116.25,passage:'patrol',pos:[148,8,-20],look:[169,7.51,-38],fov:39},
 {name:'winch',level:3,time:116.25,passage:'patrol',pos:[-153.71,4.15,-235.23],look:[-146,1.65,-231.63],fov:38},
 {name:'can',level:3,time:83.8,passage:'patrol',pos:[-113,2.62,293],look:[-110,2.61,284],fov:44},
 {name:'flypast',level:3,mode:'chase',passage:'patrol',time:116.7},
 {name:'diamond',level:3,passage:'patrol',time:116.7,pos:[90,185,-401],look:[17,113,-334],fov:35},
 {name:'wingman',level:3,passage:'patrol',time:116.4,pos:[26,124,-335],look:[-9,113,-321],fov:33},
 {name:'break',level:3,passage:'patrol',time:81.5,pos:[0,52,85],look:[0,124,-89],fov:38},
 {name:'lineabreast',level:3,passage:'patrol',time:116.4,pos:[9,103,-284],look:[-11,111,-319],fov:38},
 {name:'cranes',level:5,mode:'bridge'},
 {name:'lift',level:5,mode:'chase'},
 {name:'outrigger',level:5,local:true,pos:[177,28,-148],look:[6,33,-17],fov:37},
 {name:'outerturn',level:5,time:238,passage:'cranes',mode:'chase'},
 {name:'channel',level:5,time:140,passage:'cranes',mode:'bridge'},
 {name:'seventh',...pierCamera('Seventh',[-327,83,874],[42,19,391]),fov:41},
 {name:'mole',...pierCamera('Delivery',[-502,390,799],[149,11,431]),moored:true,fov:47},
 {name:'outerharbor',...pierCamera('Army',[-255,29,1115],[130,17,583]),fov:35},
 {name:'landfall',level:5,time:295,passage:'cranes',moored:true,local:true,pos:[-168,54,103],look:[3,36,0],fov:47},
 {name:'newpier',level:5,time:295,passage:'cranes',moored:true,local:true,pos:[25.7,9,161],look:[-21.4,27,-6],fov:39},
 {name:'oakland',level:5,time:294,passage:'cranes',local:true,pos:[-204,48,150],look:[18,37,-35],fov:45},
 {name:'craneline',level:5,time:113,passage:'cranes',local:true,pos:[169,35,-136],look:[-13,36,6],fov:46},
 {name:'grillage',level:5,time:167,passage:'cranes',local:true,pos:[12.38,14,24],look:[6,13.53,38.8],fov:42},
 {name:'saddle',level:5,time:76,passage:'cranes',local:true,pos:[-16.8,64.93,-47.1],look:[-12.19,66.3,-60],fov:43},
 {name:'headgear',level:5,time:121,passage:'cranes',local:true,pos:[33.39,51.27,-18],look:[.8,44,35],fov:38},
 {name:'hoist',level:5,time:42,passage:'cranes',local:true,pos:[-116,41,-127],look:[13.75,39,-26],fov:45},
 {name:'crossing',level:5,time:73.1,passage:'cranes',pos:[228,27,265],look:[9,43,122],fov:41},
]
export function view(camera,pos,look,fov=58,minimumAspect=1.755){
 const angle=2*Math.atan(Math.tan(.5*fov*DEG)*Math.max(1,minimumAspect/camera.aspect))/DEG
 if(Math.abs(camera.fov-angle)>.001){camera.fov=angle;camera.updateProjectionMatrix()}
 camera.up.set(0,1,0)
 camera.position.copy(pos)
 camera.lookAt(look)
 camera.updateMatrixWorld(true)
}
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export function displayState(game){
 const {s,mode,age,elapsed}=game
 if(mode==='title'||mode==='logbook'){
   const t=elapsed
   return {...s,x:106+3.4*Math.sin(t*.125),z:407-13*Math.sin(t*.125),yaw:8*DEG}
 }
 if(s.level===5&&game.preset?.moored)return {...s,...landfall(1)}
 if(mode==='replay'){
  const t=Math.min(s.t,Math.max(0,s.t-3.2)+age*.48)
  return sample(s,t)
 }
 if(s.level===5&&(mode==='arrival'||mode==='result')){
   if(mode==='arrival'&&age<2.3)return sample(s,s.t-8.1+age*1.042)
   // Pick up on the arriving ship just along the visible Seventh Street quay.
   const u=mode==='result'?1:ease((age-2.3)/4.7)
   return {...s,...landfall(u)}
 }
 if(mode==='arrival'&&s.level===1){
  // Start just before midships reaches the span, even on a quick run.
  const start=Math.max(0,s.t-7.2)
  return sample(s,mix(start,s.t,age/7))
 }
 return s
}
export function direct(game,camera,world,shown){
 const {s,mode,age,preset,cam,elapsed}=game
 // The roving camera can pass 10 cm off the shell. Restore the
 // longer depth range immediately when we cut to the bridge.
 const near=s.level===0?.034:.22
 if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
 camera.userData.helm=false
 camera.userData.focus=0
 const local=v=>world.ship.root.localToWorld(V(...v))
 function follow(f,y,b){
  const p=point(shown,f,b);return V(p.x,y,p.z)
 }
 if(preset){
  const vector=v=>preset.local?local(v):V(...v)
  return view(camera,vector(preset.pos),vector(preset.look),preset.fov)
 }
 if(s.level===0){
  const [p,l,f]=world.launch.pose(s,s.t)
  camera.userData.focus=p.distanceTo(l)
  return view(camera,world.ship.root.localToWorld(p),world.ship.root.localToWorld(l),f,1.53)
 }
 if(mode==='title'||mode==='logbook'){
  return view(camera,V(-82,71+2*Math.sin(elapsed*.133),642),V(57,43,360),43)
 }
 if(mode==='aboard'){
  const u=ease(age/3.24)
  camera.userData.helm=true
  return view(camera,local([eye[0]-1.97*(1-u),eye[1]+.052*Math.sin(age*8.7)*(1-u),eye[2]+1.9*(1-u)]),local(aim),58)
 }
 if(s.level===4){
  if(mode==='brief')return view(camera,V(32,136,-224),V(73,17,20),47)
  if(mode==='arrival'||mode==='result')return view(camera,V(-53,56+ease(age/7)*29,-171),V(101,35,6),53)
  if(cam==='chase'&&mode!=='crash'&&mode!=='replay'){
   const k=ease((465-shown.z)/356)
   return view(camera,follow(-223+46*k,85+172*k,-30*(1-k)),follow(43-26*k,10*(1-k),0),58-4*k,1.29)
  }
 }
 if(mode==='brief'){
  return view(camera,follow(-220,73,-108),follow(16,33,-51),46)
 }
 if(mode==='replay'||mode==='crash'){
  const {f=88,side=1}=s.impact||{}
  if(s.impact?.crane)return view(camera,follow(f-14,62.1,-54),follow(f,61.9,-10),42)
  return view(camera,follow(f-92,62,side*115),follow(f*.76,8,side*8),51)
 }
 if(s.level===5&&(mode==='arrival'||mode==='result')){
  if(!shown.docked)return view(camera,follow(-119,32+age*3,-183),follow(41,37,27),46)
  const u=mode==='result'?1:ease((age-2.3)/4.7)
  return view(camera,follow(-159+u*65,22+u*32,-148-u*33),follow(0,39,3),47)
 }
 if(s.level===1&&(mode==='arrival'||mode==='result')){
  const t=mode==='result'?1:ease(age/7)
  return view(camera,follow(-165+t*80,41+t*16,-150),follow(4,29,68),45)
 }
 if(s.level===2&&(mode==='arrival'||mode==='result')){
  const u=ease(age/7)
  return view(camera,follow(195-122*u,31+42*u,-151),follow(-24,20,0),49)
 }
 if(mode==='arrival'||mode==='result'){
  const u=ease(age/7)
  return view(camera,follow(-146+u*128,53+u*18,-218),follow(19,36,-4),47)
 }
 if(cam==='chase'&&s.level===5)return view(camera,follow(-241,74,-59),follow(8,32,0),55)
 if(cam==='chase'&&s.level===3)return view(camera,follow(-256,77,-76),follow(17,22,0),58)
 if(cam==='chase'&&s.level===2)return view(camera,follow(-184,52,-25),follow(22,19,0),61)
 if(cam==='chase')return view(camera,follow(-214,81,-43),follow(37,8,0),58)
 camera.userData.helm=true
 return view(camera,local(eye),local(s.level===5?[12.018,10.36,-102]:aim),58)
}
