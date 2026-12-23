// Western station. Forty-foot twin screw utility boat, flared topsides,
// exposed upper helm, low afterdeck and removable engine covers amidships.
import {Fitting} from './lib/turning.mjs'
import {Stock,up,aft,right,sides,scaled,unit,slide,cross,turn,rgb,surface,translate} from './lib/fabrication.mjs'
import {sections,pulpit,doghouse} from './lib/boats.mjs'
import {windscreen,running,frame,doubleBitt,lifering,patch,bollardFoul} from './lib/marine.mjs'
import {coxswain} from './lib/hand.mjs'
import {bake} from './lib/occlude.mjs'
import {gltf} from './lib/model.mjs'
const {cos,sin}=Math,out=gltf()
const hull=new Fitting('enamel',1.761),trim=new Fitting('paint',1.224),glass=new Fitting('glass'),cabin=new Fitting('cabin'),lens=new Fitting('lens')
const stand=new Stock('wool'),label=new Stock('letters')
const white=0xeee8d5,shade=0xb9b7aa,black=0x171d23,iron=0x252927,silver=0xa49e8d,
  vermilion=0xdc421e,blue=0x103654,steel=0x5d646b,brass=0x956e43,wood=0x825739
const forward=[0,0,-1],left=[-1,0,0]
const boat=sections([
 [-6.096,.026,1.375],[-5.81,.355,1.347],[-5.17,.823,1.266],[-4.44,1.174,1.196],[-3.39,1.442,1.102],[-2.281,1.613,1.028],[-.881,1.694,.932],[.771,1.702,.861],[2.284,1.673,.778],[3.894,1.613,.746],[5.46,1.529,.727],[6.096,1.423,.726]
],{keel:-.984,fore:.882,run:-.153,round:4.72,entry:.511})
const {height,width,at,tag}=boat
boat.shell(hull,{n:52,m:12,cap:steel,coat:white,boot:black,trim:black,hue:0x2d3030,rub:white,thick:.052})
for(const s of sides){
 function face(z0,z1,y0,y1,v0,v1){
  patch(label,surface(12,2,(i,j)=>{
   const x=i/12,z=z0+(z1-z0)*(s>0?1-x:x),y=height(z)-(y0+(y1-y0)*j/2)
   return [tag(z,s,y,.014),[x,.0009765625*(v0+(v1-v0)*j/2)],white]
  },false))
 }
 face(-5.531,-3.816,.318,.591,128,251)
 face(-2.671,-.236,.315,.553,9,121)
 for(const [offset,col,w] of [[0,vermilion,.538],[.606,blue,.105]]){
   patch(hull,surface(4,2,(i,j)=>{
    const v=j/2,z=-3.865+v*.374+w*i/4+offset
    const y=height(z)-.025-v*(height(z)-.079)
    return [tag(z,s,y,.0092),[z*1.33,v],col]
   },s>0))
 }
 const rub=Array.from({length:49},(_,i)=>at(-6.036+i*12.101/48,s,1,-.057))
 hull.pipe(black,rub,.032,7)
 hull.pipe(white,rub.map(x=>slide(x,up,.051)),.041,7)
 for(const z of [-4.186,-3.472,-.334,3.711,4.856,5.723]){
  trim.axle(shade,at(z,s,.925,.025),up,.052,.029)
  trim.axle(white,at(z,s,.925,.169),up,.018,.309)
 }
 for(const z of [-4.166,3.486,5.703]){
  doubleBitt(trim,s*(width(z)-.317),height(z)+.021,z,.691)
 }
}
trim.tube(white,[0,1.38,-6.03],[0,2.76,-6.24],.031,7)
trim.tube(wood,[0,.742,5.991],[0,2.851,6.533],.034,7)
trim.tube(iron,[0,.742,5.991],[0,1.331,6.141],.049)
trim.tube(iron,[0,1.411,-6.031],[0,1.623,-6.065],.047)
trim.cyl(black,0,1.298,-4.824,.201,.046,18)
trim.cyl(iron,0,1.456,-4.823,.113,.317,14)
trim.cyl(black,0,1.644,-4.823,.176,.073,14)
trim.ring(0x766957,[0,1.564,-4.822],up,.129,.018)
trim.rounded(white,[0,1.213,-3.438],1.923,.317,1.286,.153,3)
trim.rounded(shade,[0,1.382,-3.534],1.667,.036,.956,.018)
trim.rounded(black,[0,1.441,-3.264],.607,.121,.416,.02)
trim.rounded(white,[0,1.504,-3.264],.677,.053,.46,.019)
for(const s of sides){
 trim.tube(brass,[s*.216,1.567,-3.342],[s*.216,1.568,-3.13],.021)
 for(const z of [-3.32,-3.154])trim.axle(brass,[s*.216,1.539,z],up,.015,.069)
}
const house=[[[ -3.03,1.057,1.064],[-2.554,.966,2.399]],
 [[-.346,1.127,.914],[-.471,.994,2.387]],
 [[.558,1.107,.843],[-.086,.943,2.365]]]
doghouse(hull,house,white,silver,0xc6c4b9,.019)
const n=[0,.336,-.942],v=[0,.942,.336]
for(const s of sides){
 windscreen(trim,cabin,[s*.526,1.934,-2.729],left,v,n,.68,.527,s>0,white)
 for(const [z,w] of [[-1.956,.809],[-.988,.827]]){
  const h=1.884,x=(z+2.555)*.015+1.013
  const b=[s*.996,.092,-.015]
  windscreen(trim,cabin,[s*x,h,z],[0,0,-s],[-s*.092,.995,0],b,w,.571)
 }
}
trim.rounded(white,[0,2.408,-1.348],2.09,.092,2.616,.037)
hull.rounded(0xb8b9ae,[0,2.478,-1.365],1.946,.075,2.49,.028)
for(const s of sides){
 trim.tube(white,[s*.769,2.553,-2.44],[s*.769,2.553,-1.414],.026)
 for(const z of [-2.433,-1.413])trim.axle(white,[s*.769,2.508,z],up,.034,.14)
 trim.box(iron,s*.916,2.587,-1.666,.154,.213,.332)
 running(trim,lens,[s*.949,2.61,-1.643],s>0?0x51d453:0xe12b1d,.069)
}
// Upper helm above the doghouse, with a clear folding screen ahead of
// the helmsman's face, a deep coaming and port searchlight.
hull.box(steel,0,1.545,.232,1.841,.174,1.043)
hull.box(white,0,2.347,-.207,1.888,.818,.266)
trim.box(iron,0,2.74,-.209,1.807,.088,.293)

for(const s of sides){
 const a=[s*.844,2.792,-.294],b=[s*.844,3.387,-.107]
 trim.tube(iron,a,b,.022)
 trim.tube(iron,a,[0,2.792,-.294],.021)
 trim.tube(iron,b,[0,3.387,-.107],.021)
 trim.tube(iron,b,[s*.844,2.796,.208],.021)
 glass.face(0x8a9eae,[a,b,[0,3.387,-.107],[0,2.792,-.294]],s<0)
 glass.face(0x566676,[a,b,[s*.844,2.796,.208]],s<0)
 trim.tube(0x81817b,[s*.841,1.652,.569],[s*.841,2.701,.318],.018)
}
trim.tube(iron,[0,2.792,-.294],[0,3.387,-.107],.023)
const wheel=[.319,2.64,.002]
trim.ring(0x2f2825,wheel,aft,.286,.014,26,6)
for(let j=0;j<6;j++)trim.tube(silver,[.319,2.64,-.097],[.319+.282*cos(turn*j/6),2.64+.282*sin(turn*j/6),.002],.011)
trim.axle(steel,wheel,aft,.071,.161,10)
for(let j=0;j<3;j++){
 trim.axle(black,[-.183-.174*j,2.627,-.04],aft,.061,.119)
 trim.axle(0xefe9cf,[-.183-.174*j,2.627,.031],aft,.047,.017)
}
trim.axle(iron,[-.849,3.4,-.117],up,.041,.243)
trim.axle(black,[-.85,3.599,-.19],aft,.145,.211,20)
trim.ring(silver,[-.85,3.599,-.294],aft,.136,.021,22,6)
lens.axle(0xede0a9,[-.85,3.599,-.307],aft,.121,.014,16)
// Open waist, two blue-grey engine covers and a stern towing bitt.
for(const s of sides){
 hull.rounded(0x656d7b,[s*.514,1.228,2.291],.982,.929,2.636,.179,3)
 for(const z of [1.487,2.149,2.946]){
  trim.rounded(0x707788,[s*.51,1.705,z],.879,.052,.545,.023)
  trim.box(iron,s*.53,1.746,z,.128,.033,.092)
  for(const x of [-.147,0,.147])trim.box(iron,s*.7+x,1.408,z,.035,.266,.024)
 }
 for(const y of [1.149,1.284,1.426]){
  trim.box(0x34383b,s*1.008,y,2.662,.031,.042,1.354)
  trim.box(0xb8b6af,s*1.023,y+.013,2.689,.031,.014,1.346)
 }
 hull.rounded(iron,[s*1.236,.96,5.011],.387,.346,1.602,.038)
 trim.rounded(white,[s*1.247,1.137,5.01],.404,.055,1.655,.021)
 trim.tube(silver,[s*1.364,.844,5.562],[s*1.364,1.282,5.562],.021)
}
pulpit(trim,boat,.459,5.954,6,.481,{paint:white,r:.018,wire:0x979a91,w:.007})
trim.tube(white,[-1.341,1.212,5.943],[1.341,1.212,5.943],.018)
trim.axle(iron,[0,1.153,4.567],up,.103,.833,14)
trim.axle(black,[0,1.529,4.567],up,.148,.056,14)
trim.axle(iron,[0,1.372,4.567],right,.054,.593,12)
trim.rounded(shade,[0,.83,5.329],.612,.177,.666,.069)
lifering(trim,[-.827,1.576,3.334],right,[0,.797,.605],[0,-.605,.797],.364,0xd75827)
lifering(trim,[.819,1.545,3.312],right,[0,.818,.576],[0,-.576,.818],.361,0xc34718)
bollardFoul(trim,[-.665,1.717,2.152],.657)
trim.tube(wood,[-.413,.844,.886],[-.413,5.124,1.163],.044)
trim.tube(black,[-.413,5.124,1.163],[-.413,6.18,1.237],.009)
trim.axle(silver,[-.413,4.412,1.117],right,.031,.731,10)
for(const z of [.724,.988])trim.tube(0x242c34,[-.989,1.422,z],[-1.03,5.532,z+.142],.007)
running(trim,lens,[-.414,5.024,1.162],0xe7e1bf,.081)
for(const s of sides){
 trim.tube(white,[s*.919,2.584,-.364],[s*.919,2.884,-.405],.022)
 trim.cone(steel,s*.911,2.893,-.403,.079,.053,.166,12)
}
trim.axle(black,[-.776,2.557,-1.254],aft,.082,.413)
trim.place([-.776,2.557,-1.459],right,up,forward,k=>k.turn(silver,[[.072,0],[.071,.129],[.138,.27],[.127,.271],[.064,.13]],{segments:16}))
for(const [i,pose,yaw,p] of [[0,'steer',.584,[.314,1.647,.461]],[1,'watch',-.423,[-1.223,.883,1.173]],[2,'watch',.622,[.71,.776,4.831]]]){
 const man=await coxswain(yaw,.462,{pose,hat:white,jacket:i===2?0xb8441e:0x172135})
 const a=i===0?Math.PI:i===1?-2.773:3.766
 stand.place(p,[cos(a),0,-sin(a)],up,[sin(a),0,cos(a)],k=>patch(k,
  {position:man.positions,normal:man.normals,color:man.colors,uv:new Array(man.count*2).fill(0),index:man.indices}))
}
bake([hull,trim,stand],[hull,trim,stand],{n:26,r:.698,bias:.002,trim:.008,slope:1.22})
out.part('Patrol',hull);out.part('Engine',trim);out.part('Hands',stand)
out.part('Goggles',glass);out.part('PilotHouse',cabin);out.part('Lettering',label);out.part('Lenses',lens)
await out.save('utility')
