// Sample the same table of offsets the hull builder lofts. Order sections
// diagonally by |z| - |x| so a nearly vertical stem and the overhanging
// counter get the same precision as the ship's long parallel middle.
// Each pair stores half-beam and a conversion from width error to normal
// distance. Rows include the changing section the sea meets when she rolls.
import {frame,sideLength,skin} from './lines.js'
import {DataUtils,DataTexture,RGBAFormat,HalfFloatType,LinearFilter} from 'three/webgpu'
import {vec2,mix,step,texture} from 'three/tsl'
const start=-16,end=110,bottom=-2.5,top=4,spacing=.25
const w=1+(end-start)/spacing,h=1+(top-bottom)/spacing

export function profileMap(){
 const bits=new Uint16Array(4*w*h)
 const sections=Array.from({length:769},(_,i)=>frame(sideLength*i/768))
 for(let row=0;row<h;row++){
  const height=bottom+row*spacing
  const fore=[],aft=[]
  for(const f of sections){
   const [x,,z]=skin(f,height)
   const d=Math.abs(z)-x
   ;(z<0?fore:aft).push([d,x])
  }
  fore.reverse()
  for(let side=0;side<2;side++){
   const path=side?aft:fore
   path.unshift([start,15.5])
   // Extend at unit gradient beyond the stem or stern. The gap keeps
   // growing once the query is off the end of the waterline.
   path.push([end,path.at(-1)[0]-end])
   let at=1
   for(let i=0;i<w;i++){
    const d=start+i*spacing
    while(at<path.length-1&&d>path[at][0])at++
    const [a,x]=path[at-1],[b,y]=path[at]
    const slope=(y-x)/(b-a)
    const width=x+(d-a)*slope
    const normal=1/Math.hypot(slope,1+slope)
    const idx=(row*w+i)*4+side*2
    bits[idx]=DataUtils.toHalfFloat(width)
    bits[idx+1]=DataUtils.toHalfFloat(normal)
   }
  }
 }
 const map=new DataTexture(bits,w,h,RGBAFormat,HalfFloatType)
 map.magFilter=map.minFilter=LinearFilter
 map.needsUpdate=true
 return map
}

export function hullClearance(map,local,y,attitude){
 // Undo YXZ pitch and heel after yaw has been taken out. Each column
 // samples its actual surface elevation, including tide and bow pressure.
 const raised=y.mul(attitude.y).add(local.y.mul(attitude.x))
 const z=local.y.mul(attitude.y).sub(y.mul(attitude.x))
 const width=local.x.mul(attitude.w).add(raised.mul(attitude.z)).abs()
 const height=raised.mul(attitude.w).sub(local.x.mul(attitude.z))
 const d=z.abs().sub(width)
 const uv=vec2(d.sub(start).add(spacing*.5).div(spacing*w),height.sub(bottom).add(spacing*.5).div(spacing*h))
 const offsets=texture(map,uv).level(0)
 const section=mix(offsets.xy,offsets.zw,step(0,z))
 return width.sub(section.x).add(d.sub(end).max(0)).mul(section.y).max(0)
}
