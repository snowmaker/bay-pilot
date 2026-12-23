import {pilot} from './crew.js'
import {instruments} from './dials.js'
import {V,group} from './kit.js'
import {wingMaterials} from './finish.js'
import {posts} from './helm-layout.js'
import {materialParts} from './lading.js'
import {install} from './steel.js'
import {CLOSE} from './visibility.js'
import {DEG} from './sim.js'
export const eye=[11.03,29.03,60.4],aim=[0,10,-102]
export function buildWing(ship,assets){
 const root=group(ship),detail=group(root)
 const mats=wingMaterials(assets),station=materialParts(assets.station)
 const port=group(root)
 port.scale.x=-1
 const mount=({c,tilt,yaw})=>{
  const g=group(detail,...c)
  g.rotation.set(tilt,yaw,0,'YXZ')
  return g
 }
 const screws=mount(posts.wheel),wheel=group(screws)
 const pivots={engine:mount(posts.engine),rudder:mount(posts.rudder),compass:mount(posts.compass)}
 const dials=instruments(detail,pivots,assets,mats),mentor=pilot(detail,assets)
 const frames={Coaming:root,Pedestal:detail,Wheel:wheel,Dial:pivots.engine,Lever:dials.engine.lever,Repeater:pivots.rudder,Gimbal:pivots.compass}
 for(const src of Object.values(station)){
  const frame=frames[src.name.split('_')[0]],mat=mats[src.material.name]
  install(frame,src,mat,CLOSE)
  if(frame===root)install(port,src,mat,CLOSE)
 }
 const observer=V()
 return {root,wheel,dials,update(s,t,camera){
  root.localToWorld(observer.fromArray(eye))
  detail.visible=observer.distanceToSquared(camera.position)<54**2
  if(!detail.visible)return
  dials.update(s,t)
  mentor.update(s,t)
  wheel.rotation.z=-s.wheel*DEG*12
 }}
}
