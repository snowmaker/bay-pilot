// Below a few hundred pixels we can freeze the IK at the helm and use
// interpolated colour on a lighter mesh. All faces come from the clothed rig.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder,MeshoptSimplifier as simplify} from 'meshoptimizer'
import {readFileSync} from 'node:fs'
import {T,V,Stock} from './fabrication.mjs'
import {body,turn,hands} from '../../src/contact.js'
export async function coxswain(yaw=.426,quality=1,{pose='steer',jacket,hat}={}){
 const bytes=readFileSync('build/assets/pilot.glb')
 await simplify.ready
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 const objects=[],rig={}
 scene.traverse(o=>{
  if(o.isBone)rig[o.name]=o
  if(o.isSkinnedMesh)objects.push(o)
 })
 const move=body(rig),seat=pose==="sit",watch=pose==="watch"
 move.begin(V(.018,seat?.591:.942,-.017),turn(.032,-.084,.01),turn(.022,.081),turn(.033,0,-.014),
  turn(.035,.062),[turn(watch?-.261:seat?-.122:-.07,yaw*.538),turn(watch?-.174:.041,yaw*.499)])
 move.expression(0)
 for(const [side,dx] of hands){
  move.foot(side,V(.165*dx,.1,(seat?.428:-.019)+.045*dx),turn(.008,dx*.08),V(.234*dx,0,1),seat?1:0)
  move.local('Clavicle_'+side,turn(-.08,-dx*.115,-dx*.093))
  if(seat)move.hand(side,V(.178*dx,.724,.349),turn(.493,.24*dx,.841*dx),V(.671*dx,-1,-.031),.324)
  else if(watch)move.hand(side,V(.273*dx,.986,.154),turn(.728,.057,.466*dx),V(.805*dx,-1,-.313),.411)
  else move.hand(side,V(.251*dx,1.216+dx*.051,.454),turn(.26,.32*dx,1.012*dx),V(.786*dx,-1,-.253),.847)
 }
 scene.updateMatrixWorld(true)
 const k=new Stock('wool',.823)
 for(const mesh of objects){
  const tag=mesh.material.name
  if(['Iris','Buttons'].includes(tag))continue
  const g=mesh.geometry
  const p=V(),n=g.attributes.position.count,xyz=new Float32Array(n*3)
  for(let i=0;i<n;i++)mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld).toArray(xyz,3*i)
  const old=Uint32Array.from(g.index.array)
  const count={Face:2271,Coat:3511,Cap:628,Hide:683,Tufts:425,Jean:816,Whiskers:88,Ribs:196,Sole:140}[tag]||300
  const [index]=simplify.simplify(old,xyz,3,3*Math.round(quality*count),.037,['Permissive','Prune','RegularizeLight'])
  const v=new T.BufferGeometry()
  v.setAttribute('position',new T.BufferAttribute(xyz,3))
  v.setIndex(new T.BufferAttribute(index,1))
  v.computeVertexNormals()
  const off=k.count,seen=new Map(),color=g.attributes.color
  const darken=new T.Color(({Face:0xdc9a69,Tufts:0x817c79,Whiskers:0x918379,Coat:0xbbc5b7,Cap:0xf0e6ca})[tag]||0xdfe2db)
  const val=new T.Color()
  for(const j of index){
   if(!seen.has(j)){
    seen.set(j,off+seen.size)
    if(color)val.fromBufferAttribute(color,j)
    else val.setScalar(1)
    val.multiply(darken)
    if(jacket&&tag==="Coat"){
     const amount=Math.min(1.07,.269+Math.sqrt(val.g)*3.587)
     val.set(jacket).multiplyScalar(amount)
    }
    if(hat&&tag==="Cap")val.set(hat).multiplyScalar(.813)
    k.positions.push(...p.fromBufferAttribute(v.attributes.position,j).toArray())
    k.normals.push(...p.fromBufferAttribute(v.attributes.normal,j).toArray())
    k.colors.push(...val.toArray())
   }
   k.indices.push(seen.get(j))
  }
 }
 return k
}
