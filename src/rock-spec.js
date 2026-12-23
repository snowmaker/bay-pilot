// Alcatraz survey. In this local frame u runs from the factory toward the
// Parade Ground. Positive v faces the city. Buildings are in metres.
export const rockCentre=[-204,-4941],rockBearing=.78
const c=Math.cos(rockBearing),s=Math.sin(rockBearing)
export function onRock(u,v){return [rockCentre[0]+c*u+s*v,rockCentre[1]-s*u+c*v]}
export function fromRock(x,z){
 const u=x-rockCentre[0],v=z-rockCentre[1]
 return [c*u-s*v,s*u+c*v]
}
export function onRockPlot({x,z,a=0},u,v){
 const c=Math.cos(a),s=Math.sin(a)
 return [x+c*u+s*v,z-s*u+c*v]
}
export const waterTank=[-86.4,31.62,-6.2],towerFoot=[105.6,39.88,13.4]
export const raisedTank=94*.3048,towerHeight=95*.3048
export const cellFloor=41.884
export const cellPlan=[
 // paired end blocks, east office, cell wings and hospital service rooms
 [39,12.2,84.4,38.6,15.62,'main'],
 [15.4,36.11,49.6,9.22,14.6,'isolation'],
 [12.4,-11.18,35.1,8.04,14.28,'side'],
 [86.19,12.2,9.663,36.93,15.41,'admin'],
 [-8.17,9.3,9.68,38.36,15.33,'infirmary'],
 [-24.21,7.27,22.29,26.32,13.79,'kitchen']
]
// The old paint and concrete wharf was on the *northeast* face. The
// opposite side has the gardens, a sea wall, then a walk above the cliff.
export const dockCorners=[[62.4,-100.3],[62.4,-91.9],[88.8,-91.9],[88.8,-86.6],[-7,-86.6],[-7,-75.2],[-31,-75.2],[-31,-61],[158,-61],[158,-100.3]]
export function dockOutline(poly){
 const i=poly.findIndex(([x,z])=>x===-96&&z===-5152)
 const j=poly.findIndex(([x,z])=>x===-288&&z===-4960)
 if(i<0||j<=i)throw Error('Alcatraz survey stations')
 const line=[[184,-77],[158,-86.4],[158,-100.3],[62.4,-100.3],[62.4,-91.9],[88.8,-91.9],[88.8,-86.6],[-7,-86.6],[-7,-75.2],[-31,-75.2]]
 return poly.slice(0,i+1).concat(line.map(p=>onRock(...p)),poly.slice(j))
}
export const ways=[
  [[44,5.13,-69],[60,9.87,-53],[77,16.41,-46],[64,21.52,-37],[16,23.32,-39],[-19,25.98,-32],[-57,27.752,-38],[-79,26.132,-33],[-99,24.78,-34],[-137,14.694,-38]],
  [[-79,26.132,-33],[-99,27.221,-24],[-87,30.718,-16],[-72,32.43,-19],[-38,33.706,-23],[0,35.132,-22],[52,37.4,-26],[92,39.64,-25],[115,39.91,-25]],
  [[110,40.11,30],[94,39.62,38],[63,35.793,54],[32,34.368,62],[-11,34.881,53],[-24,31.892,59],[-4,27.526,79],[12,25.244,84],[65,22.916,79],[108,20.598,72],[136,20.51,69],[209,20.457,67],[239,20.52,33],[246,20.246,13],[240,20.252,-8],[226,20.32,-21],[189,20.477,-27],[129,20.474,-32]]
 ]
// Each path belongs to the pavement and terrain cut in both detail levels.
export function roadSample(path,t){
 const i=Math.min(path.length-2,Math.floor(t)),a=path[i],b=path[i+1]
 return a.map((v,j)=>v+(b[j]-v)*(t-i))
}
export function banks(u,v,visit){
 for(const [j,path] of ways.entries())for(let i=1;i<path.length;i++){
  const [x,y,z]=path[i-1],[a,b,c]=path[i]
  const dx=a-x,dz=c-z
  const t=Math.max(0,Math.min(1,((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz)))
  const r=Math.hypot(x+dx*t-u,z+dz*t-v)
  visit(r,y+(b-y)*t,j)
 }
}
export function terrace(x,y,z){
 if(x< -442||x>59||z> -4650||z< -5190)return y
 const [u,v]=fromRock(x,z)
 if(u< -281||u>279||v< -128||v>133)return y
 // The rectangular ferry landing is built on a pile foundation. Remove
 // gridded fill beneath the water end. Keep the approach from the barracks.
 if(u>15&&u<177&&v< -74)return -3.59
 if(u> -33&&u<178&&v< -59)return Math.min(y,4.02)
 const flat=(a,b,d,e,r,t)=>{
  const dist=Math.max(0,a-u,u-b,d-v,v-e),w=Math.max(0,1-dist/r)
  if(w>0&&y>0)y+=(t-y)*w
 }
 flat(-34,96,-13,38,10,40.98)
 flat(94,116,-21,23,7,38.928)
 flat(-97,-79,-12,1,6,30.97)
 flat(138,225,-32,60,11,19.74)
 flat(-94,-37,10,38,10,32.276)
 let limit=Infinity
 if(y>0)banks(u,v,(r,height,j)=>{
  // The same low-resolution DEM cell can cross both runs. Give the lower
  // roadway priority. The higher run is carried by its own retaining wall.
  if(r<7.715&&j===0&&u>4&&u<85)limit=Math.min(limit,height-2.094)
  const k=1-Math.min(1,Math.max(0,(r-4.55)/6.24))
  if(k){
   // Cut bank for the outer edge and the grade climbing from the dock.
   const hard=j===2?4.04:5.71
   const grade=Math.min(height-1.31,Math.max(height-hard,y))
   y+=(grade-y)*k
  }
 })
 return Math.min(y,limit)
}
