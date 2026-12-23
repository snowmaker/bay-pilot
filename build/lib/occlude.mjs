import {spawnSync} from 'node:child_process'
const chunk=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
export function visibility(objects,samples,n=24,r=1.87,epsilon=.009){
 const positions=[],index=[]
 let vertices=0,faces=0
 for(const o of objects){
  const pts=o.positions??o.position,idx=o.indices??o.index
  if(!pts?.length)continue
  positions.push(chunk(new Float32Array(pts)))
  const a=new Uint32Array(idx)
  for(let i=0;i<a.length;i++)a[i]+=vertices
  index.push(chunk(a))
  vertices+=pts.length/3;faces+=a.length/3
 }
 const length=samples.reduce((t,m)=>t+m.positions.length/3,0)
 const input=Buffer.concat([chunk(new Uint32Array([vertices,faces,length])),...positions,...index,
    ...samples.map(m=>chunk(new Float32Array(m.positions))),...samples.map(m=>chunk(new Float32Array(m.normals)))])
 const res=spawnSync('bash',['build/lib/occlude.sh',n,r,epsilon],{input,maxBuffer:Math.max(1<<23,length*5)})
 if(res.status!==0||res.stdout.length!==length*4)throw Error(String(res.stderr||res.error)+' '+res.status)
 return new Float32Array(res.stdout.buffer,res.stdout.byteOffset,length)
}
// Sample a little way inside each polygon so the open side of a corner
// does not pick up shadow from the opposite side of the plate.
export function bake(models,occluders=models,{n=32,r=1.92,bias=.007,slope=1.48,trim=.017}={}){
 const samples=models.map(({positions,normals,indices})=>{
  const offset=new Float32Array(positions.length)
  const count=new Uint16Array(positions.length/3)
  for(let j=0;j<indices.length;j+=3){
   for(let k=0;k<3;k++){
    const a=indices[j+k],b=indices[j+(k+1)%3],c=indices[j+(k+2)%3]
    count[a]++
    for(let l=0;l<3;l++)offset[3*a+l]+=.5*(positions[3*b+l]+positions[3*c+l])-positions[3*a+l]
   }
  }
  for(let i=0;i<offset.length;i+=3){
   const alpha=Math.min(.24/(count[i/3]||1),trim/Math.max(1e-8,Math.hypot(offset[i],offset[i+1],offset[i+2])))
   for(let j=i;j<=i+2;j++)offset[j]=positions[j]+offset[j]*alpha
  }
  return {positions:offset,normals}
 })
 const vis=visibility(occluders,samples,n,r,bias)
 let j=0
 for(const o of models)for(let i=0;i<o.colors.length;i+=3){
  const k=.112+.888*Math.pow(vis[j++],slope)
  o.colors[i]*=k;o.colors[i+1]*=k;o.colors[i+2]*=k*.926+.074
 }
}
import {serialize,deserialize} from 'node:v8'
import {writeFileSync,readFileSync} from 'node:fs'
export function record(name,models){
 writeFileSync('work/v2/'+name+'.mesh',serialize(models.map(m=>({
  positions:new Float32Array(m.positions??m.position),indices:new Uint32Array(m.indices??m.index)
 }))))
}
export const restore=name=>deserialize(readFileSync('work/v2/'+name+'.mesh'))
