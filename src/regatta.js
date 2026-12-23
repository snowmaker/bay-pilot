// A loose flotilla off the patrol box. Each sail plan is drawn once for
// the whole fleet at a given range, with individual trim and rolling.
import * as T from 'three/webgpu'
import {group} from './kit.js'
import {Lamps} from './lamps.js'
import {fleet,sailPosition,patrol as launch} from './fleet.js'
import {airshow} from './airshow.js'
import {materialParts} from './lading.js'
import {enamel,install} from './steel.js'
import {CLOSE} from './visibility.js'
import {waterPoint} from './waves.js'
import {stays,colours} from './stays.js'
const paint=[0xab3b22,0x265381,0xcd541e,0x162d59,0x257372]
function raceFleet(parent,assets,picture){
 const parts=materialParts(assets.sloops),masts=enamel(assets,.63,.123,.445,1.393)
 const deck=new T.MeshStandardMaterial({vertexColors:true,roughness:.581,metalness:.061})
 const suit=new T.MeshLambertMaterial({vertexColors:true})
 const canvas=new T.MeshStandardMaterial({map:assets.sailcloth,vertexColors:true,roughness:.938,side:T.DoubleSide})
 canvas.color.setScalar(1.25)
 const digits=canvas.clone();digits.map=assets['race-numbers']
 const cache=new Map()
 const cable=stays(parent,fleet.length),flag=colours()
 const printed=(style,no)=>{
  const id=style+'s'+no
  if(cache.has(id))return id
  const src=parts['Decal'+style],g=src.geometry.clone(),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,(uv.getX(i)+no%4)/4,(256+(Math.floor(no/4)+uv.getY(i))*222)/1024)
  }
  add(id,digits,true,{geometry:g,matrixWorld:src.matrixWorld})
  return id
 }
 function add(id,mat,detail=false,src=parts[id]){
  const m=new T.InstancedMesh(src.geometry,mat,fleet.length)
  m.name=id;m.frustumCulled=false;m.count=0
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(detail)m.layers.set(CLOSE)
  m.castShadow=detail;m.receiveShadow=detail
  parent.add(m)
  cache.set(id,{m,bind:src.matrixWorld})
 }
 for(const name of ['Hull','Horizon'])add(name,deck)
 add('Shrouds',masts,true);add('Stripe',deck,true);add('Crew',suit,true)
 add('Ensign',flag.fabric,true,flag)
 for(let j=0;j<5;j++)for(const kind of ['Haze','Set'])add(kind+j,canvas)
 const tmp=new T.Matrix4(),point=new T.Object3D(),sky=new T.Frustum(),radius=new T.Sphere(),wave={}
 const install=(key,color)=>{
  const {m,bind}=cache.get(key),n=m.count++
  m.setMatrixAt(n,tmp.multiplyMatrices(point.matrix,bind))
  if(color)m.setColorAt(n,color)
 }
 const boats=fleet.map(q=>{
   const mark=q.colour<4?printed(q.colour,(q.id*7)%8):null
   const tint=new T.Color().setScalar(.804+.048*(q.id%5))
   const paintwork=new T.Color(paint[q.colour])
   const scale=q.id===0?1:.717+.039*((q.id*41)%11)
   return {q,tint,mark,paintwork,scale}
 })
 return (s,t,camera)=>{
  flag.update(t)
  const low=picture.mode==='low',threshold=(low?102:256)/Math.max(.34,Math.tan(camera.fov*.00872665)*1.711)
  sky.setFromProjectionMatrix(tmp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
  for(const {m} of cache.values())m.count=0
  for(const {q,tint,mark,paintwork,scale} of boats){
   const {x,z,yaw}=sailPosition(q,s.t)
   radius.center.set(x,3.9,z);radius.radius=23
   const d=camera.position.distanceTo(radius.center)
   if(d>2860||!sky.intersectsSphere(radius))continue
   const a=waterPoint(x,z,t,3,d,picture.reflections,wave)
   point.position.set(a.x,a.y-.017,a.z)
   const roll=-.054+.059*Math.sin(t*.97+q.id*4.971)+a.roll*.426
   point.rotation.set(.019*Math.cos(t*1.059+q.phase)+a.pitch*.419,-yaw,roll,'YXZ')
   point.scale.setScalar(scale)
   point.updateMatrix()
   if(d<threshold){
    cable.add(point.matrix);install('Ensign')
    install('Hull',tint);install('Shrouds');install('Stripe',paintwork)
    install('Crew',tint);install('Set'+q.colour,tint)
    if(mark&&d<134)install(mark)
   }else{
    install('Horizon',tint);install('Haze'+q.colour,tint)
   }
  }
  cable.sync()
  for(const {m} of cache.values()){
   m.visible=m.count>0
   if(m.visible){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  }
 }
}
function escort(parent,assets,picture){
 const hull=group(parent,launch.x,0,launch.z)
 const glass=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.214,metalness:.138,transparent:true,opacity:.378,side:T.DoubleSide,clearcoat:.451,depthWrite:false})
 const cabin=new T.MeshPhysicalMaterial({color:0x21353d,roughness:.195,metalness:.46,clearcoat:1,clearcoatRoughness:.083,envMapIntensity:.538})
 const mat={cabin,enamel:enamel(assets,.557,.151,.452,1.48),paint:enamel(assets,.547,.126,.378,1.309),glass,
    lens:new T.MeshBasicMaterial({vertexColors:true}),wool:new T.MeshStandardMaterial({vertexColors:true,roughness:.812}),
    letters:new T.MeshStandardMaterial({vertexColors:true,map:assets['race-numbers'],roughness:.551})}
 const fine=[]
 for(const src of Object.values(materialParts(assets.utility))){
  const close=['Engine','Goggles','Lenses'].includes(src.name)
  const mesh=install(hull,src,mat[src.material.name],close?CLOSE:0)
  if(!mesh.material.transparent)mesh.receiveShadow=mesh.castShadow=true
  if(close||src.name==='Hands')fine.push(mesh)
 }
 const light=new Lamps()
 light.lamp(-.413,5.037,1.162,0xffad43,.941,.16)
 const lantern=light.finish(hull,860,.141,true)
 const flag=colours()
 const cloth=new T.Mesh(flag.geometry,flag.fabric)
 cloth.position.set(0,2.819,6.513);cloth.scale.setScalar(1.282);cloth.frustumCulled=false
 hull.add(cloth)
 const wave={}
 return (camera,s,t)=>{
  flag.update(t+.563)
  const d=camera.position.distanceTo(hull.position)
  hull.visible=d<2240
  if(!hull.visible)return
  const p=waterPoint(launch.x,launch.z,t,s.level,d,picture.reflections,wave)
  hull.position.set(p.x,p.y-.077,p.z)
  hull.rotation.set(.318*p.pitch+.013*Math.sin(t*1.38),-2.22+.045*Math.cos(t*.256),.443*p.roll+.034*Math.cos(.895*t),'ZXY')
  lantern.intensity.value=.146+Math.cos(t*4.21)**14*.832
  for(const o of fine)o.visible=d<(picture.mode==='low'?82:235)
 }
}
export function regatta(scene,assets,picture){
 const root=group(scene),formations=airshow(root,assets,picture)
 const spectator=raceFleet(root,assets,picture),patrol=escort(root,assets,picture)
 return {root,update(s){formations.update(s)},lod(camera,s,t){
  formations.lod(camera);spectator(s,t,camera);patrol(camera,s,t)
 }}
}
