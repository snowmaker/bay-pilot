import {T,V,sides,right,up,aft,slide,turn,unit} from '../lib/fabrication.mjs'
import {gauge} from '../../src/portainer.js'
import {steel,tin,dark,graphite,edge,red,oxide,zinc,ochre,gold,rope,mid,stay,face,tone} from './detail.mjs'
// Oak dunnage, two long runway shoes, four triangulated end stops,
// welded brackets, and crossed lashings with bottle screws.
export function cribbing(k,d,badges){
 const oak=0x917454,iron=0x45352b,brass=0xaa7646
 for(let n=-10;n<=10;n++){
  k.box(tone(oak,n%5?.97:.727),0,-.265,.993*n,20.664,.217,.981)
  for(const j of [-1,1])d.box(dark,j*5.2,-.151,.993*n,9.885,.041,.096)
 }
 for(const s of sides){
  const x=gauge*.5*s
  k.box(steel,x,-.116,0,2.697,.151,21.833)
  k.box(iron,x,-.037,0,.481,.124,21.666)
  k.box(zinc,x,-.013,0,.201,.071,21.645)
  k.box(steel,x-1.136*s,.018,0,.126,.21,21.699)
  k.box(graphite,x+1.136*s,.018,0,.126,.21,21.699)
  for(let n=-6;n<=6;n++){
   d.box(steel,x,-.053,n*1.643,2.355,.104,.22)
   for(const i of sides)d.axle(iron,[x+i*.953,.037,n*1.643],up,.081,.12,6)
  }
  for(const j of sides){
   const z=j*10.241
   k.box(oxide,x,.559,z,2.144,1.294,.327)
   k.box(red,x,.045,z,2.293,.251,1.239)
   for(const i of [-1,0,1]){
    d.beam(edge,[x+i*.835,1.129,z+j*.129],[x+i*.835,.068,z+j*.548],.187,.151,right)
   }
   for(const i of sides){
    const c=x+s*i*.825,q=z-j*1.751
    k.box(oxide,c,.516,q,.273,1.383,1.938)
    d.box(red,c,.923,q,.383,.247,2.157)
    for(let m=-1;m<2;m++)d.beam(edge,[c,.278,q+m*.738],[c+i*s*.397,.035,q+m*.738],.126,.109)
   }
   // Shackle and bent ring on the padeye, bottle-screw in the lower fall.
   const fix=(p,q,r=.075)=>{
    k.tube(rope,p,q,r,6,true)
    const a=mid(p,q,.792),b=mid(p,q,.879)
    d.tube(tin,a,b,r*1.859,9)
    for(const n of [a,b])d.axle(brass,n,unit(p,q),r*2.34,.153,8)
    d.ring(iron,q,right,r*2.387,r*.604,9,5)
    d.box(oxide,q[0],.173,q[2],.297,.584,.693)
    d.box(steel,q[0],-.098,q[2],.748,.153,.971)
   }
   fix([x,11.254,6.611*j],[x-s*.682,.413,j*10.311],.081)
   fix([x,10.684,6.395*j],[-s*2.169,.371,j*9.158])
   fix([x-s,10.778,6.77*j],[x-s*5.441,.312,-j*8.114],.083)
   k.beam(oxide,[x-s*.551,7.129,j*7.48],[x-s*3.471,.071,j*10.042],.304,.314)
   for(const i of sides)d.box(iron,x+i*.831,.92,z+j*.415,.122,.088,.462)
   d.box(oxide,x,.776,z+j*.636,2.19,.834,.068)
   face(badges,[x,.782,z+j*.673],[j,0,0],up,2.151,.763,4,939,1016,1021)
  }
 }
}
