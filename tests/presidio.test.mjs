import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {airstrip,clearPost,highDrive,onPlot,palaceSite,presidioPlots as buildings} from '../src/post-spec.js'
import {presidio} from '../src/presidio.js'
import {readModel} from './model-load.mjs'
import {presets} from '../src/cameras.js'
import {CLOSE,REFLECTED} from '../src/visibility.js'

const corners=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>onPlot(p,p.w*.5*s,p.d*.5*t))
const gap=(p,q)=>{
 let g=-Infinity
 for(const angle of [p.a,q.a,p.a+Math.PI/2,q.a+Math.PI/2]){
  const project=([x,z])=>x*Math.sin(angle)+z*Math.cos(angle)
  const a=corners(p).map(project),b=corners(q).map(project)
  g=Math.max(g,Math.min(...a)-Math.max(...b),Math.min(...b)-Math.max(...a))
 }
 return g
}
test('Crissy Field, the quarters and the elevated approach have separate footprints',()=>{
 const drive=highDrive.slice(1).map(([X,Z],i)=>{
  const [x,z]=highDrive[i]
  return {x:(x+X)*.5,z:(z+Z)*.5,a:Math.atan2(X-x,Z-z),w:Math.hypot(X-x,Z-z),d:22}
 })
 assert.ok(buildings.length>=100)
 for(const [index,p] of buildings.entries()){
  for(let j=0;j<index;j++)assert.ok(gap(buildings[j],p)>1.8,'Buildings '+j+' and '+index)
  assert.ok(drive.every(d=>gap(d,p)>1.8),'Doyle Drive over roof '+index)
  assert.ok(gap(p,airstrip)>7,'Runway conflict at '+index)
  assert.ok(clearPost(p.x,p.z),'Trees through roof '+index)
 }
 for(let i=-390;i<=390;i+=10)assert.ok(clearPost(...onPlot(airstrip,i,0)))
 for(const name of ['ways','westfield','crissy','rotunda','doyle','command','runway']){
  assert.equal(presets.filter(v=>v.name===name&&v.level===1).length,1)
 }
})
test('the baked gables cover each room and the exhibition dome reaches its measured height',async()=>{
 const {parts}=await readModel('presidio'),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0)
 for(const m of Object.values(parts))m.material.side=T.DoubleSide
 const probe=(key,x,z)=>{
  ray.set(new T.Vector3(x,120,z),down)
  return ray.intersectObject(parts[key],false)[0]?.point.y??-Infinity
 }
 for(const [i,p] of buildings.entries()){
  const area=i<14?'Marine':i<65?'Field':'Main'
  if(p.type==='hospital')continue
  for(const s of [-1,1]){
   const [x,z]=onPlot(p,s*p.w*.41,p.d*.39)
   const y=probe(area+'Roof',x,z)
   assert.ok(y>p.h+1.6,'Air under roof '+i+' side '+s)
  }
 }
 const crown=probe('PalaceBase',palaceSite.x,palaceSite.z)
 assert.ok(Math.abs(crown-3.357-162*.3048)<.12)
 for(let i=-375;i<=375;i+=25){
  const point=onPlot(airstrip,i,0)
  assert.ok(probe('FieldBase',...point)-probe('Strip',...point)>.086)
 }
})
test('reflections keep only silhouette geometry as the ship approaches the field',async()=>{
 const {figure}=await readModel('presidio'),parent=new T.Group()
 const select=presidio(parent,{presidio:{scene:figure}}, {mode:'high'},{value:1})
 select(new T.Vector3(1163,25,-1798))
 const roof=parent.getObjectByName('Presidio FieldRoof'),proxy=parent.getObjectByName('Presidio FieldVista')
 assert.ok(roof.visible&&roof.layers.isEnabled(CLOSE))
 assert.ok(proxy.visible&&proxy.layers.isEnabled(REFLECTED)&&!proxy.layers.isEnabled(0))
 select(new T.Vector3(-1418,31,-1894))
 assert.ok(!roof.visible&&proxy.visible&&proxy.layers.isEnabled(0))
 select(new T.Vector3(15578,51,-12244))
 assert.ok(!roof.visible&&!proxy.visible)
})
