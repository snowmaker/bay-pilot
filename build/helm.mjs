// Pacific Lark's open-air manoeuvring station. Milled and spun components
// share a register with the interactive bearings and engraved scale artwork.
import {gltf} from './lib/model.mjs'
import {Fitting} from './lib/turning.mjs'
import {sides,pi,turn,right,up,aft,rgb,V,slide,T} from './lib/fabrication.mjs'
import {rand} from '../src/kit.js'
import {bake} from './lib/occlude.mjs'
import {posts,wingDeck as deck} from '../src/helm-layout.js'
const out=gltf(),rng=rand(58165)
const brass=0xf9cb79,edge=0xffdf98,bronze=0xb68951,copper=0xc37942,brown=0x71462a,aged=0xcd9855,
 nickel=0xd6c9a7,black=0x211c16,iron=0x272824,navy=0x202929,beige=0xdbd1b3,cream=0xf3e9cc,
 dark=0x733821,mahogany=0xb97649,honey=0xbd773e,pale=0xbfa276,pitch=0x3f2f21
const root=[0,0,0],fore=[0,0,-1]
function tools(name){
 return {
  label:name,wood:new Fitting('varnish',.84),metal:new Fitting('brass',.316),paint:new Fitting('paint',.61)
 }
}
const rail=tools('Coaming'),base=tools('Pedestal'),wheel=tools('Wheel'),engine=tools('Dial'),lever=tools('Lever'),angle=tools('Repeater'),compass=tools('Gimbal')
function parts(t){return [t.metal,t.wood,t.paint].filter(x=>x.count)}
const hinge=(kit,p,a,fn)=>kit.place(p,[Math.cos(a),Math.sin(a),0],fore,[-Math.sin(a),Math.cos(a),0],fn)
const stand=(kit,p,fn)=>kit.place(p,right,fore,up,fn)
function radial(r,a,z=0){return [-r*Math.sin(a),r*Math.cos(a),z]}
function slotted(k,p,r=.005,d=.0028,c=nickel){
 const [x,y,z]=p
 k.axle(c,p,aft,r,d,10)
 k.box(black,x,y,z+d*.49,r*1.547,r*.275,d*.16,0,0,rng()*pi)
}
// Eight stopped scarf joints, two bolted courses and turned spokes.
for(let j=0;j<8;j++){
 const a=turn*j/8
 const shade=.915+.176*rng()
 const begin=a-pi/8,options={from:begin+.001,arc:pi/4-.002,segments:13,base:[rng(),rng()]}
 wheel.wood.turn(rgb(mahogany,shade),[
   [.351,-.032],[.355,-.04],[.362,-.043],[.409,-.043],[.42,-.037],[.426,-.025],[.426,.023],[.42,.035],[.411,.041],
   [.391,.041],[.386,.04],[.383,.035],[.378,.035],[.377,.04],[.374,.042],[.361,.042],[.355,.038],[.351,.032],[.351,-.032]
 ],options)
 const cross={segments:18,grain:'along',base:[rng(),rng()]}
 hinge(wheel.wood,root,a,k=>{
  k.turn(rgb(honey,shade),[
   [.033,.080],[.032,.112],[.027,.124],[.027,.128],[.02,.137],[.021,.146],[.0265,.157],[.026,.167],[.022,.177],
   [.0182,.21],[.017,.264],[.021,.301],[.026,.32],[.03,.329],[.033,.353],[.033,.391]
  ],cross)
  k.turn(rgb(mahogany,shade),[
   [.016,.412],[.022,.426],[.019,.438],[.0177,.448],[.018,.455],[.024,.471],[.027,.484],[.027,.492],[.026,.5],[.0237,.508],[.019,.514],[.012,.518],[.004,.519],[0,.519]
  ],cross)
 })
 hinge(wheel.metal,root,a,k=>{
   k.turn(aged,[[.034,.105],[.036,.109],[.036,.116],[.03,.119],[.0294,.125],[.03,.128],[.03,.131],[.026,.133],[.024,.133]],{segments:20})
   k.turn(bronze,[[.028,.323],[.031,.324],[.032,.329],[.031,.33],[.033,.338],[.034,.34],[.034,.349],[.028,.354]],{segments:20})
   k.turn(brass,[[.023,.424],[.023,.429],[.021,.432],[.021,.436],[.018,.437]],{segments:20})
   if(!j)k.turn(cream,[[.027,.481],[.028,.482],[.028,.499],[.027,.501]],{segments:20})
 })
 if(!j){
  // Turks head on the king spoke. A night watch can find midships by feel.
  const points=[]
  for(let i=0;i<93;i++){
   const t=turn*i/92
   points.push([(.022+.0016*Math.cos(9*t))*Math.cos(t*2),.451+.006*Math.sin(9*t),(.022+.0016*Math.cos(9*t))*Math.sin(t*2)])
  }
  wheel.paint.pipe(0xddbc87,points,.003,5,96,true)
 }
 for(const da of [-.052,.052,.173,-.173]){
  const r=Math.abs(da)<.15?.397:.367
  slotted(wheel.metal,radial(r,a+da,.042),.0044,.0032,bronze)
 }
 slotted(wheel.metal,radial(.405,a,.042),.008,.0048,nickel)
}
for(const [r,d,c] of [[.38,.00184,black],[.416,.0031,bronze],[.357,.00149,copper]]){
 wheel.metal.ring(c,[0,0,r===.38?.036:.039],aft,r,d,96,6)
}
wheel.wood.turn(dark,[[.091,-.062],[.109,-.054],[.112,-.047],[.112,.047],[.108,.058],[.094,.066],[.01,.066]],{segments:48})
wheel.metal.turn(aged,[[.001,-.065],[.097,-.065],[.099,-.059],[.1,.057],[.109,.059],[.111,.063],[.111,.068],[.105,.074],[.095,.074],[.093,.07],[.058,.07],[.055,.078],[.043,.086],[.039,.09],[.015,.091],[0,.091]],{segments:60})
wheel.metal.ring(brass,[0,0,.067],aft,.109,.0028,56,7)
wheel.metal.axle(bronze,[0,0,.086],aft,.038,.037,6)
wheel.metal.axle(nickel,[0,0,.108],aft,.023,.018,24)
for(let i=0;i<8;i++)slotted(wheel.metal,radial(.082,(i+.5)*pi/4,.073),.0078,.008)
// The glazed scales sit down inside the lips. A circumferential gasket,
// split retaining ring, hinges and cast ears catch light even end-on.
function casework(t,r,style){
 const l=t.metal,skin=t.paint
 const profile=(k,c,p,steps=68)=>k.turn(c,p.map(([a,b])=>[r*a,r*b]),{segments:steps,tile:.62})
 const wide=style==='telegraph',dark=style==='rudder'
 const col=dark?navy:aged
 profile(dark?skin:l,col,[[0,-.76],[.831,-.76],[.91,-.727],[1.043,-.621],[1.082,-.544],[1.084,-.421],[1.072,-.39],[1.072,-.208],[1.083,-.201],[1.083,-.09],[1.061,-.027],[1.044,-.019],[.97,-.023],[.956,-.058],[0,-.058]])
 profile(l,bronze,[[.968,-.08],[1.103,-.085],[1.111,-.078],[1.112,-.052],[1.086,-.018],[1.045,-.016],[1.034,.057],[.998,.063],[.992,.061],[.992,-.04]])
 if(wide)profile(l,brass,[[1.06,-.64],[1.109,-.62],[1.124,-.61],[1.124,-.565],[1.113,-.553],[1.066,-.553]])
 profile(skin,0x27231d,[[.971,-.034],[.996,-.034],[1.014,.061],[1.023,.067],[.99,.067],[.978,.051],[.978,-.025]])
 profile(l,dark?bronze:brass,[
  [1.027,-.025],[1.118,-.025],[1.131,-.012],[1.132,.042],[1.123,.068],[1.111,.078],
  [1.053,.082],[1.048,.074],[1.043,.083],[1.03,.089],[1.012,.082],[1.002,.064],[1.006,.041],[1.033,.026]
 ])
 const cap=dark?nickel:bronze
 for(let i=0;i<12;i++){
  const a=i*pi/6
  slotted(l,radial(1.084*r,a,r*.082),.0187*r,.0084*r,dark?nickel:cap)
 }
 for(const s of sides){
  const x=r*1.113*s
  l.rounded(cap,[x,0,-r*.072],.084*r,.237*r,.121*r,.0036,1)
  l.axle(aged,[x,0,0],up,.034*r,.302*r,12)
  for(const e of [-.14,.012])l.axle(brass,[x,r*(e+.049),0],up,.05*r,.108*r,12)
 }
 l.ring(bronze,[0,0,-r*.25],aft,r*1.071,.016*r,60,7)
 l.ring(nickel,[0,0,-r*.456],aft,r*1.076,.013*r,60,6)
}
casework(engine,posts.engine.r,'telegraph')
casework(angle,posts.rudder.r,'rudder')
casework(compass,posts.compass.r,'compass')
const m=lever.metal
engine.metal.turn(aged,[[0,0],[.069,0],[.069,.019],[.066,.025],[.057,.029],[.054,.032],[.043,.033],[0,.033]])
engine.metal.ring(0xcaa36a,[0,0,.025],aft,.067,.0023,44,6)
for(let i=-4;i<=4;i++){
 const a=pi*i/6
 const p=radial(.269,a,-.009)
 engine.metal.axle(bronze,p,aft,.006,.045,9)
}
// Double bow order handle leaves the commanded sector visible.
for(const s of sides){
 const pts=[[0,.035,.046],[s*.026,.058,.047],[s*.043,.078,.047],[s*.045,.098,.046],[s*.057,.2,.046],[s*.05,.22,.046],[s*.022,.237,.046],[0,.24,.046]]
 m.pipe(aged,pts,.0059,9,26)
 m.pipe(edge,pts.map(([x,y,z])=>[x,y,z+.005]),.0021,6,26)
}
m.rounded(brass,[0,.046,.047],.049,.055,.02)
m.rounded(brass,[0,.264,.047],.032,.056,.023)
m.axle(bronze,[0,.264,.049],aft,.025,.031,24)
slotted(m,[0,.264,.067],.014,.008)
lever.paint.face(0xa4280c,[[-.009,.244,.064],[0,.214,.064],[.009,.244,.064]])
m.turn(bronze,[[0,.031],[.045,.031],[.048,.035],[.048,.056],[.046,.061],[.038,.064],[.034,.069],[.032,.072],[0,.072]])
m.ring(aged,[0,0,.064],aft,.037,.0023,38,6)
m.axle(brass,[0,0,.072],aft,.027,.015,6)
m.axle(nickel,[0,0,.081],aft,.016,.006,22)
hinge(m,[0,0,.047],0,k=>k.turn(brass,[
 [.02,.266],[.02,.283],[.017,.291],[.0144,.315],[.0144,.331],[.017,.335],[.0186,.341],[.0186,.352],[.017,.355],[.017,.361]
],{segments:18}))
m.axle(bronze,[0,.343,.068],aft,.024,.087,18)
m.axle(brass,[0,.343,.1],aft,.029,.011,24)
lever.wood.place([0,.343,.101],right,up,aft,k=>k.turn(dark,[[.022,0],[.025,.006],[.024,.018],[.029,.03],[.041,.045],[.043,.055],[.038,.069],[.027,.077],[.019,.078]],{segments:32,grain:'along'}))
m.axle(brass,[0,.343,.18],aft,.019,.006,24)
slotted(m,[0,.343,.184],.009,.004)
angle.metal.turn(aged,[[0,.011],[.022,.012],[.026,.017],[.026,.027],[.024,.03],[.017,.035],[.017,.038],[.012,.039],[0,.039]],{segments:28})
slotted(angle.metal,[0,0,.0395],.006,.003,black)
compass.metal.turn(brass,[[0,.001],[.022,.001],[.026,.006],[.024,.011],[.012,.016],[.008,.023],[0,.027]],{segments:24})
for(const s of sides){
 compass.metal.axle(aged,[s*.309,0,-.109],right,.026,.104,18)
 compass.metal.axle(nickel,[s*.322,0,-.109],right,.033,.041,16)
 compass.metal.axle(brass,[s*.346,0,-.109],right,.026,.021,6)
}
// Only the outer rails repeat on the port wing. The partial deck and
// instrument bases stay in the real ship coordinate system for baking.
function coaming(p,along,toward,span){
 const l=rail.paint,w=rail.wood
 const n=Math.round(span/1.04)
 const place=(k,f)=>k.place(p,along,up,toward,f)
 place(l,k=>{
   k.box(beige,span*.5,.436,0,span,.861,.052)
   k.box(0x646655,span*.5,.063,.034,span,.115,.055)
   k.box(0xa7a18f,span*.5,.817,.025,span,.052,.103)
   k.box(iron,span*.5,.874,.01,span,.055,.173)
   for(let i=0;i<=n;i++){
    const x=.054+(span-.108)*i/n
    k.box(0xac9f85,x,.451,.077,.022,.787,.127)
    k.box(cream,x,.451,.133,.084,.789,.022)
    k.rounded(0x7d745f,[x,.798,.096],.118,.061,.149,.009,1)
    for(const y of [.124,.761]){
      k.axle(iron,[x,y,.147],aft,.017,.02,8)
      k.axle(0x8c836e,[x,y,.16],aft,.014,.019,6)
    }
    const near=x+.053
    if(i===n)continue
    k.box(0x887967,near,.424,.028,.018,.833,.009)
    for(let j=0;j<3;j++)k.axle(0xbdac88,[near,.17+j*.264,.038],aft,.009,.01,8)
    if(i%2===0){
     k.beam(0xbfb7a5,[x,.064,.22],[x,.326,.041],.058,.062,right)
     k.box(0x464030,x,.064,.182,.116,.044,.298)
    }
   }
   k.axle(0x857c69,[span*.5,.609,.076],right,.0135,span,10)
 })
 place(w,k=>{
   const joints=Math.max(1,Math.floor(span/1.721))
   for(let j=0;j<joints;j++){
    const len=span/joints,start=j*len
    k.rounded(rgb(mahogany,.862+.195*rng()),[start+len*.5,.923,.023],len-.00135,.081,.221,.0183,3)
    k.planar(1.27,rng()*.652,rng()*.82,([x,y,z],[a,b,c])=>Math.abs(b)>.462?[x,z]:Math.abs(c)>.355?[x,-y]:[z,-y])
   }
 })
 place(rail.metal,k=>{
  const joints=Math.max(1,Math.floor(span/1.721))
  for(let j=1;j<joints;j++){
   const x=j*span/joints
   k.rounded(bronze,[x,.925,.023],.055,.083,.223,.012,1)
   slotted(k,[x,.925,.135],.008,.004)
  }
 })
}
coaming([8.898,deck,58.136],right,aft,7.281)
coaming([16.083,deck,58.246],aft,[-1,0,0],8.477)
coaming([8.984,deck,58.246],aft,right,1.469)
for(let i=0;i<13;i++){
 const x=8.93+i*.548
 base.wood.rounded(rgb(pale,rng()*.186+.75),[x+.267,deck+.027,60.126],.544,.052,3.642,.006,1)
 base.wood.planar(2.673,rng(),rng(),([x,y,z])=>[z,x])
}
for(const [id,x,z,r,high] of [
 ['compass',9.939,58.588,.219,.854],['wheel',10.928,58.631,.154,.686],
 ['engine',12.031,58.498,.098,.83],['rudder',11.541,58.318,.052,1.052]]){
 const p=[x,deck,z],bright=id==='engine',nav=id==='compass',bottom=r+.058
 stand(base.paint,p,k=>k.turn(navy,[[.01,.019],[bottom,.018],[bottom,.077],[bottom-.007,.086],[r+.027,.103],[r+.021,.126],[r,.144],[.01,.144]],{segments:30}))
 for(let i=0;i<6;i++){
  const a=turn*(i+.5)/6
  base.metal.cyl(aged,x+(r+.034)*Math.cos(a),deck+.091,z+(r+.034)*Math.sin(a),.013,.022,6)
 }
 if(!nav){
   const kit=bright?base.metal:base.paint
   stand(kit,p,k=>k.turn(bright?aged:iron,[[r,.106],[r,.159],[r*.893,.169],[r*.849,.187],[r*.801,.196],[r*.769,high-.143],[r*.90,high-.106],[r,high-.101],[r+.008,high-.078],[r+.008,high-.045],[r*1.15,high-.036],[r*1.24,high],[r*1.31,high+.097],[0,high+.108]],{segments:35}))
 }
 for(const y of (nav?[.203,.704,.758]:[.148,high-.089])){
  base.metal.ring(bronze,[x,deck+y,z],up,nav?r+.005:r+.003,.009,36,7)
 }
}
stand(base.wood,[9.939,deck,58.588],k=>k.turn(mahogany,[
 [.216,.135],[.224,.158],[.224,.186],[.216,.203],[.212,.68],[.218,.701],[.224,.718],[.224,.757],[.244,.798],[.244,.816],[0,.816]],{grain:'along',segments:44}))
stand(base.metal,[9.939,deck,58.588],k=>k.turn(bronze,[[.239,.787],[.246,.79],[.246,.827],[.241,.837],[.218,.845],[.214,.85],[.114,.859],[0,.859]],{segments:44}))
for(const s of sides){
 base.metal.beam(aged,[9.937+s*.18,deck+.756,58.558],[9.937+s*.296,deck+.908,58.622],.036,.039,aft)
 base.metal.beam(bronze,[9.937+s*.296,deck+.89,58.622],[9.973+s*.301,deck+.967,58.69-s*.111],.044,.051,right)
}
base.paint.rounded(0x273733,[10.928,deck+.458,58.624],.358,.604,.291,.046)
base.paint.rounded(iron,[10.928,deck+.757,58.635],.417,.262,.318,.041)
base.metal.ring(aged,[10.928,deck+.805,58.769],aft,.165,.025,42,6)
base.metal.axle(aged,[10.928,deck+.789,58.776],aft,.107,.16,34)
base.paint.rounded(0x292f2a,[11.536,deck+.954,58.295],.162,.256,.142,.018,1)
base.metal.rounded(aged,[12.05,deck+.822,58.483],.202,.173,.162,.028,2)
// Keep contact at the collars, retaining screws, handrails and casings.
// Rotating components only see their own parts during the bake.
for(const group of [[rail,base],[wheel],[engine],[lever],[angle],[compass]]){
 const all=group.flatMap(parts)
 const big=group.length>1
 bake(all,all,{n:43,r:big?.39:.115,bias:big?.0014:.00046,slope:1.159,trim:big?.007:.0025})
 for(const k of group)for(const part of parts(k))out.part(k.label+'_'+part.name,part)
}
await out.save('station')
