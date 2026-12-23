// Pacific Lark • moulded dimensions in metres from the load waterline.
// Table of offsets, ordered forward to aft. Each section has its own rake,
// hollow, flare and buttock. The forefoot protrudes below the cutwater.
//    sheer (z, x, y)      waterline      4.8 m below    base of bilge
const offsets=[
 [-109,    0,13.27,  -103.46,   0, -107.88,   0,-100.3,    0],
 [-108.92,.22,13.26, -103.33, .105,-107.77, .79,-100.1, .133],
 [-108.3, .86,13.182,-102.7, .267, -107.3, 1.35,-99.55,.351],
 [-107.1,1.97,13.03,-101.51,.548, -106,  2.12,-98.45,.636],
 [-104.1,4.32,12.66,  -98.5,1.41, -102,  2.75,-95.44,1.01],
 [-101,  6.51,12.31, -95.73,2.56,-97.4,  3.05,-92.48,1.33],
 [-97,   8.88,11.89, -92.26,4.28,  -92,  3.82,-88.87,1.73],
 [-91,  11.55,11.36, -87.41,7.11,-86.2,  5.75,-83.62,2.52],
 [-84,  13.51,10.91, -81.32,10.18,-79.9, 8.59,-77.7, 3.95],
 [-77,  14.64,10.62, -75.19,12.78,-73.4,11.36,  -72, 5.87],
 [-70,  15.18,10.45, -69.18,14.34,-67.5,13.56,-65.9, 7.96],
 [-62,  15.46,10.4,  -61.84,15.22,  -61,14.92,-59.6,10.04],
 [-52,   15.5,10.4,     -52,15.48,  -52,15.44,  -51,11.57],
 [-42,   15.5,10.4,     -42, 15.5,  -42, 15.5,  -42,12.19],
 [ 43,   15.5,10.4,      43, 15.5,   43,15.49,   43,11.97],
 [ 54,   15.5,10.4,      54,15.48,   54,15.34,   54,10.81],
 [ 65,   15.5,10.4,      65,15.28,   65,14.51,   65, 8.27],
 [ 76,  15.42,10.49,   75.6,14.84,   75,11.74, 73.4, 4.41],
 [ 85,  15.25,10.72,   83.8,13.67, 81.2, 8.91,   79, 1.88],
 [ 93,  14.96,10.98,   90.2,11.34, 85.5, 5.15, 83.5, .897],
 [ 99,  14.48,11.16,  94.61, 8.42, 88.2, 2.58, 86.7,  .59],
 [102.8,13.68,11.28,  97.17, 5.38, 89.8, 1.54,   89, .433],
 [105.5, 12.5,11.36,  98.77, 3.96, 91.1, 1.15,   90, .334],
 [107.5,10.61,11.42,   99.7, 3.16,   92, .842, 90.4,  .23],
 [108.4, 8.72,11.45, 100.11, 2.51, 92.4,  .62, 90.6, .198],
 [108.8, 6.59,11.46, 100.32, 1.91, 92.6,  .48, 90.7, .142],
 [108.96,3.76,11.47, 100.43, 1.08, 92.7, .328, 90.8, .082],
 [109,      0,11.47,  100.5,    0, 92.8,    0, 90.9,    0]
]
export const mix=(a,b,t)=>a+(b-a)*t
const unit=t=>Math.min(1,Math.max(0,t))
const smooth=t=>(t=unit(t),t*t*(3-2*t))
// Monotone cubic interpolation along the plan arc. A flat transom
// terminates at the centreline, where the longitudinal derivative vanishes.
const run=[0]
for(let i=1;i<offsets.length;i++)run[i]=run[i-1]+Math.hypot(offsets[i][0]-offsets[i-1][0],offsets[i][1]-offsets[i-1][1])
export const sideLength=run.at(-1)
const slopes=offsets.map((row,i)=>row.map((v,k)=>{
 const prev=run[i]-run[i-1],next=run[i+1]-run[i]
 if(!i)return k===0||k===2?0:(offsets[1][k]-v)/next
 if(i===run.length-1)return k===0||k===2?0:(v-offsets[i-1][k])/prev
 const a=(v-offsets[i-1][k])/prev,b=(offsets[i+1][k]-v)/next
 if(a*b<=0)return 0
 return 3*(prev+next)/((prev+2*next)/a+(next+2*prev)/b)
}))
export function frame(r){
 let i=0
 while(i+2<run.length&&run[i+1]<r)i++
 const n=run[i+1]-run[i],t=unit((r-run[i])/n)
 return offsets[i].map((a,k)=>a+(offsets[i+1][k]-a)*smooth(t)+n*t*(1-t)*((1-t)*slopes[i][k]-t*slopes[i+1][k]))
}
export function atZ(z,y){
 let lo=0,hi=sideLength
 for(let i=0;i<20;i++){
  const m=(lo+hi)*.5,f=frame(m)
  if((y==null?f[0]:skin(f,y,1)[2])<z)lo=m
  else hi=m
 }
 return (lo+hi)*.5
}
export function section(z){
 const [q,x,h,,wl]=frame(atZ(z))
 return [q,x,wl,h]
}
export function skin(f,y,side=1){
 const [z,x,h,u,v,a,b,c,d]=f
 let width,along
 if(y>=0){
  const t=Math.min(1,y/h)
  // Projected overhang at the stern. Most rake occurs just above water.
  const flare=smooth((-z-66)/36),counter=smooth((z-72)/32)
  const stern=1-(1-t)**3.05
  width=mix(v,x,mix(t-.555*t*(1-t)*flare,stern,counter))
  along=mix(u,z,mix(t,stern,counter))
 }else{
  const l=-y/4.8,t=unit(l)
  const bulb=smooth((-z-83)/21)
  const bilge=1-Math.sqrt(1-unit((-y-4.8)/4.65)**2)
  const end=smooth((z-40)/42)
  along=l<1?mix(u,a,mix(t,t*t*(3-2*t),bulb)):mix(a,c,mix(bilge,unit(l-1),end))
  width=l<1?mix(v,b,mix(t*t*(2-t),smooth(t),bulb)):mix(b,d,mix(bilge,unit(l-1),end))
 }
 return [side*width,y,along]
}
export const mould=(z,y,side)=>skin(frame(atZ(z,y)),y,side)
