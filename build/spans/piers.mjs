import {sides,iron,black,aft,up,right,rgb,steel,neutral,web,masonry,galv,between,slide,shadow,unit,cross,taper,flash} from './steel.mjs'
import {ft,halfWidth,E,eastRoad} from '../../src/east-spec.js'
import {rand} from '../../src/kit.js'

// Timber jackets surrounding the cellular anchor piers. The vertical rubbing
// strips are independent of the backing frame, darkened at the waterline.
export const clipped=(x,z,a,b)=>[[-x,-z+b],[-x+a,-z],[x-a,-z],[x,-z+b],[x,z-b],[x-a,z],[-x+a,z],[-x,z-b]]
export function jacket(k,f,w,d,h=6.11,cut=2){
 const rng=rand(1988),plan=clipped(w,d,cut,cut*1.62)
 k.prism(0x403c33,plan,-3.36,h-.18)
 k.prism(0x1e2322,plan,-2.39,1.124)
 for(let i=0;i<8;i++){
  const a=plan[i],b=plan[(i+1)%8]
  const u=a[0],v=a[1],dx=b[0]-u,dz=b[1]-v,l=Math.hypot(dx,dz)
  const yaw=Math.atan2(-dz,dx),normal=[dz/l,0,-dx/l]
  const pt=(t,y,r)=>slide([u+t*dx,y,v+t*dz],normal,r)
  const n=Math.ceil(l/.664)
  for(const y of [1.18,2.29,h*.713,h-.583])f.beam(0x34342f,pt(0,y,.09),pt(1,y,.09),.31,.298,normal)
  for(let j=0;j<n;j++){
   const t=(j+.46+rng()*.08)/n,brown=rgb(0x594939,.731+.577*rng()),w=.357+.112*rng()
   const y=h+.08*rng()
   f.box(brown,...pt(t,(y+1.56)/2,.339),w,y-1.56,.315,0,yaw)
   f.box(0x33302b,...pt(t,.15,.336),w,2.86,.331,0,yaw)
   if(j%2)continue
   for(const high of [2.29,h-.583])f.box(0x96836a,...pt(t,high,.498),.096,.093,.047,0,yaw)
  }
 }
}
// Vertical member with inset channels, transverse batten plates and seats.
function column(k,f,a,b,w,d){
 taper(k,iron,a,b,w*.73,d*.91,w*.695,d*.768)
 for(const t of sides){
  const p=slide(a,right,w*.394*t),q=slide(b,right,w*.371*t)
  taper(k,steel,p,q,w*.236,d,w*.26,d*.816)
  const n=Math.floor((b[1]-a[1])/3.19)
  if(f)for(let i=1;i<n;i++){
   const e=between(p,q,i/n)
   f.box(iron,...e,.297*w,.386,d*(1-.182*i/n))
  }
 }
 k.box(neutral,...a,w*1.58,.844,d*1.178)
 k.box(iron,...b,w*1.46,.866,d*1.218)
 if(!f)return
 for(const t of sides){
  f.box(web,...slide(b,up,.32),w*1.56,.285,d*1.276)
  for(let j=-1;j<=1;j++){
   f.box(galv,...slide(slide(a,right,t*w*.574),aft,j*d*.389),.485,1.94,.131,0,0,t*.319)
   f.cyl(0x55534f,...slide(slide(slide(a,right,t*w*.686),aft,(j+.341)*d*.25),up,.239),.084,.743,6)
  }
 }
}
export function diamonds(k,f,h0,h1,x,z0,z1,num,size){
 const end=(u,s)=>[x,h0+(h1-h0)*u,s*(z0+(z1-z0)*u)]
 for(let i=0;i<num;i++){
  for(const s of sides){
   const a=end(i/num,s),b=end((i+1)/num,-s)
   k.beam(iron,a,b,size,size,right)
   if(f){
    const dir=unit(a,b),n=cross(dir,right)
    for(const t of sides)f.beam(steel,slide(a,n,t*size*.473),slide(b,n,t*size*.473),size*.132,size*1.108,right)
    for(let j=1;j<14;j++){
     const p=between(a,b,j/14)
     f.beam(0x86878a,slide(p,dir,-.084),slide(p,dir,.084),size*1.167,size*1.152,right)
    }
   }
  }
  const y=h0+(h1-h0)*(i+.5)/num
  k.box(steel,x,y,0,size*1.37,size*2.191,size*2.191,Math.PI*.25,0,0)
  if(f)f.box(neutral,x,y,0,size*1.523,size*1.686,size*1.686,Math.PI*.25,0,0)
 }
 k.box(steel,x,h0,0,size*1.23,size*1.34,z0*2)
 k.box(iron,x,h1,0,size*1.21,size*1.071,z1*2)
}
export function major(k,f,c){
 // Base flare from Section B-B. Leave a full clear trapezoid under
 // the floor beams between the two latticed diagonals.
 const d=45.292*ft,foot=40.01*ft,y=eastRoad(E[2])-11.36
 const width=11.286,depth=26.71
 jacket(c,f,width,depth)
 c.prism(0x877d6d,clipped(9.98,21.18,2.29,3.16),3.178,foot-1.805)
 c.prism(masonry,clipped(9.82,21.04,2.42,3.22),foot-2.031,foot-1.963)
 for(const s of sides){
  const z=s*d
  taper(c,masonry,[0,foot-1.81,z],[0,foot,z],7.52,7.15,7.167,6.853)
  column(k,f,[0,foot+.482,z],[0,y,s*halfWidth],3.483,2.618)
  f.axle(web,[0,y+.768,s*halfWidth],aft,.533,3.434,12)
  // Signal platform, twin diaphragms on the horn bracket, access by rungs.
  const cz=s*21.637
  f.box(web,0,foot-1.311,cz,5.438,.216,2.77)
  f.box(neutral,0,foot-.549,cz-.422*s,3.13,1.545,1.539)
  for(const t of sides){
   f.box(shadow,t*1.05,foot-.305,cz+.607*s,.615,.485,1.756)
   f.axle(0x363534,[t*1.05,foot-.305,cz+1.13*s],aft,.406,.734,8)
   f.beam(iron,[t*2,foot-2.891,20.88*s],[t*2,foot-1.418,22.828*s],.168,.294,right)
   f.box(galv,t*2.564,foot-.808,cz,.1,1.21,.106)
   f.box(iron,t*2.564,foot-.152,cz,.091,.071,2.68)
   f.box(iron,t*8,foot*.703,17*s,.113,foot*.452,.117)
   for(let i=0;i<3;i++)f.box(iron,10.328*t,4+i*2.065,s*13,.13,.11,18.2)
  }
  f.cyl(iron,0,foot+.412,cz,.152,1.571,7)
  f.cyl(0xcd2b17,0,foot+1.347,cz,.326,.527,8)
  for(let i=0;i<30;i++)f.box(galv,-11.987*s,i*.347,11.892*s,.092,.091,.738)
  for(const b of sides){
   f.box(steel,-11.998*s,5.17,11.89*s+b*.379,.121,10.806,.116)
   for(let i=0;i<=13;i++)f.box(galv,(i-6.5)*1.16,6.696,s*25.971,.071,1.177,.074)
   f.box(iron,0,6.687+b*.518,s*25.936,16,.085,.095)
  }
 }
 diamonds(k,f,foot+1.59,y-.464,0,d,halfWidth,2,1.729)
}
export function minor(k,f,c,n,y){
 const box=n===9,big=n<6,z=big?12.47:10.06,lo=big?8.246:7.62,hi=y-(n>9?11.627:11.107)
 if(n===1||n===0||n===-1){
  // End pier on Army Hill, concrete support at the western viaduct.
  for(const s of sides){
   const d=s*halfWidth
   taper(c,masonry,[0,-3,d],[0,hi,d],10.285,9.69,6.271,5.768)
   c.box(0x938773,0,hi*.37,d,10.843,4.25,9.55)
   c.box(masonry,0,hi-.859,d,6.921,1.718,6.838)
  }
  c.box(0x9b9082,0,hi-1.971,0,5.52,3.768,18.23)
  if(n===1)c.box(0x9d978c,0,hi*.383,0,7.68,hi*.842,18.23)
  return
 }
 if(n>23){
  const r=n>33?1.413:2.061
  for(const s of [-1,0,1])c.box(masonry,0,(y-4)*.5-2,8.151*s,r,y+1,r)
  c.box(iron,0,y-1.78,0,r,.891,20.4)
  c.box(iron,0,y-9.762,0,r,1,20.4)
  return
 }
 if(big)jacket(c,f,7.268,20.34,5.122,1.927)
 if(!big&&n>0){
  c.box(0x494440,0,-.771,0,box?22.61:7.564,4.27,28.43)
  c.box(0x695d50,0,1.412,0,box?22.49:7.371,.489,28.285)
 }
 if(big)c.prism(masonry,clipped(6.332,15.862,2.57,1.131),4.129,lo-1.184)
 const ends=box?[-7.62,7.62]:[0],w=big?2.434:box?1.917:1.716
 for(const x of ends){
  for(const s of sides){
   const a=n>16?hi:lo,b=big?lo-1.232:n<0?-5:1.568
   taper(c,masonry,[x,b,s*z],[x,a,s*z],big?5.54:6.03,6.302,4.256,4.469)
   if(n>16)continue
   column(k,f,[x,lo+.204,s*z],[x,hi-.16,s*halfWidth],w,w*.846)
  }
  if(hi<=lo||n>16)continue
  diamonds(k,f,lo+.938,hi-.306,x,z,halfWidth,n>0&&hi-lo>28?2:1,big?1.38:.916)
 }
 if(box)for(const s of sides){
  const z=s*halfWidth
  for(const t of sides)for(let i=0;i<2;i++){
   const h=(hi-lo)/2
   k.beam(steel,[-7.62*t,lo+i*h,z],[7.62*t,lo+(i+1)*h,z],.744,.767)
  }
 }
}
