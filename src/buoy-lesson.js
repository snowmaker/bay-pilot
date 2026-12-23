import {routes} from './navigation.js'
import {integrate,clamp} from './sim.js'

// Station spacing, handedness and numbers are the same ones used by
// the paper chart and the crossing judge. No extra marks in the world.
const pairs=new Map()
for(const route of Object.values(routes)){
 const stations=[]
 for(let i=0;i<route.buoys.length;i+=2){
  const marks=route.buoys.slice(i,i+2).sort((a,b)=>a.side-b.side)
  stations.push({marks,p:route.points[marks[0].station],ordinal:i/2+1})
 }
 pairs.set(route,stations)
}
const range=(s,p)=>(s.z-p.z)*p.dx-(s.x-p.x)*p.dz
const lateral=(s,p)=>(s.x-p.x)*p.dx+(s.z-p.z)*p.dz
// Run a short copy of this exact engine, set, leeway and rudder order
// until it intersects the line across the two marks. Don't call the
// judge, advance the replay or borrow either tug from the live ship.
export function wrongSide(s,p){
 const copy={...s}
 if(s.tugs)copy.tugs=s.tugs.map(t=>({...t}))
 let before=range(copy,p),x=lateral(copy,p),runningWide=0
 if(before<0||before>1150)return 0
 for(let n=0;n<100;n++){
  integrate(copy,.4)
  copy.t+=.4
  const d=range(copy,p),next=lateral(copy,p)
  if(d<=0){
   const crossing=x+(next-x)*before/Math.max(.0001,before-d)
   return Math.abs(crossing)>p.width?Math.sign(crossing):0
  }
  // Hard over can send the ship round in a circle so she never
  // intersects the gate at all. Flag the outward leg in time to act.
  if(d<=550&&d<before&&Math.abs(next)>p.width&&Math.abs(next)>Math.abs(x))runningWide=Math.sign(next)
  before=d;x=next
 }
 return runningWide
}
const forecast=new WeakMap()
function danger(s,p){
 const previous=forecast.get(s)
 if(previous?.p===p&&s.t>=previous.at&&s.t-previous.at<.18&&previous.wheel===s.wheel&&previous.bell===s.bell)
  return previous.side
 const side=wrongSide(s,p)
 forecast.set(s,{p,at:s.t,side,wheel:s.wheel,bell:s.bell})
 return side
}
export function buoyLesson(s){
 const route=routes[s.level],c=s.course
 if(!route||!c)return
 const slots=pairs.get(route)
 const levelOf=({ordinal})=>s.level===1?(ordinal===1?'full':ordinal<=3?'small':''):
   s.level===2&&ordinal===1?'outbound':''
 // The ship's reference point crosses the same plane as its score.
 const last=c.crossings.at(-1)
 if(last&&s.t-last.t<1.45){
  const pair=slots.find(item=>item.p.number===last.i)
  if(pair&&levelOf(pair))return {...pair,kind:levelOf(pair),warning:0,opacity:1-(s.t-last.t)/1.45}
 }
 const pair=slots.find(item=>item.p.number>=c.next)
 if(!pair)return
 const {p}=pair
 const distance=range(s,p)
 if(distance<0||distance>1150)return
 const warning=p.number===c.next?danger(s,p):0
 const kind=levelOf(pair)
 if(!warning&&(!kind||kind==='small'&&distance>930))return
 return {...pair,kind,warning,opacity:kind==='small'&&!warning?clamp((930-distance)/75,0,1):1}
}
export function tagText(b,kind,alert){
 const color=b.red?'red':'green',side=b.side<0?'left':'right'
 if(alert)return 'Wrong side! Keep '+color+' on your '+side
 if(kind==='full')return 'KEEP '+color.toUpperCase()+' ON YOUR '+side.toUpperCase()+(b.side<0?' ⬅':' ➡')
 return b.side<0?'⬅ '+color:color+' ➡'
}
// Keep each plaque outside the line of sight to the bow staff. Continue
// tracking a buoy at the edge as it slips abaft the field of view.
export function tagLayout(w,h,pin,side,staff,belowLamp){
 const safe=Math.max(11,Math.round(w*.012))
 const x=clamp(pin.x,safe,w-safe)
 const y=clamp(pin.y,h*.19,h*.52)
 const left=side<0,limit=clamp(staff,w*.39,w*.61)
 const edge=left?clamp(x-18,safe,limit-44):clamp(x+18,limit+44,w-safe)
 const gap=clamp(h*.067,39,78)
 const row=clamp(y+(belowLamp?gap:-gap),h*.22,h*.54)
 return {x,y,edge,row,limit,safe}
}
