// Jacob's ladder on Pacific Lark. All fittings are built about the step's
// tread plane. The runtime flexes the two sides independently of the ship.
import {gltf} from './lib/model.mjs'
import {Stock,surface,T,V,turn,sides,up,right,aft,rgb} from './lib/fabrication.mjs'
import {bake} from './lib/occlude.mjs'
import {deck,ease,span,wall,lampAt,pitch,height,newel,highest} from '../src/pilotage.js'
const {sin,cos,PI}=Math
const order=gltf()
const tarnish=0x8e7041,bright=0xc5a36e,tan=0xaf9164,grain=0xcba77d,slate=0x45555a,black=0x22272c,
 russet=0x8e3f24,tar=0x342e29,steel=0x635f55,red=0xe5a23e,ivory=0xe4dbc7
const wood=0xbd8656,rope=0xb79b6e,dark=0x88613b
function save(name,k,n=42,r=.153){
 bake([k],[k],{n,r,bias:.00037,trim:.00061,slope:1.22})
 order.part(name,k)
}
function lay(k,c,g,s=1){
 k.planar()
 const offset=k.count
 k.positions.push(...g.position)
 k.normals.push(...g.normal)
 k.tex.push(...g.uv)
 k.colors.push(...g.color)
 for(const i of g.index)k.indices.push(i+offset)
}
// Two continuously twisted hawsers pass through mortises in every tread.
// The strands wind under and around the parcelled eyes. Use a helical mesh
// so both the silhouette and the grazing glints follow the rope lay.
function cable(k,x,z,lo,hi,r,hand,c,rows,d=0){
 const count=15
 const n=surface(rows,count,(i,j)=>{
  const t=i/rows,h=lo+(hi-lo)*t
  const u=turn*j/count,g=u+h*turn/(r*7.12)+2.55*hand+.19*sin(h*34)
  const v=Math.pow(.5-.5*cos(u*3),.52)
  const a=r*(.793+.296*v)
  const z0=z+hand*d*(ease(h,.063,0)+ease(h,hi-.061,hi))
  const tone=.54+.533*v+.053*sin(h*4+g)
  return [[x+a*sin(g),h,z0+a*cos(g)],[.294*j/count,h*4],rgb(c,tone)]
 })
 lay(k,c,n)
}
const twin=new Stock('fibre',.28)
for(const s of sides)for(const z of sides)cable(twin,s*span,.0105*z,-.016,pitch-.016,.0101,z,rope,64,.0217)
save('Sides',twin,20,.027)
const knots=new Stock('fibre',.187)
for(const s of sides)for(const top of sides){
 const x=span*s
 const upturn=(y,z)=>[x,-.016+top*y,z]
 // Hardwood chocks and whipping, slightly dark with tar.
 const profile=[[.015,-.025],[.064,-.004],[.065,.005],[.015,.026]]
 knots.place([x,-.016,0],aft,right,up,k=>{
  k.prism(top===1?russet:dark,profile.map(([y,z])=>[z,top*y]),-.012,.012)
 })
 for(let j=0;j<6;j++){
  const y=top*(.0684+.00384*j)-.016
  knots.ring(j===3?grain:tar,[x,y,0],up,.01593,.00203,14,5,.814,1.434)
 }
 knots.pipe(0x62513a,[upturn(.063,-.023),[x-.012,-.016+.074*top,0],upturn(.085,.02)],.0021,5,8)
}
save('Whipping',knots,32,.048)
function board(name,extent,c,bonnet){
 const k=new Stock('board',.633)
 const pts=[[0,-.056],[0,-.052]]
 // Nine incised gutters, with a softened bullnose on both edges.
 for(let j=0;j<9;j++){
  const z=(j-4)*.0115
  pts.push([0,z-.0021],[-.0027,z-.00054],[-.0027,z+.00054],[0,z+.0021])
 }
 pts.push([0,.056],[-.0016,.0585],[-.004,.06],[-.027,.06],[-.032,.056],[-.032,-.056],[-.03,-.059],[-.027,-.06],[-.004,-.06],[-.001,-.059])
 k.place([0,0,0],up,right,aft,k=>k.prism(c,pts,-extent,extent))
 k.planar(extent>.5?.904:.534,.34,.318,([x,y,z],[a,b,d])=>[x+y+a*z,z+y*1.3])
 for(const s of sides){
  const x=span*s
  for(const v of sides){
   k.axle(black,[x,.00019,v*.029],up,.0125,.00093,13)
   k.axle(black,[x,-.032,v*.029],up,.0125,.00093,13)
  }
  if(extent>.5){
   for(const t of sides)k.box(0x96652e,.791*s,-.015,.0595*t,.032,.024,.0014)
   k.box(0x92612d,.791*s,-.0319,0,.032,.0014,.117)
   k.box(0x94652a,.791*s,-.0003,0,.032,.0012,.117)
  }
 }
 if(bonnet)for(const z of sides)for(let i=-15;i<=15;i++)k.box(0x323232,i*.013,-.016,.0602*z,.006,.024,.0031)
 save(name,k,32,.048)
}
board('Hardwood',.277,wood)
board('Spreader',.909,0xc59965)
board('Rubber',.277,0x282d32,true)
const bitter=new Stock('fibre',.29)
for(const s of sides){
 const x=span*s
 bitter.pipe(rope,[[x,-.031,.034],[x,-.091,.011],[x,-.146,.027],[x,-.184,.01],[x,-.181,-.017],[x,-.146,-.028],[x,-.1,-.012],[x,-.036,-.033]],.0099,9,43)
 for(let i=0;i<9;i++)bitter.ring(dark,[x,-.082-i*.0041,0],up,.017,.00287,16,6,.713,1.35)
}
save('Eyes',bitter)
const head=new Stock('enamel',.527),tails=new Stock('fibre',.45)
for(const s of sides){
 const x=s*.389
 const start=height(highest)
 const standoff=newel(s,deck+1.088).toArray()
 const h=deck
 head.box(slate,x,h+.064,.295,.168,.092,.353)
 head.box(steel,x,h+.099,.323,.152,.021,.258)
 for(const end of sides)for(const j of sides)head.axle(steel,[x+end*.055,h+.115,.307+j*.104],up,.014,.023,6)
 head.axle(black,[x,h+.227,.32],up,.067,.249,13)
 head.axle(ivory,[x,h+.646,.32],up,.037,1.142,16)
 head.axle(tarnish,[x,h+1.202,.32],up,.041,.032,16)
 head.pipe(ivory,[[x,h+.94,.32],[x,h+1.121,.32],[x,h+1.202,.249],[...standoff.slice(0,1),h+1.202,.037],standoff],.033,12,23)
 head.ring(steel,standoff,aft,.039,.009,20,7)
 const pts=[]
 for(let i=0;i<=22;i++)pts.push(newel(s,start+(standoff[1]-start)*i/22).toArray())
 tails.pipe(tan,pts,.0147,9,76)
 for(let i=0;i<8;i++)tails.ring(i%3===0?tarnish:dark,[standoff[0],h+.991+i*.005,standoff[2]],up,.0153,.003,12,5)
 for(let v of sides){
  const u=span*s,z=-wall
  tails.pipe(rope,[[u,start-.021,z+.027*v],[u,start+.079,z+.017*v],[u,h+.061,z+.009*v],[u-.027*s,h+.132,z+.017*v],[u,h+.169,.121],[u,h+.117,.233],[u-.061*s,h+.038,.501],[u-.046*s,h+.038,.652],[u+.021*s,h+.081,.697]],.0098,9,53)
 }
 head.box(steel,span*s,h+.044,.685,.143,.056,.261)
 head.ring(steel,[span*s,h+.102,.654],right,.067,.0161)
 tails.pipe(rope,[[x,h+.207,.311],[x+.139*s,h+.303,.354],[s*.616,10.91,.32],[s*.826,11.32,.115]],.012,8,16)
}
const [a,b,c]=lampAt
head.axle(slate,[a,10.752,.167],up,.049,.679)
head.pipe(steel,[[a,10.561,.167],[a,10.945,.123],[a,11.02,-.365],[a,10.887,-.829],[a,10.555,c]],.037,12,36)
head.pipe(black,[[a-.04,10.44,.113],[a-.04,10.98,.102],[a-.059,11.045,-.37],[a-.061,10.907,-.808],[a,10.525,c]],.0113,8,29)
head.axle(slate,[a,b+.352,c],up,.077,.248,20)
head.cone(0x344645,a,b+.211,c,.248,.064,.119,36,true)
head.ring(tarnish,[a,b+.151,c],up,.25,.0097,30,5)
head.axle(ivory,[a,b+.134,c],up,.196,.014,32)
for(let i=0;i<12;i++){
 const r=i*turn/12,x=sin(r),z=cos(r)
 head.pipe(steel,[[a+.164*x,b+.134,c+.164*z],[a+.147*x,b-.009,c+.147*z],[a+.073*x,b-.087,c+.073*z]],.0048,6,9)
}
for(let i=0;i<2;i++)head.ring(steel,[a,b-.09*i,c],up,i?.074:.151,.0065,24,5)
save('Head',head,32,.218)
save('Fasts',tails,24,.18)
await order.save('boarding')
