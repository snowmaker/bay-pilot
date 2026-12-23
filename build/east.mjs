// Author once in engineering units. The browser reuses the two main
// foundations and each type of approach on its own surveyed gradient.
import {Stock,sides,right,up,aft} from './spans/steel.mjs'
import {gltf,geometry} from './lib/model.mjs'
import {bake} from './lib/occlude.mjs'
import {major,minor} from './spans/piers.mjs'
import {warren,incline,beamBay} from './spans/trusses.mjs'
import {cantilever} from './spans/cantilever.mjs'
import {station,eastRoad,foundations,YB,E} from '../src/east-spec.js'
const gl=gltf()
function group(tag,make){
 const steel=new Stock(),trim=new Stock('trim'),concrete=new Stock('concrete')
 make(steel,trim,concrete)
 const all=[steel,trim,concrete].filter(v=>v.count)
 if(process.env.BAY_FAST!=='1')bake(all,all,{n:17,r:3.45,bias:.017,trim:.03,slope:1.123})
 for(const [k,n] of [[steel,''],[trim,'Trim'],[concrete,'Stone']]){
  if(!k.count)continue
  if(k===trim){
   const {position,normal,color,index}=geometry(k)
   gl.part(tag+n,{position,normal,color,index},k.name)
  }else gl.part(tag+n,k)
 }
}
group('Arm',(k,f)=>cantilever(k,f))
group('Bent',major)
group('Warren',warren)
group('Incline',(k,f)=>incline(k,f,false))
group('Special',(k,f)=>incline(k,f,true))
group('Girder',beamBay)
const connections=[...YB.slice(0,-1).map((t,j)=>({t,n:j===0?0:-5})),...E.slice(1).map((t,j)=>({t,n:j+1}))]
for(const [tag,lo,hi] of [['Foot',-5,9],['Piles',10,39]]){
 group(tag,(k,f,c)=>{
  for(const {t,n} of connections){
   if(n===2||n===3||n<lo||n>hi)continue
   const {x,z,angle:a}=station(t)
   const orient=[ [x,0,z],[Math.cos(a),0,-Math.sin(a)],up,[Math.sin(a),0,Math.cos(a)] ]
   k.place(...orient,()=>f.place(...orient,()=>c.place(...orient,()=>{
    minor(k,f,c,n,eastRoad(t))
   })))
  }
 })
}
await gl.save('east',{quantizeColor:8,quantizeNormal:8})
