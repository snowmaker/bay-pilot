import {test} from 'node:test'
import assert from 'node:assert/strict'
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder} from 'meshoptimizer'
import {readFileSync,readdirSync} from 'node:fs'
import {cargoList} from '../src/manifest.js'

test('every door has a distinct stencil, and the simplified stow matches the cases',async()=>{
 await MeshoptDecoder.ready
 const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
 const doc=await io.read('web/assets/load.glb')
 const look=name=>doc.getRoot().listMeshes().find(m=>m.getName()===name).listPrimitives()[0]
 const count=new Map()
 for(const name of ['Fore','Mid','Aft']){
  const plate=look(name+'Serial'),uv=plate.getAttribute('TEXCOORD_0')
  for(let i=0;i<uv.getCount();i++){
   const [u,v]=uv.getElement(i,[])
   const col=Math.floor(u*8),row=Math.floor(v*40)
   assert.ok(col>=0&&col<8&&row>=0&&row<40)
   const tag=row*8+col
   count.set(tag,(count.get(tag)||0)+1)
  }
  const flat=look(name+'Light').getIndices().getCount(),fine=look(name+'Cases').getIndices().getCount()
  assert.equal(flat,5*plate.getIndices().getCount())
  assert.ok(fine>flat*10)
 }
 assert.equal(count.size,302)
 for(const [k,n] of count)assert.equal(n,4,'Duplicate serial '+k)
})
test('the game contains a single fictional shipping line',()=>{
 const body=readdirSync('src').filter(f=>/\.(html|js)$/.test(f)).map(f=>readFileSync('src/'+f,'utf8')).join('\n')
 assert.doesNotMatch(body,/\b(MATSON|BAY LINE|SEA[- ]?LAND)\b/i)
 const marks=readFileSync('build/boxes.py','utf8')
 assert.ok(marks.includes('LARK LINES'))
 assert.ok(cargoList.flatMap(([,files])=>files).includes('load.glb'))
})
