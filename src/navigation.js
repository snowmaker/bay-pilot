// Traffic coordinates are metres in each voyage's local frame. The same
// surveyed stations drive the buoys, the chart, the lesson and the log.
import {shore,edgeDistance} from './chart.js'
import {chartPosition,north} from './crossings.js'
const rad=Math.PI/180
const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
export function fairway(entries,{outbound=false,scale=1}={}){
 let length=0
 const points=entries.map(([x,z,width,name,bearing,style],i)=>{
  const [a,b]=entries[Math.max(0,i-1)],[c,d]=entries[Math.min(entries.length-1,i+1)]
  const leg=Math.hypot(x-a,z-b)
  length+=leg
  const direction=style==='pivot'?0:Math.atan2(c-a,b-d)
  return {x,z,width,name,bearing,number:i,leg,length,style,direction,dx:Math.cos(direction),dz:Math.sin(direction)}
 })
 const buoys=[]
 const staffed=points.slice(1).filter(p=>!['plain','station','pivot','berth'].includes(p.style))
 for(const [i,p] of staffed.entries()){
  const no=outbound?staffed.length-i:i+1
  for(const red of [false,true]){
   const side=(red!==outbound?1:-1)
   const x=p.x+side*p.width*p.dx,z=p.z+side*p.width*p.dz
   buoys.push({x,z,red,number:no*2-(red?0:1),station:p.number,side})
  }
 }
 return {points,length,buoys,outbound,scale}
}
export const routes={
 1:fairway([
  [-185,1570,162,'Pilot station',9],
  // In sight from the wing while the pilot explains the light colours.
  [-47,650,234,'Bonita Reach',1],
  [12,0,315,'Golden Gate',-2,'plain'],
  [64,-711,236,'Turn for the City',-1],
  [212,-1680,268,'Presidio',11],
  [547,-3070,305,'City Front',12],
  [875,-4350,291,'Anchorage',13]
 ]),
 2:fairway([
  [-70,1295,185,'Oakland Roads',4],
  [-12,747,182,'East Channel',-5],
  [0,321,165,'Lower pair',-7],
  [0,0,162,'East Span',-9,'plain'],
  [45,-650,101,'Yerba Buena',-9],
  [4,-1440,53,'Treasure Island',-9],
  [-76,-2425,87,'Turn for the Gate',-26],
  [-396,-2910,252,'North Shoal',-48],
  [-979,-3464,268,'Gate Reach',-57],
 ],{outbound:true}),
 3:fairway([
  [0,470,132,'Marina Reach',0],
  [0,284,110,'Patrol approach',0],
  [0,0,91,'Hold for patrol',0,'station'],
  [-6,-289,100,'Airshow exit',-5],
  [-94,-582,132,'Alcatraz turn',-22],
  [-342,-953,159,'Fisherman’s Wharf',-29],
  [-609,-1301,168,'Pier 39',-30],
  [-804,-1540,181,'East Channel',-31]
 ]),
 4:fairway([
  [-7,1116,69,'Estuary',0],
  [-7,839,75,'Outer pair',0],
  [-5,445,77,'Middle pair',0],
  [-5,215,78,'Basin entrance',0],
  [-5,0,41,'Turning circle',0,'pivot'],
  [110,0,36,'Striped berth',180,'berth']
 ]),
 5:fairway([
  [-105,1320,173,'Rincon Reach',2],
  [-52,855,183,'West Approach',2],
  [-18,366,177,'Low water',2],
  [5,0,186,'West Span',2,'plain'],
  [22,-306,205,'Turn for Oakland',-1],
  [-77,-735,211,'Port bend',-38],
  [-502,-1056,209,'Bar Channel',-65],
  [-1303,-1325,215,'Outer Channel',-73],
  [-2128,-1543,185,'Outer turn',-74],
  [-2757,-1783,146,'Oakland Mole',-60],
  [-3145,-2010,149,'Outer Harbor',-57]
 ])
}
export function startCourse(s){
 if(!routes[s.level])return
 s.course={next:1,distance:0,offset:0,ratio:0,peak:0,peakRatio:0,weighted:0,sampled:0,
  outside:0,maxAngle:0,crossings:[],remarks:[],helmUsed:false,settled:false}
}
function legAt(s,p,i){
 const a=p[i-1],b=p[i],dx=b.x-a.x,dz=b.z-a.z
 const t=Math.max(0,Math.min(1,((s.x-a.x)*dx+(s.z-a.z)*dz)/(b.leg*b.leg)))
 const x=s.x-a.x-t*dx,z=s.z-a.z-t*dz
 const side=z*dx-x*dz>=0?1:-1
 const offset=side*Math.hypot(x,z),width=a.width+(b.width-a.width)*t
 return {offset,width,ratio:offset/width,distance:a.length+t*b.leg}
}
export function onLine(level,distance){
 const p=routes[level].points
 let i=1
 while(i+1<p.length&&distance>p[i].length)i++
 const a=p[i-1],b=p[i]
 const t=(distance-a.length)/b.leg
 return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,angle:Math.atan2(b.x-a.x,a.z-b.z),width:a.width+(b.width-a.width)*t}
}
// Predict where the stem would be if she kept the present turn rate.
// Briefly pointing inland during a turn does not count as a near grounding.
const banks=[shore.city,shore.marin,shore.treasure,shore.oakland,shore.alameda,shore.alcatraz,shore.angel]
export function dangerAhead(s,field){
 if(s.u<1.05)return false
 if(s.level===4&&s.z<286&&Math.abs(s.yaw)<.19)return s.u*40>s.z+58
 const k=Math.min(86,449/s.u)
 let x=s.x,z=s.z
 for(let i=0;i<5;i++){
  const yaw=s.yaw+s.r*(i+.5)*k/5
  const sin=Math.sin(yaw),cos=Math.cos(yaw)
  // The bow points to port of the ground track in an ebb. Include
  // its sideways set before judging a safe crab as a grounding course.
  const tide=field?.({level:s.level,x,z,t:s.t+(i+.5)*k/15})
  const sway=field?s.v:0
  x+=(sin*s.u+cos*sway+(tide?.x??0))*k/5
  z+=(-cos*s.u+sin*sway+(tide?.z??0))*k/5
  const sample=chartPosition(s.level,x+sin*106,z-cos*106)
  if(banks.some(b=>edgeDistance(b,sample.x,sample.z)>-45))return true
 }
 return false
}
function note(s,p,message,weight,x=s.x,z=s.z){
 const c=s.course
 const last=c.remarks.findIndex(v=>v.station===p.number)
 const v={station:p.number,message,weight,x,z}
 if(last===-1)c.remarks.push(v)
 else if(weight>c.remarks[last].weight)c.remarks[last]=v
 c.remarks.sort((a,b)=>b.weight-a.weight)
}
export function assess(s,lastX,lastZ,field){
 const c=s.course
 if(!c||s.status!=='playing'||c.done)return
 const route=routes[s.level],points=route.points,b=points[c.next]
 if(Math.abs(s.wheel)>1.5)c.helmUsed=true
 if(c.helmUsed&&Math.abs(s.wheel)<1)c.settled=true
 if(s.ticks%30===0){
   c.danger=dangerAhead(s,field)
   c.ashore=c.danger?(c.ashore||0)+1:0
   if(c.ashore===4){c.unsafe=true;note(s,b,'On a grounding course near '+b.name,7)}
 }
 // In the turning basin the stop and the final landing take the
 // place of crossing a transverse gate. Turning early still records
 // the entry heading and cannot erase a bad approach.
 const crossed=b.style==='pivot'?(Math.abs(s.z)<21&&(!s.bell&&Math.abs(s.u)<.175||s.turned)):
  b.style==='berth'?s.tied>=2&&s.turned:
  b.style==='station'?s.releasedAt!=null:(s.x-b.x)*b.dz-(s.z-b.z)*b.dx>=0
 const leg=legAt(s,points,c.next)
 // Inside the patrol rectangle, moving slightly fore and aft to
 // stem the ebb is on station. Measure only transverse drift there.
 if(b.style==='station'&&s.z<=0){
  leg.offset=s.x-b.x;leg.ratio=leg.offset/b.width
 }
 const abs=Math.abs(leg.ratio),meters=Math.hypot(s.x-lastX,s.z-lastZ)
 Object.assign(c,leg)
 c.sampled+=meters
 c.weighted+=meters*abs*abs
 c.peak=Math.max(c.peak,Math.abs(c.offset))
 c.peakRatio=Math.max(c.peakRatio,abs)
 if(abs>1){
  c.outside+=meters
  s.offCourse=true
  note(s,b,'Outside the channel near '+b.name,3+abs)
 }else if(abs>.34){
  note(s,b,(leg.offset<0?'Port':'Starboard')+' of course by '+Math.round(Math.abs(leg.offset))+' m',abs)
 }
 if(!crossed)return false
 const cross=(s.x-b.x)*b.dx+(s.z-b.z)*b.dz,angle=delta(s.yaw,b.bearing*rad)/rad
 const wrong=Math.abs(cross)>b.width
 const mark={i:c.next,t:s.t,offset:cross,angle,x:s.x,z:s.z,wrong,name:b.name}
 c.crossings.push(mark)
 c.maxAngle=Math.max(c.maxAngle,Math.abs(angle))
 // A vessel may thread the opening and still emerge aimed at the island.
 // Judge the full heading at each station and preserve it through the run.
 if(b.style==='plain'&&Math.abs(angle)>17)c.unsafe=true
 if(Math.abs(angle)>8){
  const action=Math.abs(angle)>17?'Wrong heading at ':b.bearing*angle>0?'Oversteered at ':'Late on the turn at '
  note(s,b,action+b.name,Math.min(2.9,1+Math.abs(angle)/20))
 }
 if(wrong){
  s.offCourse=true
  const buoy=route.buoys.find(m=>m.station===b.number&&Math.sign(cross)===m.side)
  note(s,b,buoy?'Wrong side of buoy '+buoy.number:'Wide of '+b.name,10)
 }
 if(c.next===points.length-1){
  c.distance=route.length;c.done=true
  if((s.level===1&&(!c.helmUsed||!c.settled))||Math.abs(cross)>b.width*2||Math.abs(angle)>65){
    s.status='missed';s.reason=s.level===1?(!c.helmUsed?'Take the wheel':'Outside the anchorage'):'Missed the last marks'
  }
  return s.status==='playing'
 }
 c.next++
 return false
}
export function courseRating(s){
 const c=s.course
 if(!c)return s.offCourse?1:3
 const deviation=Math.sqrt(c.weighted/(c.sampled||1))
 if(s.offCourse||c.outside>0||c.maxAngle>21||deviation>.77||c.unsafe)return 1
 if(c.maxAngle>11||deviation>.43||c.peakRatio>.78)return 2
 return 3
}
export function currentLeg(s){
 const r=routes[s.level],c=s.course
 if(!r||!c)return
 const b=r.points[c.next]
 const rms=Math.sqrt(c.weighted/(c.sampled||1))
 return {next:c.next,mark:b.name,toMark:Math.hypot(b.x-s.x,b.z-s.z),
  planned:b.bearing,heading:(b.bearing+450-north(s.level)/rad)%360,danger:!!c.danger,unsafe:!!c.unsafe,offset:c.offset,halfWidth:c.width||b.width,progress:c.distance,remaining:r.length-c.distance,
  rms,maximum:c.peak,headingError:c.maxAngle,outside:c.outside,corrected:c.settled,
  crossings:c.crossings,remarks:c.remarks,rating:courseRating(s),finished:!!c.done}
}
