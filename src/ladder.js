import {lineShadow} from './ladder-shadow.js'
import * as T from 'three/webgpu'
import {materialParts} from './lading.js'
import {enamel,install} from './steel.js'
import {CLOSE} from './visibility.js'
import {Lamps} from './lamps.js'
import {hang,highest,pitch,lampAt} from './pilotage.js'
import {texture,normalMap,vec2,vec3} from 'three/tsl'

// One repeated mesh per type of fitting. The displayed ropes meet the
// actual step positions used by the hands and boots, even on a retry.
export function ladder(frame,assets){
 const models=materialParts(assets.boarding)
 const beam=new T.MeshStandardNodeMaterial({map:assets.teak,vertexColors:true,roughness:.758})
 beam.color.setScalar(1.43)
 const timber=texture(assets['teak-relief'])
 beam.normalNode=normalMap(vec3(timber.rg,1),vec2(.621,-.621))
 const manila=new T.MeshStandardMaterial({vertexColors:true,map:assets.topcoat,roughness:.811,
   normalMap:assets['topcoat-relief'],normalScale:new T.Vector2(.782,-.782)})
 manila.color.setScalar(1.48)
 const mats={board:beam,fibre:manila,enamel:enamel(assets,.591,.237,.72,1.321)}
 const batch=[]
 const boards={Hardwood:[],Spreader:[],Rubber:[],Whipping:[],Sides:[],Eyes:[0]}
 for(let n=0;n<=highest;n++){
   boards[n<4?'Rubber':n%8===4?'Spreader':'Hardwood'].push(n)
   boards.Whipping.push(n)
   if(n!==highest)boards.Sides.push(n)
 }
 for(const [name,src] of Object.entries(models)){
  const mat=mats[src.material.name],ids=boards[name]
  if(!ids){install(frame,src,mat,CLOSE);continue}
  const m=new T.InstancedMesh(src.geometry,mat,ids.length)
  m.name=name
  if(name==='Whipping'||name==='Sides')m.userData.hasShadowProxy=true
  m.layers.set(CLOSE)
  m.frustumCulled=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(name==='Hardwood')ids.forEach((id,i)=>m.setColorAt(i,new T.Color(0xf1edda).multiplyScalar(.92+.24*Math.cos(id*71.4))))
  frame.add(m)
  batch.push({m,ids,bind:src.matrixWorld,line:name==='Sides'})
 }
 batch.push({m:lineShadow(frame,boards.Sides.length),ids:boards.Sides,bind:new T.Matrix4(),line:true})
 const bulb=new T.Mesh(new T.SphereGeometry(.088,24,16),new T.MeshBasicMaterial({color:0xffd591}))
 bulb.material.color.multiplyScalar(8.4)
 bulb.position.fromArray(lampAt);bulb.position.y+=.033
 bulb.scale.y=1.251;bulb.layers.set(CLOSE);frame.add(bulb)
 const bulbs=new Lamps()
 bulbs.lamp(...lampAt,0xffca87,1.26,.733)
 bulbs.finish(frame,501,.123)
 const tmp=new T.Matrix4(),f=Array(highest+1)
 const volume=new T.Frustum(),vp=new T.Matrix4(),box=new T.Box3()
 return ({t,load,where},camera)=>{
  // Keep the full shadow caster. Only the fine whipping and twisted
  // fibres that resolve in this shot have to pass through the GPU.
  if(camera){
   frame.updateWorldMatrix(true,false)
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(frame.matrixWorld)
   volume.setFromProjectionMatrix(vp,camera.coordinateSystem)
  }
  for(let i=0;i<=highest;i++)f[i]=hang(i,t,load,where)
  for(const {m,ids,bind,line} of batch){
   let count=0
   for(let j=0;j<ids.length;j++){
    const n=ids[j],a=f[n],b=f[n+1]??a
    tmp.makeTranslation(a.x,a.y,a.z)
    if(line){
     tmp.elements[4]=(b.x-a.x)/pitch
     tmp.elements[6]=(b.z-a.z)/pitch
    }
    tmp.multiply(bind)
    if(camera&&m.userData.hasShadowProxy){
     box.copy(m.geometry.boundingBox).applyMatrix4(tmp).expandByScalar(.015)
     if(!volume.intersectsBox(box))continue
    }
    m.setMatrixAt(count++,tmp)
   }
   m.count=count
   m.visible=count>0
   m.instanceMatrix.needsUpdate=true
  }
 }
}
