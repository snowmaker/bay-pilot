// Deck fittings shared by the harbour craft. Dimensions in metres.
import {surface,up,right,aft,sides,turn,scaled,slide,sum,unit,translate,rgb} from './fabrication.mjs'
const {sin,cos}=Math
const iron=0x343636,rubber=0x191b1a,chrome=0xabafa6,rope=0xb4a07f,oxidized=0x79674e
export function patch(k,g){
 k.planar()
 const offset=k.count
 for(const [a,b] of [[k.positions,g.position],[k.normals,g.normal],[k.colors,g.color],[k.tex,g.uv]])for(const x of b)a.push(x)
 for(const i of g.index)k.indices.push(i+offset)
}
// Worn truck tyre, three remaining ribs and a retaining bead.
export function tyre(k,p,axis,r,n=28){
 const contour=[[.53,-.132],[.56,-.176],[.81,-.235],[.947,-.222],[1,-.17],[1,-.095],[.982,-.082],[1,-.068],
  [1,.068],[.982,.082],[1,.095],[1,.17],[.95,.217],[.81,.233],[.56,.177],[.53,.132],[.53,-.132]]
 k.place(p,[0,0,-axis],up,[axis,0,0],o=>{
  patch(o,surface(n,contour.length-1,(i,j)=>{
    const [rad,d]=contour[j],a=i*turn/n
    return [[r*rad*cos(a),r*rad*sin(a),d*r],[i/n*4,j/9],rgb(0x282826,j===6||j===9?.631:j<11?.82:1)]
  },true))
  for(const t of [.599,.624,.909])o.ring(0x2a2b29,[0,0,(t>.8?.219:.195)*r],aft,t*r,.009*r,n,4)
 })
}
export function hawser(k,p,q,d=.013,n=11){
 // Crossing elliptical links, to take strain between a pair of shackles.
 const u=unit(p,q),distance=Math.hypot(...p.map((v,i)=>v-q[i]))
 for(let i=0;i<n;i++){
  const a=slide(p,u,distance*(i+.5)/n)
  k.ring(i%2?iron:oxidized,a,i%2?aft:right,.88*d,d*.287,8,4,1,distance/(n*1.31*d))
 }
}
export function doubleBitt(k,x,y,z,s=1,c=iron){
 k.box(c,x,y+.021*s,z,.252*s,.044*s,.48*s)
 for(const j of sides){
  k.axle(c,[x,y+.124*s,z+.134*s*j],up,.078*s,.213*s,14)
  k.axle(c,[x,y+.223*s,z+.134*s*j],up,.106*s,.025*s,16)
  k.ring(0x65574a,[x,y+.048*s,z+.134*s*j],up,.076*s,.011*s,12)
 }
}
// Manila passing through four tape bands, lashed into a shallow bight.
export function lifering(k,p,u,v,n,s=.36,c=0xcd3d12){
 k.place(p,u,v,n,o=>{
  o.ring(c,[0,0,0],aft,s*.798,s*.204,40,10)
  const pts=[]
  for(let i=0;i<4;i++){
   const a=i*turn/4,x=cos(a),y=sin(a)
   o.place([s*.79*x,s*.79*y,0],[x,y,0],[-y,x,0],aft,b=>{
     b.axle(0xe8e6cc,[0,0,0],up,s*.217,s*.299,16,true)
     b.box(iron,0,0,-s*.217,s*.18,s*.302,.033)
     b.tube(0xefcc92,[s*.254,-s*.161,0],[s*.254,s*.161,0],.0147,6)
   })
   pts.push([s*1.034*x,s*1.034*y,0])
   pts.push([s*1.273*cos(a+turn/8),s*1.273*sin(a+turn/8)-.03,-.012])
  }
  o.pipe(rope,pts,.009,7,36,true)
 })
}
export function bollardFoul(k,p,s=1){
 const pts=[]
 for(let i=0;i<=80;i++){
  const a=i*turn/16
  pts.push([p[0]+s*.114*sin(a),p[1]+s*(.072+i*.00148),p[2]+s*.221*cos(a)])
 }
 pts.push(sum(p,[s*.104,s*.013,s*.258]),sum(p,[s*.173,s*.018,s*.46]),sum(p,[s*.22,s*.013,s*.412]))
 k.pipe(rope,pts,.0124*s,7,107)
}
export function frame(k,p,u,v,n,w,h,r=.063,c=iron,depth=.022,wall=.029){
 const knots=[]
 for(let j=0;j<4;j++)for(let i=0;i<=5;i++){
  const a=(j+i*.2)*turn*.25
  knots.push(translate(p,u,v,n,(j===0||j===3?1:-1)*(w*.5-r)+cos(a)*r,(j<2?1:-1)*(h*.5-r)+sin(a)*r,depth))
 }
 knots.push(knots[0])
 for(let i=0;i<knots.length-1;i++)k.beam(c,knots[i],knots[i+1],wall,wall*.91,n)
}
export function porthole(k,d,p,n,r=.15){
 k.ring(iron,p,n,r,.022,22,8)
 k.axle(chrome,p,n,r*1.125,.034,28)
 d.axle(0x1c2927,slide(p,n,.018),n,r*.904,.012,24)
 k.ring(oxidized,slide(p,n,.028),n,r*.926,.0094,24,7)
}
export function windscreen(k,d,p,u,v,n,w,h,wipe=false,c=0xefe5d1){
 // Recessed glass, the rounded channel frame, rubber strip and cross seal.
 const point=(x,y,z)=>translate(p,u,v,n,x,y,z)
 const edge=.065
 const pts=[]
 for(let j=0;j<4;j++)for(let i=0;i<=5;i++){
  const a=(j+i*.2)*turn*.25
  pts.push(point((j===0||j===3?1:-1)*(w*.5-edge)+cos(a)*edge,(j<2?1:-1)*(h*.5-edge)+sin(a)*edge,.017))
 }
 d.face(0x60625a,pts)
 frame(k,p,u,v,n,w+.084,h+.084,edge+.033,c,.018,.053)
 frame(k,p,u,v,n,w+.056,h+.056,edge+.018,chrome,.039,.017)
 frame(k,p,u,v,n,w+.018,h+.018,edge+.009,rubber,.027,.028)
 if(wipe){
  const a=point(.024,h*.5+.008,.071),b=point(w*.278,-h*.187,.084)
  k.axle(iron,a,n,.028,.089,12);k.tube(0x20231f,a,b,.012,8)
  k.tube(rubber,point(w*.138,h*.225,.059),point(w*.321,-h*.343,.059),.015,7)
  k.tube(iron,b,point(w*.243,-h*.126,.059),.013,8)
  k.tube(chrome,point(.072,h*.449,.071),point(w*.24,-h*.048,.082),.0044,6)
 }
}
// Four fluted Fresnel bands and a black shade on a cylindrical lens.
export function running(k,em,p,c,r=.079){
 const [x,y,z]=p
 for(const s of sides){
  k.cyl(iron,x,y+s*r*1.213,z,r*1.18,.582*r,18)
  k.ring(oxidized,[x,y+s*r*.978,z],up,r*1.057,r*.095,18,5)
 }
 em.cyl(c,x,y,z,r*.958,r*1.938,20)
 for(let j=-2;j<=2;j++)em.ring(c,[x,y+j*r*.337,z],up,r,.065*r,16,5)
}
