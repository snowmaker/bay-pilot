import {CLOSE,REFLECTED} from './visibility.js'
import {watch,ensign} from './shipyard.js'
import {heavyLift} from './heavylift.js'
import {tide,pitch,heel} from './tide.js'
import {pennant,plume,scars} from './fittings.js'
import {buildWing} from './wing.js'
import {buildCargo} from './cargo.js'
import * as T from 'three/webgpu'
import {group,Kit,panel,paint} from './kit.js'
import {Lamps} from './lamps.js'
import {mould,section} from './lines.js'
import {plating} from './steel.js'
import {accommodation} from './quarters.js'

const sides=[-1,1]
const black=0x151d23,cream=0xe0d3ae,white=0xf3e9ce,buff=0xc99542,glass=0x142d37
export {section}
// At one third screen resolution the reflection needs the colour breaks
// and the silhouette of the deckhouse. Keep the real hull and cargo.
function reflectedHouse(root){
 const k=new Kit()
 k.box(0xc0b69f,0,18.8,73,23,16.8,32)
 for(let i=0;i<5;i++)k.box(0x53483c,0,12.4+i*3.2,73,23.3,1.24,32.4)
 k.box(cream,0,27.1,67,32,.68,18)
 k.box(cream,0,29,67,18,3.5,16)
 k.box(glass,0,29.4,67,18.4,1.54,16.3)
 k.box(white,0,30.7,66,21,.68,17)
 k.box(0xa9a18f,0,19,91,14,17,11)
 k.box(buff,0,30,84,8,10,11)
 k.box(0xad311b,0,35,85,8,1.6,11)
 k.box(black,0,37,85,8,3.4,11)
 k.box(buff,0,39,63,.91,16,.91)
 k.finish(root).layers.set(REFLECTED)
}
export function vessel(parent,assets,picture){
 const root=group(parent)
 const plateLOD=plating(root,assets,picture)
 const k=new Kit(),rear=new Kit(),lamps=new Lamps()
 const aft=group(root),quarters=accommodation(aft,assets,picture,lamps)
 lamps.lamp(0,26.45,-105.95,0xffdc94,1.5,1.26)
 lamps.lamp(0,23.48,-87.53,0xffe6bd,1.86,.82)
 lamps.lamp(0,13.77,108,0xffcc87,1.58,.91)
 watch(rear,-5.25,11.65,108.13)
 watch(rear,7.9,11.55,106.96)
 watch(k,-2.52,12.89,-103.2,-1)
 k.finish(root).layers.set(CLOSE)
 const lanterns=lamps.finish(root)
 rear.finish(aft).layers.set(CLOSE)
 reflectedHouse(root)
 const {cargo,lod:freightLOD}=buildCargo(root,assets,picture)
 const lod=camera=>{
  const pos=plateLOD(camera)
  freightLOD(camera,pos);quarters.detail(camera,pos)
  if(cranes?.visible)cranes.lod(pos,camera)
 }
 let cranes
 const running=new Lamps()
 for(const x of [-14.21,14.21]){
   for(let i=0;i<=5;i++)running.lamp(x,11.81,-66+i*23,0xffa84e,2.77,.58)
   running.lamp(x,13.6,-76,0xffaf5b,3.67,1.05)
 }
 const deckGlow=running.finish(root,740)
 const pool=paint(128,128,g=>{
  const light=g.createRadialGradient(64,64,0,64,64,64)
  light.addColorStop(0,'#ff9736cb');light.addColorStop(.27,'#f78d2278');light.addColorStop(1,'#d05e0f00')
  g.fillStyle=light;g.fillRect(0,0,128,128)
 })
 // These dozen amber pools all share the same map and blend state.
 const pools=new Kit(),uv=[]
 for(const x of [-14.1,14.1])for(let i=0;i<=5;i++){
  const z=-66+i*23,y=10.87,w=1.21,d=8.35
  panel(pools,0xffffff,[[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d]])
  uv.push(0,1,0,0,1,0,1,1)
 }
 const trunk=pools.finish(root,new T.MeshBasicMaterial({map:pool,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 trunk.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 trunk.layers.set(CLOSE)
 const wing=buildWing(root,assets),flag=pennant(root),colours=ensign(root),smoke=plume(root),dents=scars(root,mould)
 return {root,cargo,wing,aft,lod,update(s,t){
  const lift=s.level===5
  if(lift&&!cranes)cranes=heavyLift(root,assets,picture)
  cargo.visible=!lift
  if(cranes)cranes.visible=lift
  trunk.visible=deckGlow.m.visible=s.level===2||s.level===4||s.level===5
  lanterns.intensity.value=[1,.43,1,.011,.56,.38][s.level]
  quarters.turn(s,t);flag(s,t);colours(s,t);smoke(s,t);dents(s,t)
  root.position.set(s.x,lift?tide(s.t):.09*Math.sin(t*1.72),s.z)
  root.rotation.set(lift?pitch(s.t):.0026*Math.cos(t*1.21),-s.yaw,lift?heel(s):.009*Math.sin(t*.87)+s.r*.32,'YXZ')
 }}
}
