import {mouth,link,street} from './island-spec.js'
import {Matrix4} from 'three/webgpu'
import {pitch,W1,W2,W3,W4,W5,W6,YBA,SFA,tall,short,inner,outer,mainCentres,westRoad,westRide,depth,runs,curve,hangers,floors,lane,foundations,soffit} from './west-spec.js'
import {crossingCars} from './traffic.js'
import {west} from './crossings.js'
import {Kit} from './kit.js'
import {steelworks,seating} from './span.js'
import {coverage} from './wires.js'
import {Lamps} from './lamps.js'
import {UP,CLOSE} from './visibility.js'

const sides=[-1,1],steel=0x88898b,iron=0x737578,shadow=0x4f4d51
// There are two loops on each cable band. Resolve the four individual
// wire ropes at the deck. Integrate fractional pixel coverage from the bay.
function cables(){
 const p=[],d=[],w=[],indices=[]
 const add=(x,y,z,a,b,r,min,link)=>{
  const n=p.length/3
  for(const side of sides){
   p.push(x,y,z);d.push(a,b,0,side);w.push(r,min)
  }
  if(link)indices.push(n-2,n-1,n,n,n-1,n+1)
 }
 for(const side of sides){
  const q=side*lane
  for(const run of runs){
   const [a,b,y,h,sag,k]=run
   const count=k?2*k:12
   for(let j=0;j<=count;j++){
    const x=a+(b-a)*j/count
    const slope=(h-y+(8*j/count-4)*sag)/(b-a)
    add(x,curve(run,x),q,1,slope,.3651,.273,j>0)
   }
   if(k)for(const offset of sides)for(let j=0;j<=count;j++){
    const x=a+(b-a)*j/count,slope=(h-y+(8*j/count-4)*sag)/(b-a)
    add(x,curve(run,x)+1.214,q+offset*.343,1,slope,.019,.007,j>0)
   }
  }
  for(const {x,h,deck} of hangers){
   for(const s of sides)for(const t of sides){
    const u=x+s*.203,v=q+t*.431
    add(u,deck+.224,v,0,1,.028575,.028,false)
    add(u,h,v,0,1,.028575,.028,true)
   }
  }
 }
 const mesh=coverage(p,d,w,indices,[.165,.161,.153])
 mesh.layers.enable(UP)
 return mesh
}
// Two separated decks and the open portals also appear in the sea. This
// silhouette is the only geometry rendered past the high detail range.
function outline(root){
 const k=new Kit()
 for(const {x,halfX:r,halfZ:s} of foundations){
  if(x===SFA||x===YBA)k.box(0x776f63,x,westRoad(x)/2,0,27.8,westRoad(x),23.51)
  else{
   k.box(0x41382e,x,1.8,0,r*2,8.767,s*2)
   k.box(0x958979,x,9.012,0,r*1.4,6.119,Math.min(s*2,38.88))
  }
  if(x===W4)k.box(0x999289,x,45.631,0,54.01,80.34,26.372)
  if(inner.includes(x)||outer.includes(x)||x===W1){
   const road=westRoad(x),cap=x===W1?road:inner.includes(x)?tall:short
   for(const sign of sides){
    k.rod(steel,[x,12,12.67*sign],[x,cap,lane*sign],2.774,5.498)
    const xbraces=(a,b,num)=>{
     for(let i=0;i<num;i++)k.rod(steel,[x,a+(b-a)*i/num,sign*11.16],[x,a+(b-a)*(i+1)/num,-sign*11.16],1.327,2.53)
    }
    xbraces(17.878,road-12.5,2)
    if(x!==W1)xbraces(road+6.04,cap-5.74,3)
   }
   for(const h of [18,road-12,cap-5.76,cap])k.box(iron,x,h,0,3.2,2.71,22.58)
  }
 }
 for(const run of runs){
  const [a,b,,,sag,n]=run,N=n||28
  let prev
  for(let i=0;i<=N;i++){
   const x=a+(b-a)*i/N,y=westRoad(x),p=[x,curve(run,x),0]
   if(i){
    const x1=a+(b-a)*(i-1)/N,h=westRoad(x1),dx=x-x1
    for(const z of [-1.091,-9.326])k.box(shadow,(x+x1)/2,(y+h)*.5+z,0,dx+.116,2.367,20.896,0,0,Math.atan2(y-h,dx))
    k.rod(iron,[x1,h-(i%2?9.98:.92),0],[x,y-(i%2?.92:9.98),0],.52)
    k.rod(steel,prev,p,.538)
   }
   if(i%2&&n&&y<p[1])k.rod(iron,[x,y,0],p,.179)
   prev=p
  }
 }
 return k.finish(root)
}
export function westBridge(parent,assets,picture,clock){
 const {root,parts,batch,lod,eye}=steelworks(parent,west,assets,picture,'west',true)
 const roadway=new Lamps(),beacons=new Lamps()
 const buildAt=(name,x,detail)=>{
  const m=[seating(x)]
  if(parts[name])batch(name,m)
  if(parts[name+'Stone'])batch(name+'Stone',m)
  if(parts[name+'Trim'])batch(name+'Trim',m,detail,false)
 }
 for(const x of [...inner,...outer]){
  buildAt(inner.includes(x)?'High':'Low',x,581)
  buildAt(x===W2?'Coffer':'Caisson',x,430)
  for(const s of sides){
   roadway.lamp(x,(inner.includes(x)?tall:short)+2.74,s*lane,0xff3927,4.69,3.24)
   beacons.lamp(x,x===W2?13.23:9.33,s*(x===W2?17.115:26.778),0xff3219,6.951,3.863)
  }
 }
 for(const [name,x] of [['Moran',W4],['Island',YBA],['Passing',W1],['Rincon',SFA]])buildAt(name,x,434)
 const structure=new Kit()
 for(const s of sides){
  beacons.lamp(W1,9.34,s*26.78,0xff3515,6.56,4.539)
  beacons.lamp(W4,9.33,s*16.72,0xff3515,6.55,4.164)
  for(const x of mainCentres){
   const h=westRoad(x)-depth+.625
   structure.box(0x3f4041,x,h,s*10.67,1.143,.913,.241)
   structure.cyl(0x59b476,x,h,s*10.932,.258,.575,8)
   beacons.lamp(x,h,s*11.212,0x31ff8f,6.17,4.571)
  }
 }
 const deck=[],web=[],wind=[]
 for(const {x,slope,y,sx,rise,wind:dir} of floors){
  const place=sign=>seating(x,y,0,sign<0?Math.PI:0,sx,sign*slope)
  const normal=place(1),flipped=place(-1)
  deck.push(normal)
  web.push(rise?normal:flipped)
  if(dir>=0)wind.push(normal)
  if(dir<=0)wind.push(flipped)
 }
 // The far batch is one draw. Short local packets let cross-girders,
 // stringers and lacing fall below a pixel before we stop drawing them.
 function detail(name,matrices,n,dist,full=true){
  if(full)batch(name,matrices)
  for(let i=0;i<matrices.length;i+=n)batch(name+'Trim',matrices.slice(i,i+n),dist,false)
 }
 detail('Floor',deck,14,334)
 detail('Web',web,14,235)
 detail('Wind',wind,14,193)
 const bands=[],strands=[],sockets=[],ropes=[]
 for(const {h,x,deck:y} of hangers)for(const s of sides){
  const run=runs.find(([a,b])=>a<x&&b>x)
  const grade=curve(run,x+.5)-curve(run,x-.5)
  bands.push(seating(x,h,s*lane,0,1,grade))
  sockets.push(seating(x,y+.213,s*lane))
  ropes.push(new Matrix4().makeScale(1,h-y-.121+Math.abs(grade)*.245,1).setPosition(x,y+.193,s*lane))
 }
 for(const run of runs){
  const [a,b,,,sag,n]=run,size=n?2*n:12,length=(b-a)/size
  for(let i=0;i<size;i++){
   const left=a+length*i,right=left+length,h=curve(run,left),y=curve(run,right)
   for(const s of sides)strands.push(seating(left+.5*length,.5*(h+y),s*lane,0,2*length/pitch,2*(y-h)/pitch))
  }
 }
 // Suppress distant subpixel collars. Otherwise they sparkle as black
 // dots in front of a thin bright sky. The analytic layer covers all LODs.
 for(let j=0;j<bands.length;j+=40)batch('Clamp',bands.slice(j,j+40),196,false)
 detail('Strand',strands,80,268,false)
 detail('Clamp',bands,26,77,false)
 detail('Pad',sockets,26,65,false)
 detail('Hanger',ropes,20,119,false)
 for(let j=2;j<floors.length;j+=6){
  const {x,y}=floors[j]
  if(Math.abs(x-W4)<31)continue
  const s=j%12===2?1:-1,q=9.284*s
  structure.rod(iron,[x,y,q],[x,y+8.12,q],.109)
  structure.rod(iron,[x,y+8.12,q],[x,y+9.156,s*7.146],.093)
  structure.box(steel,x,y+9.154,s*6.926,.395,.272,.86)
  roadway.lamp(x,y+9.012,s*6.926,0xffd198,3.45,1.472)
 }
 // The roadway crosses an intermediate pair of steel piers after W1.
 for(const x of [W1+116.63,W1+153.54]){
  const h=westRoad(x)-10.54
  for(const s of sides)structure.box(iron,x,(h+1.1)/2,10*s,1.76,h-1.1,1.619)
  for(const y of [2,h-3.179])structure.box(steel,x,y,0,1.73,2.116,21.736)
  for(const s of sides)structure.rod(iron,[x,6,s*10],[x,h-4,-s*10],.397,.492)
 }
 const posts=structure.finish(root)
 posts.layers.set(CLOSE)
 posts.layers.enable(UP)
 const line=cables()
 root.add(line)
 const ride=x=>x<YBA?{x,y:street(x),z:0,grade:.01278,angle:0}:westRide(x)
 const cars=crossingCars(root,{start:(link+mouth)*.5,end:SFA+21,sign:1,step:97,roadway:ride})
 const select=lod(outline(root),5090)
 return {root,lod(position,n,density){
  select(position,n,density)
  if(!root.visible)return
  line.visible=posts.visible=eye.lengthSq()<5090**2*(picture.mode==='low'?.468:1)
  cars(eye,clock.value,density,picture.mode==='low')
 },lights:roadway.finish(root,6200,.24,true),beacons:beacons.finish(root,4560,.355,true)}
}
