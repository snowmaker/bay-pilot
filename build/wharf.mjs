import {drayage} from './lib/drayage.mjs'
// Port approaches and pile wharves, just before containerisation displaced
// the last transit sheds. Bays, light and waterline all use one survey.
import {Stock,sides,pi,rgb} from './lib/fabrication.mjs'
import {gltf} from './lib/model.mjs'
import {bake} from './lib/occlude.mjs'
import {rand} from '../src/kit.js'
import {quayFaces,quayFrame,yardLamp} from '../src/terminal.js'
import {writeFileSync} from 'node:fs'
const gl=gltf(),rng=rand(1361),pick=a=>a[Math.floor(rng()*a.length)]
const steel=0x665c52,tar=0x25232a,off=0xded0bd,pale=0xaaa290,iron=0x454549,red=0x773928,blue=0x26343e,roof=0x84776b
const ochre=0xf1aa33,timber=0x543d32,tin=0xaa9375,white=0xffffff
const top=4.08,shed=[0xc1b2a0,0xe3ceaa,0xe1dbd4,0xe3c6a9,0xb4b8b5,0xbfc8c0,0xe4d3bb]
const paint=[0xc44a26,0x6c7373,0x20616a,0xa37954,0x213a56]
const stevedores=[],piles=[],shadows=[],trucks=[]
function atlas(tile,u,v){
 return [(tile%4+.009+.982*u)/4,(Math.floor(tile/4)+.009+.982*v)/4]
}
const field=[[0,768],[768,384],[1152,768],[1920,192],[2112,192]]
function freight(row,kind,invert){
 const [x,w]=field[kind]
 return [[0,0],[0,1],[1,1],[1,0]].map(([u,v])=>[(x+6+(invert?1-u:u)*(w-12))/2304,(row*192+5+v*182)/2304])
}
let skin,trim,hardware,goods
function frontage(id){
 const {l,angle,at,inner,berth,outer}=quayFrame(id)
 const r=(col,x,y,z,w,h,d,group=hardware,rx=0)=>group.box(col,...at(x,y,z),w,h,d,rx,angle,0)
 const p=(col,a,b,r,d=r*2,n=0,s=hardware)=>s.rod(col,at(...a),at(...b),r,d,n)
 const board=(tile,c,pts,flip=false,shade=null,u0=0,v0=0,u1=1,v1=1)=>{
   const st=[[u0,v0],[u0,v1],[u1,v1],[u1,v0]].map(([u,v])=>atlas(tile,u,v))
   skin.face(c,pts.map(a=>at(...a)),flip,shade,st)
 }
 const deck=(tile,c,x0,x1,z0,z1,shade,y=top)=>board(tile,c,[[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],false,shade)
 const front=(tile,c,x,y0,y1,z0,z1,sh=null,back=false,u=0,v=1)=>board(tile,c,[[x,y1,z0],[x,y0,z0],[x,y0,z1],[x,y1,z1]],back,sh,0,u,1,v)
 const grade=inner?150:outer?92:126
 const zones=[0,3,16,29,47,68,98,grade]
 const bays=Math.round(l/13.3)
 for(let j=0;j<bays;j++){
   const a=j*l/bays,b=(j+1)*l/bays
   front(id%3===1?6:7,rgb(white,.88+.14*rng()),0,-2,top,a,b,[.73,.4,.49,.9])
   for(let o=1;o<zones.length;o++){
    const w=zones[o],x=zones[o-1]
    if(x>=w||w>grade)continue
    const shade=[1,1,.98,.94,.91,.78,.74,.52,.48]
    const floor=[shade[o-1],shade[o-1],shade[o],shade[o]]
    deck(o>3?9:8,rgb(white,.794+.146*rng()),x,w,a,b,floor,top+.006)
   }
   const h=1.32
   if(berth&&a>41&&b<329){
    for(let f=0;f<6;f++){
     const z=a+(b-a)/6*f,c=f%2?tar:ochre
     const y=top+.081,t=(b-a)/6
     hardware.face(c,[at(.37,y,z),at(.37,y,z+t),at(3.91,y,z+t+1.6),at(3.91,y,z+1.6)])
     r(c,-.06,2.6,z+(b-a)/12,.16,2.58,(b-a)/6)
    }
   }
   const base=rng()>.13?timber:iron
   for(let f=0;f<(outer?1:4);f++){
    const z=a+(f+.5)*(b-a)*.25
    r(rgb(base,.85+.32*rng()),-.201,h,z,.58,5.74,.45,trim)
    if(outer)continue
    if(berth||f%2===0){
     r(tar,-.55,h+.219,z,.38,4.61,.544)
     r(0x3e3b39,-.621,3.74,z,.405,.47,.905)
     for(let y=1;y<4;y+=1.335)r(iron,-.766,y,z,.16,.1,.186)
    }else if(f===3){
     p(steel,[0,3.55,z-2.9],[0,.4,z],.131,.25)
    }
   }
   // Cast-iron bollards, headed pins and a raised edge timber.
   r(base,-.094,3.719,(a+b)/2,.62,.668,b-a,trim)
   r(berth?ochre:tin,.26,4.228,(a+b)/2,.4,.238,b-a,trim)
   if(!outer){
    const col=j%2?ochre:iron
    r(tar,1.19,4.162,a+.8,1.25,.161,2.21)
    for(const s of sides){
     const z=a+.8+s*.521
     p(col,[1.19,4.23,z],[1.12,4.9,z],.257,.521,8)
     p(col,[1.116,4.87,z],[1.1,5.031,z],.394,.804,8)
    }
    if(j%5===0){
     for(const s of sides)p(ochre,[-.53,.096,a+s*.318],[-.53,4.414,a+s*.318],.056)
     for(let y=.3;y<4.377;y+=.411)p(ochre,[-.51,y,a-.327],[-.51,y,a+.327],.034)
    }
   }
   if(yardLamp(inner,j)){
    const x=inner?36.7:24.3,z=(a+b)/2,h=inner?23:17
    piles.push([id,x,h,z])
    r(0x424242,x,(4+h)/2,z,.328,h-4,.328,trim)
    p(iron,[x,h,z],[x-4,h+.63,z],.125,.273,0,trim)
    r(tar,x-4,h+.347,z,1.21,.391,1.66,trim)
    r(ochre,x-4,h+.115,z,1.07,.142,1.38)
    p(steel,[x,h-1.9,z],[x-3,h+.36,z],.056)
   }
 }
 // Local foundations under the varied corner angles are kept below the
 // wearing course to avoid a visible z-fight where wharves meet.
 r(0x605448,grade*.5,-.54,l/2,grade,8.82,l,trim)
 for(const off of (inner?[6,23.36]:[9,10.435])){
  r(iron,off,4.112,l*.5,.484,.049,l-.17,trim)
  r(0xa1978c,off,4.167,l*.5,.14,.069,l-.19,trim)
 }
 if(berth){
  for(const z of [31,157,283]){
   r(ochre,1.7,7.411,z,.178,6.68,.197,trim)
   r(0x163630,1.557,9.51,z,.53,1.837,1.74,trim)
   r(0xc7ddb6,1.279,9.51,z,.034,1.554,.84,trim)
   r(tar,1.656,10.636,z,.81,.331,2.11,trim)
  }
 }
 // A few loading lane markings and a historic narrow industrial spur.
 if(!outer){
  const marks=inner?31.813:19.3
  for(let j=0;j<l-6;j+=10.6)r(0xbdb493,marks,4.106,j+3,.16,.021,5.89)
  if(!inner)for(let j=0;j<l;j+=1.77)r(0x665441,9.7175,4.106,j,2.7,.034,.216)
 }
 function workshop(x,z,w,bays,h,type,i,sign=-1){
  const d=bays*9.11,height=h+top,rise=w*.108,g=type===0||type===3?4:5
  shadows.push([id,x,z,w,d])
  const tone=pick(shed),eave=pick([tin,iron,steel,roof])
  for(let q=0;q<bays;q++){
   const a=z+q*9.11,b=a+9.11
   for(const k of [0,1]){
    const X=x+w*k,side=k*2-1
    front((q%6===4&&type!==3)?3:type,tone,X,top,height,a,b,[.759,.72,.828,.923],!!k)
    if(k===0&&!outer){
     r(iron,X-.221,(height+top)*.5,a,.357,h,.39)
     const e=type===3?.39:2.51
     r(eave,X-e/2,top+h*.65,(a+b)/2,e,.189,9.08)
     p(steel,[X,top+h*.76,a],[X-e,top+h*.65,a],.069,.156)
     r(tar,X-.158,top+h*.7,a+4.48,.61,.384,.54)
    }
    const X1=X+side*.49
    board(g,rgb(type===3?off:tone,.757+.173*rng()),[[X1,height+.206,a],[X1,height+.206,b],[x+w*.5,height+rise,b],[x+w*.5,height+rise,a]],!!k,[.899,.924,.961,.92])
    if(q%4===1){
      r(iron,X-side*1.87,height+.67,a+4.4,1.25,1.34,1.22,trim)
      r(tin,X-side*1.87,height+1.41,a+4.4,1.55,.209,1.55,trim)
    }
   }
  }
  for(let k=0;k<=1;k++){
   const v=z+d*k,sz=k*2-1,n=Math.ceil(w/10)
   for(let j=0;j<n;j++){
    const a=x+j*w/n,b=x+(j+1)*w/n
    board(3,tone,[[a,height,v],[a,top,v],[b,top,v],[b,height,v]],!k,[.918,.722,.696,.93])
   }
   skin.face(tone,[at(x,height,v),at(x+w,height,v),at(x+w/2,height+rise,v)],!k,null,[atlas(13,0,.35),atlas(13,1,.35),atlas(13,.5,0)])
   for(const a of [x,x+w])p(tin,[a,height,v],[x+w/2,height+rise,v],.19,.39,0,trim)
  }
  if(type===1||type===2){
   const X=x+w*.5
   r(steel,X,height+rise+.34,z+d*.5,3.8,1.378,d*.978,trim)
   r(blue,X,height+rise+.588,z+d*.5,4.02,.644,d*.977,trim)
   r(tin,X,height+rise+1.28,z+d*.5,4.88,.391,d*.985,trim)
   if(!outer)for(let i=0;i<bays;i++)r(tin,X,height+rise+.644,z+9.11*(i+.5),4.37,1.3,.29)
  }
  if(sign>=0){
   const mid=z+d*.5,w=sign===0?39:22,u=w*.16
   r(iron,x-.095,height+1.56,mid,.32,u,w+.25,trim)
   front(15,white,x-.314,height+1.56-u/2,height+1.56+u/2,mid-w/2,mid+w/2,null,false,sign/4,(sign+1)/4)
  }
  if(!outer)for(let j=0;j<bays;j+=3){
   stevedores.push(at(x-2.01,top+h*.619,z+(j+.5)*9.11))
  }
 }
 const start=inner?75:outer?27:34
 const clear=id===2?83:inner?48:29
 let atZ=clear,index=0
 while(atZ+46<l-clear){
  const bays=Math.min(Math.floor((l-clear-atZ)/9.11),5+Math.floor(rng()*10))
  const w=25+rng()*22
  workshop(start+9*rng(),atZ,w,bays,9.6+4*rng(),(id+index)%4,index,id===2?0:!index&&id===5?1:!index&&id===9?2:!index&&id===4?3:-1)
  atZ+=bays*9.11+9+34*rng();index++
 }
 // Leaving a couple of wharves clear for rail sidings and bulk traffic
 // makes it easier to pick out the actual turning circle on approach.
 for(let j=0;j<Math.floor((l-39)/13.7)&&!outer;j++){
  if(rng()>.904)continue
  const a=15+j*13.7
  const n=inner?6:1+Math.floor(rng()*3)
  for(let b=0;b<n;b++){
   const x=(inner?43:12.88)+b*2.64
   const high=inner?1+Math.floor(rng()*2.5):1
   for(let i=0;i<high;i++){
    if(!inner&&rng()<.53)continue
    const y=top+2.59*i,row=pick([0,0,1,2,3,4,4,5,6,6,6,8,10,11]),side=inner?1:.95
    const ax=x-1.222,bx=x+1.222,h=y+2.56,z=a+12.15
    const dark=(i===high-1?1:.79)*side
    const col=rgb(white,dark)
    function boxFace(pts,back,type,sh){goods.face(col,pts.map(p=>at(...p)),back,sh,freight(row,type,back))}
    if(b===0||i>0||!inner)boxFace([[ax,h,a],[ax,y,a],[ax,y,z],[ax,h,z]],false,0,[1,.66,.73,.91])
    if(b===n-1||i>0||!inner)boxFace([[bx,h,a],[bx,y,a],[bx,y,z],[bx,h,z]],true,0,[.78,.68,.76,.89])
    boxFace([[ax,h,a],[ax,y,a],[bx,y,a],[bx,h,a]],true,3,[.79,.68,.62,.87])
    boxFace([[ax,h,z],[ax,y,z],[bx,y,z],[bx,h,z]],false,4,[1,.81,.77,1])
    if(i===high-1)boxFace([[ax,h,a],[ax,h,z],[bx,h,z],[bx,h,a]],false,2,[.943,.914,1,1])
   }
  }
 }
}
// Narrow trucks stand in ranks on both wings of the crossing road.
function staging(){
 const hard=new Stock('yard'),cargo=new Stock('boxes')
 let t=0
 for(const s of sides){
  const x0=s<0?-303:131
  for(let row=0;row<6;row++){
   for(let i=0;i<7;i++){
    const x=x0+i*24.4,z=-320.5+row*26.86
    if(row===5&&x> -151&&x<129)continue
    const h=3.991
    hard.face(rgb(white,.71+.28*rng()),[[x,h,z],[x,h,z+26.86],[x+24.4,h,z+26.86],[x+24.4,h,z]],false,[.938,.91,.985,.975],[atlas(9,0,0),atlas(9,0,1),atlas(9,1,1),atlas(9,1,0)])
   }
   if(row===0||row===3||row===5)continue
   for(let j=0;j<37;j++){
    const x=x0+9+j*4.12,z=-308+row*26.86
    if(rng()>.718||row===1&&x*s<187)continue
    const turn=.182*s+(row===2?pi:0),cs=Math.cos(turn),sn=Math.sin(turn)
    const at=(a,b,d)=>[x+a*cs+d*sn,4.074+b,z-a*sn+d*cs]
    const cab=rng()<.187
    trucks.push([x,z,turn,cab?1:0])
    const rowId=pick([0,1,2,3,3,4,4,4,5,6,6,6,9,10,11])
    const box=(ps,back,kind,sh)=>cargo.face(white,ps.map(a=>at(...a)),back,sh,freight(rowId,kind,back))
    const a=1.218,h=3.778,y=1.229,l=6.07
    const shade=[.818,.593,.719,.91]
    if(rng()<.879){
     for(const v of sides){
      box([[v*a,h,-l],[v*a,y,-l],[v*a,y,l],[v*a,h,l]],v===1,0,shade)
      box([[-a,h,l*v],[-a,y,l*v],[a,y,l*v],[a,h,l*v]],v<0,v<0?3:4,shade)
     }
     box([[-a,h,-l],[-a,h,l],[a,h,l],[a,h,-l]],false,2,[.82,.952,.926,.831])
    }
    t++
   }
  }
 }
 gl.part('Paving',hard)
 gl.part('Trailers',cargo)
}
for(const [name,ids] of [['Slip',[0,1,2]],['North',[3,4,5]],['South',[8,9,10,11]],['Roads',[6,7,12,13]]]){
 skin=new Stock('yard')
 trim=new Stock('trim')
 hardware=new Stock('iron')
 goods=new Stock('boxes')
 for(const id of ids)frontage(id)
 const low=[skin,trim,goods]
 if(name!=='Roads')bake([skin,hardware],low.concat(hardware),{n:17,r:3.1,bias:.027,trim:.118,slope:1.16})
 for(const [i,m] of [skin,trim,goods,hardware].entries()){
  if(!m.count)continue
  if(i===1||i===3){
   // The beams and post tops use vertex paint. Dropping their unused
   // projected UVs saves most of the repetitive data in the wharf.
   const colors=m.colors.map(x=>Math.round(x*255)/255)
   gl.part(name+i,{position:m.positions,index:m.indices,normal:m.normals,color:colors},m.name)
  }else gl.part(name+i,m)
  console.log(name+i,m.indices.length/3)
 }
}
drayage(gl)
staging()
writeFileSync('src/yard-lights.js','// Generated from build/wharf.mjs\nexport const doorways='+JSON.stringify(stevedores.map(p=>p.map(x=>+x.toFixed(2))))+'\nexport const masts='+JSON.stringify(piles.map(p=>p.map(x=>+x.toFixed(2))))+'\nexport const trucks='+JSON.stringify(trucks.map(p=>p.map(x=>+x.toFixed(3))))+'\nexport const footings='+JSON.stringify(shadows.map(p=>p.map(x=>+x.toFixed(2))))+'\n')
await gl.save('wharf')
