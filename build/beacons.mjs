// Steel lighted bell buoy. The lantern has a metal guard around a clear
// ribbed lens; the four swinging strikers hit the inside of the bronze lip.
import {Fitting} from './lib/turning.mjs'
import {patch} from './lib/marine.mjs'
import {turn,up,aft,right,unit,sides,slide,rgb,surface} from './lib/fabrication.mjs'
import {gltf} from './lib/model.mjs'
import {bake} from './lib/occlude.mjs'
const {cos,sin}=Math,out=gltf()
const coat=[0xd1341a,0x0e8057,0xf0a516,0xe7dfc9]
const rust=0x5c3424,bronze=0x826639,oxide=0x3c3830
const polar=(r,y,t)=>[r*sin(t),y,r*cos(t)]
const raised=(p,y)=>slide(p,up,y)
function revolve(k,c,profile,n=24){
 k.place([0,0,0],right,[0,0,-1],up,o=>o.turn(c,profile,{segments:n}))
}
// Coded from top to bottom into the bottom strip of the label map.
// At the waterline the dried band gives way to kelp and barnacles.
function float(k,c,near){
 const profile=[[1.293,-.742],[1.37,-.631],[1.37,-.192],[1.37,-.03],[1.37,.095],[1.37,.221],[1.37,.248],[1.37,.454],[1.37,.623],[1.345,.659]]
 patch(k,surface(near?36:16,profile.length-1,(i,j)=>{
   const [r,y]=profile[j],u=i/(near?36:16)
   const v=(711+(.659-y)*207)/1024
   return [polar(r,y,u*turn),[u,v],rgb(c).lerp(rgb(0xffffff),Math.max(0,Math.min(1,(.277-y)*7.367)))]
 },true))
}
function bell(k){
 const c=0x846437
 revolve(k,c,[[.001,1.61],[.117,1.62],[.186,1.56],[.218,1.481],[.255,1.337],[.291,1.205],[.349,1.148],[.38,1.098],[.378,1.087],[.403,1.062],[.367,1.061],[.324,1.097],[.303,1.162],[.208,1.309],[.155,1.466],[.077,1.482],[.001,1.475]].reverse(),32)
 k.ring(0xcc9656,[0,1.093,0],up,.381,.012,36,5)
 k.ring(0xa47a49,[0,1.533,0],up,.204,.01,34,5)
 k.axle(oxide,[0,1.893,0],up,.065,1.29,12)
 for(const y of [1.686,1.782,2.276,2.435])k.axle(0x554631,[0,y,0],up,.098,.065,8)
 for(let i=0;i<4;i++){
  const a=turn*i/4
  k.beam(oxide,polar(.509,1.119,a),polar(.208,2.259,a),.035,.057,right)
  k.tube(bronze,polar(.371,1.167,a),polar(.582,1.167,a),.047,8)
  k.beam(0x483c2f,polar(.137,2.259,a),polar(.275,2.259,a),.056,.069)
 }
}
function lateral(prefix,c,red){
 const body=new Fitting('paint',1.53),wet=new Fitting('tide'),trim=new Fitting('detail',1.285),base=rgb(c,.74)
 const n=24
 float(wet,c,true)
 body.axle(c,[0,.642,0],up,1.336,.057,n)
 body.ring(base,[0,.659,0],up,1.337,.038,n,6)
 for(let i=0;i<4;i++){
  const a=turn*(i+.5)/4,dir=[cos(a),0,-sin(a)]
  const p=polar(.953,.683,a),q=polar(.937,2.629,a)
  body.beam(c,p,q,.093,.099,dir)
  body.beam(c,p,polar(.937,2.629,a+turn/4),.063,.07,dir)
  body.beam(base,polar(.953,.683,a+turn/4),q,.052,.052,dir)
  body.beam(base,q,polar(.937,2.629,a+turn/4),.088,.101,dir)
  trim.ring(base,polar(1.179,.746,a),dir,.084,.039,12,6)
  trim.beam(c,polar(.851,.735,a),polar(1.235,.69,a),.074,.169,dir)
  for(const u of [-1,1]){
   trim.axle(rust,polar(1.111,.735,a+.073*u),up,.036,.038,6)
  }
  trim.beam(base,q,polar(.056,2.615,a),.071,.034,dir)
  trim.tube(c,p,polar(.951,.921,a),.091,10)
  trim.beam(c,polar(.924,2.683,a),polar(.911,3.885,a),.056,.061,dir)
 }
 bell(trim)
 body.axle(base,[0,2.589,0],up,.334,.089,10)
 for(const y of [2.666,3.952])body.axle(c,[0,y,0],up,.929,.069,n)
 body.cone(c,0,4.099,0,.788,red?.343:.763,.267,16)
 body.axle(base,[0,4.195,0],up,.452,.09,16)
 trim.ring(0x533125,[0,4.245,0],up,.39,.012,24,5)
 body.axle(0xe9e2bf,[0,4.523,0],up,.207,.536,16)
 for(let j=0;j<10;j++){
  trim.ring(j%2===0?0xc09c72:0x6a522e,[0,4.297+j*.055,0],up,.207,.009,20,4)
 }
 body.axle(c,[0,4.827,0],up,.275,.105,14)
 trim.cone(base,0,4.93,0,.262,.166,.11,16)
 trim.axle(0x483427,[0,5.01,0],up,.047,.11,8)
 for(let i=0;i<6;i++){
  const a=turn*i/6
  trim.tube(oxide,polar(.377,4.193,a),polar(.424,4.969,a),.012,5)
  trim.tube(base,polar(.424,4.969,a),polar(.073,5.104,a),.015,5)
 }
 trim.ring(oxide,[0,4.961,0],up,.426,.018,18,5)
 // A sequence of narrow steel rungs, two lifting eyes and a battery hatch.
 for(const s of sides)trim.tube(c,[s*.172,.707,-.737],[s*.172,2.641,-.737],.019)
 for(let j=0;j<7;j++)trim.tube(base,[-.18,.839+.258*j,-.739],[.18,.839+.258*j,-.739],.017)
 trim.axle(base,[0,.688,.884],up,.306,.04,20)
 trim.axle(c,[0,.728,.884],up,.26,.055,16)
 for(let j=0;j<10;j++){
  const a=turn*j/10
  trim.cyl(oxide,.252*sin(a),.763,.884+.252*cos(a),.014,.038,6)
 }
 for(const k of [body,trim])k.planar()
 bake([body,trim],[body,trim],{n:24,r:.481,bias:.0015,trim:.008,slope:1.28})
 out.part(prefix,body)
 out.part(prefix+'Boot',wet)
 out.part(prefix+'Bell',trim)
 // Decals and numbers get their own geometry so that they can be
 // assigned from the chart. Meshopt keeps a single copy of the rest.
}
lateral('Starboard',coat[0],true)
lateral('Port',coat[1],false)
function face(k,n,r0,r1,y0,y1){
 for(let i=0;i<n;i++){
  const p=i*turn/n,a=p-turn/(2*n),b=p+turn/(2*n)
  k.face(0xffffff,[polar(r0,y0,a),polar(r0,y0,b),polar(r1,y1,b),polar(r1,y1,a)],false,[.862,.87,1,1],[[.006,.99],[.994,.99],[.994,.008],[.006,.008]])
 }
}
for(const [name,r0,r1,y0,y1] of [['Number',.924,.911,2.686,3.944],['Hold',.971,.884,2.31,3.491],['Warning',.815,.79,.991,2.011]]){
 const k=new Fitting('label')
 face(k,4,r0,r1,y0,y1)
 out.part(name,k)
}
function yellow(){
 const k=new Fitting('paint',1.55),boot=new Fitting('tide'),c=coat[2],d=rgb(c,.75)
 float(boot,c,true)
 k.axle(c,[0,.645,0],up,1.358,.071,24)
 k.ring(d,[0,.658,0],up,1.346,.042,24,5)
 for(let i=0;i<4;i++){
  const a=(i+.5)*turn/4
  k.beam(c,polar(1.02,.655,a),polar(.961,2.327,a),.083,.105)
  k.beam(d,polar(.993,.715,a),polar(.961,2.31,a+turn*.25),.066)
  k.ring(oxide,polar(1.151,.745,a),[cos(a),0,-sin(a)],.062,.026,10,5)
 }
 k.axle(d,[0,2.281,0],up,.992,.086,14)
 k.axle(c,[0,3.506,0],up,.923,.08,14)
 k.cone(c,0,3.756,0,.68,.163,.521,16)
 k.axle(0x3c3527,[0,5.96,0],up,.041,4.41,8)
 k.sphere(0xb98737,[0,8.168,0],.067)
 k.axle(0xb6ad8b,[0,4.109,0],up,.154,.348,10)
 k.axle(c,[0,4.332,0],up,.186,.113,10)
 bake([k],[k],{n:20,r:.571})
 out.part('Station',k);out.part('StationBoot',boot)
}
function hazard(){
 const k=new Fitting('paint',1.45),c=0xe6581d
 k.cone(0x252726,0,-.035,0,.948,.926,1.077,16)
 k.cone(0xe3e1d1,0,.66,0,.911,.827,.654,16)
 for(const y of [.869,2.131])k.axle(c,[0,y,0],up,y>2?.793:.844,.231,16)
 k.cone(0xd5d7cc,0,2.354,0,.765,.619,.236,14)
 k.axle(0x867360,[0,2.457,0],up,.591,.095,12)
 k.ring(c,[0,2.579,0],aft,.133,.05,12,6)
 for(let i=0;i<4;i++){
  const a=(i+.5)*turn/4
  k.tube(0xdfdbce,polar(.814,.967,a),polar(.789,2.091,a),.026,7)
 }
 out.part('Shoal',k)
}
yellow();hazard()
await out.save('beacons')
