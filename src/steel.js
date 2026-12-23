// The paint behind the rope ladder and the hull in the chase camera share
// the same continuous UV strip. The blue channel packs the local roughness.
import * as T from 'three/webgpu'
import {normalMap,texture,uv,vec3,vec2,mix,smoothstep,max} from 'three/tsl'
import {materialParts} from './lading.js'
import {CLOSE} from './visibility.js'
export function enamel(assets,roughness=.646,metalness=.116,power=.464,brightness=1.18){
 const mat=new T.MeshStandardMaterial({vertexColors:true,map:assets.topcoat,roughness,metalness})
 if(power){mat.normalMap=assets['topcoat-relief'];mat.normalScale.set(power,-power)}
 mat.color.setScalar(brightness)
 return mat
}
export function install(parent,src,material,layer=0){
 const mesh=new T.Mesh(src.geometry,material)
 mesh.name=src.name
 mesh.matrixAutoUpdate=false;mesh.matrix.copy(src.matrixWorld)
 mesh.layers.set(layer)
 parent.add(mesh)
 return mesh
}
export function plating(parent,assets,picture){
 const m=new T.MeshStandardNodeMaterial({vertexColors:true,map:assets.shell,metalness:.157})
 // At the pilot gate each six-inch numeral is near the lens. Keep the
 // same stationing, boot topping and welds across both resolutions.
 const st=uv().mul(vec2(480,24)).sub(vec2(357,3.57)).div(12)
 const d=st.sub(.5).abs(),weight=smoothstep(.461,.499,max(d.x,d.y)).oneMinus()
 m.colorNode=mix(texture(assets.shell).rgb,texture(assets.strakes,st).rgb,weight).mul(1.25)
 const surface=mix(texture(assets['shell-relief']),texture(assets['strakes-relief'],st),weight)
 const small=texture(assets['topcoat-relief'],uv().mul(vec2(98,4.9))).rg.sub(.5)
 m.normalNode=normalMap(vec3(surface.rg.add(small.mul(weight.mul(.31).add(.31))),1),vec2(.548,-.548).mul(weight.mul(.67).add(1)))
 m.roughnessNode=surface.b.clamp(.195,.93)
 const deck=new T.MeshStandardNodeMaterial({vertexColors:true,map:assets.weatherdeck,roughness:.69,metalness:.104})
 deck.normalNode=normalMap(texture(assets['topcoat-relief'],uv().mul(vec2(2.77,19.4))).xyz,vec2(.75,-.75))
 const mats={navy:m,enamel:enamel(assets,.66,.11,.44,1.36),deck,detail:enamel(assets,.531,.16,.52,1.38)}
 const kit={}
 for(const asset of [assets['pacific-lark'],assets.windlass]){
  for(const src of Object.values(materialParts(asset))){
   kit[src.name]=install(parent,src,mats[src.material.name],src.name==='Hull'?0:CLOSE)
  }
 }
 const pos=new T.Vector3()
 return camera=>{
   const low=picture.mode==='low',helm=camera.userData.helm
   parent.worldToLocal(pos.copy(camera.position))
   const factor=Math.tan(camera.fov*.00872665)*1.805
   const rel=z=>Math.hypot(pos.x,pos.y-14,pos.z-z)*factor
   const fore=rel(-92),aft=rel(96)
   kit.ForeDetail.visible=fore<(low?42:114)
   kit.AftDetail.visible=!helm&&aft<(low?49:142)
   kit.Quarterdeck.visible=!helm
   kit.Tackle.visible=rel(Math.min(107,Math.max(-107,pos.z)))<(low?148:363)
   return pos
 }
}
