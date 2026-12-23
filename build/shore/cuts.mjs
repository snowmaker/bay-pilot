// The main 3DEP simplification is sufficient for most hills. A small ledge
// needs vertices on both sides. Subdivide the *same* long edge in each
// incident face. Use one midpoint per edge to keep the terrain watertight.
import {stations,blunt,angelBanks} from '../../src/angel-spec.js'
const {max,min,hypot,abs}=Math
const step=11
function localScale(x,z){
 const r=hypot(x-blunt[0],z-blunt[2])
 if(r<50)return 2.16+max(0,r-27)*.44
 let s=Infinity
 for(const p of stations){
  const u=x-p.x,v=z-p.z
  const away=max(0,abs(u*p.c-v*p.s)-p.w,abs(u*p.s+v*p.c)-p.d)
  if(away<47)s=min(s,4.16+max(0,away-p.r)*.67)
 }
 return s
}

export function terraceDetail(data,indices,reduced){
 const n=data.length/step
 const mid=new Map(),newVerts=[],faces=[]
 const get=(id,k)=>id<n?data[id*step+k]:newVerts[(id-n)*step+k]
 function half(a,b){
  const key=max(a,b)*1048576+min(a,b)
  if(mid.has(key))return mid.get(key)
  const i=n+newVerts.length/step
  for(let k=0;k<step;k++)newVerts.push((get(a,k)+get(b,k))*.5)
  mid.set(key,i)
  return i
 }
 const factor=reduced?2.117:1
 function marked(a,b){
  const x=get(a,0),z=get(a,2),u=get(b,0),v=get(b,2)
  const length=hypot(u-x,v-z)
  if(length<2.16*factor)return 0
  const goal=localScale((x+u)/2,(z+v)/2)
  if(length>factor*goal)return length
  if(length>22&&length>factor*min(localScale(x,z),localScale(u,v)))return length
  return 0
 }
 // Split each marked edge once per pass. Handling two or three cuts
 // together avoids narrow triangles at the boundary of a refined region.
 let pending=[]
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2]
  const x=data[a*step],z=data[a*step+2]
  if(x< -5490||x> -2590||z< -6140||z> -3300)faces.push(a,b,c)
  else pending.push(a,b,c)
 }
 for(let iter=0;pending.length&&iter<6;iter++){
  const next=[]
  const split=(a,b,c)=>{const h=half(a,b);next.push(a,h,c,h,b,c)}
  const pair=(a,b,c)=>{
   const u=half(a,b),v=half(b,c)
   next.push(u,b,v,a,u,v,a,v,c)
  }
  for(let j=0;j<pending.length;j+=3){
   const a=pending[j],b=pending[j+1],c=pending[j+2]
   const code=(marked(a,b)?1:0)|(marked(b,c)?2:0)|(marked(c,a)?4:0)
   if(!code)faces.push(a,b,c)
   else if(code===1)split(a,b,c)
   else if(code===2)split(b,c,a)
   else if(code===4)split(c,a,b)
   else if(code===3)pair(a,b,c)
   else if(code===6)pair(b,c,a)
   else if(code===5)pair(c,a,b)
   else{
    const u=half(a,b),v=half(b,c),w=half(c,a)
    next.push(a,u,w,u,b,v,w,v,c,u,v,w)
   }
  }
  pending=next
 }
 for(const i of pending)faces.push(i)
 const out=new Float32Array(data.length+newVerts.length)
 out.set(data);out.set(newVerts,data.length)
 // Resolve the local ground gradient around the terrace cuts. Leave the
 // original survey normals in place on the adjacent unmodified slopes.
 const d=1.54
 for(let i=0;i<out.length;i+=step){
  const x=out[i],y=out[i+1],z=out[i+2]
  if(x< -5270||x> -2880||z< -5810||z> -3570||localScale(x,z)>16)continue
  const ny=max(.133,out[i+4]),du=out[i+3]*d/ny,dv=out[i+5]*d/ny
  const u=(angelBanks(x-d,y+du,z)-angelBanks(x+d,y-du,z))/(2*d)
  const v=(angelBanks(x,y+dv,z-d)-angelBanks(x,y-dv,z+d))/(2*d)
  const norm=1/hypot(u,1,v)
  out[i+3]=u*norm;out[i+4]=norm;out[i+5]=v*norm
  if(hypot(x-blunt[0],z-blunt[2])<18&&y>1.2){
   out[i+7]=max(.817,out[i+7])
   out[i+6]*=.773
  }
 }
 console.log('terrace cuts',newVerts.length/step,'new vertices',faces.length/3-indices.length/3,'new triangles')
 return [out,new Uint32Array(faces)]
}
