import {writeFileSync} from 'node:fs'
import {gltf,geometry} from './lib/model.mjs'
import {district} from './city/district.mjs'
import {bake} from './lib/occlude.mjs'
const g=gltf()
const {layers,tally,inventory}=district()
console.log(tally,inventory)
const caps=[]
for(const {w,s} of Object.values(layers))for(const {indices,positions} of [w,s]){
 for(let i=0;i<indices.length;i+=3){
  const y=positions[3*indices[i]+1]
  if(y<2||positions[3*indices[i+1]+1]!==y||positions[3*indices[i+2]+1]!==y)continue
  for(const j of [indices[i],indices[i+1],indices[i+2]])caps.push(positions[j*3],y,positions[j*3+2])
 }
}
writeFileSync('work/v2/rooflines.bin',new Float32Array(caps))
const suffix={s:'Stone',w:'Bays',t:'Trim',v:'Vista'}
if(!process.env.BAY_FAST){
 const {Montgomery:m,Market:c,Hills:h}=layers
 const list=[m.w,m.s,m.t,c.w,c.t,h.w,h.t]
 const colors=list.map(f=>f.colors.slice())
 bake(list,[m.w,m.s,c.w,h.w],{n:28,r:29.374,trim:.266,bias:.152,slope:1.289})
 for(const [i,f] of list.entries()){
  for(let j=0;j<f.colors.length;j++)f.colors[j]=colors[i][j]*.573+f.colors[j]*.427
 }
}
for(const [name,layer] of Object.entries(layers))for(const [category,mesh] of Object.entries(layer)){
 if(!mesh.count)continue
 const geo=geometry(mesh)
 if(category!=='w')delete geo.uv
 // Omit the basement caps on the distant level. The water pass only
 // samples the upper hemisphere, and every base is below its own grade.
 if(category==='v')geo.index=geo.index.filter(i=>geo.normal[3*i+1]>-.999)
 
 g.part(name+suffix[category],geo,mesh.name)
 console.log(name+suffix[category],geo.index.length/3)
}
await g.save('skyline',{quantizeNormal:8,quantizeColor:8})
