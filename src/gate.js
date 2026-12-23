import {suspension} from './wires.js'
import * as T from 'three/webgpu'
import {laneLines,roadTraffic} from './traffic.js'
import {Kit,group} from './kit.js'
import {Lamps} from './lamps.js'
import {materialParts} from './lading.js'
import {anchor,half,panel,side,road} from './gate-spec.js'
import {CLOSE,REFLECTED} from './visibility.js'

const sides=[-1,1],run=panel*6
export function buildGate(parent,clock,assets,picture){
 const root=group(parent),structure=group(root),bulbs=new Lamps()
 const parts=materialParts(assets['golden-gate'])
 const coat=(map,bump,roughness,metalness,exposure,amount=.47)=>{
  const opt={vertexColors:true,roughness,metalness}
  if(map)opt.map=assets[map]
  if(bump){opt.normalMap=assets[bump];opt.normalScale=new T.Vector2(amount,-amount)}
  const m=new T.MeshStandardMaterial(opt)
  m.color.setScalar(exposure)
  return m
 }
 const materials={
  steel:coat('plate','plate-relief',.664,.069,1.12),
  narrow:coat(null,null,.64,.061,1.06),
  concrete:coat('caisson','caisson-relief',.89,0,1.19,.68),
  brick:coat('garrison',null,.88,0,1.18),
  fortChert:coat('chert','chert-relief',.91,0,1.18,.83),
  fortStone:coat('chert','chert-relief',.697,.027,1.37,.784),
  stone:coat('caisson',null,.816,.02,1.16),
  white:coat(null,null,.77,.06,1.1),
  deck:coat('caisson',null,.84,0,.97),
 }
 materials.fortStone.color.setRGB(.947,1.341,1.391)
 const detail=[],chunks=[]
 const material=(name,thin)=>materials[thin?'narrow':parts[name].material.name]
 // Compression offsets live in the node's transform. Never bake into the
 // normalized position attribute, which would clip metre-scale coordinates.
 function use(name,x=0,distance=Infinity,reflect=false,thin=false){
  const src=parts[name],m=new T.Mesh(src.geometry,material(name,thin))
  m.name=name;m.matrixAutoUpdate=false
  m.matrix.makeTranslation(x,0,0).multiply(src.matrixWorld)
  m.castShadow=['Tower','Approach','Main','Pylons','Fort','Masonry'].includes(name)
  m.receiveShadow=!thin
  structure.add(m)
  if(!reflect)m.layers.set(CLOSE)
  if(distance!==Infinity){
   const mid=src.geometry.boundingSphere.center.clone().applyMatrix4(m.matrix)
   detail.push({mid,m,distance})
  }
  return m
 }
 for(const sign of sides){
  const x=sign*half
  use('Foot',x,Infinity,true)
  use('Tower',x,Infinity,true)
  use('SteelTrim',x,1730)
  use('Splices',x,428)
  use('Walks',x,570,false,true)
  for(const end of sides){
   bulbs.lamp(x,232.26,end*side,0xff3211,4.38,2.39)
   bulbs.lamp(x,8.12,end*(x>0?37.6:22.92),0xff270f,8.42,2.81)
  }
 }
 use('Fender',half,Infinity,true);use('Fittings',half,792)
 use('Pylons',0,Infinity,true)
 use('ApproachRoad',0,Infinity,true)
 use('Approach',0,4230)
 const main=use('Main',0,Infinity,true)
 const wires=suspension();structure.add(wires)
 const h=use('Hangers',0,Infinity,true,true)
 const pairs=use('Pairs',0,Infinity,false,true)
 use('Seats',0,1107,false,true);use('Clasps',0,517,false,true)
 use('Masonry',0,2600,true)
 use('Fort',0,4100,true)
 use('Court',0,2214)
 use('Lighthouse',0,2240)
 use('Archways',0,734)
 use('Parade',0,979)
 use('FortBank',0,2580,true)
 use('Riprap',0,1019)
 const silhouette=use('Silhouette',0,Infinity,false,true)
 root.add(silhouette)
 // One production panel repeats three 50 ft hung bays. Small batches allow
 // the close guard rails to stop at the edge of the visible approach.
 for(let index=0;index<43;index+=8){
  const count=Math.min(8,43-index)
  const start=-anchor+index*run,end=start+count*run
  const chunk={start,end}
  for(const name of ['Roadway','Chord','Web','SafetyRails','Balusters','Broadside']){
   const src=parts[name],m=new T.InstancedMesh(src.geometry,material(name,['Balusters','SafetyRails','Broadside'].includes(name)),count)
   for(let j=0;j<count;j++){
    const x=start+j*run,y=road(x)
    const orient=new T.Matrix4().set(1,0,0,x,(road(x+run)-y)/run,1,0,y,0,0,1,0,0,0,0,1)
    m.setMatrixAt(j,orient.multiply(src.matrixWorld))
   }
   m.name=name
   m.castShadow=name==='Roadway'
   m.receiveShadow=['Roadway','Chord','Web'].includes(name)
   m.computeBoundingSphere()
   if(name==='Broadside')m.layers.set(REFLECTED)
   else m.layers.set(CLOSE)
   structure.add(m);chunk[name]=m
  }
  chunks.push(chunk)
 }
 for(let i=-30;i<=30;i++){
  const x=run*i
  for(const s of sides)bulbs.lamp(x,road(x)+9.47,s*(side-2.39),0xffbd5d,1.83,.64)
 }
 for(const s of sides)bulbs.lamp(0,road(0)-9.47,s*14.56,0x31ff8e,4.23,2.16)
 // At grazing incidence the lattice and deck are collectively thinner than
 // a reflection pixel. Integrate their projected steel area into one strip.
 const fill=new Kit()
 for(let i=0;i<43;i++){
   const x=-anchor+(i+.5)*run
   const pitch=Math.atan((road(x+run*.5)-road(x-run*.5))/run)
   fill.box(0x75261b,x,road(x)-4,0,run+.13,8.35,27.14,0,0,pitch)
 }
 const reflection=fill.finish(structure,new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.61,depthWrite:false}))
 reflection.layers.set(REFLECTED)
 const paint=new Kit()
 laneLines(paint)
 const lines=paint.finish(structure);lines.layers.set(CLOSE)
 const traffic=roadTraffic(structure,clock)
 const lamps=bulbs.finish(root,4800)
 return {root,lamps,lod(eye){
   const near=eye.lengthSq()<5120**2,low=picture.mode==='low'
   const factor=low?.59:1
   structure.visible=near;silhouette.visible=!near;silhouette.layers.set(0)
   lamps.m.visible=eye.lengthSq()<7100**2
   if(!near)return
   for(const {m,mid,distance} of detail)m.visible=eye.distanceToSquared(mid)<(distance*factor)**2
   const d=Math.max(0,Math.abs(eye.x)-anchor),close=Math.hypot(d,eye.z)<190*factor
   pairs.visible=close;reflection.visible=!close
   wires.visible=!close
   h.layers.set(REFLECTED);main.layers.set(close?0:REFLECTED)
   for(const b of chunks){
    const gap=Math.hypot(Math.max(0,b.start-eye.x,eye.x-b.end),eye.z,eye.y-71)
    const useFull=gap<1997*factor
    b.Chord.visible=b.Roadway.visible=useFull
    b.Web.visible=gap<788*factor
    b.SafetyRails.visible=gap<480*factor
    b.Balusters.visible=!low&&gap<234
    b.Broadside.layers.set(useFull?REFLECTED:CLOSE)
    b.Broadside.visible=!useFull||close
    if(close)b.Broadside.layers.enable(REFLECTED)
   }
   lines.visible=eye.y>63&&Math.abs(eye.z)<1048
   traffic(eye)
 }}
}
