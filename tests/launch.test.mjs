import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readModel} from './model-load.mjs'
import {Vector3,Raycaster} from 'three/webgpu'
import {launchFrame,ladderX,sole} from '../src/pilotage.js'
import {crestAt,period} from '../src/boarding.js'
const launch=await readModel('launch',process.env.LAUNCH_DIR)
test('transfer deck under both shoes agrees with the IK solver in metres',()=>{
 const ray=new Raycaster()
 const at=launchFrame(crestAt)
 for(const s of [-1,1]){
  const x=-1.818-.084*s,z=-4.45+s*.141,y=1.625-.011*s
  ray.set(new Vector3(x,2,z),new Vector3(0,-1,0))
  const [hit]=ray.intersectObject(launch.parts.Planks)
  assert.ok(hit&&Math.abs(hit.point.y-y)<.004,'plank height '+hit?.point.y+' vs '+y)
  const p=hit.point.clone()
  p.y+=sole;p.applyQuaternion(at.q).add(at.pos)
  assert.ok(Math.abs(p.y-at.soles[s>0?0:1].y)<.004)
 }
})
test('the launch can roll alongside without intersecting the ship',()=>{
 // Take the outermost point in small bins along the port side, including
 // the chafe rail, compressible fenders, their hangers and guard rails.
 const v=new Vector3(),q=new Vector3(),bins=new Map()
 for(const name of ['Launch','Tyres','Chandlery','Planks']){
  const m=launch.parts[name],p=m.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
   if(v.x> -1.88)continue
   const id=[Math.round(v.z*6),Math.round(v.y*7)].join()
   if(!bins.has(id)||v.x<bins.get(id).x)bins.set(id,v.clone())
  }
 }
 let min=Infinity
 for(let i=0;i<1950;i++){
   const t=i/47,at=launchFrame(t,Math.max(0,t-crestAt-period*4))
   for(const p of bins.values()){
    min=Math.min(min,q.copy(p).applyQuaternion(at.q).x+at.pos.x-ladderX)
   }
 }
 assert.ok(min>0&&min<.16,'closest approach '+min+' m')
})
