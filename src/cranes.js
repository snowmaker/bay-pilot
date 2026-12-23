import * as T from 'three/webgpu'
import {float,instanceIndex,vec2,uv,texture} from 'three/tsl'
import {enamel} from './steel.js'
import {V} from './kit.js'
import {materialParts} from './lading.js'
import {CLOSE,UP} from './visibility.js'
import {pivotX,pivotY,head,poses,tip,reach,truss} from './portainer.js'
import {Lamps} from './lamps.js'

const depths={CapRails:94,Platework:417,RunningGear:132,Saddles:207,Access:129,JibTrim:330,JibSheaves:165,
 Shoe:122,Stops:113,Siding:1153,Plate:435}
const gear={Car:1105,Truck:364,Tackle:149,Glazing:411,Stripe:183,Falls:596}
const shades=[0xfff6dd,0xffe0d4,0xfffbe9,0xffe6d5].map(c=>new T.Color(c))
const cache=new WeakMap()
function fittings(assets){
 if(cache.has(assets))return cache.get(assets)
 const boards=[0,7,13].map(id=>{
  const plate=new T.MeshStandardNodeMaterial({vertexColors:true,roughness:.538,metalness:.109})
  // Render the plates in their original order even if some trucks are culled.
  const ix=float(instanceIndex).add(id)
  const panel=uv().sub(vec2(0,.514)).mul(vec2(4/9,.504)).add(vec2(0,.514))
  const offset=vec2(ix.mod(9).div(9),ix.div(9).floor().mul(137/1024))
  plate.colorNode=texture(assets.hoist,panel.add(offset)).rgb.mul(1.274)
  return plate
 })
 const placed={parts:materialParts(assets.portainer),mats:{
  paint:enamel(assets,.562,.116,.495,1.932),
  trim:new T.MeshStandardMaterial({vertexColors:true,color:new T.Color(1.482,1.442,1.397),roughness:.593,metalness:.192}),
  glass:new T.MeshStandardMaterial({color:0x75c7dd,roughness:.184,metalness:.435,emissive:0x052024,vertexColors:true}),
  labels:new T.MeshStandardMaterial({map:assets.hoist,roughness:.588,metalness:.086,color:new T.Color(1.276,1.22,1.163),vertexColors:true}),
  boards}}
 cache.set(assets,placed)
 return placed
}
export function swing(state){
 return new T.Matrix4().makeTranslation(pivotX,pivotY,0)
  .multiply(new T.Matrix4().makeRotationZ(-poses[state]))
  .multiply(new T.Matrix4().makeTranslation(-pivotX,-pivotY,0))
}
// Portainers at a single site share one set of 16-bit vertex streams.
// Multiplying by the GLB node matrix last restores quantised positions.
export function portainers(root,assets,picture,locations,serial=0){
 const {parts,mats}=fittings(assets)
 const afloat=locations[0][3]==='Shipping',lamps=new Lamps()
 const sites=locations.map(([x,y,z,state,rotation=0,scale=1],i)=>{
  const transform=new T.Matrix4().makeRotationY(rotation).scale(V(scale,scale,scale)).setPosition(x,y,z)
  const jib=transform.clone().multiply(swing(state))
  const point=p=>V(...p).applyMatrix4(transform)
  function light(p,c,r,w){
   const v=point(p)
   lamps.lamp(v.x,v.y,v.z,c,r,w)
  }
  for(const s of [-1,1]){
   light([head+.431,50.19,s*4.173],0xff471b,3.919,2.18)
   light([head+1.633,50.226,s*3.23],0xff451b,3.486,2.31)
   light([10.194,30.392,s*5.027],0xffd6a1,afloat?2.893:5.39,afloat?1.619:2.54)
   light([s*9.821,12.724,4.81],0xfdb75a,2.432,1.737)
  }
  light(tip(poses[state],reach-.081,truss+.46,3.633),0xff3416,4.281,2.37)
  if(!afloat)light([2.43,25.356,4.57],0xffbf63,7.531,1.853)
  const mid=point([0,24,0]),tint=afloat?[1.271,.987,1.192,1.113][i%4]:.821+(i%4)*.058
  return {state,transform,jib,mid,tint,index:i}
 })
 const lanterns=lamps.finish(root,1926,.257,true)
 if(afloat)lanterns.m.layers.enable(UP)
 const draws=[]
 for(const [name,part] of Object.entries(parts)){
  const boom=name.startsWith('Jib'),fixed=name.startsWith('High'),low=name.startsWith('Low')
  const sea=['Shoe','Lock','Stops'].includes(name)
  if(sea&&!afloat)continue
  const subset=sites.filter(({state})=>name.endsWith('Lines')?name===state+'Lines':low?state==='Working':!fixed||state!=='Working')
  if(!subset.length)continue
  const cutoff=afloat&&name==='CapRails'?1140:depths[name]||gear[name.replace(/^(High|Low)/,'')]||7500
  const main=(cutoff>500&&name!=='CapRails')||name.endsWith('Glazing')
  const material=name==='Plate'?mats.boards[afloat?2:serial?1:0]:mats[part.material.name]
  const m=new T.InstancedMesh(part.geometry,material,subset.length)
  m.name=name
  if(!main)m.layers.set(CLOSE)
  if(afloat)m.layers.enable(UP)
  root.add(m)
  const records=[]
  for(const [i,s] of subset.entries()){
   const matrix=new T.Matrix4().multiplyMatrices(boom?s.jib:s.transform,part.matrixWorld)
   m.setMatrixAt(i,matrix)
   const box=part.geometry.boundingBox.clone().applyMatrix4(matrix)
   records.push({matrix,box})
   if(part.material.name==='paint'&&main)m.setColorAt(i,shades[s.index%4].clone().multiplyScalar(s.tint))
  }
  m.computeBoundingSphere()
  draws.push({m,cutoff,records,main,plate:name==='Plate',mask:(1<<subset.length)-1})
 }
 return (eye,camera)=>{
  const factor=Math.tan(camera.fov*.00872665)*1.77
  const low=picture.mode==='low'
  for(const r of draws){
   const {m,cutoff,records,main,plate}=r
   const limit=cutoff*(low?main?.717:.465:1)/Math.max(.32,factor)
   let mask=0
   for(let i=0;i<records.length;i++){
    if(records[i].box.distanceToPoint(eye)<=limit)mask|=1<<i
   }
   m.visible=mask!==0
   if(!mask)continue
   if(plate||main&&m.instanceColor)mask=(1<<records.length)-1
   if(mask!==r.mask){
    let n=0
    for(let i=0;i<records.length;i++)if(mask&(1<<i))m.setMatrixAt(n++,records[i].matrix)
    m.count=n;m.instanceMatrix.needsUpdate=true;r.mask=mask
   }
   m.castShadow=!low&&(main||cutoff>=185)
  }
 }
}
