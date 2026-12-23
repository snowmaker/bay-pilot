import {underFreeway} from '../../src/freeway-spec.js'
import {anchors,pioneer,ferry,districtEdge,marketZ,marketAngle,chinatownAngle} from '../../src/city-spec.js'
import {edgeDistance,shore} from '../../src/chart.js'
import {sides,rgb} from '../lib/fabrication.mjs'
import {layer,ground,rnd,pick,local,stepped,office} from './stone.mjs'
import {bank,pyramid} from './montgomery.mjs'

const flats=[0xdbd3c4,0xe4dbcc,0xa79b90,0xc3b9ad,0xe4d7c1,0xd9c5aa,0xfbdfbc,0xcac6b2,0x959698,0xb4bfc4,0xe6d6b6]
const shops=[0xd4c6a5,0xc5bca7,0x965f4c,0xb28970,0xd6c4a4,0xa59383,0x936b5c,0xbaab9f,0xc39976,0xbcae9a,0x917165]
const gravel=[0x8b8380,0x7a756c,0x706865,0x605558,0x9c8979,0xc5b6a0,0x655f5c,0xbcb3aa]
const pos=(x,z,a,u,v)=>[x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v]
export function district(){
 const high=layer(),core=layer(),slopes=layer(),village=layer()
 const inventory={}
 for(const [label,x,z,w,d,h,style,tile,col,a] of anchors){
  const y=ground(x,z),o=local(high,x,y,z,a)
  if(style==='bank')bank(o,col,tile,w,d,h)
  else if(style==='rising')pyramid(o,col,tile,w,d,h)
  else if(style==='chapel'){
   const {solid,wall,vista,frame,rod}=o,r=0x65574e
   wall(col,2,0,0,-5,28,w*.834,d,3.63,8.078)
   for(const s of sides){
    for(let j=-3;j<=3;j++)solid(col,s*18,13,j*10,6,29.2,2.265)
    for(let j=-5;j<=5;j++)frame(r,[s*w*.426,28,j*9.267],[0,37.43,j*9.267],.657,9.32)
    wall(col,tile,s*15.35,-42,-4,h,14.64,15.063,4,12)
    solid(col,s*15.35,h,-42,15.7,1.24,15.866)
    for(const t of sides)for(const v of sides)rod(col,[s*15.35+t*6.8,h,-42+v*7],[s*15.35+t*6.8,h+3.65,-42+v*7],.6215)
    vista(col,s*15.35,h/2,-42,14.64,h,15.063)
   }
   vista(col,0,14,0,w,31,d)
  }
  else if(['deco','gothic','hotel','masonry'].includes(style))stepped(o,col,tile,w,d,h,style)
  else office(o,col,tile,w,d,h,style)
  inventory[label]=Number((y+h).toFixed(1))
 }
 // Inside a block the perimeter is continuous, with firebreaks and minor
 // light courts between lots. Leave road space for the Broadway cut and
 // the Embarcadero on the landward side of the Ferry Building.
 const boundary=(x,z,a,w,d,north)=>{
  if(x<1740||ground(x,z)<1.13||x>5820||z<-7580||z>-1750)return false
  if(z<districtEdge(x)+72+w*.38||edgeDistance(shore.city,x,z)<Math.max(w,d)*.5+28)return false
  if(underFreeway(x,z,a,w,d))return false
  if(Math.hypot(x-pioneer[0],z-pioneer[1])<95+Math.max(w,d)*.5)return false
  if(Math.hypot(x-ferry[0],z-ferry[1])<168)return false
  if(x<2192&&z>-3870||x<2870&&z>-3010||x<3492&&z>-1866)return false
  if(x<2474&&z>-4205&&z<-3790)return false
  // The western cable anchorage occupied part of Rincon Hill. Clear its
  // fan plus the individual ramps, leaving the warehouse sites between.
  if(Math.abs(x-4581)<27+Math.hypot(w,d)/2&&z< -7240+w*.5)return false
  const c=Math.cos(a),s=Math.sin(a)
  // Independent street grids north and south of the Market diagonal.
  for(const i of sides)for(const j of sides){
   const u=x+(c*i*w+s*j*d)*.5,v=z+(c*j*d-s*i*w)*.5
   if((v-marketZ(u))*(north?1:-1)<12)return false
  }
  for(const [,b,t,p,q,,,,,A=chinatownAngle] of anchors){
   if(Math.abs(x-b)>143||Math.abs(z-t)>144)continue
   const u=Math.cos(A)*(x-b)-Math.sin(A)*(z-t),v=Math.sin(A)*(x-b)+Math.cos(A)*(z-t)
   const S=Math.abs(Math.sin(a-A)),C=Math.abs(Math.cos(a-A))
   if(Math.abs(u)<(w*C+d*S+p)*.5+4.51&&Math.abs(v)<(w*S+d*C+q)*.5+3.73)return false
  }
  return true
 }
 const tally={blocks:0,lots:0}
 function fill(x,z,w,d,a,north,k,l){
  const centre=Math.exp(-(((x-3841)/791)**2+((z+6338)/659)**2))
  const industrial=z<-6650||x<2249&&z<-4928||x<2488&&z<-6309
  const business=centre>.13&&!industrial
  const infill=!industrial&&!business
  const outer=x>4935||z>-3320
  if((x<1750&&north)||x>5945||z> -1660||z< -7650)return
  if(industrial&&rnd()<.086)return
  const apts=(!outer&&infill)
  const wharf=industrial&&z< -6630&&x<5110
  const across=business||wharf?2:apts?3:1
  const rows=outer?3:wharf?4:industrial?3:apts?7:4
  const area=outer?village:business||industrial?core:slopes
  const cubits=(infill?4.273:9.981)+rnd()*(apts?6.62:7.71)+centre*(9+rnd()*24)
  for(let j=0;j<rows;j++)for(let i=0;i<across;i++){
   const W=w/across-.77-rnd()*(apts?8.417:3.71),D=d/rows-.827-rnd()*(apts?4.326:1.887)
   const u=(i+.5)*w/across-w/2,v=(j+.5)*d/rows-d/2
   const [X,Z]=pos(x,z,a,u,v)
   if(!boundary(X,Z,a,W,D,north))continue
   tally.lots++
   const g=ground(X,Z),e=[1,-1].map(h=>ground(...pos(X,Z,a,W*h*.431,D*h*.438)))
   const top=Math.max(g,...e)
   const y=top-2.2
   const h=wharf?6.521+12.61*rnd()**1.5+centre*3.013:cubits+Math.round(rnd()**2*(6.12+centre*29.33))*1.081
   const lo=Math.min(-2.14,Math.min(...e)-y-2.5,Math.max(-17.2,-h*.879))
   const mat=pick(infill?flats:shops),roof=pick(gravel)
   const kind=industrial?pick([15,1,0,14]):business?pick([1,2,3,10,11,6,3,1,5]):pick([0,1,12,13,12,1])
   const o=local(area,X,y,Z,a)
   o.wall(mat,kind,0,0,lo,h,W,D,industrial?4.79:infill?3.813:3.198,infill?3.42:3.866,business?.349:.436,.473)
   const tied=industrial||business||rnd()<.27
   if(!outer&&tied){
    o.fine(rgb(mat,1.07),0,h-.237,0,W+.486,.579,D+.632)
    o.roof(roof,0,h+.074,0,W-.778,D-.764,area.t)
    if(business||rnd()<.64){
     const x=(rnd()-.5)*W*.512,z=(rnd()-.5)*D*.49,H=1.67+Math.min(5.71,h*.077)
     const dx=W*(rnd()*.224+.216),dz=D*(rnd()*.334+.169)
     o.fine(rgb(mat,.768),x,h+H*.48,z,dx,H,dz)
     if(business){
      o.fine(roof,x,h+H,z,dx+.395,.319,dz+.54)
      if(W>28&&rnd()<.71){
       const d=W*(x>0?-.313:.315)
       for(let j=-1;j<=1;j++){
        o.fine(0xc0b095,d,h+.66,j*3.41,1.74,1.34,2.737)
        o.fine(0x5b584e,d,h+1.313,j*3.41,1.435,.23,2.44)
       }
      }
     }
     if(centre>.472&&rnd()<.333)o.rod(0x5f5b53,[x,h+H,z],[x,h+H+5+rnd()*6,z],.142)
    }
   }
   // Two pitched lots share a broad distant silhouette. Keep individual
   // stepped office blocks beside the tall, recognizable towers.
   if((business&&(centre>.43||i!==j%2))||(industrial&&j!==1)||infill&&(i+j*2)%(outer?2:3)===0){
    const mult=(business||industrial)?(centre>.43?1:1.241):(outer?1.209:1.711)
    o.vista(mat,0,(h+lo)*.5,0,W*mult,h-lo,D*mult)
   }
  }
  tally.blocks++
 }
 // The street map averages 104 x 161 metres north of Market. In the
 // warehouse district south of Market the rectangular blocks turn 37°.
 for(let i=-20;i<=21;i++)for(let j=-9;j<30;j++){
  const [x,z]=pos(3755,-6207,chinatownAngle,105.22*i,159.832*j)
  fill(x,z,85.7,139.58,chinatownAngle,true,i,j)
 }
 for(let i=-3;i<=16;i++)for(let j=-6;j<15;j++){
  const [x,z]=pos(3828,-6945,marketAngle,i*121.13,j*177.81)
  fill(x,z,99.28,154.83,marketAngle,false,i,j)
 }
 return {layers:{Montgomery:high,Market:core,Hills:slopes,Back:village},inventory,tally}
}
