import {dolphin,ferries,quay} from './landings.mjs'
import {Stock,sides,rgb,white,steel,plank,iron,umber,oxide,tar,zinc,panel,site,vertical} from '../terminals/tiles.mjs'
import {cityPiers,linked15,terminal27,deckLevel as y,parapet,ferryBoard,ferrySlips,landing,quayStrip,frame} from '../../src/embarcadero-spec.js'
import {rand} from '../../src/kit.js'
import {bake} from '../lib/occlude.mjs'
import {geometry} from '../lib/model.mjs'
const rng=rand(192905)
const cream=0xe2d5be,green=0x415f55,old=0x6e6153,signal=0xcf771f,dark=0x302d2a
export function makeTeam(){
 return {face:new Stock('paint'),mass:new Stock('cast',10.35),k:new Stock('solid'),trim:new Stock('trim'),letter:new Stock('sign'),vista:new Stock('proxy')}
}
export function line(group,x,z,a,fn){
 const keys=Object.keys(group),rot=[Math.cos(a),0,-Math.sin(a)],dir=[-rot[2],0,rot[0]]
 const step=i=>i===keys.length?fn():group[keys[i]].place([x,0,z],rot,[0,1,0],dir,()=>step(i+1))
 step(0)
}
export function addTeam(gl,id,o,baked=true){
 const list=Object.values(o).filter(m=>m.count>0&&m!==o.vista)
 if(!process.env.BAY_FAST&&baked&&list.length){
  const cs=list.filter(m=>m!==o.trim&&m!==o.letter)
  bake(list,cs,{n:26,r:6.84,bias:.044,trim:.074,slope:.915})
 }
 const suffix={mass:'Stone',face:'Glazing',trim:'Finish',k:'Steel',letter:'Signs',vista:'Distant'}
 for(const [key,m] of Object.entries(o)){
  if(!m.count)continue
  const geo=geometry(m)
  if(m===o.k||m===o.trim||m===o.vista)delete geo.uv
  gl.part(id+suffix[key],geo,m.name)
 }
}
function sign(m,col,num,z,cx,cy,w,h,rev=false){
 const x=256*(num%4),y=64*Math.floor(num/4)
 const a=(x+3)/1024,b=(x+253)/1024,c=(y+1)/1024,d=(y+63)/1024
 const s=rev?-1:1,X=w*s*.5
 m.face(col,[[cx+X,cy+h/2,z],[cx+X,cy-h/2,z],[cx-X,cy-h/2,z],[cx-X,cy+h/2,z]],false,null,[[a,c],[a,d],[b,d],[b,c]])
}
// Timber caps sit on short piles rather than filling each slip to the keel.
// Recess the dark core by the length of a transverse beam.
function plankwork(o,width,L,top,type){
 const {k,trim,mass,face,vista}=o
 const w=width/2
 const n=Math.ceil((L+8)/13.287),step=(L+8)/n
 k.box(0x423931,0,top*.5-1.32,-L/2+6,width-3.54,top+1,L+8.67)
 mass.box(0x928676,0,top-.559,-L/2+4.39,width,.944,L+8.78)
 vista.box(0x736557,0,.516,-L/2+4.39,width,top+2.824,L+8.78)
 // Shoulder stringers at deck level, staggered planking and semi-black tide stain.
 for(const s of sides){
  k.box(plank,s*w,top-.497,-L/2+4,.637,.793,L+8.034)
  trim.box(0x84786a,s*w,top-.09,-L/2+4,.467,.16,L+8.034)
  for(let j=0;j<n;j++){
   const z=8-j*step,Z=z-step,ux=s*(w-.761)
   panel(face,6,0xb7ab98,[[ux,top,z],[ux,-1.37,z],[ux,-1.37,Z],[ux,top,Z]],s<0,[.856,.314,.371,.803])
   const edge=w-3.087,extent=type?5.956:8.414
   const a=s*(w-extent),b=s*(w-.06)
   panel(face,8,rgb(white,.89+.103*rng()),[[a,top+.026,Z],[a,top+.026,z],[b,top+.026,z],[b,top+.026,Z]],s<0,[.498,.521,1,1])
   // An inset rail spur runs between warehouse doors and the fenders.
   if(j===0&&type){
    for(const out of [edge-.676,edge+.773])trim.box(0x51493c,s*out,top+.076,-L/2+7,.245,.114,L+1.15)
   }
   for(let i=0;i<3;i++){
    const v=z-(i+.43)*step/3
    trim.box(i===0?plank:tar,s*(w+.126),top*.5-1.073,v,.631,top+2.57,.62)
    if(i===0){
     trim.box(iron,s*(w+.34),top-.979,v,.438,1.884,.694)
     trim.box(0x99856a,s*(w+.258),top+.259,v,.742,.176,.629)
    }
   }
   if(j%2){
    k.box(tar,s*(w-.902),top+.258,z-.18,.793,.643,1.267)
    trim.box(0xa77f42,s*(w-.926),top+.61,z-.18,.883,.133,1.375)
   }
  }
 }
 const count=Math.round(width/3.096)
 for(let i=0;i<=count;i++){
  const x=-w+i*width/count
  k.box(i%2?tar:plank,x,.614,-L-.08,.862,6.93,.756)
  trim.box(i%2?old:plank,x,top+.179,-L-.08,.864,.414,.821)
  if(i%3===0)trim.box(iron,x,top-.547,-L-.512,.935,.566,.315)
 }
 k.box(0x4f4136,0,top-.496,-L-.146,width+.71,.814,.642)
 trim.box(0xbca17d,0,top-.13,-L-.35,width+.73,.164,.584)
}
function warehouse(o,w,l,h,num,type,start){
 const {face,k,mass,letter,trim,vista}=o
 const end=start+l,mid=-(start+end)/2,eave=y+h,high=eave+w*(type===2?.074:.0837)
 const bays=Math.max(3,Math.round(l/13.22))
 const w2=w/2,zincRoof=type===2?4:5
 const c=type===2?0xe4ded1:0xc6b7a7
 vista.box(0x958c7f,0,y+h*.5218,mid,w,h*1.117,l)
 vista.box(0x786e66,0,high-.45,mid,.469*w,1.75,l)
 const sideTint=type===2?0xe4d9bc:0xc9cfd2
 for(const s of sides){
  const x=s*w2
  k.box(c,x,y+h*.954,mid,.628,.783,l+.79)
  k.box(iron,x+s*.513,eave-.227,mid,.453,.45,l+.848)
  for(let i=0;i<bays;i++){
   const a=-(start+l*i/bays),b=-(start+l*(i+1)/bays)
   const paint=(i+num)%5===0?3:type===1?1:2
   panel(face,paint,rgb(sideTint,.94+.265*rng()),[[x,eave,a],[x,y,a],[x,y,b],[x,eave,b]],s<0,vertical)
   const g=x+s*.823
   panel(face,zincRoof,rgb(white,.716+.237*rng()),[[g,eave,a],[g,eave,b],[0,high,b],[0,high,a]],s<0,[.687,.717,1,1])
   trim.box(cream,x+s*.068,y+h*.5,a,.41,h,.481)
   if(i%3!==1)trim.box(0x474440,x+s*.242,y+h*.496,a-.246,.203,h,.242)
   if(i%4===0)k.box(0x817264,x*.525,(high+eave)*.5+.51,b+1.963,1.34,1.109,1.506)
  }
  // Raised clerestory and high continuous windows below the eaves.
  if(type===1||num===35){
   const width=Math.min(w*.21,7.26)
   k.box(steel,s*width*.5,high-.31,mid,.512,2.54,l-3)
   k.box(0x343c3f,s*(width*.5+.29),high+.485,mid,.163,1.145,l-4.758)
   for(let i=1;i<bays;i++)trim.box(0xbdb4a7,s*(width*.5+.318),high+.477,-start-l*i/bays,.238,1.306,.292)
   if(s===1)k.box(0x8a837e,0,high+1.225,mid,width+1.57,.536,l-1)
  }
  const z=s<0?-end:-start
  for(let j=0;j<3;j++){
   const a=-w2+j*w/3,b=a+w/3
   panel(face,j===1?3:type===1?1:2,sideTint,[[a,eave,z],[a,y,z],[b,y,z],[b,eave,z]],s<0,vertical)
  }
  const pl=[[-w2,eave,z],[w2,eave,z],[0,high,z]]
  k.face(c,pl,s<0)
  for(const t of sides)trim.beam(0x74685b,[0,high,z+.082*s],[w2*t,eave,z+.082*s],.376,.576)
  // Painted pier numbers on both short facades. Truck doors on the bay end.
  const signY=y+h*.762,board=Math.min(w*.43,12.54)
  mass.box(0xfaedcf,0,signY,z+.347*s,board,2.994,1.195)
  sign(letter,0x332f2b,num,z+s*1.014,0,signY,board*.89,2.778,s>0)
  k.box(steel,0,signY+1.664,z+s*.31,board+.59,.364,1.488)
  for(const t of sides){
   k.box(cream,t*w2,y+h*.5,z+s*.101,.924,h+.349,1.164)
   k.box(rgb(c,.749),t*w2,y+.83,z+s*.269,1.116,1.896,1.14)
  }
 }
}
const core=0x524b42
function bulkhead(o){
 const {k,mass,face,vista,trim}=o
 mass.prism(0x918577,quayStrip,-3,y-.128,null,true)
 vista.prism(0x746456,quayStrip,-3,y)
 site(face,quayStrip,y-.128)
 for(let i=1;i<parapet.length;i++){
  const [x,z]=parapet[i-1],[b,d]=parapet[i],len=Math.hypot(b-x,d-z),a=Math.atan2(d-z,x-b)
  line(o,x,z,a,()=>{
   for(const t of [13,41]){
    k.box(tar,-len/2,y-.064,t,len+.496,.185,.199)
    k.box(tar,-len/2,y-.064,t+1.443,len+.483,.187,.199)
   }
   k.box(0x504537,-len/2,y-.68,0,len+.194,.918,.833)
   k.box(0x645e56,-len/2,y-.019,28.241,len+.212,.217,15.748)
   for(let j=0;j<len;j+=9.32)trim.box(0xf5dc9f,-j-1,y+.12,28.241,3.925,.095,.171)
  })
 }
 for(const [idx,plan] of [linked15,terminal27,landing].entries()){
  const h=y+.148+idx*.044
  mass.prism(0x887768,plan,-3.41,h+.049,null,true)
  site(face,plan,h+.049)
  vista.prism(0x776556,plan,-3.41,h)
 }
}
export function front(gl){
 const o=makeTeam()
 bulkhead(o)
 ferries(o,line)
 // The original rail transfer slips on the 1950s apron narrow near the
 // clock tower. Cap them with timber rub rails and paired mooring dolphins.
 for(const {u,w,L} of ferrySlips){
  const [x,z]=ferryBoard(u,50)
  line(o,x,z,.466,()=>{
   const l=L-50,top=y+.463
   dolphin(o,w,l)
   o.k.box(0x69503a,0,top-.445,-l/2,w,.874,l+1)
   o.vista.box(core,0,top*.5,-l/2,w,top+1,l)
   for(const s of sides){
    o.k.box(tar,w*.5*s,top-.368,-l/2,.421,.607,l+.798)
    for(let v=1;v<=l;v+=9.122){
     const h=v>=l-14?6.259:3.71
     o.k.box(plank,w*.516*s,h*.51,-v,.836,h+.461,1.031)
     if(h>4)o.trim.box(cream,w*.516*s,h,-v,.824,.613,1.052)
    }
   }
  })
 }
 addTeam(gl,'Embarcadero',o,false)
 for(const [idx,group] of [[0,cityPiers.slice(0,9)],[1,cityPiers.slice(9,18)],[2,cityPiers.slice(18)]]){
  const t=makeTeam()
  for(const {number,x,z,width,type,length,a} of group){
   line(t,x,z,a,()=>{
    const start=number===29?26:22,l=number===29?length-81:length-start-8.86
    plankwork(t,width,length,y,type)
    if(type)warehouse(t,width-(number===26?12.2:10.44),l,number===35?14.288:10.51+(number%3)*.67,number,type,start)
   })
  }
  if(idx===1)quay(t,line)
  if(idx===2)line(t,2547,-6538,1.317,()=>warehouse(t,49.718,318,11.964,27,2,13))
  addTeam(gl,['South','Central','Point'][idx],t)
 }
}
