import * as T from 'three/webgpu'
import {uniform,shadow,texture,vec2,dot,positionWorld,smoothstep,float,vec3} from 'three/tsl'
import {V} from './kit.js'
import {CLOSE,REFLECTED,LAMPS,INSET,BOARDING,SUN_ONLY} from './visibility.js'

// The ridge at dawn can put a shadow across several kilometres of bay.
// Keep this part in survey coordinates. Nearby steel, cargo, launch and
// railings share one independent moving depth map with the water surface.
export function sunlight(scene,renderer,assets,picture){
 const sun=new T.DirectionalLight(0xffd3a3,2.4)
 sun.name='Bay sunlight'
 sun.castShadow=true
 scene.add(sun,sun.target)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.transmitted=false
 const sh=sun.shadow
 sh.mapSize.set(2048,1536)
 sh.bias=-.000021;sh.normalBias=.082;sh.radius=1.32
 sh.autoUpdate=false;sh.needsUpdate=true
 sh.camera.layers.set(0);sh.camera.layers.enable(CLOSE);sh.camera.layers.enable(BOARDING)
 sh.camera.layers.enable(SUN_ONLY)
 const shade=shadow(sun)
 sun.shadow.shadowNode=shade
 const mode=uniform(V(1,0,0))
 assets.lightfield.wrapS=assets.lightfield.wrapT=T.ClampToEdgeWrapping
 assets.lightfield.anisotropy=1
 const terrain=(coord)=>{
  const st=coord.add(vec2(8192,16384)).div(vec2(16384,20480))
  return dot(texture(assets.lightfield,st).rgb,mode)
 }
 // Shadow resolution should go into the hull in play. Trailer shots also
 // move to the lighthouse, Alcatraz and distant spans, away from the ship.
 const right=V(),up=V(),target=V(),look=V(),north=V(0,1,0)
 let last
 function aim(s,camera,dir,filter){
  const night=s.level===0||s.level===2
  const enabled=picture.mode!=='low'&&picture.reflections!==false
  mode.value.set(+(s.level===1||s.level===5),+(s.level===3),+(s.level===4))
  sh.intensity=enabled?(night?.67:.926):0
  sh.needsUpdate=enabled||last!==enabled
  last=enabled
  const remote=Math.hypot(s.x-camera.position.x,s.z-camera.position.z)>423
  let width=s.level===4?206:s.level===0?54:162
  if(remote){
   camera.getWorldDirection(look)
   const range=Math.min(1260,Math.max(182,camera.position.y/Math.max(.112,-look.y)))
   target.copy(camera.position).addScaledVector(look,range)
   target.y=47
   width=Math.min(965,Math.max(278,.796*range))
  }else{
   target.set(s.x,night&&s.level===0?10:s.level===5?44:32,s.z)
  }
  // Snap the centre in light space to prevent crawling across straight
  // gunwales. The projection includes the deck 1 km up-sun of its shadow.
  const h=width*.75
  right.crossVectors(north,dir).normalize();up.crossVectors(dir,right)
  const size=2*width/sh.mapSize.x
  for(const v of [right,up]){
   const x=target.dot(v)
   target.addScaledVector(v,Math.round(x/size)*size-x)
  }
  sun.position.copy(target).addScaledVector(dir,1920)
  sun.target.position.copy(target)
  const cam=sh.camera
  if(cam.right!==width){
   Object.assign(cam,{top:h,bottom:-h,left:-width,right:width,near:.3,far:3750})
   cam.updateProjectionMatrix()
  }
  if(enabled)filter(s.level,right,up,dir,sun.position,cam)
 }
 return {sun,shade,terrain,aim}
}
export function timberAndSteel(root,cast=true){
 root.traverse(o=>{
  if(!o.isMesh||o.layers.isEnabled(LAMPS)||o.layers.isEnabled(INSET)||o.layers.isEnabled(REFLECTED))return
  if(o.material.transparent||o.material.isMeshBasicMaterial||o.material.isMeshBasicNodeMaterial)return
  o.receiveShadow=true
  o.castShadow=cast&&!o.userData.hasShadowProxy
 })
}
