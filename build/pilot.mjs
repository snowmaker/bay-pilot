// Skin remains standard glTF data. Meshopt also folds the per-part
// quantization transform into each skin's inverse bind matrices.
import {Document,NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {weld,meshopt,prune} from '@gltf-transform/functions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
const key=process.argv[2]||'pilot'
const f='work/v2/human/'+key
const data=JSON.parse(readFileSync(f+'.json','utf8')),bin=readFileSync(f+'.bin')
const doc=new Document()
const buf=doc.createBuffer(),root=doc.createScene('Watch')
doc.getRoot().setDefaultScene(root)
const attr=(type,array)=>doc.createAccessor().setType(type).setBuffer(buf).setArray(array)
const items=Object.entries(data.bones)
const nodes=Object.fromEntries(items.map(([name])=>[name,doc.createNode(name)]))
const skin=doc.createSkin('Pilot').setSkeleton(nodes.Pelvis)
const inverse=[]
for(const [name,{p,parent}] of items){
 const q=data.bones[parent]?.p||[0,0,0]
 const joint=nodes[name].setTranslation(p.map((a,i)=>a-q[i]))
 ;(nodes[parent]||root).addChild(joint)
 skin.addJoint(joint)
 const [x,y,z]=p
 inverse.push(1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1)
}
skin.setInverseBindMatrices(attr('MAT4',new Float32Array(inverse)))
let total=0
for(const {tag,count,triangles,offset} of data.parts){
 let cursor=offset+bin.byteOffset
 function read(type,len){
  const a=new type(bin.buffer,cursor,len)
  cursor+=a.byteLength
  return a.slice()
 }
 const prim=doc.createPrimitive().setMaterial(doc.createMaterial(tag).setMetallicFactor(0).setRoughnessFactor(.71))
 for(const [id,n] of [['POSITION',3],['NORMAL',3],['TEXCOORD_0',2],['COLOR_0',3],['JOINTS_0',4],['WEIGHTS_0',4]]){
  prim.setAttribute(id,attr('VEC'+n,read(id==='JOINTS_0'?Uint8Array:Float32Array,n*count)))
 }
 const tri=read(Uint32Array,triangles*3)
 prim.setIndices(attr('SCALAR',count<65536?new Uint16Array(tri):tri))
 root.addChild(doc.createNode(tag).setSkin(skin).setMesh(doc.createMesh(tag).addPrimitive(prim)))
 total+=triangles
}
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
await MeshoptEncoder.ready
await doc.transform(weld(),prune({keepAttributes:true}),meshopt({encoder:MeshoptEncoder,level:'medium',
 quantizePosition:16,quantizeTexcoord:14,quantizeColor:9,quantizeNormal:10,quantizeWeight:8}))
const bytes=await io.writeBinary(doc)
writeFileSync(f+'.glb',bytes)
renameSync(f+'.glb','build/assets/'+key+'.glb')
console.log(key,total,'triangles',items.length,'bones',bytes.length,'bytes')
