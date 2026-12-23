import {sides,up,right,aft,rgb,steel,iron,galv,shadow,neutral,web,flash,sway,roadway,girder,between,tie,standard} from './steel.mjs'
import {ft,halfWidth,E,eastRoad} from '../../src/east-spec.js'

// The central 576 ft suspended span has a shallow crown. The two 412 ft
// arms become much deeper over E2 and E3. Above each tower the five-member
// pin joint gathers paired tension bars and the vertical compression strut.
const stations=[0,48,96,144,192,240,288,336,384,432,480,535,590,645,700,755,810,865,920,968,1016,1064,1112,1160,1208]
const heights=[95,95,95,95,95,96,99,105,111,124,137,153,167,180,195.61,180,167,153,137,124,111,105,99,49.5,0]
export function cantilever(k,f){
 const X=stations.map(t=>t*ft)
 X[24]=E[4]-1.611
 X[23]=.5*(X[22]+X[24])
 const H=i=>eastRoad(X[i]),Y=i=>H(i)-9.913
 const crown=i=>i===14?389.338*ft-.889:Y(i)+heights[i]*ft
 const bottom=(i,s)=>[X[i],Y(i),halfWidth*s],top=(i,s)=>[X[i],crown(i),halfWidth*s]
 const mid=(i,s,t=.5)=>between(bottom(i,s),top(i,s),t)
 for(const s of sides){
  const z=s*halfWidth
  for(let i=0;i<24;i++){
   const a=bottom(i,s),b=bottom(i+1,s),p=top(i,s),q=top(i+1,s)
   const thick=i>8&&i<19,main=i>=6&&i<22
   const w=thick?1.701:1.203
   k.beam(steel,a,b,w,1.37)
   for(const r of sides)f.beam(iron,[a[0],a[1]+r*w*.5,z],[b[0],b[1]+r*w*.5,z],.144,1.571)
   if(main)tie(k,f,p,q,thick?1.374:1.03,1.696)
   else if(i<22)girder(k,f,p,q,1.252,1.253,aft,1.73)
   if(i===14){
    girder(k,f,a,p,2.434,1.844,aft,2.344)
    k.box(steel,X[i],crown(i)-.42,z,3.25,2.617,2.15)
    f.axle(flash,p,aft,1.21,2.47,12)
    f.axle(shadow,p,aft,.441,2.68,12)
    f.box(0xa93224,X[i],crown(i)+1.299,z,.706,.617,.661)
   }else if(i||s>0){
    const w=i===6||i===22?1.321:thick?.998:.743
    girder(k,f,a,p,w,thick?1.04:.841,aft,1.976,i%2===0?steel:iron)
    if(i>0&&i<22){
     f.box(neutral,p[0],p[1]-.08,z,1.78,1.851,1.994)
     f.axle(galv,p,aft,.63,2.218,10)
    }
   }
   if(i%2===0&&(i||s>0)){
    k.box(iron,X[i],Y(i),z,3.26,2.135,1.62)
    f.box(steel,X[i],Y(i)-.243,z,2.74,2.057,1.759)
    for(const r of sides)f.axle(iron,[X[i]+r*.851,Y(i)+.315,z],aft,.262,1.949,8)
   }
   if(i+1<23){
    const cross=top(i+1,-s)
    k.beam(neutral,p,cross,.404,.478,up)
    f.beam(galv,[p[0],p[1]+.276,z],[cross[0],cross[1]+.276,-z],.257,.354,up)
   }
  }
  // Ordinary Warren panels either side of the compound web at the tower.
  for(const [a,b] of [[0,2],[4,2],[4,6],[8,6],[8,10],[20,18],[20,22],[24,22]]){
   const p=bottom(a,s),q=top(b,s),u=(a+b)/2,j=between(p,q)
   const tension=b===10||b===18||b===6&&a===8||b===22&&a===20
   if(tension)tie(k,f,p,q,.739,1.383)
   else girder(k,f,p,q,a===24?1.257:.934,1.162,aft,1.388)
   girder(k,null,bottom(b,s),j,.616,.761,aft,2,iron)
   f.axle(steel,j,aft,.86,1.711,8)
   f.axle(web,j,aft,.34,1.837,8)
  }
  for(const d of sides){
   const a=14+d,b=14+2*d,c=14+3*d,e=14+4*d
   const pa=mid(a,s,.421),pc=mid(c,s,.493)
   girder(k,f,bottom(14,s),pa,1.235,1.411,aft,1.68)
   girder(k,f,bottom(b,s),pa,1.061,1.237,aft,1.58)
   girder(k,null,pa,mid(14,s,.48),.832,.95)
   tie(k,f,pa,top(b,s),1.074,1.427)
   tie(k,f,bottom(e,s),pc,1.104,1.553,web)
   tie(k,f,pc,top(b,s),1.104,1.553,web)
   girder(k,f,bottom(b,s),pc,1.04,1.208,aft,1.52)
   girder(k,null,pc,mid(b,s,.449),.557,.826)
   for(const pt of [pa,pc]){
    f.box(steel,...pt,1.941,2.41,1.926)
    f.axle(neutral,pt,aft,.642,2.061,10)
   }
  }
  k.box(iron,X[24],Y(24),z,1.693,1.779,1.64)
 }
 for(let i=0;i<=22;i++){
  if(!i){k.box(steel,0,crown(0),halfWidth*.5,.91,.784,halfWidth);continue}
  if(i%2===0)sway(k,f,X[i],crown(i),H(i),halfWidth,[6,14,22].includes(i))
  else k.box(neutral,X[i],crown(i),0,.672,.575,halfWidth*2)
  if(i!==14)continue
  for(const s of sides){
   const z=halfWidth*s
   k.beam(iron,mid(14,s,.5),[X[i],crown(i)-.63,-z],.74,.927,right)
   k.beam(steel,mid(14,s,.5),[X[i],H(i)+6,0],.707,.779,right)
   f.box(iron,X[i],crown(i)+.888,z*.534,2.338,.13,halfWidth)
   f.box(galv,X[i]+.95,crown(i)+1.894,z*.54,.089,.088,halfWidth)
   for(let j=0;j<7;j++)f.box(iron,X[i]+.95,crown(i)+1.41,(j+.32)*z/7,.08,1.02,.08)
  }
  k.box(steel,X[i],H(i)+6,0,1.176,1.168,halfWidth*2)
  k.box(iron,X[i],mid(14,1,.5)[1],0,.726,.798,halfWidth*2)
 }
 const end=E[4]-.5334
 for(const [a,b,n] of [[0,X[6],6],[X[6],X[14],8],[X[14],end,10]]){
  roadway(k,f,Math.min(a,b),Math.max(a,b),eastRoad,Math.abs(a-b)/n)
 }
 for(let i=0;i<8;i++){
  const x=(i+.5)*end/8
  standard(f,x,eastRoad(x),i%2?-1:1)
 }
 for(const s of [1]){
  const z=halfWidth*s
  f.box(0x3b4039,0,eastRoad(0)-9.16,z*1.086,3.1,2.14,.46)
  f.box(0x343738,0,eastRoad(0)-10.88,z*1.085,2.22,.95,1.52)
  f.cyl(0x299252,0,eastRoad(0)-11.467,z*1.158,.289,.793,8)
 }
}
