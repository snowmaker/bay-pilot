import * as T from 'three/webgpu'
import {texture,vec3,float} from 'three/tsl'
import {Lamps} from './lamps.js'
import {cityPiers,ferryBoard,ferrySlips,deckLevel} from './embarcadero-spec.js'
import {CLOSE,REFLECTED} from './visibility.js'
import {materialParts} from './lading.js'
import {V} from './kit.js'

export function cityPiles(root,assets,picture,day){
 const skin=new T.MeshStandardNodeMaterial({map:assets.quayside,vertexColors:true,metalness:.036})
 const gloss=texture(assets['quayside-light'])
 skin.roughnessNode=gloss.g.max(.318)
 skin.emissiveNode=vec3(.351,.176,.099).mul(gloss.r).mul(day.oneMinus())
 const letters=new T.MeshLambertNodeMaterial({vertexColors:true,alphaTest:.34})
 letters.opacityNode=texture(assets.letterpress).r
 const concrete=new T.MeshStandardMaterial({vertexColors:true,map:assets.caisson,roughness:.86})
 concrete.color.setScalar(1.1)
 const iron=new T.MeshLambertMaterial({vertexColors:true})
 const palette={paint:skin,cast:concrete,trim:iron,solid:iron,proxy:iron,sign:letters}
 const blocks=[]
 for(const [name,m] of Object.entries(materialParts(assets.cityfront))){
  const {geometry,material}=m
  const part=new T.Mesh(geometry,palette[material.name])
  const vista=material.name==='proxy',trim=material.name==='trim'||material.name==='sign'
  const box=geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)
  part.matrixAutoUpdate=false
  part.matrix.copy(m.matrixWorld)
  part.layers.set(vista?REFLECTED:CLOSE)
  part.name='Port of San Francisco '+name
  root.add(part)
  blocks.push({vista,trim,part,box})
 }
 const nightWatch=new Lamps()
 for(const {at,length,width,type,number} of cityPiers){
  const point=(w,h,l,sz,power)=>{
   const [x,z]=at(w,l)
   nightWatch.lamp(x,deckLevel+h,z,0xffaa57,sz,power)
  }
  if(type)for(const s of [-1,1]){
   const end=number===29?length-55.8:length-8.467
   point(s*(width*.5-5.21),8.553,end+.593,4.947,.931)
   for(let d=31;d<end-24;d+=41.57)point(s*(width*.5-4.854),6.191,d,3.297,.675)
  }
  for(const s of [-1,1])point(s*(width*.5-.409),1.215,length+.376,3.718,.87)
 }
 for(const {u,L} of ferrySlips){
  const [x,z]=ferryBoard(u,L-.873)
  nightWatch.lamp(x,6.51,z-.229,0xffc399,3.674,.832)
 }
 const lamps=nightWatch.finish(root,4096,.082,true)
 const centre=V(3181,6,-6704)
 return eye=>{
  const dist=centre.distanceTo(eye),low=picture.mode==='low'
  const near=dist<(low?3024:5210)
  lamps.m.visible=dist<6800
  lamps.intensity.value=day.value?.024:.581
  for(const {vista,trim,part,box} of blocks){
   if(vista){
    part.visible=dist<11300
    if(near)part.layers.disable(CLOSE)
    else part.layers.enable(CLOSE)
   }else part.visible=near&&(!trim||box.distanceToPoint(eye)<(low?471:1508))
  }
 }
}
