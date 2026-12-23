import * as T from 'three/webgpu'
import {CLOSE,REFLECTED} from './visibility.js'
import {materialParts} from './lading.js'
import {Lamps} from './lamps.js'
import {blunt,stuart,knox} from './angel-spec.js'

// Both sightlines from the City Front cross the island. At that range
// keep the individual roofs and the low points of land in the mirror.
export function angel(root,assets,picture,day){
 function coat(key,exposure){
  const surface=new T.MeshLambertMaterial({vertexColors:true})
  if(key)surface.map=assets[key]
  surface.color.setScalar(exposure)
  return surface
 }
 const white=coat(null,1.15)
 const finish={trim:white,plain:white,vista:white,stone:coat('caisson',1.503),
    roof:coat('shingle',2.26),lime:coat('clapboard',1.758)}
 const districts=new Map()
 for(const [key,m] of Object.entries(materialParts(assets.angel))){
  const kind=m.material.name
  if(!finish[kind])throw Error('Unmapped island surface '+kind)
  const district=key.match(/^[A-Z][a-z]+/)[0]
  let z=districts.get(district)
  if(!z)districts.set(district,z={box:new T.Box3(),meshes:[]})
  z.box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld))
  const mesh=new T.Mesh(m.geometry,finish[kind])
  mesh.matrixAutoUpdate=false
  mesh.matrix.copy(m.matrixWorld)
  mesh.layers.set(kind==='vista'?REFLECTED:CLOSE)
  mesh.name='Angel Island '+key
  z.meshes.push({mesh,kind})
  root.add(mesh)
 }
 const lights=new Lamps()
 lights.lamp(blunt[0]+10.783,15.991,blunt[2]+8.327,0xffead0,2.034,.698)
 for(const [x,y,z] of [stuart,knox])lights.lamp(x,y+4.661,z,0xffe7bb,1.423,.493)
 const tower=lights.finish(root,4590,.573,true)
 return eye=>{
  const low=picture.mode==='low'
  tower.m.visible=districts.get('Blunt').box.distanceToPoint(eye)<(low?3960:5630)
  tower.intensity.value=1-day.value*.862
  for(const group of districts.values()){
   const d=group.box.distanceToPoint(eye),full=d<(low?1010:2130)
   for(const {mesh,kind} of group.meshes){
    if(kind==='vista'){
     mesh.visible=d<(low?4200:7000)
     mesh.layers.set(full?REFLECTED:0)
    }else mesh.visible=full&&(kind!=='trim'||d<(low?490:946))
   }
  }
 }
}
