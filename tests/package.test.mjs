import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {cargoList} from '../src/manifest.js'
test('V2 asset folder, one entry point, no external dependencies',()=>{
 const dir=new URL('../web/',import.meta.url)
 assert.deepEqual(readdirSync(dir).sort(),['assets','index.html'])
 const files=readdirSync(dir,{recursive:true}).filter(p=>statSync(new URL(p,dir)).isFile())
 assert.ok(files.reduce((n,f)=>n+statSync(new URL(f,dir)).size,0)<=150e6)
 const expected=['index.html','assets/basis/basis_transcoder.js','assets/basis/basis_transcoder.wasm',
  ...cargoList.flatMap(([,items])=>items.map(f=>'assets/'+f))]
 assert.deepEqual(files.sort(),expected.sort())
 const text=readFileSync(new URL('index.html',dir),'utf8')
 assert.ok(text.includes('<script>const CRANE_GAME_URL = "https://cargocraneoperator.com";</script>'))
 assert.ok(!text.includes('/*BUNDLE*/'))
 assert.ok(text.endsWith('</html>\n')||text.endsWith('</html>'))
 const head=text.slice(0,text.lastIndexOf('<script>'))
 assert.equal((head.match(/<(script|img|iframe|video|audio)\b[^>]+\bsrc=/ig)||[]).length,0)
 assert.ok(!/<link\b[^>]+href="(?!data:)/i.test(head))
 assert.ok(!/@import\s|url\(\s*["']?(?:https?:|\/\/)/i.test(head))
 assert.ok(text.includes('Three.js')||text.includes('three.js authors'))
 assert.ok(text.includes('Arseny Kapoulkine')&&text.includes('Apache License'))
 assert.ok(!/\b(?:MATSON|BAY LINE)\b/i.test(text),'One house flag on the passage')
})
test('Models use Meshopt, material textures contain valid mip chains',()=>{
 let meshes=0,images=0
 for(const [,files] of cargoList)for(const f of files){
  const data=readFileSync(new URL('../web/assets/'+f,import.meta.url))
  if(f.endsWith('.glb')){
   assert.equal(data.toString('ascii',0,4),'glTF')
   assert.equal(data.readUInt32LE(8),data.length)
   const spec=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
   assert.ok(spec.extensionsRequired.includes('EXT_meshopt_compression'),f)
   for(const buffer of spec.buffers)assert.equal(buffer.uri,undefined)
   meshes++
  }else if(f.endsWith('.ktx2')){
   assert.equal(data.toString('hex',0,12),'ab4b5458203230bb0d0a1a0a')
   assert.ok(data.readUInt32LE(40)>1,f)
   images++
  }
 }
 assert.ok(meshes>=1&&images>=3)
})
