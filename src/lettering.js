// Position callouts in paper pixels, independent of the screen DPI. The
// chart, replay and print all use the same projected light stations.
import {localPosition} from './crossings.js'
import {trainingPiers,quayPt} from './navy-spec.js'
import {flags} from './fleet.js'

export function segmentGap(x,y,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1]
 const u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(x-a[0]-u*dx,y-a[1]-u*dy)
}
function pathGap(x,y,path){
 let r=Infinity
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j]
  if(Math.max(a[0],b[0])<x-r||Math.min(a[0],b[0])>x+r)continue
  r=Math.min(r,segmentGap(x,y,a,b))
 }
 return r
}
export function lettering(n,route,layout,history=[]){
 const {to,pos}=layout,course=route.points.map(to)
 const compass=n===5?[1166,645]:[1166,208]
 const circles=[[...compass,68],...(layout.words||[])]
 const track=[]
 // One pixel of simplification is sufficient to resolve a 30 px label.
 for(const point of history){
  const p=to(point),a=track.at(-1)
  if(!a||Math.hypot(p[0]-a[0],p[1]-a[1])>=3)track.push(p)
 }
 if(track.length)circles.push([...to(history.at(-1)),30])
 if(n===3)for(const f of flags)circles.push([...pos(...f),9])
 if(n===2){
  for(const pier of trainingPiers)for(const p of pier.shape){
    const {x,z}=quayPt(...p)
    circles.push([...to(localPosition(n,x,z)),6])
  }
 }
 const room=(u,v,r)=>{
  let loss=Math.max(0,42+r-u,u+r-1237,129+r-v,v+r-726)*100
  for(const [a,b,radius] of circles)loss+=Math.max(0,radius+r-Math.hypot(a-u,b-v))*9
  loss+=Math.max(0,r+6-pathGap(u,v,course))*11
  loss+=Math.max(0,r+5-pathGap(u,v,track))*18
  return loss
 }
 const lights=route.buoys.map(m=>{
   const [x,y]=to(m)
   circles.push([x,y,13])
   return {m,x,y}
 })
 const textDots=[]
 for(const light of lights){
   const {m,x,y}=light
   const j=m.side
   const size=m.number>=10?18:14
   let best=Infinity
   for(const [dx,dy,p] of [[0,29,0],[23,26,19],[-23,26,19],[34,7,31],[-34,7,31],[19,34,25],[-19,34,25],[0,43,36]]){
    const a=x+dx,b=y+j*dy,penalty=room(a,b,size)+p
    if(penalty<best){best=penalty;light.label=[a,b]}
   }
   const spot=[...light.label,size]
   textDots.push(spot,[x,y,13]);circles.push(spot)
 }
 const marks=route.points.slice(1).map(pt=>{
  const [x,y]=to(pt)
  const sign=pt.number%2?-1:1
  const bridge=n===1||n===2?pos(0,0)[0]:null
  const trials=[]
  for(const distance of [1,1.23,1.62,1.94])for(const [dx,dy] of [[49,42],[-49,42],[49,-42],[-49,-42],[72,31],[-72,-31],[19,67],[-19,-67],[19,-67],[-19,67],[69,-48],[-69,48],[46,65],[-46,65],[46,-65],[-46,-65],[32,79],[-32,79],[32,-79],[-32,-79]]){
   const u=x+dx*distance,v=y+sign*dy*distance
   let loss=room(u,v,23.3)+Math.hypot(dx,dy)*distance*.32
   if(Math.abs(dy)<40)loss+=8
   if(bridge!==null){
     loss+=Math.max(0,36-Math.abs(u-bridge))*6
     if((u-bridge)*(x-bridge)<0&&Math.abs(x-bridge)>7)loss+=188
   }
   // Across the Bay, leave the narrow piers visible. Use the water side
   // for the lower pair and send the turn number clear of lamp 13.
   if(n===2&&pt.number>=4&&pt.number<=6&&v<y)loss+=171
   if(n===5&&pt.number===8&&Math.abs(v-y)<54)loss+=25
   if(distance>1.4)loss+=(distance-1.4)*50
   for(const [a,b,r] of textDots){
     loss+=Math.max(0,r+4.5-segmentGap(a,b,[x,y],[u,v]))*9
   }
   trials.push({x,y,u,v,number:pt.number,loss})
  }
  const mark=trials.sort((a,b)=>a.loss-b.loss)[0]
  circles.push([mark.u,mark.v,24])
  return mark
 })
 return {lights,marks,compass}
}
