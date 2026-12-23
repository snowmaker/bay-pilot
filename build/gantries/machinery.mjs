// The corrugated house sits behind the A. The little glazed driver's
// cab follows the trolley on a pair of steel rails under the main beam.
import {V,T,sides,up,right,aft,turn,slide} from '../lib/fabrication.mjs'
import {gauge,head,pivotX,pivotY,halfWidth,reach,tip} from '../../src/portainer.js'
import {tone,red,oxide,edge,dark,steel,graphite,tin,zinc,rope,gold,ivory,ochre,teal,guard,tackle,ladder,grating,face,stay} from './detail.mjs'
import {windscreen} from '../lib/marine.mjs'
const {sin,cos}=Math
const house=14.76
export function shed(k,f,d,glass,badges,no){
 const x=house,y=32.954,a=5.538,b=3.905
 k.box(oxide,x,30.371,0,13.192,.326,9.944)
 k.box(ivory,x,y,0,a*2,4.903,b*2)
 k.box(steel,x,35.461,0,11.701,.207,8.473)
 for(const s of sides){
  const i=a*s+x,z=b*s
  f.box(oxide,i,30.935,0,.131,.632,8.07)
  f.box(oxide,x,30.935,z,11.43,.632,.108)
  f.box(tin,x,35.43,z+s*.277,11.715,.297,.112)
  f.box(zinc,x,35.194,z,11.664,.234,.185)
  // Corrugated body with stencilled lettering on the long sides.
  face(badges,[x,y+.15,z+.015*s],[s,0,0],up,11.023,4.342,5,8,1019,419)
  f.box(edge,x,29.96,s*4.865,13.135,.646,.297)
  guard(f,[x-6.445,30.606,s*4.856],[x+6.45,30.606,s*4.856],1.101,ivory)
  guard(f,[x+6.451*s,30.604,-4.78],[x+6.451*s,30.604,4.782],1.1,ivory)
  f.box(oxide,x+s*6.401,30.69,0,.149,.233,9.957)
  for(let q=0;q<7;q++){
   const xx=x-5.88+q*1.946
   d.beam(oxide,[xx,29.12,s*3.645],[xx,30.206,s*4.977],.12,.123)
  }
  for(let q=0;q<4;q++){
   const zz=-3.221+q*1.279
   f.box(steel,i+.053*s,33.868,zz,.151,1.266,1.108)
   f.box(graphite,i+.137*s,33.868,zz,.069,1.078,.962)
   for(let l=0;l<11;l++)d.box(zinc,i+.187*s,33.398+l*.096,zz,.14,.044,.966,0,0,.322*s)
   f.box(0xb8ae99,i+.054*s,31.997,zz,.17,1.318,1.116)
   f.box(teal,i+.148*s,32.041,zz,.059,1.239,1.046)
   f.box(tin,i+.19*s,32.041,zz-.442,.038,1.207,.037)
  }
  // Full height door, guttering and a small crane number on the face
  // seen from the bridge. The frame edge carries a second number plate.
  f.box(tin,i+s*.061,31.748,2.441,.188,2.271,1.171)
  f.box(red,i+s*.177,31.783,2.441,.083,2.169,1.021)
  f.box(graphite,i+s*.228,32.269,2.441,.08,.624,.639)
  d.tube(zinc,[i+s*.307,31.614,2.59],[i+s*.307,31.614,2.813],.038)
  f.tube(steel,[i+s*.136,35.34,3.793],[i+s*.136,30.248,3.793],.067)
  k.box(steel,i+s*.082,33.978,2.367,.116,1.765,1.851)
  face(no,[i+s*.158,33.973,2.367],[0,0,-s],up,1.774,1.657,6,530,250,797)
  for(const u of sides){
   f.box(tin,x+u*a,32.928,z,.143,4.9,.179)
   f.tube(steel,[x+u*6.375,30.573,z],[x+u*6.375,35.394,z],.049,7)
  }
  f.box(tin,x+s*4.214,35.829,.392,1.482,.511,5.519)
  f.box(zinc,x+s*4.214,36.105,.401,1.624,.141,5.721)
  for(let l=0;l<4;l++)d.box(steel,x+s*4.19,35.826,-2.054+l*1.517,1.598,.306,.084)
 }
 // Exhausts, radio whip and roof skylights.
 for(const j of [-1,0,1]){
  k.box(tin,x,35.724,j*1.935,3.305,.356,1.231)
  f.box(0x555756,x,35.927,j*1.935,3.197,.09,1.111)
  for(let n=-2;n<=2;n++)d.box(zinc,x+.637*n,35.975,j*1.935,.071,.088,1.14)
 }
 f.tube(steel,[x-5.277,35.499,3.5],[x-5.277,39.234,3.5],.045)
 f.cyl(zinc,x-4.84,36.197,-3.56,.201,1.46)
 f.cyl(steel,x-4.84,36.934,-3.56,.332,.156)
}
export function carriage(k,g,d,glass,badges,rig,hanging=false){
 const x=hanging?-28.6:-3.44,y=26.157
 const colour=0xd3b68b
 // The trolley is inboard for the passage, with a four-corner
 // spreader cinched up to the runway instead of a hanging box.
 k.box(oxide,x,y-.051,0,6.36,.679,7.613)
 k.box(graphite,x,y+.407,0,5.571,.213,6.216)
 k.box(red,x,y+.708,0,4.834,.597,3.314)
 for(const s of sides){
  const z=s*3.63
  k.box(red,x,y+.386,z,6.82,.709,.814)
  k.box(oxide,x,y-.567,z,6.288,.361,.494)
  for(const i of sides){
   const u=x+2.495*i
   g.box(red,u,y+.98,z,1.138,1.086,.553)
   g.axle(steel,[u,y+1.11,z],aft,.433,.686)
   g.axle(tin,[u,y+1.113,z+s*.336],aft,.265,.18)
   g.beam(steel,[u,y+.19,z],[u,y+1.501,z-s*.752],.187,.263)
  }
  const c=x-1.05
  // Twin Schrage motors, flanged rope drum and crossover shafts.
  g.axle(teal,[c,y+1.276,1.845*s],right,.41,3.514)
  for(let j=0;j<12;j++)d.axle(steel,[c+j*.15-.862,y+1.276,1.845*s],right,.437,.054,12,true)
  g.axle(oxide,[c+1.583,y+1.276,1.845*s],right,.568,.147)
 }
 const c=x+.434,dz=4.022
 k.box(orange,c,24.331,dz,2.326,2.178,1.897)
 k.box(steel,c,25.521,dz,2.706,.233,2.234)
 k.box(dark,c,23.136,dz,2.404,.187,1.992)
 k.box(ivory,c,23.903,dz,2.393,.14,1.953)
 const out=[0,0,1]
 for(const s of sides){
  const t=c+.538*s
  windscreen(d,glass,[t,24.558,dz+.958],right,up,out,.945,1.295,false,colour)
  windscreen(d,glass,[c+s*1.166,24.556,dz],[0,0,-s],up,[s,0,0],1.525,1.304,false,colour)
 }
 grating(g,[c+1.673,23.146,dz],1.016,2.052)
 guard(g,[c+2.121,23.204,dz-1.028],[c+2.121,23.204,dz+1.029],1.03,gold)
 ladder(d,[c+1.873,23.134,dz-.716],4.21,{dx:1,gated:false,axis:aft})
 const low=hanging?12.451:21.75
 k.box(ochre,x,low,0,2.062,.608,5.827)
 for(const s of sides){
  g.box(gold,x+s*.933,low+.381,0,.182,.178,5.721)
  const z=2.831*s
  k.box(ochre,x,low,z,2.531,.57,.379)
  face(badges,[x,low,z+.206*s],[s,0,0],up,2.316,.387,7,822,969,921)
  for(const i of sides){
   const u=x+i*.956
   g.box(steel,u,low-.362,z,.193,.245,.212)
   for(const j of sides){
    rig.tube(rope,[x+i*1.789+j*.132,25.823,s*2.622],[u+j*.123,low+.355,z],.046,5,true)
   }
   tackle(d,[u,low+.438,z],aft,.246,10)
  }
 }
}
const orange=0xde6429
