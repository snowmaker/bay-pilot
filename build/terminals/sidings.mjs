import {Stock,white,steel,fade,sides,black,iron,zinc,rgb} from './tiles.mjs'
import {tracks,boxcars} from '../../src/outer-layout.js'
import {quayTop} from '../../src/seventh.js'
import {up} from '../lib/fabrication.mjs'
// Rail gauge at the inside of each head. The rails curve in parallel,
// along the chart, and taper into the common lines at the crossovers.
export function sidings(k){
 const y=quayTop-.061
 for(const path of tracks)for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[a,b]=path[i],p=Math.hypot(a-x,b-z)
  const sn=(a-x)/p,cs=(b-z)/p
  const at=(u,h,d)=>[x+u*cs+d*sn,y+h,z-u*sn+d*cs]
  function strip(c,u,h,w){
   k.face(c,[at(u-w,h,-.371),at(u-w,h,p+.371),at(u+w,h,p+.371),at(u+w,h,-.371)])
  }
  strip(0x655448,0,.014,1.913)
  strip(0x463833,0,.052,1.285)
  for(const s of sides)strip(0x908573,s*.762,.121,.077)
 }
 for(const {p:[x,y,z],angle:a,rust:col,salt} of boxcars){
  const sn=Math.sin(a),cs=Math.cos(a)
  const b=(c,u,h,t,w,r,l)=>k.box(c,x+u*cs+t*sn,y+h,z-u*sn+t*cs,w,r,l,0,a)
  b(0x302c29,0,.866,0,2.998,1.003,15.998)
  b(col,0,2.926,0,3.18,3.192,15.823)
  b(rgb(salt>.781?0xc6bbab:col,.923+salt*.377),0,4.656,0,3.262,.286,15.862)
  b(rgb(col,.82),0,2.952,.618,3.294,3.081,4.068)
  for(const s of sides)b(black,0,.503,5.611*s,2.781,.962,2.791)
 }
 // A continuous spine road serving the assembly buildings.
 for(const [x,z,w,d] of [[3096,-13626,112,24],[3411,-13669,488,19],
 [3193,-14209,332,22],[3501,-14209,292,22],[3296,-14134,11,111],[3356,-13512,17,311],
 [3529,-13515,16,308],[3171,-13889,19,389],[3498,-13901,28,382]]){
  k.box(0x51494a,x,quayTop-.077,z,w,.035,d)
  k.box(0x716462,x,quayTop-.058,z,w-3,.033,d-3)
  const h=x=>x*.5
  for(let i=7.9;i<Math.max(w,d);i+=17){
   if(w>d)k.box(0xbeb19b,x-h(w)+i,quayTop-.034,z,7.17,.037,.373)
   else k.box(0xbeb19b,x,quayTop-.034,z-h(d)+i,.373,.037,7.17)
  }
 }
}
