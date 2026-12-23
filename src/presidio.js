import * as T from 'three/webgpu'
import {CLOSE,REFLECTED} from './visibility.js'
import {materialParts} from './lading.js'
import {Lamps} from './lamps.js'
import {airstrip,onPlot} from './post-spec.js'

// Field and post are separated by the viaduct. Their broad roof patterns
// remain visible after the sashes and steps are too small to resolve.
export function presidio(root,assets,picture,day){
 const coating=(map,gain=1)=>{
  const m=new T.MeshLambertMaterial({vertexColors:true})
  if(map)m.map=assets[map]
  m.color.setScalar(gain)
  return m
 }
 const plain=coating(),surface=coating('caisson',1.24)
 const lagoon=new T.MeshStandardMaterial({vertexColors:true,roughness:.295,metalness:.035,
  normalMap:assets['caisson-relief']||null,normalScale:new T.Vector2(.194,-.094)})
 const materials={lagoon,plain,trim:plain,vista:plain,roof:coating('shingle',1.675),
  lime:coating('clapboard',1.894),stone:surface,paving:surface,sod:coating('oatgrass',4.44)}
 const zones=new Map()
 for(const [key,m] of Object.entries(materialParts(assets.presidio))){
  const kind=m.material.name,mesh=new T.Mesh(m.geometry,materials[kind])
  if(!materials[kind])throw Error('Unmapped Presidio finish '+kind)
  const id=key.match(/^[A-Z][a-z]+/)[0]
  let z=zones.get(id)
  if(!z)zones.set(id,z={box:new T.Box3(),meshes:[]})
  z.box.union(mesh.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld))
  mesh.matrixAutoUpdate=false
  mesh.matrix.copy(m.matrixWorld)
  mesh.layers.set(kind==='vista'?REFLECTED:CLOSE)
  mesh.name='Presidio '+key
  z.meshes.push({mesh,kind})
  root.add(mesh)
 }
 const lights=new Lamps()
 for(const s of [-1,1])for(let i=-7;i<=7;i++){
  const [x,z]=onPlot(airstrip,50*i,17*s)
  lights.lamp(x,5.55,z,0xffd7a9,1.24,.203)
 }
 const lamps=lights.finish(root,3720,.043,true)
 return eye=>{
  const low=picture.mode==='low'
  lamps.m.visible=day.value<.85&&zones.get('Field').box.distanceToPoint(eye)<3590
  lamps.intensity.value=.36
  for(const [id,z] of zones){
   const d=z.box.distanceToPoint(eye),full=d<(low?1360:id==='Marine'?2490:2080)
   for(const {mesh,kind} of z.meshes){
    if(kind==='vista'){
     mesh.visible=d<(low?4350:6920)
     mesh.layers.set(full?REFLECTED:0)
    }else if(id==='Strip'||id==='Taxiways'||id==='Lagoon')mesh.visible=d<(low?1390:2560)
    else mesh.visible=full&&(kind!=='trim'||d<(low?632:1480))
   }
  }
 }
}
