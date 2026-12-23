import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pioneer,ferry,crown,transamerica,anchors,chinatownAngle,districtEdge,marketZ} from '../src/city-spec.js'
import {shore,edgeDistance} from '../src/chart.js'
import {presets} from '../src/cameras.js'
function dims([name,x,z,w,d,h,kind,,,angle=chinatownAngle]){
 const c=Math.cos(angle),s=Math.sin(angle)
 return {name,x,z,w,d,h,kind,axes:[[c,-s],[s,c]]}
}
const towers=anchors.map(dims)
test('Around 1970 the bank is the tallest, the unfinished tower is set back and the waterfront is clear',()=>{
 assert.equal(towers.length,new Set(towers.map(t=>t.name)).size)
 assert.ok(towers.filter(t=>t.h>200).length===1)
 const office=towers.find(t=>t.kind==='bank'),build=towers.find(t=>t.kind==='rising')
 assert.deepEqual([office.x,office.z],crown)
 assert.ok(Math.abs(office.h/.3048-779)<.5)
 assert.deepEqual([build.x,build.z],transamerica)
 assert.ok(build.h>80&&build.h<166&&Math.abs(build.w/.3048-174)<1)
 assert.ok(office.z>ferry[1]&&pioneer[0]<ferry[0])
 assert.ok(districtEdge(ferry[0])<marketZ(ferry[0])+111)
 for(const A of towers)assert.ok(edgeDistance(shore.city,A.x,A.z)>75,A.name)
})
test('Surveyed office footprints do not overlap the neighbouring tower',()=>{
 for(const [i,A] of towers.entries())for(const B of towers.slice(i+1)){
  const gap=Math.max(...[...A.axes,...B.axes].map(([u,v])=>{
    const reach=P=>.5*(P.w*Math.abs(u*P.axes[0][0]+v*P.axes[0][1])+P.d*Math.abs(u*P.axes[1][0]+v*P.axes[1][1]))
    return Math.abs((B.x-A.x)*u+(B.z-A.z)*v)-reach(A)-reach(B)
  }))
  assert.ok(gap>1,A.name+' and '+B.name+' overlap')
 }
})
test('All four city districts have window elevations and independent reflection meshes',()=>{
 const bytes=readFileSync(new URL('../web/assets/skyline.glb',import.meta.url))
 const gl=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
 const data=new Map(gl.meshes.map(m=>[m.name,m.primitives[0]]))
 for(const side of ['Montgomery','Market','Hills','Back']){
  const front=data.get(side+'Bays'),far=data.get(side+'Vista')
  assert.ok(front&&far)
  assert.ok(front.attributes.TEXCOORD_0!==undefined)
  assert.ok(far.attributes.TEXCOORD_0===undefined)
  assert.ok(gl.accessors[far.indices].count<gl.accessors[front.indices].count+gl.accessors[data.get(side+'Stone').indices].count)
 }
 for(const name of ['market','carnelian','derrick','telegraphhill']){
  assert.equal(presets.filter(view=>view.name===name).length,1)
  const c=presets.find(cam=>cam.name===name)
  assert.ok(c&&c.level===1&&c.pos[1]>0)
 }
})
