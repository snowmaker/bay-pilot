import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {readFileSync} from 'node:fs'
import {V} from '../src/kit.js'
export async function readModel(name,folder='web/assets'){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const bytes=readFileSync(new URL('../'+folder+'/'+name+'.glb',import.meta.url))
 const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 const rig={},parts={}
 scene.traverse(m=>{
  if(m.isMesh)parts[m.name]=m
  if(m.isBone)rig[m.name]=m
 })
 scene.updateMatrixWorld(true)
 return {figure:scene,rig,parts}
}
export function skinRange(mesh,pick){
 const out={min:V(Infinity,Infinity,Infinity),max:V(-Infinity,-Infinity,-Infinity)}
 const p=V()
 let count=0
 for(let i=0;i<mesh.geometry.attributes.position.count;i++){
  mesh.getVertexPosition(i,p)
  p.applyMatrix4(mesh.matrixWorld)
  if(!pick(p,i))continue
  out.min.min(p);out.max.max(p);count++
 }
 return {...out,count}
}
