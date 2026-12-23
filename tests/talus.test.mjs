import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import * as T from 'three/webgpu'
import {shoreStones,ridgeBrush} from '../src/talus.js'
import {readModel} from './model-load.mjs'

const {parts}=await readModel('outcrops')
const file=name=>new Uint8Array(readFileSync(new URL('../web/assets/'+name+'.bin',import.meta.url)))
const heights=file('heights'),source=new Float32Array(file('scree').buffer)
function floor(_,x,z){
 const a=(x+6208)/16,b=(z+17856)/16
 const i=Math.floor(a),j=Math.floor(b),k=i+j*901,fx=a-i,fz=b-j
 const height=q=>heights[q]**2/144-4
 return (1-fz)*((1-fx)*height(k)+fx*height(k+1))+fz*((1-fx)*height(k+901)+fx*height(k+902))
}
const records=shoreStones(source,floor)
test('shore placement is stable and does not rescale the source twice on replay',()=>{
 assert.equal(records.length,723*11)
 assert.deepEqual(records,shoreStones(source,floor))
 assert.deepEqual(source,new Float32Array(file('scree').buffer))
})
test('the scan touches the ground and the top of each apron stays below the bank',()=>{
 const v=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler()
 for(let i=0;i<records.length;i+=11){
  const [kind,x,y,z,w,h,d,pitch,azimuth,roll]=records.subarray(i,i+11)
  const rock=parts['Rock'+kind]
  const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),
   q.setFromEuler(e.set(pitch,azimuth,roll,'YXZ')),new T.Vector3(w,h,d)).multiply(rock.matrixWorld)
  let top=-Infinity,base=Infinity,clearance=Infinity
  const p=rock.geometry.attributes.position
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(matrix)
   top=Math.max(top,v.y)
   base=Math.min(base,v.y)
   clearance=Math.min(clearance,v.y-floor(1,v.x,v.z))
  }
  const error='rock '+i/11+' near '+Math.round(x)+', '+Math.round(z)
  assert.ok(clearance<-.52,error+' floating over ground')
  if(kind===1||kind===0&&source[i+2]===1){
   assert.ok(base<-.9,error+' above the wave trough')
   assert.ok(top<(z< -4000?4.6:5.4),error+' too tall for a loose block')
  }
  if(z< -4000)assert.ok(top<10.5,error+' hides the sea wall')
  if(kind===2)assert.ok(top<19,error+' tall rib at the Gate')
 }
})
test('the short shrubs sit below the crests and above the tide line',()=>{
 const stand=ridgeBrush(floor)
 assert.ok(stand.herb)
 assert.ok(stand.pos.length/3>1800&&stand.pos.length/3<3300)
 assert.deepEqual(ridgeBrush(floor),stand)
 for(let i=0;i<stand.pos.length/3;i++){
  const [x,y,z]=stand.pos.slice(3*i,3*i+3),h=stand.data[i*4+1],top=floor(1,x,z)
  assert.ok(top>=15&&y<top&&y+h>top&&h<7)
 }
})
test('the game, shade and independent DEM samples agree across the Gate and the islands',async()=>{
 const {sampleGround}=await import('../src/relief.js')
 for(let i=0;i<records.length;i+=11){
  const x=records[i+1],z=records[i+3]
  assert.equal(sampleGround(heights,x,z),floor(1,x,z))
 }
 assert.equal(sampleGround(heights,-10000,150),-4)
})
