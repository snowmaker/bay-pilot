import {launch} from './cutter.mjs'
import {rand,rgb} from '../../src/kit.js'
import {sides} from '../lib/fabrication.mjs'
import {ivory,putty,glass,oxide,dark,wood} from './carpentry.mjs'
import {navyHomes,orient} from './quarters.mjs'
import {ground} from './topo.mjs'
import {switchback} from './route.mjs'
import {mooringPier,depotFace,fixedFloats} from '../../src/depot-spec.js'

const zinc=0xb2ad9f,tar=0x3a3834,red=0xb33826
function pileWalk(o,p,q,h,w,steel=false){
 const {k,c,f}=o,[x,z]=p,[u,v]=q,dx=u-x,dz=v-z
 const l=Math.hypot(dx,dz),n=Math.ceil(l/(steel?5.36:7.9)),a=-Math.atan2(dz,dx)
 orient(o,(x+u)*.5,h,(z+v)*.5,a,()=>{
  c.box(steel?0x9f9787:0x877669,0,-.298,0,l+.048,.613,w)
  for(const t of sides){
   const y=t*w*.5
   c.box(wood,0,-.31,y,l,.689,.339)
   f.box(0xf5dbb6,0,.074,y,l,.157,.289)
   for(let i=0;i<=n;i++){
    const X=l*(i/n-.5)
    k.cyl(tar,X,-h*.5-.385,y-t*.289,.257,h+1.47,6)
    if(steel){
     f.box(0x52483c,X,-h*.5+.223,y+t*.17,.386,h+.798,.244)
     if(i%3===1){
      f.cyl(0x262627,X,.237,y-t*.43,.257,.54,8)
      f.cyl(0x786e5c,X,.489,y-t*.43,.37,.116,8)
     }
    }
   }
  }
 })
}
function compound(o){
 const {c,k,f}=o
 c.prism(0x89827a,[[-1040,-366],[-1070,-399],[-1227,-242],[-1256,-198],[-1296,-155],[-1375,-106],[-1416,-59],[-1335,-31],[-1248,-52],[-1202,-143],[-1192,-227],[-1106,-283]],-.53,4.146)
 c.prism(0x7f8853,[[-1265,-126],[-1247,-118],[-1241,-151],[-1245,-178],[-1264,-150],[-1283,-116]],4.159,4.331)
 for(let i=1;i<depotFace.length;i++)pileWalk(o,depotFace[i-1],depotFace[i],4.267,3.846,true)
 for(let i=1;i<mooringPier.length;i++)pileWalk(o,mooringPier[i-1],mooringPier[i],3.127,11.84,true)
 pileWalk(o,[-1252,-209],[-1285,-238],1.364,3.511)
 pileWalk(o,[-1284,-238],[-1338,-179],1.358,2.59)
 for(const [x,z] of fixedFloats)pileWalk(o,[x-38,z-13],[x-49,z-24],1.064,1.612)
 pileWalk(o,[-1377,207],[-1415,241],2.928,4.118)
 pileWalk(o,[-1402,249],[-1438,218],2.981,5.226)
 // Thin box along the wharf with a repeated rack of serviced nun buoys.
 for(let i=0;i<9;i++){
  const x=-1115-i*7.4,z=-344+i*7.4,c=i%3===0?0x366449:red
  k.cyl(c,x,5.056,z,1.191,1.647,10)
  k.cone(c,x,6.545,z,.727,.283,1.442,7)
  f.cyl(putty,x,7.397,z,.139,.451,6)
 }
}
function parked(o){
 const {c,f}=o,r=rand(1679)
 const colors=[0x994331,0x929699,ivory,0xcbaf77,0x465a5e,0x2c3133,0x554735]
 for(const [x,z,n,a,y] of [[-1336,-94,12,.314,4.253],[-1331,-80,10,.314,4.243],[-1284,-57,9,.172,4.258],[-1164,-280,20,.794,4.225],[-1157,-274,18,.794,4.232],[-1131,-297,8,.794,4.238]]){
  orient(o,x,y,z,a,()=>{
   for(let j=0;j<n;j++){
    const X=(j-n*.5)*3.14
    f.box(0xcac3ac,X-1.54,-.05,0,.093,.046,5.57)
    if(r()<.203)continue
    const plane=colors[Math.floor(colors.length*r())]
    const Z=r()-.5
    f.box(0x333536,X,.193,Z,1.828,.328,4.5)
    f.box(plane,X,.581,Z,1.923,.631,4.881)
    f.box(glass,X,1.127,Z-.187,1.673,.576,2.992)
    f.box(plane,X,1.413,Z-.187,1.731,.117,2.541)
   }
  })
 }
}
// The buoy tender is moored to the south face, clear of the bridge opening.
export function coastDepot(o){
 switchback(o);compound(o);navyHomes(o);parked(o)
 launch(o,-1152.678,-324.108,.792,42.711,9.861,true)
 launch(o,-1308,-267,.381,17.3,4.671)
 launch(o,-1280,-278,.381,14.8,4.486)
 launch(o,-1336,-255,.381,16,4.7)
}
