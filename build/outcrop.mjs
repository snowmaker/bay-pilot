import {MeshoptSimplifier} from 'meshoptimizer'
import {gltf} from './lib/model.mjs'
import {readFileSync} from 'node:fs'
const doc=gltf()
await MeshoptSimplifier.ready
for(let i=0;i<4;i++){
 const stem='work/v2/cliff'+i
 const data=new Float32Array(Uint8Array.from(readFileSync(stem+'.vtx')).buffer),ix=readFileSync(stem+'.idx')
 const index=new Uint32Array(ix.buffer,ix.byteOffset,ix.byteLength/4)
 const position=[],normal=[],color=[]
 for(let k=0;k<data.length;k+=9){
  const x=data[k],y=data[k+1],z=data[k+2]
  // A survey strip ends on a straight cut. Curl its high and lateral
  // limits back into the slope and add enough relief to break repetition.
  const edge=i>1?Math.max(Math.abs(x)*2,(y+.51))**6:0
  const height=y-Math.abs(x)**3*edge*1.63+Math.sin(z*9+x*17)*.042
  position.push(x,height,z-edge*.339)
  normal.push(data[k+3],data[k+4],data[k+5])
  color.push(data[k+6],data[k+7],data[k+8])
 }
 doc.part('Rock'+i,{position,normal,color,index},'basalt')
 // Retain the same uneven silhouette across scales. Error here is a
 // fraction of the size of an outcrop, before its placement on a bluff.
 const points=Float32Array.from(position)
 for(const [name,ratio,maxError] of [['Shore',.329,.026],['Ridge',.086,.062]]){
  const target=3*Math.max(38,Math.round(index.length*ratio/3))
  const [indices,error]=MeshoptSimplifier.simplify(index,points,3,target,maxError,['RegularizeLight'])
  const ids=new Map(),small={position:[],normal:[],color:[],index:[]}
  for(const orig of indices){
   if(!ids.has(orig)){
    const j=3*orig
    ids.set(orig,ids.size)
    small.position.push(...position.slice(j,j+3))
    small.normal.push(...normal.slice(j,j+3))
    small.color.push(...color.slice(j,j+3))
   }
   small.index.push(ids.get(orig))
  }
  doc.part(name+i,small,'basalt')
  console.log(name+i,index.length/3,'to',indices.length/3,'triangles. Maximum error',error.toFixed(4))
 }
}
await doc.save('outcrops')
