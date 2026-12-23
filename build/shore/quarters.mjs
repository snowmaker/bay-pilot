// Workshop wings, naval quarters, the Coast Guard barracks. A district's
// siding, porch columns, roof and external stairs have independent LODs.
import {up,sides,rgb} from '../lib/fabrication.mjs'
import {ivory,putty,glass,oxide,dark,brick,shale,windowPane,door} from './carpentry.mjs'
import {ground} from './topo.mjs'
import {stationHouses,stores,officers} from '../../src/depot-spec.js'
const weatherboard=0xe8e6d9
export function orient(o,x,y,z,a,fn){
 const u=[Math.cos(a),0,-Math.sin(a)],v=[Math.sin(a),0,Math.cos(a)],meshes=Object.values(o)
 const nest=j=>j===meshes.length?fn(o):meshes[j].place([x,y,z],u,up,v,()=>nest(j+1))
 nest(0)
}
export function hip({r,f},x,h,z,w,d,rise,col=oxide){
 const L=w*.5,D=d*.5,E=Math.max(0,L-D*.86),N=Math.max(0,D-L*.86)
 const ridge=E>N
 const p=(i,j)=>[x+i*L,h,z+j*D]
 const top=(i,j)=>[x+i*(ridge?E:0),h+rise,z+j*(ridge?0:N)]
 for(const t of sides){
  const A=[p(-1,t),p(1,t),top(1,t)],B=[p(t,-1),p(t,1),top(t,1)]
  if(ridge)A.push(top(-1,t))
  else B.push(top(t,-1))
  const skin=(p,rev,axis)=>r.face(col,p,rev,null,p.map(q=>[(q[axis]-[x,h,z][axis])/3.47,(h+rise-q[1])*.667]))
  skin(A,t<0,0)
  skin(B,t>0,2)
  f.beam(putty,A[0],A[1],.209,.272)
  f.beam(putty,B[0],B[1],.209,.272,[1,0,0])
  for(const s of sides)f.beam(col,p(t,s),top(t,s),.143,.209)
 }
 f.beam(col,top(-1,-1),top(1,1),.193,.201)
}
// Broad cornice, a tall brick base and a portico towards the lawns.
function quarters(o,w,d,index){
 const main=index===0
 const {s,r,c,k,f}=o,H=7.496
 c.box(0x955e4b,0,-1.93,0,w+.367,3.956,d+.42)
 s.box(weatherboard,0,H*.5,0,w,H,d)
 c.box(0xd5cfc0,0,H-.011,0,w+.916,.376,d+.847)
 c.box(0xeedfcf,0,.415,0,w+.416,.267,d+.387)
 for(const t of sides){
  f.place([0,0,d*.5*t],[t,0,0],up,[0,0,t],g=>{
   const b=main?9:7
   for(let i=0;i<b;i++){
    const q=(i+.5)/b*w-w/2
    if(i===b>>1)door(g,q,.15,0,0x5f4230)
    else windowPane(g,q,2.05,0,1.113,2.228,ivory,false)
    windowPane(g,q,5.783,0,1.141,1.827,ivory,false)
   }
   g.box(putty,0,3.887,0,w+.146,.216,.231)
   g.box(putty,0,7.238,0,w+.534,.202,.476)
  })
  f.place([t*w*.5,0,0],[0,0,-t],up,[t,0,0],g=>{
   for(let i=0;i<5;i++)for(let j=0;j<2;j++)windowPane(g,d*((i+.5)/5-.5),2.046+3.731*j,0,1.24,1.97,ivory,false)
  })
  c.box(brick,t*.282*w,7.095,1.59,1.123,7.47,1.125)
  f.box(0x8a5843,t*.282*w,10.882,1.59,1.374,.362,1.37)
 }
 hip(o,0,H+.122,0,w+1.251,d+1.357,3.178,[0x847b6b,0x946655,0x6c635b,0x887766,0x855f50,0x817567][index])
 // Roof dormers and window pediments silhouette the ridge.
 for(let i=-1;i<=1;i++){
  const x=i*w*.209,z=d*.323
  s.box(ivory,x,H+1.317,z,2.27,2.217,2.41)
  f.box(glass,x,H+1.747,z+1.227,1.43,1.137,.068)
  f.box(putty,x,H+1.753,z+1.276,.093,1.158,.053)
  f.box(0x965940,x,H+2.469,z,2.735,.226,2.887,.098)
 }
 const z=d*.5+1.783
 if(main){
  s.box(ivory,-w*.476,2.111,z-1.158,6.254,4.216,6.121)
  f.box(0x435053,-w*.476,2.291,z+1.934,5.887,2.733,.172)
  f.box(0x435053,-w*.476-3.152,2.291,z-1.081,.17,2.733,5.548)
  for(let i=0;i<=7;i++){
   f.box(putty,-w*.476-2.921+i*.834,2.301,z+2.018,.083,2.8,.129)
   f.box(putty,-w*.476-3.217,2.301,z-3.847+i*.79,.121,2.8,.095)
  }
  f.box(putty,-w*.476,4.24,z-1.158,6.744,.297,6.43)
 }
 c.box(putty,0,-.667,z,w*.663,1.495,3.739)
 s.box(ivory,0,4.134,z,w*.667,.633,4.124)
 r.box(0xa49c7a,0,4.539,z,w*.687,.188,4.365)
 for(let i=0;i<6;i++){
  const x=(i-2.5)*w*.126
  f.cyl(ivory,x,1.936,z+1.591,.193,3.943,8)
  for(const h of [.286,3.632])f.box(putty,x,h,z+1.591,.567,.52,.568)
 }
 for(let i=0;i<8;i++)c.box(0xbda985,0,-.167-i*.188,z+2.067+i*.319,3.267,.34,.501)
}
function barrack(o,w,d,n){
 const {s,c,f,r}=o,h=n*3.225
 c.box(0x908575,0,-.988,0,w+.25,2.097,d+.207)
 s.box(n===4?0xb9bdba:0xe9e6cf,0,h*.5,0,w,h,d)
 if(n!==4)hip(o,0,h,0,w+1.068,d+1.068,2.369,0xb0634b)
 else{
  c.box(0x9c9b8e,0,h+.21,0,w+.304,.642,d+.318)
  for(let i=0;i<4;i++){
   c.box(0xb3b0a4,(i-1.5)*w*.205,h+1.472,0,3.44,2.167,5.98)
   f.box(0x6f6d65,(i-1.5)*w*.205,h+2.675,0,3.722,.29,6.218)
  }
 }
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2,q=Math.sin(a),b=Math.cos(a),L=j%2?d:w
  f.place([q*w*.5,0,b*d*.5],[b,0,-q],up,[q,0,b],g=>{
   const count=Math.ceil(L/3.517)
   for(let t=0;t<n;t++){
    g.box(0xc9c1af,0,(t+1)*3.225-.271,0,L+.31,.422,.336)
    const y=t*3.225+1.702
    for(let i=0;i<count;i++){
     const x=L*((i+.5)/count-.5)
     if(i===count>>1&&!(j%2)&&!t){door(g,x,0,0);continue}
     g.box(0x32444a,x,y,.042,L/count*.681,1.576,.092)
     g.box(putty,x,y-.821,.074,L/count*.746,.111,.217)
     g.box(putty,x,y,.083,.093,1.607,.06)
    }
   }
  })
 }
}
function shop(o,w,d){
 const {c,f,s,k}=o,h=5.917
 c.box(0x817d74,0,-2.97,0,w+.533,6.133,d+.61)
 s.box(0xd7cfb8,0,h*.5,0,w,h,d)
 hip(o,0,h,0,w+.82,d+.9,d*.162,0x75746b)
 for(let i=0;i<Math.floor(w/6.3);i++){
  const x=w*((i+.5)/Math.floor(w/6.3)-.5)
  for(const j of sides){
   f.box(0x837f77,x,h*.416,j*d*.5,4.481,4.867,.25)
   f.box(dark,x,h*.59,j*(d*.5+.155),4.18,.76,.082)
   f.box(putty,x,h*.827,j*(d*.5+.16),4.788,.216,.742)
  }
 }
}
export function navyHomes(o){
 for(const [x,z,w,d,a,n] of stationHouses){
  const y=Math.max(4.734,ground(x,z)+.79)
  orient(o,x,y,z,a,()=>barrack(o,w,d,n))
 }
 for(const [i,[x,z,w,d,a]] of officers.entries()){
  const y=ground(x,z)+1.361
  const c=Math.cos(a),s=Math.sin(a)
  const entry=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
  const walk=(u,v)=>{
   const [px,pz]=entry(u,v+d*.5+5.839)
   return [px,Math.max(ground(px,pz)+.173,y-1.498-v*.461),pz]
  }
  for(let j=0;j<5;j++){
   const v=2.021*j,h=v+2.021
   o.c.face(0xb8aa91,[walk(-.94,v),walk(-.94,h),walk(.94,h),walk(.94,v)])
  }
  orient(o,x,y,z,a,()=>quarters(o,w,d,i))
 }
 for(const [x,z,w,d,a,y] of stores)orient(o,x,y,z,a,()=>shop(o,w,d))
}
