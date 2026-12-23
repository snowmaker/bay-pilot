import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {bounds,culler} from '../src/phone/culling.js'
import {unpack,extra} from '../src/phone/models.js'
import {lens,stationArea} from '../src/phone/view.js'
import {newWatch,sail,orderSpeed} from '../src/phone/passage.js'
import {flags} from '../src/fleet.js'
import {point} from '../src/sim.js'

const meshes=unpack(readFileSync(new URL('../src/phone/data/harbor.gz',import.meta.url)))
const gate=extra.gate()

test('Coastal tiles index every drawable triangle once and stay below the mobile index limit',()=>{
 for(const [name,mesh] of Object.entries({...meshes,gate})){
  const groups=bounds(mesh,name)
  assert.equal(groups.at(-1).end,mesh.i.length,name)
  assert.ok(mesh.v.length/11<65536)
  let begin=0
  for(const {box,end} of groups){
   assert.ok(end>begin&&end%3===0&&!box.isEmpty(),name)
   assert.ok(Number.isFinite(box.min.x+box.max.z),name)
   begin=end
  }
 }
})

test('Tall, wide and reflected cameras retain every visible bridge vertex and skip the span astern',()=>{
 const view=lens(),clip=new Matrix4(),mirror=new Matrix4().makeScale(1,-1,1),identity=new Matrix4()
 const p=newWatch(),groups=bounds(gate,'gate'),cull=culler()
 const v=new Vector3()
 let skipped=0,visible=0
 for(const [w,h] of [[375,667],[412,839],[734,343]]){
  for(const mode of ['bridge','chase'])for(const z of [1570,604,140,0,-80,-800])for(const flip of [false,true]){
   view.set({...p.s,x:0,z,yaw:0},mode,w,h,2)
   clip.copy(view.vp)
   if(flip)clip.multiply(mirror)
   const active=new Uint8Array(gate.i.length)
   cull(clip,identity,groups,(first,count)=>{
    assert.equal((first+count)%3,0)
    assert.ok(first>=0&&first+count<=active.length)
    active.fill(1,first,first+count)
   })
   let inside=0
   for(let k=0;k<gate.i.length;k++){
    v.fromArray(gate.v,gate.i[k]*11).applyMatrix4(clip)
    if(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<=1){
     inside++
     assert.ok(active[k],'Lost a visible bridge vertex at '+[w,h,mode,z,flip,k])
    }
   }
   if(z===-800)assert.equal(active.indexOf(1),-1)
   visible+=inside
   if(inside&&active.includes(0))skipped++
  }
 }
 assert.ok(visible>100000&&skipped>=10,'Exercise partial bounds across both projections')
})

test('The engine never masks a station mark or the moving ship, even with a short toolbar viewport',()=>{
 const camera=lens()
 for(const [w,h,top,home] of [[734,343,0,21],[734,309,0,21],[863,360,0,15],[393,659,59,34],[393,625,59,34],[375,667,20,0],[412,839,26,18]]){
  const p=newWatch(3),s=p.s
  camera.station=stationArea(w,h,top,home)
  while(s.status==='playing'){
   if(p.age>1.7)orderSpeed(p,s.u>1.69?0:1)
   sail(p,.3)
   for(const mode of ['bridge','chase']){
    const targets=flags.map(([x,z])=>[x,.5,z])
    for(const d of [-109,109]){
     const q=point(s,d)
     targets.push([q.x,9,q.z])
    }
    camera.set(s,mode,w,h,p.age)
    const [a,b]=camera.station
    for(const target of targets){
     const [x,y]=camera.project(...target,w,h)
     assert.ok(x>=6&&x<=w-6&&y>=a*h-.01&&y<=b*h+.01,[w,h,mode,x,y])
    }
   }
  }
  assert.equal(s.status,'won')
 }
})
