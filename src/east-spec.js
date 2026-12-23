// East Bay Crossing, before replacement. Stations are measured along the
// deck, increasing towards Oakland. HAER CA-32 sheets 4, 5, 14, 16–18.
// The 50 ft connection at E9 sits between two different types of truss.
export const ft=.3048,halfEast=700*ft,halfWidth=33*ft
export const eastBearing=1.842972
export const distances=[508.5,1400,512,510.5,509,509,509,506.5,289.5,
 292.25,292.25,291,291,291,291.5,291,292,292,292,292,292,299.5,
 ...Array(10).fill(82.5),...Array(6).fill(41.25)]
export const E=[0,-1208.5*ft]
for(let i=1;i<=distances.length;i++)E.push(E[i]+(distances[i-1]+(i===8||i===9?25:0))*ft)
E[2]=-halfEast;E[3]=halfEast
export const join=25*ft
export const YB=[E[1]]
for(const pitch of [298.5,291.5,291+4/12,277.5])YB.unshift(YB[0]-pitch*ft)
export const eastPortal=YB[0]-ft*(800+10/12)
const bend=1.650163-eastBearing,viaduct=.474324490589793
// Analytic arcs tangent to the two straight lines surveyed from the marine
// foundations. Each individual span follows a chord of the curve.
function arc(t,base,l,a,sign){
 const m=Math.min(l,t),left=t-m,r=l/a,d=a*m/l
 return {x:base+sign*(r*Math.sin(d)+left*Math.cos(d)),z:-sign*(r*(1-Math.cos(d))+left*Math.sin(d)),angle:d}
}
export function station(t){
 if(t<E[1])return arc(E[1]-t,E[1],221.58284790954775,viaduct,-1)
 if(t>E[9])return arc(t-E[9],E[9],E[11]-E[9],bend,1)
 return {x:t,z:0,angle:0}
}
export function offset(t,d=0){
 const {x,z,angle}=station(t)
 return {x:x+Math.sin(angle)*d,z:z+Math.cos(angle)*d,angle}
}
const profile=[
 [eastPortal,201*ft,.006],[E[1],219.6*ft,.0091],[E[2],223.891*ft,.0073],
 [0,226.62*ft,0],[E[3],223.891*ft,-.0073],[E[4],219.18*ft,-.0119],
 [E[7],195.329*ft,-.0218],[E[12],142.178*ft,-.028],[E[23],52.47*ft,-.028],[E[39],25.36*ft,-.012]]
// Smooth the crown and changes of gradient at the approaches.
export function eastRoad(t){
 for(let i=1;i<profile.length;i++){
  const [b,y1,m1]=profile[i]
  if(t>b)continue
  const [a,y0,m0]=profile[i-1],d=b-a,u=Math.max(0,(t-a)/d)
  return y0+(y1-y0)*u*u*(3-2*u)+d*u*(1-u)*(m0*(1-u)-m1*u)
 }
 return profile.at(-1)[1]
}
export const mainPiers=[-halfEast,halfEast]
export const foundations=E.slice(1,24).map((t,j)=>{
 const n=j+1
 const main=n===2||n===3
 const {x,z,angle}=station(t)
 return {x,z,angle,n,t,main,r:main?10.9:n===9?11.36:n<9?6.8:4.26,
  extent:main?27.18:n<9?20.56:14.38}
})
export const eastTrack=[eastPortal,...YB.slice(0,-1),...E.slice(1)].map(station)
export const eastMarks=foundations.flatMap(({t,angle,r,extent,x,z})=>{
 const d=extent-r
 return [-d,0,d].map(y=>({x:x+Math.sin(angle)*y,z:z+Math.cos(angle)*y,r}))
})
export const stroke=(a,b)=>{
 const p=station(a),q=station(b),dx=q.x-p.x,dz=q.z-p.z
 return {x:(p.x+q.x)*.5,z:(p.z+q.z)*.5,angle:Math.atan2(-dz,dx),length:Math.hypot(dx,dz)}
}
// Repeating floor systems. The length here includes clearances for the
// bearings and expansion joints. Steelwork ends inside the floor system.
export const through=509*ft,lowRun=292*ft
export const castings=[]
function segment(name,a,b,size){
 const {x,z,length,angle}=stroke(a,b)
 castings.push({name,a,b,x,z,angle,length,size,y:(eastRoad(a)+eastRoad(b))*.5,grade:(eastRoad(b)-eastRoad(a))/size})
}
for(let j=0;j<4;j++)segment('Viaduct',YB[j],YB[j+1],lowRun)
for(let n=4;n<9;n++)segment('Warren',E[n],E[n+1]-(n===8?join:0),through)
segment('Special',E[9]-join,E[9]+join,2*join)
for(let n=9;n<23;n++)segment('Incline',E[n]+(n===9?join:0),E[n+1],lowRun)
for(let j=23;j<39;j++)segment('Girder',E[j],E[j+1],82.5*ft)
export const streetEast=[]
for(const g of castings){
 const n=g.name==='Warren'?3:g.name==='Girder'?0:g.name==='Special'?0:2
 for(let i=0;i<n;i++){
  const u=(i+.5)/n-.5,d=g.length*u,r=(i%2?-1:1)*6.54
  streetEast.push([g.x+d*Math.cos(g.angle)+r*Math.sin(g.angle),g.y+9.291+g.grade*g.size*u,g.z-d*Math.sin(g.angle)+r*Math.cos(g.angle)])
 }
}
for(const side of [-1,1])for(let i=0;i<8;i++){
 const x=side*(i+.5)*(E[4]-.5334)/8
 streetEast.push([x,eastRoad(x)+9.295,side*(i%2?-1:1)*6.54])
}
export function eastRide(t){
 const {x,z,angle}=station(t)
 // Linear seat-to-seat interpolation on the fourteen low spans.
 if(t>E[4]||t<E[1]){
  const span=castings.find(v=>t>=v.a&&t<=v.b)
  if(span){
   const grade=span.grade*span.size/(span.b-span.a)
   return {x,z,angle,grade,y:span.y+grade*(t-(span.a+span.b)/2)}
  }
 }
 return {x,z,angle,grade:(eastRoad(t+2)-eastRoad(t-2))*.25,y:eastRoad(t)}
}
