import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {V} from '../src/kit.js'
import {fixedShadows} from '../src/sun-bounds.js'
import {readModel} from './model-load.mjs'

const right=V(1,0,0),up=V(0,1,0),dir=V(0,0,1)
const camera=new T.OrthographicCamera(-162,162,121.5,-121.5,.3,3750)
function fixed(batch){
 batch.matrixAutoUpdate=false
 batch.castShadow=true
 return batch
}

test('the empty interval between repeated bridge parts casts nothing until the light moves over either part',()=>{
 const bay=new T.Group()
 const batch=fixed(new T.InstancedMesh(new T.BoxGeometry(20,16,30),null,2))
 for(let i=0;i<2;i++)batch.setMatrixAt(i,new T.Matrix4().makeTranslation(i?420:-420,40,0))
 bay.add(batch)
 const filter=fixedShadows(bay)
 for(const [x,inside] of [[0,false],[410,true],[-248,true],[-245,false],[-440,true],[590,true],[597,false]]){
  filter(1,right,up,dir,V(x,42,1920),camera)
  assert.equal(batch.castShadow,inside,'light center '+x)
  assert.equal(batch.visible,true)
  assert.equal(batch.count,2)
 }
})

test('watch changes realign fixed bounds without changing a moving vessel or enabling a disabled mesh',()=>{
 const bay=new T.Group(),span=new T.Group()
 span.position.x=680
 const part=fixed(new T.Mesh(new T.BoxGeometry(18,100,10)))
 const craft=new T.Mesh(),disabled=new T.Mesh()
 craft.castShadow=true
 disabled.matrixAutoUpdate=false
 span.add(part,craft,disabled)
 bay.add(span)
 const filter=fixedShadows(bay)
 const aim=level=>filter(level,right,up,dir,V(0,30,1920),camera)
 aim(1);assert.ok(!part.castShadow)
 bay.rotation.y=Math.PI/2
 aim(2);assert.ok(part.castShadow)
 bay.position.z=2710
 aim(3);assert.ok(!part.castShadow)
 bay.position.z=-2080
 aim(4);assert.ok(!part.castShadow)
 bay.position.z=0
 aim(5);assert.ok(part.castShadow)
 assert.ok(craft.castShadow&&!disabled.castShadow)
})

test('an inclined survey and a rotated shadow camera retain shadows on a decoded West Span floor beam',async()=>{
 const {parts}=await readModel('west')
 const model=parts.Floor
 const bay=new T.Group(),road=fixed(new T.Mesh(model.geometry))
 road.matrix.copy(model.matrixWorld);bay.add(road)
 bay.rotation.set(0,-.931,.029)
 bay.position.set(3167,0,-6130)
 bay.updateMatrixWorld()
 const filter=fixedShadows(bay)
 const point=new T.Vector3(),along=new T.Vector3()
 const a=model.geometry.attributes.position
 for(let i=0;i<7;i++){
  const sun=V(Math.sin(i),.092+i*.046,Math.cos(i)).normalize()
  const side=V().crossVectors(up,sun).normalize(),above=V().crossVectors(sun,side)
  for(let j=0;j<a.count;j+=17){
   point.fromBufferAttribute(a,j).applyMatrix4(road.matrixWorld)
   along.copy(point).addScaledVector(sun,1920).addScaledVector(side,j%2?-162:162).addScaledVector(above,j%2?-121.5:121.5)
   filter(i,side,above,sun,along,camera)
   assert.ok(road.castShadow,'edge near beam '+j)
  }
  filter(i,side,above,sun,along.addScaledVector(side,2800),camera)
  assert.ok(!road.castShadow)
 }
})
