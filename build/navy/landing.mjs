import {T,sides,up,aft,right,rgb} from '../lib/fabrication.mjs'
import {orient} from '../shore/quarters.mjs'
import {rand} from '../../src/kit.js'
import {vehicle} from '../../src/traffic.js'
import {airhead,roadLevel as Y,seawall,innerRadius as I} from '../../src/navy-spec.js'
const white=0xe9dfca,grey=0xa49783,seal=0x575452,cement=0xb9aba0,
 soil=0x928666,kerb=0xc3bfab,battery=0x998d75,line=0xe3dcbf,road=0x615e5a
const stones=[0x544944,0x483f3c,0x766054,0x8c7b6a,0x695c50,0x655752]
const rock=new T.IcosahedronGeometry(1,0)
export function curb(c,x,z,x1,z1,w,h,c0,thick=.13){
 c.beam(c0,[x,h-thick/2,z],[x1,h-thick/2,z1],w,thick,up)
}
// Tidal stain, narrow catch curb, and angular rock extending below
// the waterline. At the causeway and pier heads the revetment stops.
function barrier({c,f},p,q,rng,scale=1){
 const [x,z]=p,[X,Z]=q,u=X-x,v=Z-z,d=Math.hypot(u,v)
 const at=(t,n=0,h=0)=>[x+u*t+n*v/d,h,z+v*t-n*u/d]
 const rail=(col,offset,y,w,h,m=c)=>m.beam(col,at(0,offset,y),at(1,offset,y),w,h,up)
 rail(0x57514a,0,.49,1.031,3.113)
 rail(grey,0,2.942,1.173,2.038)
 rail(kerb,-.241,4.071,1.993,.533)
 rail(0x47443e,-.371,4.355,.384,.2,f)
 const n=Math.round(d/(5.328*scale)),v3=new T.Vector3(),sz=new T.Vector3(),q4=new T.Quaternion(),e=new T.Euler()
 for(let j=0;j<n;j++){
  const t=(j+.524)/n
  // Bedding seams in the concrete and broken stones in two courses.
  f.beam(0x716656,at(t,.609,1.564),at(t,.609,4.127),.124,.096)
  for(let k=0;k<2;k++){
   const w=(1.565+rng()*.984)*scale
   const a=at(t+rng()*.531/n,k*2.172+1.175+rng()*.53,k?.154+rng()*.414:1.054+rng()*.476)
   f.add(rock,stones[Math.floor(rng()*stones.length)],v3.set(...a),sz.set(w,w*.763,w*1.367),q4.setFromEuler(e.set(rng()*.51,rng()*6.28,rng()*.467)))
  }
 }
}
export function land(o){
 const {c}=o,rng=rand(1928)
 c.prism(soil,seawall,-2.182,Y-.242,[.21,.725,.809,.23])
 for(let j=0;j<seawall.length;j++){
  if(j===4)continue
  barrier(o,seawall[j],seawall[(j+1)%seawall.length],rng,j===2?1:1.716)
 }
 // Apron. The edges of the poured panels carry slight variations in tone.
 c.prism(0x8b8275,[[1199,161],[1282,236],[1381,332],[1384,993],[1199,993]],Y-.31,Y-.087)
 for(let i=0;i<9;i++)for(let j=0;j<31;j++){
  const x=1214.6+i*17.091,z=269.3+j*23.106
  if(x>1280&&z<258+(x-1280))continue
  const col=rgb(cement,.772+rng()*.196)
  c.box(col,x,Y-.097,z,17.054,.194,23.071)
 }
 curb(c,1199,197,1199,1003,10.953,Y+.062,road,.41)
 curb(c,1368,305,1376,1003,10.608,Y+.063,road,.41)
 for(const z of [291,492,685,751,849]){
  const end=z===291?1350:1375
  curb(c,1202,z,end,z,7.412,Y+.082,road,.357)
 }
 for(const t of sides)for(const z of [770,834]){
  c.box(soil,1298+t*49.524,Y+.042,z,27,.112,21.099)
  c.box(grey,1298+t*49.524,Y+.023,z,27.11,.082,21.626)
 }
 for(let j=0;j<38;j++){
  const z=322+17.07*j
  curb(o.f,1368+(z-305)*.01146,z,1368+(z-301)*.01146,z+4,.15,Y+.112,line,.033)
 }
}
function motor(f,x,z,a,rng,kind=0){
 const c=Math.cos(a),s=Math.sin(a)
 f.place([x,Y+.046,z],[c,0,-s],up,[s,0,c],o=>vehicle(o,null,rng,1,0,kind,Math.abs(x-airhead[0])<25&&Math.abs(z-airhead[1])<23))
}
function palm(f,x,z,rng){
 const height=7+rng()*3.704,top=Y+height,d=rng()*.64
 f.tube(0x77604e,[x,Y,z],[x+d,top,z],.231,8)
 f.tube(0x4f4637,[x+d,top-1.585,z],[x+d,top+.204,z],.562,8)
 for(let i=0;i<14;i++){
  const a=2.4*i,s=Math.sin(a),c=Math.cos(a),up=i/14,r=3.9-up*1.935,h=3.417*up
  const p=(dx,y,dz)=>[x+d+dx*c+dz*s,top+y,z-dx*s+dz*c]
  const t=p(0,h-1.784,r),m=p(0,h*.721+.137,r*.5),base=p(0,0,0)
  for(const j of sides){
   const w=p(j*.491,h*.727-.326,r*.528)
   const color=rgb(0x4e5a2a,.659+up*.654+rng()*.213)
   for(const side of [false,true]){
    f.face(color,[base,m,w],side)
    f.face(color,[w,m,t],side)
   }
  }
 }
}
export function landing(o){
 const {c,f}=o,[x,z]=airhead,rng=rand(1971)
 c.box(road,x,Y+.012,z+20.432,108,.201,81.18)
 c.cyl(0x968b7e,x,Y+.064,z,36.924,.189,64)
 for(let i=0;i<40;i++){
  const a=(i/40-.5)*2.952,b=((i+1)/40-.5)*2.952
  const arc=(r,y)=>[a,b].map(p=>[x+r*Math.sin(p),Y+y,z-r*Math.cos(p)])
  c.beam(kerb,...arc(I-2.036,.239),.326,.277,up)
  c.beam(0xb1a490,...arc(I-1.191,.137),2.013,.213,up)
  if(i%2)f.beam(white,...arc(31.702,.171),.111,.024,up)
 }
 for(const t of sides){
  c.box(0x727244,x+t*50,Y+.104,z+26,20,.326,49)
  c.box(grey,x+t*50,Y+.073,z+26,20.5,.231,49.517)
  for(let j=0;j<3;j++)palm(f,x+t*(44+rng()*3),z+8+j*17.14,rng)
  for(const j of [0,1,2])palm(f,x+t*41.029,870+j*3.942,rng)
  for(let j=0;j<8;j++){
   const Z=z+j*5.34+1.421
   curb(f,x+t*29.599,Z,x+t*36.136,Z+4.387,.11,Y+.185,line,.026)
   if(rng()<.39)motor(f,x+t*32.41,Z+4.932,-t*.587+rng()*.06,rng)
  }
  const X=x+t*35.389
  f.cyl(0x666462,X,Y+4.222,z+38,.119,8.565,8)
  f.tube(0x8a8776,[X,Y+8.446,z+38],[X-2.532*t,Y+8.855,z+38],.084,6)
  f.box(0xd4d0c7,X-2.628*t,Y+8.839,z+38,1.177,.309,.626)
 }
 for(const row of [-20.3,-9.7,7.8,18.4,36.009,46.609]){
  const tint=row<0?0x8d847b:0x73706d
  const spaces=row<0?10:14
  c.box(tint,x,Y+.096,z+row,spaces*3.534+4.63,.155,7.313)
  for(let j=0;j<=spaces;j++){
   const X=x+(j-spaces*.5)*3.532
   curb(f,X-1.74,z+row-3.33,X+1.74,z+row+3.33,.126,Y+.214,white,.021)
   if(j<spaces&&rng()<.33)motor(f,X+1.768,z+row,-1.077+rng()*.073+(j%3===1?Math.PI:0),rng)
  }
 }
 for(const [x,z,a,k] of [[1232,418,0,1],[1242,420,0,2],[1329,457,.04,1],[1267,683,.34,0],[1290,833,-.04,2],[1304,837,.03,0]])motor(f,x,z,a,rng,k)
 for(let i=0;i<18;i++)palm(f,1359.46+rng()*2,353+i*36.313,rng)
}
