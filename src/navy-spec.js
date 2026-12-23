// 1968 Oakland quadrangle. X follows California Avenue toward the old
// seaplane terminal. +Z runs on the cross streets towards San Francisco.
export const naval={x:-112,z:-9752,angle:.37125}
const c=Math.cos(naval.angle),s=Math.sin(naval.angle)
export function quayPt(x,z){
 return {x:naval.x+x*c+z*s,z:naval.z-x*s+z*c}
}
export function islandPt(x,z){
 x-=naval.x;z-=naval.z
 return {x:c*x-s*z,z:s*x+c*z}
}
export const roadLevel=4.11
export const airhead=[1283,928],hangars=[[1282,616],[1271,397]]
export const hangarWidth=225*.3048,hangarLength=335*.3048,hangarCrown=80*.3048
export const stripWidth=40*.3048,stripHeight=22*.3048,stripLength=287*.3048
export const terminalRadius=54.75,innerRadius=37.443
export const paradeCorners=[[1209,501],[1366,501],[1366,735],[1209,735]]
// A modern elevation survey includes some new structures. Preserve the
// tide edge and taper the correction into the low reclaimed apron.
export function navyGround(x,y,z){
 if(x< -430||x>1650||z> -8700||z< -10365)return y
 const v=islandPt(x,z)
 if(v.x>1491||v.z>1058||v.z< -240)return y
 // Remove the raised terrain sample under the open pile-supported
 // walks. The cap spans the high water line left on the causeway.
 if(v.z<286&&v.x>1096||v.z<21)return Math.min(y,-2.78)
 if(v.x>1414)return y
 return Math.min(y,roadLevel-1.03)
}
// Sea-facing curb follows the original straight rubble breakwater, in
// front of the sample points of the 8 m terrain grid. No post-war inlets.
export const seawall=[[0,-4],[1097,7],[1389,296],[1397,985],[1453,1014],[1454,1048],[-26,1041],[-317,742],[-312,302]]
export const courtLevel=roadLevel+.1
// Each berth is a timber walk and a sequence of cross heads, measured
// from the 1968 shoreline. This same outline feeds the chart and radar.
function jetty(edge,x,reach,breadth,heads=[]){
 const [a,b]=seawall[edge],[c,d]=seawall[edge+1]
 const angle=Math.atan2(d-b,c-a),z=b+(x-a)*(d-b)/(c-a)
 const C=Math.cos(angle),S=Math.sin(angle)
 const point=(u,v)=>[x+u*C+v*S,z+u*S-v*C]
 const side=i=>{
  const h=i*breadth*.5,p=[point(h,0)]
  for(const [r,left,right,w] of heads){
   const t=i<0?-left:right
   p.push(point(h,r-w*.5),point(t,r-w*.5),point(t,r+w*.5))
   if(r+w*.5<reach-.02)p.push(point(h,r+w*.5))
  }
  const last=heads.at(-1)
  if(!last||last[0]+last[3]*.5<reach-.02)p.push(point(h,reach))
  return p
 }
 return {x,z,reach,breadth,angle,point,heads,shape:[...side(1),...side(-1).reverse()]}
}
export const trainingPiers=[
 jetty(1,1288,122.5,18.21),jetty(1,1227,264,29.86),
 jetty(1,1164,133,16.375),jetty(1,1111,86,13.86),
 jetty(0,832,166.4,14.02,[[50,89,77,11.07],[103,78,63,12.55]]),
 jetty(0,219,162,16.92,[[43,68,83,10.93],[93,78,96,12.49],[153,106,134,18]])
]
export function navalShore(raw){
 const nearest=([u,v])=>{
  const pos=quayPt(u,v)
  let best=Infinity,at=-1
  for(let i=0;i<raw.length;i++){
   const d=Math.hypot(raw[i][0]-pos.x,raw[i][1]-pos.z)
   if(d<best){best=d;at=i}
  }
  return at
 }
 const [a,b,c,d,e,f]=trainingPiers
 const coast=[seawall[3],seawall[2],...a.shape,...b.shape,...c.shape,...d.shape,seawall[1],...e.shape,...f.shape,
   seawall[0],seawall[8],seawall[7],seawall[6],seawall[5]]
 return [...raw.slice(0,nearest(coast[0])),...coast.map(([u,v])=>{
  const {x,z}=quayPt(u,v)
  return [x,z]
 }),...raw.slice(nearest(coast.at(-1))+1)]
}
// Walks share timber bents, bollards and the same sodium lights on shore.
export function walks(){
 const runs=[]
 for(const {x,z,point,reach,breadth,angle,heads} of trainingPiers){
  const cap=heads.at(-1)
  const len=cap&&cap[0]+cap[3]*.5>=reach-.02?cap[0]-cap[3]*.5:reach
  runs.push([[x,z],point(0,len),breadth,true])
  for(const [r,l,h,w] of heads){
   if(r+w*.5>=reach-.02)runs.push([point(-l,r),point(h,r),w,false])
   else runs.push([point(-l,r),point(-breadth*.5,r),w,false],[point(breadth*.5,r),point(h,r),w,false])
  }
 }
 return runs
}
export const pierDeck=4.365
export function fixtures(){
 const result=[]
 for(const [[x,z],[a,b],w,main] of walks()){
  const h=main?7.791:5.148
  const L=Math.hypot(a-x,b-z),s=(b-z)/L,c=(a-x)/L
  const n=Math.max(1,Math.round(L/38.3))
  for(let j=1;j<=n;j++){
   const l=(L-2.219)*j/n,i=(j%2-.5)*(w-2)
   result.push([x+c*l-s*i,z+s*l+c*i,h,Math.atan2(-s,c)])
  }
 }
 return result
}
