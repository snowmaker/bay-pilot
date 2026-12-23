// Metres, right-handed, +Y up. Export one shared mesh per repeated part.
// Every map gets texel coordinates before packing. Per-mesh 16-bit position
// quantization keeps local rivet lines precise even in a 2 km structure.
import {Document, NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {weld,meshopt,prune} from '@gltf-transform/functions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import {mkdirSync,writeFileSync,renameSync} from 'node:fs'
import {Kit,panel,V,rgb} from '../../src/kit.js'
import * as T from 'three/webgpu'
export {V,rgb,T}
export const sides=[-1,1]
export function project(p,n){
 const [x,y,z]=p,[a,b,c]=n.map(Math.abs)
 if(b>=a&&b>=c)return [x,z]
 if(c>=a)return [x,-y]
 return [-z,-y]
}
export class Form extends Kit{
 constructor(name='steel',tile=4.2672){
  super()
  this.tex=[];this.name=name;this.tile=tile
 }
 get count(){return this.positions.length/3}
 planar(size=this.tile,shiftU=0,shiftV=0,projector=project){
  for(let i=this.tex.length/2;i<this.count;i++){
   const [u,v]=projector(this.positions.slice(3*i,3*i+3),this.normals.slice(3*i,3*i+3),i)
   this.tex.push(u/size+shiftU,v/size+shiftV)
  }
  return this
 }
 face(c,p,flip=false,ao=undefined,st=null){
  if(st)this.planar()
  panel(this,c,p,flip,ao)
  if(st)for(const uv of st)this.tex.push(...uv)
  return this
 }
 // Box-section steel between two arbitrary points. d selects the spanning
 // axis perpendicular to the member, e.g. the web normal on a truss face.
 beam(c,p,q,w,d=w,axis=[0,0,1],flange=0){
  const a=V(...p),b=V(...q),l=a.distanceTo(b)
  if(l<.001)return this
  const up=b.clone().sub(a).normalize()
  let u=up.clone().cross(V(...axis))
  if(u.lengthSq()<.001)u=up.clone().cross(V(1,0,0))
  u.normalize()
  const v=u.clone().cross(up),mid=a.clone().lerp(b,.5)
  const rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(u,up,v))
  const plate=(pos,x,z,paint)=>this.add(unit,paint,pos,V(x,l,z),rot)
  if(!flange)plate(mid,w,d,c)
  else{
    plate(mid,w-flange*1.9,flange*1.24,new T.Color(c).multiplyScalar(.76))
    for(const s of sides)plate(mid.clone().addScaledVector(u,(w-flange)*s*.5),flange,d,c)
  }
  return this
 }
 // Cylinder about Y with independent top and bottom radii.
 cone(c,x,y,z,r1,r2,h,n=12,open=false){
   return this.add(new T.CylinderGeometry(r2,r1,h,n,1,open),c,V(x,y,z),V(1,1,1),new T.Quaternion())
 }
 // Extruded plan, returned to the same coordinates at top and bottom.
 prism(c,plan,lo,hi,ao=null,openTop=false){
   const path=plan.map(v=>new T.Vector2(...v))
   const flip=T.ShapeUtils.isClockWise(path)
   const list=T.ShapeUtils.triangulateShape(path,[])
   const point=(v,y)=>[v.x,y,v.y]
   for(const t of list){
    if(!openTop)this.face(c,t.map(j=>point(path[j],hi)),true)
    this.face(c,t.map(j=>point(path[j],lo)))
   }
   for(let j=0;j<path.length;j++){
    const a=path[j],b=path[(j+1)%path.length]
    this.face(c,[point(a,lo),point(a,hi),point(b,hi),point(b,lo)],flip,typeof ao==='function'?ao(j):ao)
   }
   return this
 }
}
const unit=new T.BoxGeometry()
export function geometry(kit){
 kit.planar?.()
 return {position:kit.positions,normal:kit.normals,color:kit.colors,uv:kit.tex,index:kit.indices}
}
export function gltf(){
 const doc=new Document()
 const root=doc.createScene('Bay'),buf=doc.createBuffer(),materials={},names=new Set()
 doc.getRoot().setDefaultScene(root)
 let tris=0
 const attr=(type,values)=>doc.createAccessor().setBuffer(buf).setType(type).setArray(values)
 function part(name,form,material=form.name){
  if(names.has(name))throw Error('Duplicate mesh '+name)
  names.add(name)
  const {position,normal,color,index,uv,extra}=form.positions?geometry(form):form
  if(!index?.length)throw Error('Missing indices for '+name)
  const mat=materials[material]??=doc.createMaterial(material).setMetallicFactor(0).setRoughnessFactor(.72)
  const prim=doc.createPrimitive().setMaterial(mat)
  for(const [label,n,src] of [['POSITION',3,position],['NORMAL',3,normal],['TEXCOORD_0',2,uv],['COLOR_0',3,color],...(extra||[])]){
    if(!src)continue
    if(src.length/n!==position.length/3)throw Error(label+' mismatch '+name+' '+src.length/n+' '+position.length/3)
    const a=new Float32Array(src)
    for(let j=0;j<a.length;j++)if(!Number.isFinite(a[j]))throw Error('invalid '+name+' '+label+' '+j)
    prim.setAttribute(label,attr('VEC'+n,a))
  }
  prim.setIndices(attr('SCALAR',new (position.length/3>=65535?Uint32Array:Uint16Array)(index)))
  const mesh=doc.createMesh(name).addPrimitive(prim)
  root.addChild(doc.createNode(name).setMesh(mesh))
  tris+=index.length/3
  return mesh
 }
 return {doc,part,async save(id,opts={}){
   const dir='build/assets/'
   mkdirSync(dir,{recursive:true})
   await MeshoptEncoder.ready
   const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
   if(process.env.BAY_PROOF)writeFileSync('work/v2/'+id+'.glb',await io.writeBinary(doc))
   await doc.transform(weld(),prune({keepAttributes:true}),meshopt({
     encoder:MeshoptEncoder,level:'medium',quantizePosition:16,quantizeTexcoord:16,quantizeNormal:10,quantizeColor:12,...opts
   }))
   const bytes=await io.writeBinary(doc)
   writeFileSync('work/'+id+'.glb',bytes)
   renameSync('work/'+id+'.glb',dir+id+'.glb')
   console.log(id,names.size+' meshes, '+Math.round(tris/1000)+'k tris, '+(bytes.length/1e6).toFixed(3)+' MB')
 }}
}
