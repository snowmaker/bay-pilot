import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {readModel} from './model-load.mjs'
import {buildCargo} from '../src/cargo.js'
import {timberAndSteel,sunlight} from '../src/sun.js'
import {CLOSE,REFLECTED,SUN_ONLY,BOARDING,UP} from '../src/visibility.js'

const {figure}=await readModel('load')
const holds=['Fore','Mid','Aft']
function load(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,16/9,.2,20500)
 const assets={load:{scene:figure}}
 for(const key of ['topcoat','topcoat-relief','freight','serials','lightfield'])assets[key]=new T.Texture()
 const picture={mode:'high',reflections:true}
 const {cargo,lod}=buildCargo(scene,assets,picture)
 timberAndSteel(cargo)
 const {sun}=sunlight(scene,{shadowMap:{}},assets,picture)
 return {picture,depth:sun.shadow.camera.layers,object:key=>cargo.getObjectByName(key),view:(...p)=>lod(camera,new T.Vector3(...p))}
}

test('cargo keeps one silhouette per box and exactly the deck extents in all three holds',()=>{
 const {object}=load()
 let count=0
 for(const hold of holds){
  const light=object(hold+'Light'),cases=object(hold+'Cases')
  const a=new T.Box3().setFromObject(light,true),b=new T.Box3().setFromObject(cases,true)
  for(const key of ['min','max'])assert.ok(a[key].distanceTo(b[key])<.002)
  // Each cell has a roof, a pair of sides and both ends, in triangles.
  count+=light.geometry.index.count/30
 }
 assert.equal(count,302)
})

test('at the helm, rods are drawn in the main view and a single set of cases casts the shadow',()=>{
 const {object,view,depth}=load()
 view(11.1,28.98,59.15)
 let detailed=0,silhouettes=0
 for(const hold of holds){
  const far=object(hold+'Light')
  assert.ok(far.visible&&far.layers.isEnabled(REFLECTED)&&far.layers.test(depth)&&far.castShadow)
  for(const layer of [0,CLOSE,UP,BOARDING])assert.ok(!far.layers.isEnabled(layer))
  for(const key of ['Cases','Locks','Serial']){
   const o=object(hold+key)
   assert.ok(o.layers.isEnabled(CLOSE)&&o.receiveShadow&&!o.castShadow)
   if(o.visible)detailed+=o.geometry.index.count
  }
  silhouettes+=far.geometry.index.count
  assert.ok(object(hold+'Guides').castShadow)
 }
 assert.ok(object('AftLocks').visible&&object('AftSerial').visible)
 assert.ok(silhouettes<detailed*.04)
})

test('a close approach, a distant camera and a preset change never leave a missing or double shadow',()=>{
 const {picture,object,view,depth}=load()
 for(const mode of ['high','low','auto']){
  picture.mode=mode
  for(const z of [31,370,33,-840,0,28]){
   view(9,20,z)
   for(const hold of holds){
    const far=object(hold+'Light'),full=object(hold+'Cases'),rods=object(hold+'Locks')
    const cast=o=>o.visible&&o.castShadow&&o.layers.test(depth)
    assert.notEqual(cast(full),cast(far))
    assert.notEqual(full.visible,far.layers.isEnabled(0))
    if(hold==='Aft'&&z>27&&z<35){
     assert.ok(cast(full)&&cast(rods)&&!far.layers.isEnabled(SUN_ONLY))
    }
   }
  }
 }
})
