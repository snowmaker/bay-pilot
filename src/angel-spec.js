// Bench elevations and the shoreline on the 1968 San Francisco North sheet.
// X increases toward the city, negative Z points to the Oakland approaches.
export const blunt=[-3027,17.31,-5649]
export const stuart=[-4206,12.86,-3348]
export const knox=[-3662,14.892,-3645]
export const parade={x:-4030,z:-5591,a:.507,y:16.23}
export const northStation={x:-4832,z:-5372,a:-.324,y:36.42}
export const landing=[-4854,3.85,-4468]
export function inCamp({x,z,a},u,v){
 const c=Math.cos(a),s=Math.sin(a)
 return [x+c*u+s*v,z-s*u+c*v]
}
export const sheds=[
 // Southwest edge of the point, with a view of the cove from the porches.
 [-4046,24.14,-3812,22,10.88,.081],[-4016,25.39,-3818,21.94,10.88,.081],
 [-3984,25.92,-3823,22.14,11.09,.081],[-3953,29.77,-3828,22.77,11.18,.081]
]
export const quarters=Array.from({length:12},(_,i)=>{
 const [x,z]=inCamp(northStation,-77+i*14,35.2)
 return [x,32.21,z,11.21,9.72,northStation.a]
})
// Ground near the two parade grounds is cut at the ends, like a contour
// line. Fade into the DEM in the embankment between adjacent levels.
export const stations=[
 [parade,0,0,159.96,36,15.6,11],
 [parade,-3,-42,149,42,10.31,9],
 [parade,42,-91,46,33,6.17,5],
 [parade,62,60,104,31,24.33,8],
 [parade,-84,44,62,28,20.429,9],
 [northStation,0,0,168,37,36,15],
 [northStation,0,35,171,15,31.31,15],
 ...sheds.map(([x,y,z,w,d,a])=>[{x,z,a},0,0,w+3,d+3,y-.77,6])
].map(([centre,u,v,w,d,y,r])=>{
 const [x,z]=inCamp(centre,u,v)
 return {x,z,c:Math.cos(centre.a),s:Math.sin(centre.a),w:w/2,d:d/2,y,r}
})
export function angelBanks(x,y,z){
 if(x< -5320||x> -2910||z< -5790||z> -3280||y<.69)return y
 const dx=x-blunt[0],dz=z-blunt[2]
 const distance=Math.hypot(dx,dz)
 if(distance<28){
  const along=.741*dx-.671*dz,cross=.671*dx+.741*dz
  const height=13.636-(along>0?.671:.208)*along-.00636*cross*cross
  const gain=Math.min(1,(28-distance)/15,Math.max(0,y-1)*.29)
  y+=Math.max(height-y,0)*gain
 }
 for(const p of stations){
  const u=x-p.x,v=z-p.z
  const distance=Math.max(0,Math.abs(u*p.c-v*p.s)-p.w,Math.abs(u*p.s+v*p.c)-p.d)
  if(distance<p.r)y+=(p.y-y)*(1-distance/p.r)
 }
 return y
}
export function woodland(x,z){
 for(const p of stations){
  const u=x-p.x,v=z-p.z
  if(Math.abs(u*p.c-v*p.s)<p.w+4&&Math.abs(u*p.s+v*p.c)<p.d+4)return false
 }
 return true
}
