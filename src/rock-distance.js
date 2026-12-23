// Reduce small, distant fragments using the projected size of each rock.
// A change of scale must go past the band before it can reverse, so that
// a little deck motion near a threshold cannot cause flicker.
import * as T from 'three/webgpu'
import {CLOSE} from './visibility.js'
export function rockTier(span,previous=1){
 if(span>(previous===0?85:104))return 0
 if(span<(previous===2?42:34))return 2
 return 1
}
export function rockStands(parent,parts,material,objects){
 const view=new T.Frustum(),vp=new T.Matrix4()
 const batches=[],families=[],tmp=new T.Matrix4(),colour=new T.Color()
 for(let id=0;id<4;id++){
  const count=objects.reduce((n,o)=>n+Number(o.id===id),0)
  const tiers=[]
  for(const name of ['Rock','Shore','Ridge']){
   const model=parts[name+id]
   const mesh=new T.InstancedMesh(model.geometry,material,count)
   mesh.name='Outcrop '+model.name
   mesh.receiveShadow=true
   mesh.layers.set(CLOSE)
   // Only instances whose actual world bounds overlap the camera
   // frustum are uploaded. Never test a stale group bounding sphere.
   mesh.frustumCulled=false
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
   parent.add(mesh)
   const batch={mesh,transform:model.matrixWorld,ids:new Int32Array(count).fill(-1),used:0}
   tiers.push(batch)
   batches.push(batch)
  }
  families.push(tiers)
 }
 for(const o of objects){
  const model=parts['Rock'+o.id]
  tmp.multiplyMatrices(o.basis,model.matrixWorld)
  o.bound=model.geometry.boundingSphere.clone().applyMatrix4(tmp)
  // Normalized rock coordinates are bounded by roughly one metre.
  o.tier=1
 }
 return (eye,low,reach,camera)=>{
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(parent.matrixWorld)
  view.setFromProjectionMatrix(vp,camera.coordinateSystem)
  const lens=Math.abs(camera.projectionMatrix.elements[5])
  const pixels=(low?321:560)*lens
  const tele=Math.max(1,Math.min(2.1,lens*.55))
  const short=Math.min(reach,(low?1440:2140)*tele)
  const far=Math.min(reach,(low?2840:3960)*tele)
  for(const b of batches){b.used=0;b.write=false}
  for(let k=0;k<objects.length;k++){
   const o=objects[k],sphere=o.bound
   const d2=sphere.center.distanceToSquared(eye)
   const range=(o.id<2?short:far)+sphere.radius
   if(d2>range*range||!view.intersectsSphere(sphere))continue
   const span=pixels*o.width/Math.max(1,Math.sqrt(d2)-o.width*.42)
   if(span<(low?4:2.24))continue
   const batch=families[o.id][o.tier=rockTier(span,o.tier)]
   const i=batch.used++
   if(batch.ids[i]===k)continue
   batch.ids[i]=k
   batch.mesh.setMatrixAt(i,tmp.multiplyMatrices(o.basis,batch.transform))
   batch.mesh.setColorAt(i,colour.setScalar(o.tone))
   batch.write=true
  }
  for(const b of batches){
   const m=b.mesh
   m.visible=b.used>0
   m.count=b.used
   if(!b.write)continue
   m.instanceMatrix.needsUpdate=true
   m.instanceColor.needsUpdate=true
  }
 }
}
