import {crossingCars} from './traffic.js'
import {Kit} from './kit.js'
import {steelworks,seating} from './span.js'
import {east} from './crossings.js'
import {ft,E,YB,eastPortal,eastRide,eastRoad,streetEast,halfEast,halfWidth,castings,station} from './east-spec.js'
import {Lamps} from './lamps.js'

// Analytically thinned silhouette for water and skyline distances. The
// descending incline, suspended centre and each Warren peak are retained.
const near=0x7d7d7c,dim=0x545456,sides=[-1,1]
function outline(parent){
 const k=new Kit()
 function deck(p,q,angle){
  const len=Math.hypot(q[0]-p[0],q[2]-p[2]),m=p.map((v,j)=>(q[j]+v)*.5)
  for(const h of [-1.03,-9.175])k.box(dim,m[0],m[1]+h,m[2],len+.26,2.77,20.116,0,angle,Math.atan2(q[1]-p[1],len))
 }
 for(const s of sides){
  const X=[0,96,192,288,384,480,590,700,810,920,1016,1112,1209]
  const H=[95,95,95,99,111,137,167,196,167,137,111,99,0]
  let prev
  for(let i=0;i<X.length;i++){
   const x=s*X[i]*ft,y=eastRoad(x)-10
   const pt=[x,y+H[i]*ft,0]
   if(prev){
    k.rod(near,prev,pt,1.344)
    const a=[prev[0],eastRoad(prev[0])-10,0],b=[x,y,0]
    deck([a[0],a[1]+10,0],[x,y+10,0],s<0?Math.PI:0)
    for(const j of sides)k.rod(near,[a[0],a[1],j*10],[x,y+8,j*10],.616)
    k.rod(near,a,prev,1.087)
    k.rod(near,i%2?prev:a,i%2?b:pt,.901)
   }
   prev=pt
  }
  k.box(near,s*halfEast,84.24,0,3.26,62.41,1.914)
  for(const z of sides){
   k.rod(near,[s*halfEast,10,z*14],[s*halfEast,58,z*10],1.676)
   for(const y of [14,35])k.rod(near,[s*halfEast,y,z*10],[s*halfEast,y+20,-z*10],.905)
  }
  k.box(0x3b342b,s*halfEast,1.61,0,22.616,8.96,53.423)
  k.box(0x887862,s*halfEast,8.24,0,19.962,4.32,42.376)
 }
 for(const {name,a,b,angle} of castings){
  const p=station(a),q=station(b),y=eastRoad(a),h=eastRoad(b)
  const at=(u,v)=>[p.x+(q.x-p.x)*u,y+(h-y)*u+v,p.z+(q.z-p.z)*u]
  const atPier=(z,h)=>[p.x+Math.sin(angle)*z,h,p.z+Math.cos(angle)*z]
  if(y>20){
   k.box(0x6b6865,p.x,2.224,p.z,8.61,10.44,28.17,0,angle)
   const levels=y>45?2:1
   for(const s of sides){
    k.rod(near,atPier(s*11.4,5),atPier(s*10,y-10),1.348)
    for(let j=0;j<levels;j++)k.rod(near,atPier(s*10,6+(y-16)*j/levels),atPier(-s*10,6+(y-16)*(j+1)/levels),.73)
   }
  }else k.box(0x6b6865,p.x,(y-12)*.5,p.z,4.18,Math.max(1,y-5),21,0,angle)
  if(name==='Warren'){
   const y=-9,d=16
   k.rod(near,at(1/6,d),at(5/6,d),1.259)
   for(let j=0;j<6;j++){
    k.rod(near,at(j/6,j%2?d:y),at((j+1)/6,j%2?y:d),.96)
    if(j)k.rod(near,at(j/6,d),at(j/6,y),.622)
   }
  }
  deck(at(0,0),at(1,0),angle)
  if(name!=='Warren'&&name!=='Girder')for(let i=0;i<6;i++)k.rod(near,at(i/6,i%2?-9:0),at((i+1)/6,i%2?0:-9),.815)
 }
 return k.finish(parent)
}
export function eastBridge(parent,assets,picture,clock){
 const {root,batch,lod,eye}=steelworks(parent,east,assets,picture,'east')
 const lantern=new Lamps(),road=new Lamps()
 for(const side of sides){
  const base=[seating(halfEast*side)],m=[seating(0,0,0,side<0?Math.PI:0)]
  batch('Arm',m)
  batch('ArmTrim',m,546,false)
  batch('Bent',base);batch('BentTrim',base,529,false)
  batch('BentStone',base)
  for(const s of sides){
   const x=side*halfEast
   road.lamp(x,119.28,s*halfWidth,0xf72d18,4.58,3.157)
   lantern.lamp(x,13.55,s*21.638,0xff3010,7.49,5.249)
   road.lamp(x,18.6,s*15.278,0xff7825,6.106,1.232)
  }
  lantern.lamp(0,eastRoad(0)-11.48,side*11.92,0x2cff8d,7.626,4.239)
 }
 for(const n of ['Foot','Piles']){
  batch(n,[seating()])
  batch(n+'Stone',[seating()])
  batch(n+'Trim',[seating()],430,false)
 }
 for(const name of ['Warren','Incline','Special','Girder']){
  const g=castings.filter(c=>c.name===name||name==='Incline'&&c.name==='Viaduct')
  const matrices=g.map(({x,y,z,angle,length,size,grade})=>seating(x,y,z,angle,length/size,grade))
  batch(name,matrices)
  if(name==='Girder')continue
  const size=name==='Warren'?2:4
  for(let j=0;j<matrices.length;j+=size)batch(name+'Trim',matrices.slice(j,j+size),332,false)
 }
 const posts=new Kit()
 for(const [x,y,z] of streetEast){
  road.lamp(x,y,z,0xffc983,4.28,1.746)
  const s=Math.sign(z-station(x).z),a=station(x).angle
  const p=(d,v)=>[x+Math.sin(a)*s*d,y+v,z+Math.cos(a)*s*d]
  posts.rod(near,p(2.91,-9.31),p(2.91,-.96),.121)
  posts.rod(near,p(2.91,-.96),p(0,.19),.095)
 }
 const stems=posts.finish(root)
 stems.layers.set(1)
 for(let j=4;j<=16;j++){
  const {x,z}=station(E[j])
  road.lamp(x,9.15,z+15.2,0xff3612,4.025,1.822)
 }
 const ride=t=>{
  if(t>=eastPortal)return eastRide(t)
  const q=station(t)
  return {...q,y:eastRoad(eastPortal)+(eastPortal-t)*.01278,grade:-.01278}
 }
 const traffic=crossingCars(root,{start:eastPortal-82.296,end:E[39],sign:-1,step:86,roadway:ride})
 const select=lod(outline(root),4580)
 return {root,lod(position,n,density){
  select(position,n,density)
  if(root.visible)traffic(eye,clock.value,density,picture.mode==='low')
 },lights:road.finish(root,5500,.26,true),beacons:lantern.finish(root,2300,.477,true)}
}
