// Two traffic levels and the original 30 ft Warren system. The lower
// chord is the clearance datum. All fittings stop above its bottom plate.
import {sides,up,aft,right,unit,slide,gap,between,cross,steel,iron,flash,web,bare,neutral,shadow,galv} from './steel.mjs'
import {ft,lane,pitch,depth} from '../../src/west-spec.js'
const a=pitch*.5,lower=-depth+.56,upper=-1.12
export function floor(k,f){
 for(const [y,paint] of [[0,0x605d5b],[-8.1534,0x484746]]){
  const shade=y<0?0x66646a:0x727274
  k.box(paint,0,y-.227,0,pitch+.034,.454,19.58)
  for(const s of sides){
   const z=9.234*s
   k.box(iron,0,y+.263,z,pitch,.712,.371)
   f.box(steel,0,y+.718,z,pitch,.162,.186)
   f.box(galv,0,y+.975,z,pitch,.112,.153)
   for(let j=0;j<4;j++)f.box(iron,-a+j*pitch*.25,y+.717,z,.138,.661,.138)
  }
  // Riveted transverse plate girder, stringers and stiffeners. The
  // lowest steel under the running lanes belongs to the wind truss.
  k.box(shade,-a,y-1.23,0,.279,1.573,lane*2)
  k.box(iron,-a,y-2.016,0,.721,.126,lane*2)
  for(let j=-5;j<=5;j++){
   const z=j*1.639
   f.box(shade,0,y-.873,z,pitch,.943,.163)
   f.box(iron,0,y-1.296,z,pitch,.123,.356)
   f.box(iron,-a,y-1.227,z,.667,1.446,.089)
  }
 }
 for(const z of [-5.175,-1.725,1.725,5.175])f.box(0xd9cbb1,.138,.028,z,3.213,.032,.152)
 for(const s of sides){
  f.box(s<0?0xe8dcc7:0xc9ae68,0,.032,s*8.611,pitch,.033,.152)
  const z=lane*s
  // The posts line up with the hanger sockets on the top chord.
  k.box(0x98999e,-a,(lower+upper)/2,z,.418,upper-lower,.602)
  for(const h of [lower,upper]){
   k.box(steel,0,h,z,pitch+.014,1.12,.932)
   f.box(iron,0,h+.48,z,pitch, .092,1.045)
   f.box(iron,0,h-.488,z,pitch,.122,1.052)
   f.box(steel,-a,h+(h===lower?.38:-.38),z,1.025,1.34,1.066)
   f.box(web,-a+1.266,h,z,.331,.934,.975)
   for(const d of sides){
    f.box(iron,-a+1.266,h+.32*d,z,.356,.085,1.043)
    f.box(iron,-a+.188*d,(lower+upper)/2,z,.108,upper-lower,.795)
   }
  }
  // Two longitudinal maintenance rails and the narrow curb below
  // the top chord. Workwalk stops clear of the shipping envelope.
  const u=s*10.618
  f.box(0x828180,0,-8.382,u,pitch,.162,.487)
  f.box(steel,0,-7.338,s*10.827,pitch,.077,.096)
  f.box(iron,0,-7.739,s*10.827,pitch,.056,.063)
  for(let j=0;j<4;j++){
   f.box(iron,-a+j*pitch/4,-7.847,s*10.827,.076,1.112,.073)
   f.box(neutral,-a+j*pitch/4,-8.49,u,.212,.218,.548)
  }
  f.box(iron,-a,upper+.529,z,.688,1.65,.927)
  f.box(flash,-a,.213,z,.934,.111,1.277)
 }
}
export function diagonal(k,f){
 for(const side of sides){
  const z=side*lane,b=[-a,lower,z],d=[a,upper,z]
  const n=cross(unit(b,d),aft)
  // The web shows through the open batten straps in the inspection
  // camera. At the middle distance the two edge angles carry the outline.
  for(const s of sides){
   const p=slide(b,n,.287*s),q=slide(d,n,.287*s)
   k.beam(steel,p,q,.113,.679,aft)
   f.beam(iron,p,q,.157,.184,aft)
   for(const e of sides){
    const pt=(i,u)=>slide(slide(between(b,d,i/15),n,.263*u),aft,.298*e)
    for(let j=0;j<15;j++)f.beam(iron,pt(j,s),pt(j+1,-s),.069,.064)
   }
   const t=s===1?b:d
   const v=slide(t,unit(t,s===1?d:b),1.275)
   f.beam(iron,t,v,.72,.743)
   for(const e of sides){
    const r=t[1],toward=s===1?1:-1,w=z+.55*e
    const plate=[[t[0],r-.256*toward,w],[t[0]+toward*1.651,r-.256*toward,w],[t[0]+toward*1.56,r+.423*toward,w],[t[0]+toward*.437,r+1.56*toward,w],[t[0],r+1.56*toward,w]]
    f.face(galv,plate,e<0)
   }
  }
 }
}
export function wind(k,f){
 for(const s of sides){
  const b=[-a,lower,s*lane],d=[a,lower,0],n=cross(unit(b,d),up)
  k.beam(iron,b,d,.154,.734,up)
  // These lower flanges are the limiting surfaces over the crane track.
  for(const y of [lower+.485,lower-.488]){
   const p=[b[0],y,b[2]],q=[d[0],y,0]
   k.beam(iron,p,q,.45,.144,up)
   for(const r of sides){
    const t=slide(between(p,q,.337),n,r*.175)
    f.beam(web,slide(t,unit(b,d),-.213),slide(t,unit(b,d),.213),.062,.143,up)
   }
  }
  for(let i=1;i<7;i++){
   const m=between(b,d,i/7)
   f.beam(i===4?neutral:iron,slide(m,n,-.227),slide(m,n,.227),.073,.852,up)
  }
  for(const j of [0,1]){
   const m=between(b,d,j?.935:.067)
   f.box(steel,m[0],lower-.414,m[2],1.103,.145,1.383)
  }
 }
 f.box(iron,a,lower-.461,0,1.076,.158,1.862)
}
export function clamp(k,f){
 // Cast halves split along the vertical, clamped with four horizontal
 // through-bolts. Two hanger loops sit between pairs of raised ribs.
 k.axle(0xa5a6a7,[0,0,0],right,.414,.886,16)
 for(const s of sides){
  f.axle(iron,[s*.433,0,0],right,.446,.037,16)
  f.box(iron,0,.386*s,0,.838,.124,.314)
  for(const x of [-.331,-.09,.09,.331]){
   f.axle(web,[x,.398*s,0],aft,.047,.444,7)
   for(const t of sides)f.axle(galv,[x,.398*s,.202*t],aft,.063,.053,6)
  }
  const x=s*.203
  for(const sign of sides)f.axle(steel,[x+sign*.055,.071,0],right,.438,.026,14)
  let prev
  for(let j=0;j<=12;j++){
   const a=j*Math.PI/12,pt=[x,.431*Math.sin(a),.431*Math.cos(a)]
   if(prev)f.tube(iron,prev,pt,.0324,6,true)
   prev=pt
  }
  f.box(neutral,0,.677,s*.343,.034,1.042,.047)
  f.box(galv,0,1.183,s*.343,.133,.174,.076)
  f.axle(iron,[0,1.18,s*.34],aft,.029,.144,6)
 }
}
export function strand(k,f){
 // A half panel long, seated at the exact tangent by the browser.
 f.axle(0x9b9c9e,[0,0,0],right,.3651,pitch*.503,14,true)

}
export function pad(k,f){
 for(const s of sides)for(const z of sides){
  f.box(iron,.204*s,.08,z*.42,.243,.119,.237)
  f.cyl(steel,.204*s,.148,z*.42,.091,.052,8)
  f.cyl(iron,.204*s,.324,z*.42,.068,.361,8)
  f.cyl(0x81817d,.204*s,.528,z*.42,.089,.055,8)
  for(let i=-2;i<=2;i++)f.box(steel,.164*i,-.205,z*.452,.061,.057,.168)
 }
}
export function loop(k,f){
 for(const s of sides)for(const z of sides){
  f.cyl(0x777674,s*.203,.5,z*.431,.0301,1,9)
 }
}
