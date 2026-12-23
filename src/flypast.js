// Metres in the Fleet Week frame. Each movement is a continuous pass
// through the box. The wingmen trail by one second divided by eleven.
export const period=18,overhead=8.4
const stations=[[0,0,0],[-11.63,-2.4,14.24],[11.63,-2.4,14.24],[0,-4.8,28.48]]
const ease=(t,span)=>Math.max(0,Math.min(1,t/span))
// A parabolic pull-up joined to a straight climb so speed stays bounded.
function climb(t,span=3){
 const a=Math.max(t,0),b=Math.min(a,span)
 return b*(2*a-b)
}
export function showTime(s){
 const n=Math.floor(s.t/period)
 // Finish the last pass even if harbor patrol opens the channel midway.
 return s.releasedAt==null||s.releasedAt>=n*period
}
export function flight(i,pass,t,out){
 const [dx,dy,dz]=stations[i],side=i===1||i===2?Math.sign(dx):0
 if(pass===0){
  const u=t-dz/152,bank=roll(i,pass,u)
  const lift=dx*Math.sin(bank)+dy*Math.cos(bank)
  const across=dx*Math.cos(bank)-dy*Math.sin(bank)
  out.set(152*u-9*Math.sin(.59*u)*.35,114+lift+2.62*u*u+4.9*climb(u-1.4,2.7),-338+across+64*Math.sin(u*.39+.31))
 }else if(pass===1){
  const u=t-dz/159
  const split=climb(u+.69,3.8)
  out.set(-dx-side*split*10.6,111+dy+u*u*2.84+(i===0?10.32:i===3?-1.52:1.55)*split,-251+u*159)
 }else{
  const s=i%2?-1:1,u=t-(i>1?.121:0)
  out.set(s*171*u,108+u*u*1.935+(i>1?-3:0)+s*12+11.84*climb(u-.12,3.6),-274+22*u+s*(48+(i>1?14.3:0)+climb(u-.95,3)*6.1))
 }
 return out
}
export function roll(i,pass,t){
 if(pass===0)return .371*Math.sin(t*.39+.31)+.088*Math.sin(.69*t)
 if(pass===1)return (i===1?1:i===2?-1:0)*ease(t+1.23,1.12)*(1.206-.27*ease(t-2.75,2.21))
 return -.075-ease(t+.15,1.55)*1.19
}
