import assert from 'node:assert/strict'
import test from 'node:test'
import {DoubleSide,Raycaster,Vector3} from 'three/webgpu'
import {airhead,hangars,hangarWidth,hangarLength,hangarCrown,roadLevel as Y,islandPt,quayPt,seawall,navyGround} from '../src/navy-spec.js'
import {presets} from '../src/cameras.js'
import {readModel} from './model-load.mjs'

test('the 1968 cross streets, hangars and terminal share a horizontal datum',()=>{
 const near=(a,b,epsilon=1e-5)=>assert.ok(Math.abs(a-b)<epsilon,a+' compared to '+b)
 for(const [x,z] of [...seawall,...hangars,airhead]){
  const p=quayPt(x,z),v=islandPt(p.x,p.z)
  near(v.x,x);near(v.z,z)
  if(x<=1400)assert.ok(navyGround(p.x,60,p.z)<Y-.28)
 }
 near(hangarLength/.3048,335)
 near(hangarWidth/.3048,225)
 near(hangarCrown/.3048,80)
})
test('both barrel vaults rise to 80 ft and the tower clears the clerestory',async()=>{
 const {parts}=await readModel('navy')
 const ray=new Raycaster(),down=new Vector3(0,-1,0)
 for(const part of Object.values(parts))part.material.side=DoubleSide
 function y(name,x,z){
  ray.set(new Vector3(x,99,z),down)
  const hit=ray.intersectObject(parts[name],false)[0]
  return hit?hit.point.y-Y:undefined
 }
 for(const [x,z] of hangars){
  const crown=y('ExhibitionStone',x,z),eave=y('ExhibitionStone',x+31,z+3)
  assert.ok(Math.abs(crown-hangarCrown)<.027,JSON.stringify({x,z,crown}))
  assert.ok(eave>16&&eave<19)
 }
 const [x,z]=airhead,top=y('TerminalStone',x,z-51.42)
 assert.ok(top>22.83)
 assert.ok(y('TerminalStone',x,z-42)<top-4)
 assert.ok(!Number.isFinite(y('TerminalStone',x,z-12)))
 for(let j=0;j<21;j++){
  const x=-30+67*j
  for(let z=195;z<=930;z+=161){
   const h=y('ParadeStone',x,z)
   if(x>z+1091){assert.equal(h,undefined);continue}
   assert.ok(h>=-.32&&h<.12,JSON.stringify({x,z,h}))
  }
 }
})
test('a camera name identifies a single shot across all five voyages',()=>{
 assert.equal(new Set(presets.map(p=>p.name)).size,presets.length)
})
test('quantization does not lift the old elevation survey through the naval apron',async()=>{
 const {parts}=await readModel('bay')
 const ray=new Raycaster(),down=new Vector3(0,-1,0)
 for(const prefix of ['Horizon','Bay']){
  const tiles=Object.values(parts).filter(o=>o.name.startsWith(prefix))
  for(const tile of tiles)tile.material.side=DoubleSide
  for(let i=0;i<12;i++)for(let j=0;j<8;j++){
   const {x,z}=quayPt(i*90.777,79+j*116.263)
   ray.set(new Vector3(x,250,z),down)
   const h=ray.intersectObjects(tiles,false)[0]?.point.y
   assert.ok(h<Y-.34,prefix+' '+[x,z,h])
  }
 }
})
