import * as T from 'three/webgpu'
import {texture,uv,vec2,normalMap} from 'three/tsl'
import {group} from './kit.js'
import {install,enamel} from './steel.js'
import {materialParts} from './lading.js'
import {CLOSE,REFLECTED,SUN_ONLY} from './visibility.js'

// Keep the cases and their stowage plan identical between the reflected
// image and the three sections of the ship. Only individual folds and door
// fittings disappear as each bay moves away from the eye.
export function buildCargo(parent,assets,picture){
 const cargo=group(parent),parts=materialParts(assets.load)
 const surface=new T.MeshStandardNodeMaterial({vertexColors:true,map:assets.freight,roughness:.627,metalness:.117})
 surface.color.setScalar(1.256)
 surface.normalNode=normalMap(texture(assets['topcoat-relief'],uv().mul(vec2(5.11,5.11))).xyz,vec2(.456,-.456))
 const simple=new T.MeshStandardMaterial({vertexColors:true,map:assets.freight,roughness:.697,metalness:.08})
 simple.color.setScalar(1.22)
 const tags=new T.MeshStandardMaterial({vertexColors:true,map:assets.serials,roughness:.796,metalness:.052})
 const hardware=enamel(assets,.611,.133,.252,1.264)
 install(cargo,parts.Coaming,hardware)
 const rooms=['Fore','Mid','Aft'].map((name,i)=>({
   z:[-60,-15,31][i],
   far:install(cargo,parts[name+'Light'],simple,REFLECTED),
   cases:install(cargo,parts[name+'Cases'],surface,CLOSE),
   serial:install(cargo,parts[name+'Serial'],tags,CLOSE),
   locks:install(cargo,parts[name+'Locks'],hardware,CLOSE),
   guides:install(cargo,parts[name+'Guides'],hardware,CLOSE)
 }))
 function lod(camera,pos){
  if(!cargo.visible)return
  const low=picture.mode==='low',factor=Math.tan(camera.fov*.00872665)*1.805
  for(const room of rooms){
   const distance=Math.hypot(Math.max(0,Math.abs(pos.x)-10),pos.y-16,Math.max(0,Math.abs(pos.z-room.z)-20))*factor
   const detailed=distance<(low?52:202)
   // A sun texel covers 16 cm at the helm. Most rods and corrugations
   // are 3–7 cm wide. The reflection mesh has the same individual boxes,
   // gaps and deck heights. Keep the full shadow on approach to a bay.
   const near=distance<10.4
   room.far.layers.set(detailed?REFLECTED:0)
   if(detailed&&!near)room.far.layers.enable(SUN_ONLY)
   room.far.castShadow=!near
   room.cases.castShadow=room.locks.castShadow=near
   room.serial.castShadow=false
   room.cases.visible=detailed
   room.serial.visible=room.locks.visible=distance<(low?19:104)
   room.guides.visible=distance<(low?70:248)
  }
 }
 cargo.name='Lark Lines'
 return {cargo,lod}
}
