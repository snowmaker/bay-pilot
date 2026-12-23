import {T,V,up,right,aft,sides,slide,unit,cross,turn} from '../lib/fabrication.mjs'
import {crown,head,gauge,pivotX,pivotY,halfWidth,reach,tip,poses,truss} from '../../src/portainer.js'
import {mid,tone,red,oxide,edge,dark,steel,graphite,tin,zinc,rope,gold,ivory,ochre,teal,girder,guard,tackle,ladder,grating,face,stay} from './detail.mjs'
const {sin,cos,PI,abs}=Math
const clear=10.75, web=halfWidth
// Two rails, equaliser beams over the four bogies, gear motors and
// hydraulic parking clamps. The ship travels with the wheels chocked.
export function trucks(k,w,badges){
 for(const s of sides){
  const x=gauge*.5*s
  k.box(red,x,2.131,0,1.562,1.216,18.56)
  k.box(edge,x,2.805,0,1.732,.135,18.79)
  k.box(oxide,x,1.494,0,1.762,.164,18.719)
  for(const j of sides){
   const z=7.623*j
   k.box(oxide,x,1.139,z,1.804,.735,4.542)
   w.axle(tin,[x,1.239,z],right,.295,2.187,13)
   for(const side of sides){
    const q=z+side*1.126
    w.box(red,x,.699,q,1.107,.395,2.02)
    for(const a of sides){
     const h=q+.524*a
     w.axle(graphite,[x,.443,h],right,.425,.644,14)
     for(const b of sides){
      w.axle(tin,[x+.315*b,.441,h],right,.438,.074,12)
      w.box(steel,x+b*.416,.458,h,.171,.394,.472)
      w.axle(edge,[x+.54*b,.447,h],right,.17,.12,9)
     }
    }
    // Ribbed electric motor, reduction case and pinion housing.
    const base=[x+1.22*s,1.281,q]
    w.axle(teal,base,right,.236,.75)
    for(let n=0;n<6;n++)w.axle(0x30433d,slide(base,right,s*(n*.084-.241)),right,.254,.041,11)
    w.axle(0x30433d,[x+.856*s,.711,q],right,.447,.332,12)
    w.axle(teal,[x+1.12*s,.779,q],right,.308,.28,9)
    w.box(ochre,x+1.32*s,1.549,q,.155,.16,.247)
   }
   w.box(steel,x,.795,9.743*j,1.12,1.073,.273)
   w.box(graphite,x,.851,10.031*j,.948,.633,.4)
   face(badges,[x,2.154,j*9.303],[j,0,0],up,1.521,1.114,8,823,490,918)
   for(let i=0;i<8;i++)w.box(oxide,x+s*.809,2.105,j*(1.281+i*.95),.108,1.207,.082)
   for(const dz of [-.174,.174])for(let i=0;i<6;i++){
    w.axle(tin,[x+.943*s,2.443+dz,j*(7.28+i*.222)],right,.057,.11,6)
   }
   // Bump rail at the end and a hydraulic hose to the brake shoe.
   w.pipe(graphite,[[x+1.1*s,2.674,z],[x+1.363*s,2.126,z+j*.08],
    [x+1.182*s,2.04,z+j*.781],[x+1.21*s,1.294,z+j*1.177]],.051,6)
  }
  w.box(oxide,x,1.19,0,1.057,.103,9.95)
  for(const j of sides){
   w.box(tin,x+.704*s,2.344,j*3.51,.228,.809,1.21)
   w.box(zinc,x+.935*s,2.357,j*3.513,.261,.81,1.174)
   w.box(dark,x+1.085*s,2.397,j*3.882,.08,.221,.104)
  }
 }
}
export function frame(k,f,d,badges,pins){
 // The inverted V is the most recognisable part of the first Portainers.
 // Keep the lower portal open for chassis and over-height cargo.
 for(const j of sides){
  const z=j*6.856
  girder(k,[-8.61,clear,z],[8.68,clear,z],[1.81,1.6],[1.81,1.6],red,aft,6,f)
  for(const i of sides){
   const x=i*gauge*.5,p=[x,2.59,j*7.808],a=[x,clear,z]
   const b=[head+j*.016,50.167,3.37*j]
   girder(k,p,a,[1.32,1.73],[1.855,1.586],red,aft,3,f)
   const c=mid(a,b,(pivotY+.441-clear)/(b[1]-clear))
   girder(k,a,c,[1.84,1.608],[1.528,1.395],red,aft,5,f)
   girder(k,c,b,[1.526,1.394],[.941,.819],red,aft,6,f)
   // Heavy knee plates and pin covers at the sill and at the splice.
   k.box(oxide,x,11.022,z,1.995,1.265,1.84)
   f.box(edge,x,10.31,z,1.959,.133,1.911)
   f.box(red,x,11.742,z,1.884,.112,1.887)
   const knee=[x-i*1.784,clear,z],knuckle=mid(p,a,.669)
   f.beam(oxide,knee,knuckle,.533,1.277)
   f.box(oxide,...c,2.027,2.913,1.842)
   for(let n=-2;n<=2;n++)for(const side of sides)
    d.axle(tin,[x+side*.706,11+n*.21,z+j*.944],aft,.046,.105,6)
   k.beam(oxide,slide(c,right,-.35),[c[0]+.4,c[1],web*j],1.217,1.344,right)
  }
  k.box(oxide,0,10.901,z,8.03,1.862,1.765)
  face(badges,[0,10.923,z+j*.901],[j,0,0],up,7.693,1.258,8,448,1015,506)
 }
 for(const s of sides){
  const x=gauge*.5*s
  // Alongshore spreaders plus two slender ties over the clear opening.
  k.box(red,x,10.833,0,1.392,1.247,13.786)
  f.box(edge,x,11.51,0,1.569,.103,13.603)
  k.beam(oxide,[x,10.472,-6.884],[x,6.056,-7.263],.863,.814)
  for(const j of sides){
   f.beam(oxide,[x,6.81,j*7.433],[x,10.429,j*4.225],.47,.638,right)
   const x1=s>0?2.045:-8.351
   k.beam(oxide,[x,11.322,j*6.423],[x1,27.287,-j*5.426],.227,.202)
   f.beam(tone(oxide,.84),[x,11.322,j*6.423],[x1,27.287,-j*5.426],.081,.324)
  }
  k.box(red,s>0?1.684:-8.352,26.484,0,1.967,1.36,11.131)
  k.box(oxide,s>0?1.684:-8.352,27.201,0,2.232,.211,11.192)
  // Access to the sill platform, a back rest cage and hatch.
  const p=[x+1.168*s,2.76,5.293]
  ladder(d,p,8.93,{dx:s})
  grating(f,[x+1.389*s,11.683,0],1.251,12.56)
  guard(f,[x+1.949*s,11.746,-6.193],[x+1.949*s,11.746,4.788])
  guard(f,[x+.895*s,11.746,-6.151],[x+1.951*s,11.746,-6.151])
  for(let n=-2;n<=2;n++)f.beam(oxide,[x,10.442,n*2.22],[x+1.937*s,11.637,n*2.22],.104,.109)
  f.box(steel,x+1.26*s,12.48,-3.61,.812,1.542,2.216)
  f.box(tin,x+1.39*s,13.276,-3.61,.822,.116,2.34)
  for(let n=0;n<3;n++){
   d.box(zinc,x+1.677*s,12.485,-4.36+n*.748,.085,1.448,.697)
   d.box(graphite,x+1.748*s,12.419,-4.163+n*.748,.114,.214,.056)
  }
 }
 // Upper portal bracing, head saddle, wheel guards and a survey plate.
 k.box(red,head,49.501,0,2.017,1.327,7.547)
 k.box(oxide,head,50.413,0,2.327,.675,7.287)
 for(const j of sides){
  const p=[head,49.1,3.31*j]
  k.beam(oxide,p,[-8.224,35.66,-j*4.518],.309,.351,right)
  k.beam(oxide,[-8.224,35.66,j*4.518],[-8.317,29.24,-j*5.116],.326,.28,right)
  k.box(oxide,head,50.226,j*3.558,2.834,1.623,1.323)
  k.box(tin,head,crown-.1,j*3.583,2.945,.2,1.333)
  for(const s of sides){
   tackle(pins,[head+s*.641,50.401,j*4.023],aft,.708,20)
   d.axle(steel,[head+s*.641,50.395,j*4.183],aft,.307,.316,14)
  }
 }
 k.box(oxide,-8.199,35.774,0,1.412,.733,9.565)
 grating(f,[head+.154,47.292,0],4.722,10.672,true)
 for(const j of sides){
  guard(f,[head-2.158,47.351,j*5.311],[head+2.471,47.351,j*5.311],.953)
  guard(f,[head+2.442,47.354,j*5.318],[head+2.442,47.354,j*1.214],.953)
  guard(f,[head-2.167,47.354,j*5.301],[head-2.167,47.354,j*.004],.953)
 }
 ladder(d,[-7.143,35.477,2.997],11.914,{gated:true})
 ladder(d,[-7.277,29.058,2.997],6.418,{gated:true})
 grating(f,[-6.929,35.483,3.274],1.923,1.82,true)
}

// Detail on the narrow transverse beam directly over the inspection walk.
// Carry the conduit around the bottom edge, below both steel height plates.
export function capRails(k){
 const iron=0x3a3832,bronze=0xca945b,lens=0xba2612
 k.box(oxide,head,48.833,0,2.225,.092,6.297)
 k.box(steel,head,50.053,0,2.328,.091,5.88)
 for(let a=-3;a<=3;a++){
  const z=a*.878
  k.box(edge,head+.936,49.47,z,.312,1.298,.058)
  k.box(edge,head+.301,48.818,z,1.635,.112,.068)
  for(const x of [head+.902,head-.551])k.axle(steel,[x,48.747,z],up,.06,.096,6)
  for(const y of [48.997,49.353,49.692,49.914])k.axle(tin,[head+1.078,y,z],right,.044,.11,6)
 }
 for(let n=0;n<2;n++){
  const x=head+.168+n*.177,y=48.671-.043*n
  k.pipe(tin,[[x,49.284,-2.88],[x,y+.196,-2.88],[x,y,-2.687],
   [x,y,2.687],[x,y+.192,2.885],[x,49.386,2.885]],.046,8)
 }
 for(const j of sides){
  k.box(steel,head+.248,48.745,j*1.717,.124,.364,.092)
  k.box(iron,head+.248,48.554,j*1.717,.541,.078,.114)
  const z=j*3.23
  // End inspection covers and recessed navigation lens.
  k.box(oxide,head+1.419,50.176,z,.082,1.603,.521)
  const p=[head+1.471,50.226,z]
  k.axle(iron,p,right,.254,.124,16)
  k.axle(bronze,slide(p,right,.07),right,.211,.072,16)
  k.axle(lens,slide(p,right,.109),right,.164,.083,16)
  for(const i of sides){
   k.box(edge,head+.943,49.418,j*(3.507+.463*i),1.093,.106,.139)
   k.box(steel,head+1.427,50.207,j*(3.526+.458*i),.062,1.672,.145)
   for(let n=-2;n<=2;n++)k.axle(tin,[head+1.49,50.207+n*.33,j*(3.526+.458*i)],right,.057,.083,6)
  }
  for(let i=-3;i<=3;i++){
   k.axle(iron,[head+.319*i,49.361,j*3.642],up,.059,.141,6)
  }
 }
}
