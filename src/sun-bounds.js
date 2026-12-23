import {Box3,Matrix4} from 'three/webgpu'

// Long, thin spans and road viaducts have a very large bounding sphere.
// Use the light's own axes to test them. The bay rotates once per voyage.
// Only fixed geometry belongs here. Ships, lights, dynamic cargo and
// traffic keep the individual culling rules of their own render passes.
export function fixedShadows(bay){
 const objects=[]
 bay.traverse(m=>{
  if(!m.isMesh||!m.castShadow||m.matrixAutoUpdate||m.isSkinnedMesh||!m.frustumCulled)return
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
  if(!m.geometry.boundingBox||m.geometry.boundingBox.isEmpty())return
  // Retain separate bounds for repeated steel. One common box would
  // bridge empty gaps across the channel and islands.
  const n=m.isInstancedMesh?m.count:1
  objects.push({m,parts:Array.from({length:n},()=>new Box3()),outer:new Box3()})
 })
 const light=new Matrix4(),local=new Matrix4(),piece=new Matrix4(),box=new Box3()
 let watch
 function align(right,up,dir){
  // Quantized assets use fixed local matrices. Propagate the entire
  // rotation before reading them, even on the first frame of a watch.
  bay.updateWorldMatrix(true,true,true)
  light.makeBasis(right,up,dir).transpose()
  for(const {m,parts,outer} of objects){
   local.multiplyMatrices(light,m.matrixWorld)
   outer.makeEmpty()
   for(let i=0;i<parts.length;i++){
    if(m.isInstancedMesh){
     m.getMatrixAt(i,piece)
     piece.premultiply(local)
    }else piece.copy(local)
    outer.union(parts[i].copy(m.geometry.boundingBox).applyMatrix4(piece))
   }
  }
 }
 function overlaps(b){
  if(!box.intersectsBox(b.outer))return false
  if(b.parts.length===1)return true
  for(const p of b.parts)if(box.intersectsBox(p))return true
  return false
 }
 return (level,right,up,dir,position,cam)=>{
  if(level!==watch){align(right,up,dir);watch=level}
  // The camera looks down its negative Z axis. Keep a metre of margin
  // for quantization, normal bias and finite precision near the edge.
  const x=right.dot(position),y=up.dot(position),z=dir.dot(position)
  box.min.set(x+cam.left-1,y+cam.bottom-1,z-cam.far-1)
  box.max.set(x+cam.right+1,y+cam.top+1,z-cam.near+1)
  for(const b of objects)b.m.castShadow=overlaps(b)
 }
}
