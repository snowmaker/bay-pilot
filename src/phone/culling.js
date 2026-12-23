// The tall lens sees only part of the same harbor. Keep contiguous index
// runs so the GPU can skip the land and bridge bays outside that lens.
// Bounds are in local coordinates, shared by repeated towers and lights.
import {Box3,Frustum,Matrix4,Vector3} from 'three'

export function bounds({v,i,tiles},name){
 const groups=[],point=new Vector3()
 const step=3*({gate:480,westRoad:480,fort:400,city:780,arm:850,eastRoad:440}[name]||i.length)
 let offset=0
 function span(end){
  const box=new Box3()
  for(;offset<end;offset++)box.expandByPoint(point.fromArray(v,11*i[offset]))
  // Leave a little slack for the renderer's single-precision matrices.
  box.expandByScalar(.15)
  groups.push({box,end})
 }
 if(tiles)for(const end of tiles)span(end)
 else while(offset<i.length)span(Math.min(offset+step,i.length))
 return groups
}

export function culler(){
 const clip=new Matrix4(),planes=new Frustum()
 return (vp,model,groups,submit)=>{
  planes.setFromProjectionMatrix(clip.multiplyMatrices(vp,model))
  let offset=0,first=-1,last=0
  for(const {box,end} of groups){
   if(planes.intersectsBox(box)){
    if(first!==-1&&offset-last>720){
     submit(first,last-first)
     first=-1
    }
    if(first===-1)first=offset
    last=end
   }
   offset=end
  }
  if(first!==-1)submit(first,last-first)
 }
}
