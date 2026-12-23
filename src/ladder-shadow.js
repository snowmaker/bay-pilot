import * as T from 'three/webgpu'
import {Kit} from './kit.js'
import {pitch,span} from './pilotage.js'
import {BOARDING} from './visibility.js'

// Only the cast silhouette needs these strands. They diverge around the
// wedges on each board. Flex the whole section by the same amount as the
// detailed rope so the tips and the boots meet their shadows on the hull.
export function lineShadow(frame,count){
 const k=new Kit(),c=0x888888
 for(const side of [-1,1]){
  const x=side*span
  for(const sign of [-1,1]){
   const leg=(h,off)=>[x,h-.016,off*sign]
   const a=leg(0,.0322),b=leg(.073,.0105),d=leg(pitch-.073,.0105),e=leg(pitch,.0322)
   for(const [from,to] of [[a,b],[b,d],[d,e]])k.rod(c,from,to,.0104,.0208,6,true)
  }
  for(const edge of [0,pitch]){
   const s=edge===0?1:-1
   k.box(c,x,edge-.016+s*.044,0,.024,.043,.033)
   k.box(c,x,edge-.016+s*.078,0,.033,.025,.046)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(k.positions,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(k.normals,3))
 g.setIndex(k.indices)
 const m=new T.InstancedMesh(g,new T.MeshLambertMaterial(),count)
 m.name='Rope shadow'
 m.frustumCulled=false
 m.castShadow=true
 m.layers.set(BOARDING)
 m.instanceMatrix.setUsage(T.DynamicDrawUsage)
 frame.add(m)
 return m
}
