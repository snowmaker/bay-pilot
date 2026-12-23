import * as T from 'three/webgpu'
import {CLOSE,REFLECTED,UP} from './visibility.js'
import {group,V} from './kit.js'
import {materialParts} from './lading.js'

// Per-span batching keeps large groups of repeated approach pieces out of
// the foreground shadow and reflection lists. Meshopt's dequantization
// matrix stays at the right hand end of each placement.
export function steelworks(bay,axis,assets,picture,key,overhead=false){
 const parts=materialParts(assets[key])
 const paint=(name,roughness,metalness,gain,bump)=>{
  const m=new T.MeshStandardMaterial({vertexColors:true,metalness,roughness})
  if(name){
   m.map=assets[name]
   if(bump){m.normalMap=assets[name+'-relief'];m.normalScale.set(bump,-bump)}
  }
  m.color.setScalar(gain)
  return m
 }
 const materials={steel:paint('plate',.589,.174,1.18,.454),concrete:paint('caisson',.84,.01,1.16,.539),
  trim:paint(null,.667,.121,1.011,0)}
 if(key==='island'||key==='navy'){
  materials.wood=paint('clapboard',.819,.016,1.34,0)
  materials.roof=paint('shingle',.824,.009,1.58,0)
 }
 const root=group(bay,axis.x,0,axis.z)
 root.rotation.y=axis.angle
 const detail=group(root),stack=[],eye=V(),cc=Math.cos(axis.angle),ss=Math.sin(axis.angle)
 function batch(name,matrices,distance=Infinity,cast=true,up=overhead){
  const p=parts[name],count=matrices.length,mat=materials[p.material.name]
  const mesh=count===1?new T.Mesh(p.geometry,mat):new T.InstancedMesh(p.geometry,mat,count)
  mesh.layers.set(CLOSE)
  if(up)mesh.layers.enable(UP)
  mesh.name=key+' '+name
  mesh.matrixAutoUpdate=false
  mesh.receiveShadow=true
  mesh.castShadow=cast
  for(let i=0;i<count;i++){
   const m=new T.Matrix4().multiplyMatrices(matrices[i],p.matrixWorld)
   if(count===1)mesh.matrix.copy(m)
   else mesh.setMatrixAt(i,m)
  }
  if(count!==1)mesh.computeBoundingSphere()
  const bound=count===1?mesh.geometry.boundingSphere.clone().applyMatrix4(mesh.matrix):mesh.boundingSphere
  detail.add(mesh)
  stack.push({mesh,bound,distance})
  return mesh
 }
 function lod(proxy,range){
  proxy.layers.set(REFLECTED)
  proxy.castShadow=false
  const origin=V()
  return (location,n=1,density=0)=>{
   if(!root.visible)return
   const x=location.x-axis.x,z=location.z-axis.z
   eye.set(x*cc-z*ss,location.y,x*ss+z*cc)
   const low=picture.mode==='low',cutoff=n===2?Math.max(672,5.2/density):Infinity
   const far=origin.distanceToSquared(eye)>range*range*(low?.468:1)
   detail.visible=!far
   if(far)proxy.layers.enable(CLOSE)
   else{
    proxy.layers.disable(CLOSE)
    for(const {mesh,bound,distance} of stack){
     const reach=Math.min(cutoff,distance*(low?.399:1))
     mesh.visible=reach===Infinity||bound.center.distanceToSquared(eye)<(bound.radius+reach)**2
    }
   }
  }
 }
 return {root,batch,lod,parts,eye}
}
export function seating(x=0,y=0,z=0,angle=0,sx=1,grade=0){
 const c=Math.cos(angle),s=Math.sin(angle)
 return new T.Matrix4().set(c*sx,0,s,x,grade,1,0,y,-s*sx,0,c,z,0,0,0,1)
}
