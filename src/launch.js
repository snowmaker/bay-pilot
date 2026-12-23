import * as T from 'three/webgpu'
import {texture,normalMap,vec3,vec2} from 'three/tsl'
import {group} from './kit.js'
import {materialParts} from './lading.js'
import {enamel,install} from './steel.js'
import {Lamps} from './lamps.js'
import {CLOSE} from './visibility.js'
export function pilotBoat(parent,assets){
 const root=group(parent)
 const deck=new T.MeshStandardNodeMaterial({map:assets.teak,vertexColors:true,roughness:.518})
 const plank=texture(assets['teak-relief'])
 deck.normalNode=normalMap(vec3(plank.rg,1),vec2(.829,-.829))
 deck.color.setScalar(1.74)
 const glass=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.297,metalness:.027,
  clearcoat:.213,clearcoatRoughness:.193,specularIntensity:.589,transparent:true,opacity:.417,depthWrite:false,envMapIntensity:1.065})
 const name=new T.MeshStandardMaterial({vertexColors:true,map:assets.pilotage,roughness:.574,metalness:.036,normalMap:assets['topcoat-relief']})
 name.normalScale.set(.36,-.242)
 const wool=new T.MeshStandardMaterial({vertexColors:true,roughness:.826})
 const mats={wool,hull:enamel(assets,.468,.132,.52,1.472),enamel:enamel(assets,.491,.126,.55,1.398),deck,name,
  rubber:enamel(assets,.598,.063,.433,1.451),window:glass,light:new T.MeshBasicMaterial({vertexColors:true})}
 mats.light.color.setScalar(4.8)
 for(const src of Object.values(materialParts(assets.launch))){
  const layer=['Launch','Identification','Lantern'].includes(src.name)?0:CLOSE
  const m=install(root,src,mats[src.material.name],layer)
  if(src.name==='Skipper'){
   const pose=new T.Matrix4().makeRotationY(Math.PI)
   pose.setPosition(.442,1.915,-1.005)
   m.matrix.premultiply(pose)
  }
  m.receiveShadow=true
 }
 const lamps=new Lamps()
 for(const s of [-1,1]){
  lamps.lamp(1.449*s,4.357,-1.059,s>0?0x48ff92:0xff280a,.65,.32)
  lamps.lamp(1.034*s,3.809,-2.642,0xffce81,.67,.343)
 }
 lamps.lamp(0,6.403,-.17,0xff3515,.77,.43).lamp(0,7.054,-.081,0xffe3b1,.858,.714)
 return {root,glow:lamps.finish(root,724)}
}
