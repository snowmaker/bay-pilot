import * as T from 'three/webgpu'
import {normalMap,texture,uv,vec2} from 'three/tsl'
import {materialParts} from './lading.js'
import {enamel,install} from './steel.js'
import {group,Kit} from './kit.js'
import {CLOSE} from './visibility.js'
import {Lamps} from './lamps.js'
export function accommodation(aft,assets,picture,lights){
 const paint=enamel(assets,.634,.071,.28,1.22)
 const saloon=new T.MeshStandardNodeMaterial({map:assets.quarters,vertexColors:true,roughness:.642,metalness:.077})
 saloon.normalNode=normalMap(texture(assets['topcoat-relief'],uv().mul(vec2(15.04,7.2))).xyz,vec2(.318,-.318))
 saloon.color.setScalar(1.054)
 const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.198,metalness:.616})
 const bulbs=new T.MeshStandardMaterial({vertexColors:true,roughness:.393,metalness:.18,emissive:0xe5762d,emissiveIntensity:.13})
 const canvas=enamel(assets,.964,.0,.73,1.24)
 const insignia=new T.MeshStandardMaterial({map:assets['house-flag'],vertexColors:true,roughness:.674,metalness:.072,normalMap:assets['topcoat-relief'],normalScale:new T.Vector2(.23,-.23)})
 const mats={enamel:paint,sides:saloon,glass,lights:bulbs,canvas,houseflag:insignia}
 const parts=materialParts(assets.accommodation),unit={}
 for(const src of Object.values(parts))unit[src.name]=install(aft,src,mats[src.material.name],CLOSE)
 const radar=group(aft,0,35.64,60.529)
 const scanner=new Kit()
 scanner.box(0x46413b,0,-.04,0,4.857,.259,.423)
 scanner.box(0xfaf5dd,0,.138,0,5.071,.21,.613)
 scanner.box(0xdbceb4,0,.056,-.257,5.016,.288,.125)
 scanner.box(0x403834,0,-.27,.043,.57,.38,.498)
 scanner.finish(radar).layers.set(CLOSE)
 const nightLights=new Lamps()
 for(const s of [-1,1]){
  lights.lamp(16.703*s,28.066,59.551,s<0?0xff260f:0x11f96b,1.643,1.356)
  for(const p of [[9.904,20.519,60.824],[3.926,13.744,89.869],[9.087,26.119,61.906],[12.56,15.791,67.91]])
    nightLights.lamp(p[0]*s,p[1],p[2],0xffbc72,1.427,.683)
 }
 lights.lamp(0,45.273,62.73,0xffdda3,2.57,1.428)
 const glow=nightLights.finish(aft,826)
 return {turn(s,t){
  radar.rotation.y=t*1.947
  const k=s.level===0||s.level===2?1:s.level===4?.693:s.level===5?.431:s.level===3?.006:.131
  bulbs.emissiveIntensity=.018+k*(s.level===2?2.305:.716);glow.intensity.value=k*(s.level===2?2.47:1)
 },detail(camera,pos){
  const scale=Math.tan(camera.fov*.00872665)*1.805*(picture.mode==='low'?1.577:1)
  const d=Math.hypot(pos.x,pos.y-24,pos.z-76)*scale
  unit.Pipework.visible=d<236
  unit.Rigging.visible=d<318
  // Retain the high-contrast rails until they are well below a pixel.
  unit.Rails.visible=d<672
 }}
}
