// A primary camera sees ordinary objects, close detail, the inset and lamps.
// The sea sees ordinary objects, lamps and the simpler silhouettes. The
// crane looks straight up and only sees sky, cargo, spans and their lights.
import {V} from './kit.js'
// Depth-only geometry for the sun stays out of the launch spotlight.
export const CLOSE=1,INSET=2,LAMPS=3,REFLECTED=4,UP=5,BOARDING=6,SUN_ONLY=7
export function mainOnly(object){
 object.traverse(o=>{if(o.isMesh&&o.layers.isEnabled(0))o.layers.set(CLOSE)})
}
export function upView(object){
 object.traverse(o=>{if(o.isMesh&&o.layers.isEnabled(0))o.layers.enable(UP)})
}
export function reflectFrom(mirror,camera){
 const view=mirror.reflector.getVirtualCamera(camera)
 view.layers.set(0)
 view.layers.enable(LAMPS);view.layers.enable(REFLECTED)
}
export function rangeControl(bay,coast,landmarks,gate,bridge,navy){
 const eye=V()
 const spans=[bridge.west.lod,bridge.east.lod,bridge.island.lod]
 return (camera,level,density)=>{
  bay.worldToLocal(eye.copy(camera.position))
  for(const select of spans)select(eye,level,density)
  gate.lod(eye)
  coast.lod(eye,level,density,camera)
  navy(eye,level,density)
  const blind=level===2&&density>.00225
  landmarks.visible=!blind
  if(!blind)landmarks.lod(eye)
 }
}
