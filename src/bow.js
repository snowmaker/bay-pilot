import {entry,waterPoint} from './waves.js'

// Sample the two moving lines where spray leaves the sea, two metres
// between stations. Each droplet shares a pair of these 26 heights.
export const spacing=2,count=13,cut=103.46
const clamp=n=>Math.min(1,Math.max(0,n))
const smooth=t=>t*t*(3-2*t)

// Height at the pressure maximum in waves.js, before the ambient swell.
// Follow the same sharp lip and deeper shoulder that roll up the stem.
export function pressureAt(d){
 const sharp=smooth(clamp((d+3.32)/4.88))*Math.exp(-.044*d)
 return [sharp*2.48+smooth(clamp((d+1)/20))*Math.exp(-.012*d),sharp*.234]
}

export function bowProfile(out,s,t,eye,fine){
 const c=Math.cos(s.yaw),q=Math.sin(s.yaw)
 const point={}
 for(let i=0;i<count;i++){
  const d=spacing*i,w=-entry(0,d)-.201*Math.sin(.83*d-4.45*t)
  for(let side=0;side<2;side++){
   const r=side?w:-w
   const x=s.x+r*c-(d-cut)*q,z=s.z+r*q+(d-cut)*c
   const distance=Math.hypot(x-eye.x,z-eye.z)
   // waterPoint maps a resting station to its current location. Invert
   // the horizontal orbit so the emitter samples the water at the steel.
   let a=x,b=z
   for(let k=0;k<3;k++){
    waterPoint(a,b,t,s.level,distance,fine,point)
    a+=x-point.x
    b+=z-point.z
   }
   out[i+side*count]=point.y
  }
 }
 return out
}
