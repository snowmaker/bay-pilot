import {sides,rgb,plank,iron,tar,zinc,panel,vertical} from '../terminals/tiles.mjs'
import {linked15,terminal27,deckLevel as y,ferryBearing} from '../../src/embarcadero-spec.js'
import {ferry} from '../../src/city-spec.js'

const cream=0xddd2b6,warm=0xc7b49b,sill=0x67594e,glass=0x313f40,strap=0x383a39
// Split the letters into the two trussed frames visible in water-level
// photographs. The clock must still read against the roofs at a distance.
function roofSign({k,trim,letter},x,w,r){
 const top=23.655,bot=20.437,z=-8.604,a=x+w/2,b=x-w/2
 for(const v of [top,bot]){
  k.box(strap,x,v,z,w+1.245,.131,.165)
  trim.box(sill,x,v-.183,z+.133,w+1.132,.078,.146)
 }
 const segments=Math.ceil(w/2.384)
 for(let i=0;i<=segments;i++){
  const u=b+i*w/segments
  k.box(strap,u,20.137,z+.283,.134,7.063,.168)
  trim.beam(strap,[u,19.347,z+3.51],[u,top,z+.251],.128,.136,[1,0,0])
  if(i<segments)trim.beam(iron,[u,i%2===0?top:bot,z+.21],[u+w/segments,i%2===0?bot:top,z+.21],.069,.071)
 }
 const uv=[[.004,r/8+.001],[.004,(r+1)/8-.001],[.996,(r+1)/8-.001],[.996,r/8+.001]]
 // A separate backing casts a slim burnt-in shadow below the iron letters.
 for(const [tint,d,h] of [[iron,-.179,-.14],[0xfff8e4,-.295,.14]]){
  const l=z+d
  letter.face(tint,[[a,top+h,l],[a,bot+h,l],[b,bot+h,l],[b,top+h,l]],false,null,uv)
 }
}
export function ferries(o,line){
 const {k,mass,trim,vista}=o
 line(o,ferry[0],ferry[1],ferryBearing,()=>{
  roofSign(o,19.946,17.948,6)
  roofSign(o,-26.748,31.45,7)
  for(const s of sides){
   const mid=s*55.637
   // Covered transfer walks along the shed. The slips themselves stay
   // open here, as in the late 1960s, without the old railroad ferry.
   k.box(0x615849,mid,5.044,-31.884,80.044,.786,13.134)
   k.box(0x443f39,mid,9.596,-33.062,80.513,.469,14.097)
   vista.box(0x70665f,mid,6.967,-32.631,80.536,5.39,13.926)
   mass.box(warm,mid,7.16,-31.974,79.92,3.83,6.643)
   k.box(0x3f4d4c,mid,7.827,-35.614,79.81,1.831,1.064)
   k.box(cream,mid,6.84,-36.216,79.94,.305,.457)
   k.box(cream,mid,8.86,-36.216,79.94,.257,.524)
   for(let j=-12;j<=12;j++){
    const u=mid+j*3.248
    k.box(sill,u,7.09,-39.33,.236,4.614,.275)
    trim.box(warm,u,7.81,-36.239,.207,2.334,.296)
    trim.box(strap,u+1.622,7.82,-36.179,.091,1.848,.158)
    if(j%4===0){
     k.box(cream,u,6.063,-38.453,.519,1.264,1.673)
     trim.beam(sill,[u,8.07,-39.219],[u,9.259,-37.71],.116,.118,[1,0,0])
    }
   }
   // A pair of high flagstaffs and the post-mounted signal lamps.
   for(const j of [17,94]){
    const u=j*s,H=j===94?21.327:18.36
    k.rod(cream,[u,9.63,-36.198],[u,H,-36.198],.133)
    trim.beam(sill,[u,9.89,-37.821],[u,H,-36.198],.046,.046,[1,0,0])
    trim.box(0xbb9258,u,H,-36.196,.263,.52,.286)
   }
  }
  // The timber edgings cross the front of the concrete landing apron.
  k.box(tar,0,3.658,-57.2,230.146,.715,.755)
  for(let j=-37;j<=37;j++){
   const x=3.076*j
   trim.box(j%3===0?plank:tar,x,.616,-57.556,.625,7.641,.687)
   trim.box(sill,x,4.29,-57.556,.742,.246,.745)
  }
 })
}
export function dolphin({k,trim},w,l){
 const span=w/2+.185
 const z=-l+.87
 k.box(iron,0,4.618,z,.871,.511,.843)
 k.rod(strap,[0,4.799,z],[0,6.44,z],.134)
 k.box(iron,0,6.144,z,.687,.117,.639)
 k.box(0xffde9b,0,6.461,z,.49,.517,.493)
 k.box(tar,0,6.763,z,.677,.151,.656)
 for(const a of sides){
  for(let j=-2;j<=2;j++){
   const u=a*(span-.312+.082*j),z=-l+j*.63+.733
   if(j===0)k.box(tar,u,1.758,z,1.034,10.514,3.056)
   trim.box(plank,u+a*.406,1.317,z,.727,9.952,.595)
   trim.box(j%2?warm:cream,u+a*.465,5.497,z,.762,3.497,.631)
  }
  k.box(0x453d37,a*span,3.939,-l+.781,1.352,.726,4.91)
  trim.box(iron,a*span,6.818,-l+.81,1.359,.256,3.657)
  trim.beam(iron,[a*span,5.874,-l+1.36],[a*span,1.746,-l+8.294],.397,.617,[1,0,0])
 }
}
function fenders(o,line,plan,from,to){
 const {k,trim}=o
 const [x,z]=plan[from],[u,v]=plan[to],w=Math.hypot(u-x,v-z)
 line(o,x,z,Math.atan2(z-v,u-x),()=>{
  k.box(plank,w*.5,3.726,0,w+.914,.941,.941)
  trim.box(sill,w*.5,4.288,0,w+.872,.157,.9)
  const n=Math.ceil(w/3.027)
  for(let j=0;j<n;j++){
   const x=w*j/n,s=j%3===0
   k.box(s?tar:plank,x,.599,-.342,.736,7.97,.912)
   trim.box(s?sill:iron,x,4.514,-.389,.776,.367,.942)
   if(s)trim.box(iron,x,3.091,-.579,.846,.341,.588)
  }
 })
}
export function quay(o,line){
 const {mass,trim,k,vista,face}=o
 fenders(o,line,linked15,2,1)
 fenders(o,line,terminal27,2,1)
 fenders(o,line,terminal27,3,2)
 fenders(o,line,terminal27,4,3)
 line(o,2748.248,-6913.254,.533,()=>{
  // Twin roll-ups at the east end of the 1956 Pier 15–17 connecting shed.
  const w=71.63,d=31.97,h=13.973
  vista.box(0xa39483,0,9.112,d*.5,w,10.211,d)
  for(const s of sides){
   const z=s===1?d:0
   for(let j=-2;j<=2;j++){
    const a=(j-.5)*w/5,b=(j+.5)*w/5
    panel(face,(s===1?j===0:Math.abs(j)===1)?3:1,0xd4c4ad,[[a,h,z],[a,y,z],[b,y,z],[b,h,z]],s<0,vertical)
    k.box(sill,a,8.868,z+s*.13,.365,9.728,.371)
    panel(face,4,0xd4cbbe,[[a,h,z],[a,h+1.57,d*.5],[b,h+1.57,d*.5],[b,h,z]],s>0)
   }
   k.box(glass,0,h-1.613,z+.138*s,w,1.396,.48)
   k.box(zinc,0,h-.13,z+.251*s,w,.676,.72)
   mass.box(sill,0,y+.4,z+.174*s,w,.86,.485)
   for(let j=-20;j<=20;j++)trim.box(cream,1.729*j,h-1.602,z+s*.447,.109,1.613,.132)
   k.box(iron,s*24,4.622,-6.183,1.632,.874,.82)
   trim.cyl(tar,s*24,5.118,-6.183,.384,.929,10)
   trim.cyl(iron,s*24,5.583,-6.183,.503,.102,10)
   for(const off of [-.72,.72])k.box(iron,s*27.15+off,y+.296,132,.175,.105,197)
  }
  // Shallow office at the street end of the depressed apron.
  mass.box(warm,-5.096,6.572,219.541,26.07,5.64,11.371)
  k.box(0x655e53,-5.096,9.449,219.541,26.827,.557,12.416)
  for(let j=-3;j<=3;j++)trim.box(glass,-5.096+3.04*j,6.76,213.765,2.196,1.816,.225)
 })
}
