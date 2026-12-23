import {billets,streets} from '../src/campus.js'
import assert from 'node:assert/strict'
import test from 'node:test'
function values(b){
 const {a,w,d}=b,c=Math.cos(a),s=Math.sin(a)
 b.axes=[[c,-s],[s,c]]
 b.dim=[w/2,d/2]
}
function overlap(p,q){
 let depth=Infinity
 for(const [u,v] of [...p.axes,...q.axes]){
  const extent=b=>b.axes.reduce((n,[x,z],i)=>n+Math.abs(x*u+z*v)*b.dim[i],0)
  depth=Math.min(depth,extent(p)+extent(q)-Math.abs((p.x-q.x)*u+(p.z-q.z)*v))
 }
 return depth
}
test('the 1968 naval campus keeps its streets clear, with shared walls only at wing joints',()=>{
 const plan=billets.map(o=>({...o}))
 for(const p of plan)values(p)
 const paths=[]
for(const [w,line] of streets)for(let j=1;j<line.length;j++){
 const [x,z]=line[j-1],[a,b]=line[j],d=Math.hypot(x-a,z-b)
 const m={x:(x+a)/2,z:(z+b)/2,w,d,a:Math.atan2(a-x,b-z)}
 values(m)
 paths.push(m)
}

 for(const [i,wing] of plan.entries()){
  for(const other of plan.slice(i+1)){
   const d=overlap(wing,other)
   // The lateral wings join the common hall. Up to one wall bay is intentional.
   assert.ok(d<=1.51,JSON.stringify({wing,other,d}))
  }
  for(const road of paths)assert.ok(overlap(road,wing)<=0,JSON.stringify({wing,road}))
 }
})
