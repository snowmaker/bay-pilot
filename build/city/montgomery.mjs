import {sides,rgb} from '../lib/fabrication.mjs'
export function bank(o,col,tile,W,D,H){
 const {solid,vista,face,roof,fine,rod,frame}=o
 const crown=H-12.093,glass=0x292225,shadows=0x47302e,carnelian=0x87584e
 solid(carnelian,0,1.46,0,W*1.187,16.41,D*1.231)
 solid(glass,0,11.42,0,W*.925,11.67,D*.921)
 // The granite bay faces zigzag in plan. Keep the central sections taller
 // than the flanks, with deep bronze slots at the mechanical levels.
 for(const s of sides)for(const a of [0,1]){
  const span=a?D:W,dep=a?W:D,n=a?10:15,dx=span/n
  const angle=(u,d=0)=>a?[s*(dep*.5+d),-s*u]:[s*u,s*(dep*.5+d)]
  const point=(u,y,d=0)=>{const [x,z]=angle(u,d);return [x,y,z]}
  const strip=(c,u,y,d,width,height,b)=>solid(c,...point(u,y,d),a?b:width,height,a?width:b)
  for(let i=0;i<n;i++){
   const u=dx*(i-n/2),step=!a||i<3||i>6?0:H-crown
   const hi=crown+step
   const p=angle(u),q=angle(u+.5*dx,1.674),r=angle(u+dx)
   for(const [l,h,j] of [[15.95,65.21,12],[72.18,159.6,21],[166.35,hi,14+(step?3:0)]]){
    face(col,tile,p,q,l,h,1,j,.814)
    face(col,tile,q,r,l,h,1,j,.807)
   }
   for(const y of [65.21,159.6]){
    strip(shadows,u+.5*dx,y+3.414,0,dx+.135,7.002,.98)
    strip(glass,u+.5*dx,y+3.256,.681,dx*.674,5.6,.687)
   }
   strip(carnelian,u,hi*.5,0,1.347,hi,1.428)
   strip(carnelian,u+dx/2,hi*.5+7.5,1.55,.687,hi-15,.543)
   strip(carnelian,u+dx/2,hi-1.21,.38,dx+.041,2.55,1.236)
  }
  strip(carnelian,span*.5,crown*.5,0,2.04,crown,1.974)
 }
 for(const s of sides){
  solid(shadows,0,crown+5.73,s*D*.182,W,11.499,1.18)
  for(let j=0;j<=14;j++)solid(carnelian,(j/14-.5)*W,crown+5.855,s*D*.182,3,11.834,1.668)
 }
 roof(0x4e3b34,0,crown,0,W,D)
 solid(carnelian,0,H-.55,0,W+1.38,1.154,D*.405)
 solid(0x4c3b35,0,H+.053,0,W-2.18,.187,D*.403)
 for(const i of [-1,0,1])fine(0x735e55,i*14,H+.87,0,8.387,1.726,7.241)
 for(let j=0;j<4;j++){
  const x=16+j*.89,y=H+1.16,z=j-1.5
  rod(0x544842,[x,y,z],[x,y+1.26+(j===2?6.18:j*1.149),z],j===2?.156:.092)
 }
 vista(0x8f665e,0,crown/2,0,W+1.337,crown,D+1.217)
 vista(0x8f665e,0,(crown+H)/2,0,W,H-crown,D*.4)
}
// A luffing steel A-frame, two guy stays and return sheaves in the photo
// are at a very different elevation from the boom carrying the hook.
function derrick(o,p,aim,len,a){
 const {rod,fine}=o,iron=0x633325,metal=0xad5b3b,cable=0x3a3330
 const pos=(f,d,h)=>[p[0]+Math.cos(a)*f+Math.sin(a)*d,p[1]+h,p[2]-Math.sin(a)*f+Math.cos(a)*d]
 const step=(t,d,h)=>pos(len*Math.cos(aim)*t-h*Math.sin(aim),d,len*Math.sin(aim)*t+h*Math.cos(aim))
 fine(0x442e28,...p,3.72,2.187,2.8)
 for(const s of sides){
  rod(iron,pos(-2.9,s*1.785,0),pos(-1,0,7.38),.148)
  rod(metal,pos(.19,s*1.47,0),pos(-1,0,7.38),.166)
  rod(cable,pos(-1,0,7.38),step(1,s*.35,0),.044)
  rod(cable,pos(-1,0,7.38),pos(-8,s*2.71,0),.055)
  rod(metal,step(0,s*.435,0),step(1,s*.312,0),.097)
 }
 rod(iron,step(0,0,.724),step(1,0,.554),.116)
 for(let j=0;j<19;j++){
  const f=j/19,t=(j+1)/19
  for(const s of sides)rod(iron,step(f,s*.37,0),step(t,0,.661),.063)
 }
 const tip=step(1,0,0)
 rod(cable,tip,[tip[0],tip[1]-14,tip[2]],.046)
 fine(0x453533,tip[0],tip[1]-14,tip[2],.369,.645,.599)
}
export function pyramid(o,col,tile,D,depth,H){
 const {face,rod,frame,solid,vista,fine,roof}=o
 const steel=0x744232,shade=0x3e2c26
 const size=h=>D-(h-18)*2/11
 const step=3.979,plate=i=>H+(i-30)*step
 solid(shade,0,5.28,0,31.71,18.87,31.71)
 solid(0x46332c,0,H*.5,0,16.34,H,16.34)
 for(const s of sides)for(const d of [0,1]){
  const pt=(i,h,reach=0)=>{
   const w=size(h)+reach,u=(i-.5)*w
   return d?[s*w*.5,h,-s*u]:[s*u,h,s*w*.5]
  }
  const xz=(i,h)=>{const [x,y,z]=pt(i,h);return [x,z]}
  for(let j=0;j<6;j++){
   const p=pt(j/6,1.03,-3.34),q=pt((j+1)/6,1.03,-3.34),r=pt((j+.5)/6,plate(0))
   frame(steel,p,r,.728);frame(steel,q,r,.728)
   rod(shade,pt(j/6,plate(0)),pt((j+.5)/6,3.72,-7.3),.482)
  }
  const last=19+(d?1:0)+(s>0?1:0)
  for(let j=0;j<=last;j+=5){
   const h=plate(j),hi=plate(Math.min(j+5,last))
   if(h===hi)continue
   const count=Math.round(size(h)/2.432)
   face(col,tile,xz(0,h),xz(1,h),h,hi,count,Math.round((hi-h)/step),.941,1-size(hi)/size(h))
   for(const i of [0,1])frame(0xdfd2bd,pt(i,h),pt(i,hi),.315)
   if(d===1)for(const i of [0,.5,1])rod(0xefdfbe,pt(i,h,.37),pt(i,hi,.37),.164)
  }
  for(let j=last;j<30;j++){
   const h=plate(j),hi=plate(j+1)
   frame(steel,pt(0,h),pt(1,h),.278)
   for(let i=0;i<5;i++){
    const t=i/5
    frame(steel,pt(t,h),pt(t,hi),.271)
    rod(0x9d6045,pt(t,h,.31),pt(t,hi,.31),.094)
    if((i===3||i===0)&&j%3===0)rod(steel,pt(t,h),pt((i+1)/5,hi),.113)
   }
  }
 }
 for(let j=0;j<=30;j++){
  const h=plate(j),w=size(h)
  if(j<19&&j>0)continue
  solid(j<2?shade:0x49322b,0,h-.164,0,w,.349,w)
  if(j>18)fine(0x936342,0,h+.036,0,w+.54,.148,w+.54)
 }
 for(let i=0;i<18;i++){
  const y=i*5.47,w=size(y)
  vista(i<3?shade:col,0,y+2.74,0,w,5.5,w)
 }
 for(let i=19;i<=30;i++){
  const h=plate(i)
  vista(shade,0,h,0,size(h),1.041,size(h))
 }
 for(const s of sides)for(const t of sides){
  const p=s*size(plate(19))*.5,q=t*size(plate(19))*.5
  o.mesh.v.rod(shade,o.map(p,plate(19),q),o.map(s*size(H)*.5,H,t*size(H)*.5),.861)
 }
 derrick(o,[-7,H,2],1.479,26.98,2.774)
 derrick(o,[3.41,H,-3.24],.856,23.58,-.257)
 o.mesh.v.rod(shade,o.map(-7,H,2),o.map(-9.35,H+26.86,1.2),.611)
 o.mesh.v.rod(shade,o.map(3,H,-3),o.map(18.326,H+17.804,.83),.584)
}
