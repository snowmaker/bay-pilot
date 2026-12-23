import {shop,panel,tile,vertical,rgb,sides,ivory,steel,white,honey,red,oxide,umber,black,iron,zinc,ochre,fade,plank,tar} from './tiles.mjs'
import {lights} from '../../src/outer-layout.js'
import {right,up,aft} from '../lib/fabrication.mjs'
// There is a wide timber rubbing piece at the top of each panel and
// a cluster of piles taking the load down past the wet, tarred face.
export function fender(m){
 for(const s of sides){
  m.box(plank,-.442,-3.041,s*.734,.516,7.186,.618)
  for(let j=0;j<3;j++)m.box(j===1?steel:iron,-.468,-.526-j*1.914,s*.734,.591,.182,.689)
  m.box(iron,-.766,-2.684,s*.467,.537,4.621,.618)
  m.box(black,-1.052,-2.658,s*.698,.187,4.816,.691)
 }
 for(const i of [-1,0,1]){
  m.box(i===1?0x655044:0x725747,-1.285,-2.425,i*.558,.337,4.792,.544)
  m.box(0x302a28,-1.3,-3.977,i*.558,.342,1.616,.552)
  for(const j of [-.336,-1.15,-2.708,-3.4]){
   m.axle(iron,[-1.46,j,i*.558],right,.097,.082,7)
  }
 }
 m.box(0x302b2c,-1.431,-1.053,0,.085,1.705,1.639)
 for(const j of [-.258,-1.845])m.box(0xcf8f48,-1.357,j,0,.252,.111,1.794)
 for(const y of [-2.076,-3.624])m.box(0x493c34,-.651,y,0,.256,.434,2.468)
}
export function bollard(m){
 m.box(iron,1.168,.088,2.427,1.882,.183,2.346)
 m.box(ochre,1.168,.196,2.427,1.418,.115,2.014)
 for(const s of sides){
  m.cone(0xc98423,1.108,.598,2.427+s*.584,.357,.273,.772,10)
  m.cyl(0xe2aa39,1.108,1.016,2.427+s*.584,.384,.154,12)
  for(const i of sides)m.cyl(steel,1.108+i*.57,.279,2.427+s*.857,.089,.11,6)
 }
}
export function wharfLadder(m){
 for(const j of sides){
  m.pipe(ochre,[[-.537,-5.531,4.74+j*.314],[-.537,.394,4.74+j*.314],[.175,.524,4.74+j*.314],[.49,.024,4.74+j*.314]],.05,7)
  for(let i=0;i<5;i++)m.box(iron,-.219,-i*1.27-.308,4.74+j*.31,.526,.113,.113)
 }
 for(let i=0;i<16;i++)m.box(steel,-.51,-.195-.346*i,4.74,.095,.085,.65)
}
export function pilings(key,skin,solid,gear,random){
 const {at,l,angle,local,front,base,end,level:h}=shop(key)
 const rail=['Delivery','Seventh','Middle'].includes(key)
 const w=rail?32.5:16.14
 const n=Math.round(l/14.23),q=l/n
 const warm=key==='Army'||key==='Outer'
 for(let i=0;i<n;i++){
  const a=i*q,b=a+q,v=a+q*.5
  const variation=.756+.212*random()
  front(skin,warm?6:7,rgb(white,variation),0,a,b,-2.4,h,false,[.78,.39,.48,.756])
  // Cap mitres at the ends leave room for the adjoining front.
  const inward=key==='Rim'?1.03:key==='Middle'?1.11:.85
  const lip=t=>inward*w+t*(l-2*w*inward)/l
  const c=lip(a),d=lip(b)
  if(d<c)throw Error('Overturned slab on '+key)
  end(skin,8,rgb(white,.921+.153*random()),[[0,h,a],[0,h,b],[w,h,d],[w,h,c]],false,[.914,.929,.843,.82])
  base(solid,variation>.881?plank:tar,-.086,h-1.286,v,.342,.385,q+.009)
  base(solid,iron,-.102,h-.143,v,.347,.312,q+.007)
  for(const j of [-.366,-.186,0,.184,.372]){
   const length=h+1.52,thick=j?.443:.679
   base(solid,j?0x564337:0x453931,-.119,h-.5*length-.421,v+j*q,thick,length,thick)
  }
  if(i%2===1){
   base(solid,0x926636,1.307,h+.346,v+2.427,.903,.676,1.971)
  }
  if(i%4===0){
   base(gear,0xc2a875,1.017,h+.014,v-2.681,.381,.035,4.813)
   base(gear,0xc2a875,2.335,h+.016,v-3.738,2.481,.034,.354)
  }
 }
 if(rail){
  for(const s of sides){
   const gauge=14.89+s*8.68
   base(solid,iron,gauge,h+.037,l*.5,.654,.113,l-69.5)
   base(gear,zinc,gauge,h+.106,l*.5,.126,.094,l-69.1)
   const lane=s<0?2.906:27.32
   base(gear,0xe6c791,lane,h+.029,l*.5,.16,.045,l-71)
   for(const edge of [36,l-36]){
    base(solid,oxide,gauge,h+.536,edge,.842,1.19,1.59)
    base(gear,ochre,gauge,h+1.174,edge,.873,.15,1.617)
    for(const j of sides)base(gear,black,gauge,h+.73,edge+j*.789,.653,.587,.188)
   }
  }
  // Vehicle access and painted turnover zones crossing the tracks.
  for(let i=42;i<l-51;i+=12){
   base(gear,0xd2c6ac,14.77,h+.031,i,.185,.027,6.2)
   for(const x of [4.37,25.88])base(gear,0xb99660,x,h+.032,i,1.419,.032,.172)
  }
 }
 for(const {side,x,v,y} of lights){
  if(key!==side)continue
  base(solid,zinc,x,h+9.58,v,.367,19.191,.36)
  base(solid,iron,x-.292,y+.027,v,3.22,.548,2.499)
  base(gear,0xd2c3a7,x-1.931,y-.102,v,.115,.395,2.153)
  base(gear,black,x,h+.732,v,1.429,1.477,1.243)
  base(gear,ochre,x,h+1.406,v,1.447,.147,1.264)
  for(const s of sides)gear.beam(steel,at(x,y-3,v),at(x+s*1.32,y,v),.147,.114)
 }
}
