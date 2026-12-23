// Painted structural steel and a double road deck, after the 1958–63
// conversion. Local X follows traffic, Z is transverse, +Y is up.
import {Stock,V,sides,unit,sum,scaled,slide,up,right,aft,rgb,cross,T} from '../lib/fabrication.mjs'
export {Stock,V,sides,unit,sum,scaled,slide,up,right,aft,rgb,cross,T}
export const iron=0x8e9092,galv=0xb2b0a8,shadow=0x474951,neutral=0x797c80,bare=0x504d4e,
 steel=0x9e9ea0,flash=0xb9b7ae,web=0x686b72,pan=0x867e75,masonry=0xa1998a,black=0x302e2c
export const between=(p,q,t=.5)=>p.map((x,i)=>x+(q[i]-x)*t)
export const gap=(p,q)=>Math.hypot(...p.map((x,i)=>x-q[i]))
export function taper(k,c,p,q,w0,d0,w1,d1){
 const corners=([x,y,z],w,d)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[x+a*w/2,y,z+b*d/2])
 const lo=corners(p,w0,d0),hi=corners(q,w1,d1)
 k.face(c,lo,true);k.face(c,hi)
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  k.face(c,[lo[i],lo[j],hi[j],hi[i]])
 }
}
// Add a deep open member with battens on the exposed faces. Its web and
// lacing live in different LODs so distant spans retain their silhouette.
export function girder(k,f,p,q,w,d,axis=aft,step=1.5,c=steel){
 const dir=unit(p,q),n=cross(dir,axis),m=cross(n,dir),length=gap(p,q)
 k.beam(rgb(c,.581),p,q,w*.87,d*.58,axis)
 for(const s of sides){
  const h=s*w*.443
  k.beam(c,slide(p,n,h),slide(q,n,h),w*.114,d,axis)
 }
 if(!f)return
 const count=Math.max(2,Math.ceil(length/step)),strap=Math.min(.105,w*.174)
 for(let j=0;j<count;j++){
  const t=j/count,u=(j+1)/count
  const a=slide(between(p,q,t),n,w*(j%2?-.45:.45)),b=slide(between(p,q,u),n,w*(j%2?.45:-.45))
  for(const s of sides){
   const z=s*(d*.464)
   f.beam(c,slide(a,m,z),slide(b,m,z),strap,.046,m)
  }
 }
 for(let i=0;i<=length/4;i++){
  const point=slide(p,dir,Math.min(length-.16,i*4+.17))
  f.beam(iron,slide(point,n,-w*.53),slide(point,n,w*.53),.195,d*1.046,axis)
 }
}
// Cross-frame sway braces protect the upper deck clearance. Crosswise
// chords have a cutback at each corner and lighter diagonal bracing.
export function sway(k,f,x,y,h,z,large=false){
 k.box(steel,x,y,0,.905,large?1.38:.795,z*2)
 const depth=Math.min(y-h-5.58,large?7.42:4.28)
 if(depth<1)return
 for(const s of sides){
  const a=[x,y-depth,s*z],b=[x,y,s*(z-depth*1.13)]
  k.beam(iron,a,b,large?.72:.512,large?.82:.48,right)
  k.beam(steel,[x,y-depth*.31,s*z],[x,y,s*(z-depth*.3)],.341,.48,right)
  if(f){
   f.beam(flash,a,b,.608,.604,right,.074)
   f.box(iron,x,y-depth*.5,s*(z-depth*.25),.43,.19,depth*.54)
   f.box(iron,x,y,s*z,1.46,large?2.38:1.16,2.27)
  }
 }
}
// Built-up eyebars, multiple strips sharing a pin.
export function tie(k,f,p,q,w,d,c=iron){
 for(const z of sides)k.beam(c,slide(p,aft,d*z*.36),slide(q,aft,d*z*.36),w,d*.245)
 if(!f)return
 f.beam(web,p,q,w,.146)
 for(const pt of [p,q]){
  f.axle(c,pt,aft,w*.96,d*1.17,8)
  f.axle(0x888584,pt,aft,w*.418,d*1.29,8)
 }
}
// Each construction bay is laid out on a straight chord, then seated on
// the bridge grade. Transverse frames remain vertical during this shear.
export function roadway(k,f,a,b,h,pitch=14.63,lines=true,spacing=10.06){
 const count=Math.max(1,Math.round((b-a)/pitch)),l=(b-a)/count
 const pt=(x,y,z)=>[x,h(x)+y,z]
 const bar=(o,c,x1,x2,y,z,w,d=w,flange=0)=>o.beam(c,pt(x1,y,z),pt(x2,y,z),w,d,aft,flange)
 for(let i=0;i<count;i++){
  const x=a+i*l,v=x+l,m=x+.5*l
  for(const base of [0,-8.1534]){
   const r=base===0
   bar(k,r?0x635e59:0x413f3d,x-.024,v+.024,base-.279,0,.56,spacing*2-.46)
   for(const s of sides){
    const z=(spacing-.537)*s
    bar(k,r?0x95958e:0x656363,x,v,base+.364,z,.831,.408)
    bar(k,r?neutral:0x625e5b,x,v,base-1.05,z,.976,.602)
    if(f){
     bar(f,flash,x,v,base+.977,z,.106,.142)
     bar(f,0xa6a39b,x,v,base-.104,z,.394,.631)
     for(let j=0;j<6;j++)f.box(iron,...pt(x+l*j/6,base+.843,z),.073,.309,.081)
     if(!r)bar(f,neutral,x,v,base+1.32,z,.092,.083)
    }
   }
   if(f){
    // Floor beams, stringers and underdeck working walk.
    for(let j=-5;j<=5;j++){
     bar(f,r?web:0x5f6064,x,v,base-.879,j*1.635,.709,.219)
     bar(f,r?steel:iron,x,v,base-1.26,j*1.635,.082,.341)
    }
    f.box(r?neutral:web,...pt(x,base-1.27,0),.788,1.43,spacing*2)
    f.box(r?steel:iron,...pt(x,base-2.,0),.981,.163,spacing*2)
   }
  }
  for(const s of sides){
   const t=pt(x,-10.176,spacing*s),q=pt(v,-10.176,-spacing*s)
   k.beam(neutral,t,q,.467,.481,up)
   if(f){
    const n=cross(unit(t,q),up)
    for(const j of sides)f.beam(iron,slide(t,n,j*.253),slide(q,n,j*.253),.15,.54,up)
    f.box(steel,...pt(x,-10.278,s*(spacing-.296)),2.17,.612,2.31)
   }
  }
  k.box(iron,...pt(x,-10.265,0),.76,.801,spacing*2)
  if(!lines||!f)continue
  for(const z of [-5.175,-1.725,1.725,5.175]){
   f.face(0xcabfa9,[pt(m-2.2,.049,z-.08),pt(m-2.2,.049,z+.08),pt(m+.9,.049,z+.08),pt(m+.9,.049,z-.08)])
  }
  for(const side of sides){
   bar(f,side>0?0xbeab76:0xe0d8c5,x,v,.057,side*8.636,.015,.142)
  }
 }
}
export function standard(f,x,y,s=1){
 // A single pole with a curved bracket, plus a long mercury-vapour lantern.
 f.cyl(0x6d6a63,x,y+4.14,s*9.452,.106,8.31,6)
 f.beam(iron,[x,y+8.18,9.452*s],[x,y+9.11,8.61*s],.168,.165,right)
 f.beam(iron,[x,y+9.11,8.61*s],[x,y+9.493,6.769*s],.129,.136,right)
 f.box(iron,x,y+9.462,s*6.542,.384,.29,.92,0,0,0)
 f.box(0xede7ce,x,y+9.284,s*6.54,.312,.105,.732)
}
