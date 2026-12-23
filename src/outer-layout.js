import {waterfront} from './seventh.js'
import {rand} from './kit.js'
// Coordinates are relative to each seawall. The long face beside the
// arriving cranes is held clear between the two pairs of mooring bitts.
export const working=[
 ['Seventh',204,'Raised'],['Seventh',328,'Working'],['Seventh',725,'Raised'],
 ['Delivery',163,'Raised'],['Delivery',644,'Working'],['Middle',397,'Working']
]
export const landCranes=working.map(([site,z,mode])=>{
 const {at,angle,level}=waterfront(site)
 return [...at(14.89,level+.009,z),mode,angle]
})
export const rows={
 Seventh:[[68,179,148,10],[212,433,203,8],[488,666,177,8],[707,876,115,8]],
 Delivery:[[112,331,167,11],[399,518,214,10],[589,778,192,8]],
 Middle:[[100,264,89,7],[308,635,119,12]],
 Army:[[148,528,189,17],[898,1172,80,11]]
}
export const freight=[]
// Early interchange yards parked boxes on skeletal trailers, often a
// single layer, with roads wide enough for a conventional tractor.
for(const [side,banks] of Object.entries(rows)){
 const {at,angle,level}=waterfront(side)
 const rnd=rand(71921+side.charCodeAt(0))
 for(const [lo,hi,width,size] of banks){
  for(let u=48;u<width+22;u+=34.81){
   for(let v=lo,i=0;v<hi;v+=3.744,i++){
    if(i>0&&i%size===0)v+=8.29
    if(rnd()<.253||v>hi)continue
    const x=u+(rnd()-.5)*.72,z=v+rnd()*.296
    const axle=((i/size)|0)%2,face=axle?1:-1
    const tilt=face*(Math.PI*.5+(rnd()-.5)*.074)
    const on=side!=='Army'&&rnd()<.757
    const row=[0,1,1,2,3,4,4,4,4,5,6,6,7,7,8,9,10,10,11][Math.floor(rnd()*19)]
    freight.push({side,x,z,p:at(x,level+.016,z),turn:angle+tilt,tilt,axle,on,
     tractor:on&&rnd()<.109,row,high:on?1:1+(rnd()<.14?1:0)})
   }
  }
 }
}
export const sheds=[
 // Face, along the rails, set back, length, depth, eave, facing
 ['Delivery',37,39,146,44,11.5,2],['Delivery',234,56,167,45,13.7,0],
 ['Delivery',536,59,177,43,12.42,2],['Delivery',748,42,121,43,11.74,0],
 ['Army',60,22,171,48,11.72,2],['Army',248,22,179,46,11.87,2],
 ['Army',502,18,187,46,11.7,2],['Army',714,18,206,45,13.2,1],
 ['Army',1030,54,190,54,13.65,0],
 ['Outer',74,26,251,51,12.3,0],
 ['Middle',292,76,141,47,13.52,3],
 ['Seventh',168,231,179,56,12.89,1],
 ['Seventh',461,239,187,58,14.5,0],['Seventh',751,139,92,48,12,0],
 ['Goods',-13577,3079,218,62,12.67,1],['Goods',-13536,3173,206,51,15.23,2],
 ['Goods',-13597,3276,264,66,11.41,0],['Goods',-13626,3378,227,46,11.82,2],
 ['Goods',-13541,3464,192,48,13.68,3],['Goods',-13569,3563,226,55,11.17,0],
 ['Goods',-14002,3093,312,66,14.92,2],['Goods',-14097,3205,289,69,17.14,1],
 ['Goods',-13975,3396,237,52,14.16,0],['Goods',-13884,3540,157,78,17.03,2]
]
// Site sheds supersede trailer stripes under their footprint, including
// aprons where the blades of a raised door must remain free to swing.
export const loads=freight.filter(a=>!sheds.some(([side,z,x,d,w])=>side===a.side&&
 a.x>x-16&&a.x<x+w+15&&a.z>z-5.6&&a.z<z+d+5.6))
export const lights=[]
for(const side of ['Seventh','Delivery','Middle','Outer','Army','Rim']){
 const {at,level,l,angle}=waterfront(side)
 for(let v=31;v<l-20;v+=75.84){
  const x=side==='Army'||side==='Outer'||side==='Rim'?7.63:30.89
  if(side==='Delivery'&&v>284&&v<519)continue
  lights.push({side,x,v,y:level+19.638,pt:at(x-1.45,level+19.638,v),angle})
 }
}
export const pads=[]
for(const side of ['Seventh','Delivery','Army','Middle','Outer','Rim']){
 const {at,angle,l,level}=waterfront(side)
 const count=Math.round(l/14.23)
 for(let j=0;j<count;j++){
  const v=(j+.5)*l/count
  pads.push({side,p:at(0,level,v),v,angle,bitt:j%2===1,ladder:j%6===3})
 }
}

// Railroad leads from the original mole into the two yards, one curving
// inland south of the transit houses. Keep actual rail spacing in metres.
export const tracks=[
 ...[0,7.3,14.6,21.9].map((n,i)=>[
  [2939+n,-12358],[2928+n,-12429],[2906+n,-12561],[2883+n,-12878],[2891+n,-13161],
  [2943+n,-13324],[2969+n,-13413],[3005+n,-13531],[3032+n,-13738],[3038+n,-14025],[2992+n,-14470]]),
 ...[0,7.1,14.2,21.3,28.4,35.5,42.6].map((n,i)=>[
  [2946+n,-13329],[2951+n,-13443],[2924+n,-13627],[2872+n,-13798],[2788+n,-13940],
  [2684+n,-14098],[2587+n,-14234],[2340+n,-14558]]),
 ...[0,7.4,14.8].map(n=>[
  [2034+n,-14562],[2158+n,-14442],[2328+n,-14260],[2476+n,-14113],[2678+n,-13887],
  [2811+n,-13670],[2891+n,-13466],[2946+n,-13329]])
]
export const reservoirs=[[126,597,6,17.6],[171,577,5,18.7],[214,608,6,14.4],[209,857,3,11],[258,763,4,16.2]]
// Boxcars standing clear of the throats of the switches.
export const boxcars=[]
const pick=rand(69115)
for(const [i,path] of tracks.entries()){
 if([1,5,8,11].includes(i))continue
 const color=[0x985233,0x623329,0x843027,0x704231,0xae7640,0xa89883,0x4b4840]
 for(let j=1;j<path.length;j++){
  if(j>path.length-3||i<4&&j>4&&j<8||i>3&&i<11&&j<4||i>=11&&j>5)continue
  if(pick()<.217)continue
  const [x,z]=path[j-1],[u,v]=path[j]
  const length=Math.hypot(u-x,v-z),angle=Math.atan2(u-x,v-z)
  const count=Math.floor((length-7.9)/16.068)
  const fill=pick()>.21?count:Math.floor(count*.39)
  for(let k=0;k<fill;k++){
   const t=(10.82+16.068*k)/length
   boxcars.push({p:[x+(u-x)*t,5.159,z+(v-z)*t],angle,rust:color[Math.floor(pick()*color.length)],salt:pick()})
  }
 }
}
