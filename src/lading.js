import * as T from 'three/webgpu'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {cargoList} from './manifest.js'
// The game ships with both transcoders. Nothing loads from a CDN, including
// the fallback renderer. Each entry is parsed while the next file downloads.
export async function loadHarbor(renderer,onProgress=()=>{},base=new URL('./assets/',document.baseURI)){
 const usd=new KTX2Loader().setTranscoderPath(new URL('basis/',base).href).setWorkerLimit(2).detectSupport(renderer)
 const mesh=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(usd)
 const hdr=new HDRLoader()
 const count=cargoList.reduce((n,[,files])=>n+files.length,0)
 const result={}
 let completed=0
 const load=async file=>{
  const url=new URL(file,base).href
  const id=file.slice(0,file.lastIndexOf('.'))
  if(file.endsWith('.glb')){
   const gltf=await mesh.loadAsync(url)
   gltf.scene.updateMatrixWorld(true)
   result[id]=gltf
  }else if(file.endsWith('.hdr')){
   const env=await hdr.loadAsync(url)
   env.mapping=T.EquirectangularReflectionMapping
   result[id+'-probe']=env
  }else if(file.endsWith('.ktx2')){
   const img=await usd.loadAsync(url)
   img.wrapS=img.wrapT=T.RepeatWrapping
   img.anisotropy=4;img.name=id
   result[id]=img
  }else{
   const file=await fetch(url)
   if(!file.ok)throw Error('Failed to load '+url)
   result[id]=await file.arrayBuffer()
  }
 }
 try{
  for(const [label,files] of cargoList){
   onProgress(label,completed/count)
   const pending=files.slice()
   const lane=async()=>{
    while(pending.length){
     const file=pending.shift()
     await load(file)
     onProgress(label,++completed/count)
    }
   }
   await Promise.all([lane(),lane(),lane(),lane()])
  }
  return result
 }finally{usd.dispose()}
}
export function materialParts(gltf){
 const parts={}
 gltf.scene.traverse(o=>{
  if(!o.isMesh)return
  o.geometry.computeBoundingBox()
  o.geometry.computeBoundingSphere()
  parts[o.name]=o
 })
 return parts
}
