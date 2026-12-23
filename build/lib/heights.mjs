// Sample the *render mesh* after shoreline edits, quantization and cracking
// the island tunnel. Use the same barycentric interpolation as the GPU.
// Restrict the spatial index to the region of interest before baking.
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {V} from './model.mjs'
export async function topography(xMin,zMin,xMax,zMax,ids='Bay'){
 const buf=readFileSync('build/assets/bay.glb')
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const gl=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),'')
 gl.scene.updateMatrixWorld(true)
 const bins=new Map(),size=48
 const key=(i,j)=>i+65536*j
 const grid=t=>Math.floor(t/size)
 gl.scene.traverse(o=>{
  if(!o.isMesh||!o.name.startsWith(ids))return
  const box=o.geometry
  box.computeBoundingBox()
  const bounds=box.boundingBox.clone().applyMatrix4(o.matrixWorld)
  if(bounds.min.x>xMax||bounds.max.x<xMin||bounds.min.z>zMax||bounds.max.z<zMin)return
  const idx=box.index.array,at=box.attributes.position
  const vertices=Array.from({length:at.count},(_,i)=>V().fromBufferAttribute(at,i).applyMatrix4(o.matrixWorld))
  for(let k=0;k<idx.length;k+=3){
   const a=vertices[idx[k]],b=vertices[idx[k+1]],c=vertices[idx[k+2]]
   const loX=Math.max(xMin,Math.min(a.x,b.x,c.x)),hiX=Math.min(xMax,Math.max(a.x,b.x,c.x))
   const loZ=Math.max(zMin,Math.min(a.z,b.z,c.z)),hiZ=Math.min(zMax,Math.max(a.z,b.z,c.z))
   if(loX>hiX||loZ>hiZ)continue
   const det=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z)
   if(Math.abs(det)<.000001)continue
   const plane=[c.x,c.z,(b.z-c.z)/det,(c.x-b.x)/det,(c.z-a.z)/det,(a.x-c.x)/det,a.y-c.y,b.y-c.y,c.y]
   for(let i=grid(loX);i<=grid(hiX);i++)for(let j=grid(loZ);j<=grid(hiZ);j++){
    const id=key(i,j)
    if(!bins.has(id))bins.set(id,[])
    bins.get(id).push(plane)
   }
  }
 })
 return function ground(x,z){
  const planes=bins.get(key(grid(x),grid(z)))??[]
  let y=-Infinity
  for(const [c,d,i,j,k,l,u,v,h] of planes){
   const r=x-c,s=z-d,t=i*r+j*s,p=k*r+l*s
   if(t<-.00001||p<-.00001||t+p>1.00001)continue
   y=Math.max(y,h+u*t+v*p)
  }
  return Number.isFinite(y)?y:-4
 }
}
