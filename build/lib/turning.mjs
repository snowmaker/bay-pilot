// Turning profiles run from the far end to the near end on local Z.
// Steps with a hard shoulder keep their own normals. UVs follow the timber.
import {Stock,pi,turn,rgb,V} from './fabrication.mjs'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {Quaternion} from 'three/webgpu'
const iq=new Quaternion(),unit=V(1,1,1)
const len=([x,y],[a,b])=>Math.hypot(x-a,y-b)
export class Fitting extends Stock{
 rounded(c,p,w,h,d,bead=.006,seg=2){
  this.add(new RoundedBoxGeometry(w,h,d,seg,bead),c,V(...p),unit,iq)
  return this
 }
 // Concentric sections, given [radius, depth]. The profile may be closed.
 turn(c,section,{segments=40,from=0,arc=turn,grain='cross',base=[0,0],tile=this.tile,bevel=.71}={}){
  this.planar()
  const slopes=[],offset=[0]
  for(let i=1;i<section.length;i++){
   const [r0,z0]=section[i-1],[r,z]=section[i],l=len(section[i-1],section[i])
   if(l<1e-8)throw Error('Repeated point on turning')
   slopes.push([(z-z0)/l,(r0-r)/l])
   offset.push(offset.at(-1)+l)
  }
  const closed=len(section[0],section.at(-1))<.000001
  const [r,z]=section.reduce(([r,z],[a,b])=>[r+a/section.length,z+b/section.length],[0,0])
  const color=rgb(c)
  for(let j=0;j<slopes.length;j++){
   const start=this.count
   const prev=j-1,next=j+1
   for(const k of [0,1]){
    const near=slopes[(k?next:prev)]||(closed?slopes[k?0:slopes.length-1]:undefined)
    let [u,v]=slopes[j]
    if(near&&u*near[0]+v*near[1]>bevel){
     u+=near[0];v+=near[1]
     const len=Math.hypot(u,v)
     u/=len;v/=len
    }
    const [a,b]=section[j+k]
    for(let i=0;i<=segments;i++){
     const phase=arc*i/segments,theta=from+phase
     const x=-Math.sin(theta),y=Math.cos(theta)
     this.positions.push(x*a,y*a,b)
     this.normals.push(x*u,y*u,v)
     this.colors.push(color.r,color.g,color.b)
     let s=r*phase,t=offset[j+k]
     if(grain==='along'){t=s;s=offset[j+k]}
     if(grain==='flat'){s=a*x;t=a*y}
     this.tex.push(base[0]+s/tile,base[1]+t/tile)
     if(k===0&&i<segments){
       const a=start+i,b=a+segments+1
       this.indices.push(a,a+1,b,a+1,b+1,b)
     }
    }
   }
  }
  return this
 }
}
