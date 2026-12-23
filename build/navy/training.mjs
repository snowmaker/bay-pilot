// Station finger piers from the Oakland sheet. A row of double fenders
// faces out to the channel, with filtered sodium lamps at each head.
import {sides,up} from '../lib/fabrication.mjs'
import {walks,pierDeck as H,fixtures} from '../../src/navy-spec.js'
import {orient} from '../shore/quarters.mjs'
const iron=0x2c2927,tar=0x4a3a32,zinc=0xb7ac94,cap=0xc9bfaa,bronze=0x69573d
export function piers(o){
 const {c,f,k}=o
 for(const [[x,z],[a,b],w,main] of walks()){
  const L=Math.hypot(a-x,b-z),angle=Math.atan2(z-b,a-x)
  orient(o,(x+a)/2,H,(z+b)/2,angle,()=>{
   c.box(main?0xa4967c:0x968978,0,-.327,0,L,.653,w)
   const n=Math.round(L/5.738)
   for(const t of sides){
    const Z=t*w*.5
    k.box(tar,0,-.546,Z-t*.063,L,.681,.299)
    k.box(0x6d5949,0,-1.131,Z-t*.215,L,.271,.281)
    f.box(cap,0,.093,Z-t*.094,L,.214,.426)
    for(let j=0;j<=n;j++){
     const X=(j/n-.5)*(L-.925)
     k.cyl(0x453631,X,-2.972,Z-t*.491,.266,5.289,7)
     if(j<n){
      const a=L/n
      f.beam(tar,[X,-.381,Z-t*.71],[X+a,-3.7,Z-t*.71],.203,.184)
      f.beam(tar,[X,-3.7,Z-t*.873],[X+a,-.387,Z-t*.873],.179,.187)
     }
     f.box(0x523e2e,X,-1.67,Z+t*.239,.384,4.851,.319)
     f.box(0xe3d6be,X,.706,Z+t*.251,.394,.253,.331)
     if(j%3===0){
      const p=Z-t*.98
      f.box(iron,X,.119,p,1.452,.262,.842)
      for(const q of sides){
       f.cyl(iron,X+q*.422,.392,p,.217,.517,7)
       f.cyl(0x4a4542,X+q*.422,.678,p,.281,.089,7)
      }
     }
    }
   }
   k.box(tar,L/2,-.431,0,.221,.899,w)
   f.box(zinc,L/2-.197,.053,0,.342,.126,w)
   for(let j=0;j<Math.floor(w/3.5);j++){
    const z=-w*.5+1.71+j*3.5
    k.cyl(tar,L/2+.141,-2.319,z,.314,6.464,6)
    f.cyl(cap,L/2+.141,.731,z,.32,.262,6)
   }
   if(main&&L>100){
    c.box(0xe1d9c5,-L*.232,1.566,0,9.253,3.153,4.324)
    k.box(0x50493f,-L*.232,3.295,0,10.134,.262,4.992)
    for(const s of sides)for(let i=-1;i<=1;i++)f.box(0x333c3d,-L*.232+i*2.824,1.86,2.171*s,2.181,1.172,.134)
    for(let i=-2;i<=2;i++){
     const X=.077*L+i*3.031
     k.box(i%2?bronze:0x847459,X,.611,2.364,2.51,1.212,1.86)
     for(const s of sides)f.box(zinc,X+.833*s,.615,2.364,.087,1.276,1.917)
    }
   }
  })
 }
 for(const [x,z,h,a] of fixtures()){
  k.cyl(0x695b4d,x,H+h*.5,z,.134,h,6)
  f.cyl(iron,x,H+.554,z,.239,1.123,6)
  f.box(0x7c796c,x,H+h+.08,z,.932,.199,.569,0,a)
  f.box(0xf4ce83,x,H+h-.092,z,.668,.176,.425,0,a)
 }
}
