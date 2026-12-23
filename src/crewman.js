import * as T from 'three/webgpu'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {normalMap,texture,vec2,vec3,uv,float,positionViewDirection,normalView,normalFlat,normalViewGeometry,mix,smoothstep,normalize,dot} from 'three/tsl'
import {CLOSE} from './visibility.js'

function fabric(map,scale,nap=0){
 const mat=new T.MeshPhysicalNodeMaterial({vertexColors:true})
 const weave=texture(map,uv().mul(scale))
 // Keep the salt and pepper weave readable at the distance of the helm.
 // Use a single mipmapped sample for the nap, relief and albedo.
 mat.colorNode=vec3(nap?weave.a.sub(.77).mul(2.06).add(1.07).clamp(.46,1.57):weave.a.mul(1.36))
 // Deep folds reverse some of the rest normals when an arm rises
 // above the shoulder. Blend back to the actual cloth surface there.
 const grain=normalMap(vec3(weave.rg,1),nap?vec2(1.08,-1.08):vec2(.735,-.735))
 const folded=smoothstep(.071,.667,dot(normalViewGeometry,normalFlat))
 mat.normalNode=normalize(mix(normalFlat,grain,folded))
 mat.roughnessNode=weave.b
 if(nap){
  mat.sheen=nap
  mat.sheenColor.setHex(0x76879b)
  mat.sheenRoughness=.723
 }
 return mat
}
function wardrobe(assets,mate){
 const knit=fabric(assets.ribbed,.73,.293),jacket=fabric(assets.melton,.314,.347)
 const hat=fabric(assets.melton,.39,.298)
 const leather=fabric(assets.hide,1.117,0)
 const glint=new T.MeshStandardMaterial({vertexColors:true,roughness:.282,metalness:.29})
 const rubber=new T.MeshStandardMaterial({vertexColors:true,roughness:.831})
 const hair=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.857,specularIntensity:.45,sheen:.136,sheenRoughness:.79,sheenColor:0x695949})
 const face=new T.MeshStandardNodeMaterial({vertexColors:true,map:assets.weathered})
 const relief=texture(assets.pores)
 face.normalNode=normalMap(vec3(relief.rg,1),vec2(.416,-.416))
 face.roughnessNode=relief.b
 const rim=float(1).sub(dot(normalView,positionViewDirection).abs()).pow(4.65)
 face.emissiveNode=texture(assets.weathered).rgb.mul(rim).mul(vec3(.23,.053,.034))
 const iris=new T.MeshPhysicalMaterial({vertexColors:true,map:assets.iris,roughness:.532,specularIntensity:.43,clearcoat:.21,clearcoatRoughness:.072})
 if(!mate){
  hair.color.setHex(0x6f6764)
  hat.colorNode=hat.colorNode.mul(vec3(.416,.509,.74))
 }
 return {Iris:iris,Face:face,Cap:hat,Coat:jacket,Jean:jacket,Ribs:knit,Hide:leather,
   Sole:rubber,Tufts:hair,Whiskers:hair,Buttons:glint}
}
export function seaman(parent,assets,mate=true){
 const figure=clone(assets.pilot.scene)
 parent.add(figure)
 const rig={},parts={},skins=new Set()
 const materials=wardrobe(assets,mate)
 figure.traverse(o=>{
  if(o.isBone)rig[o.name]=o
  if(!o.isSkinnedMesh)return
  skins.add(o.skeleton)
  parts[o.name]=o
  const key=o.material.name
  if(!materials[key])throw Error('Missing finish '+key)
  o.material=materials[key]
  if(key==='Whiskers')o.visible=mate
  o.frustumCulled=false
  o.layers.set(CLOSE)
 })
 // A trailer seek can put several different poses in one browser frame.
 // Three normally refreshes shared skin matrices just once per RAF.
 function sync(){
  figure.parent.updateWorldMatrix(true,false)
  figure.updateMatrixWorld(true)
  for(const skin of skins)skin.update()
 }
 return {figure,rig,parts,sync}
}
