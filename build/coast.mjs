import {terraceDetail} from './shore/cuts.mjs'
import {angelBanks} from '../src/angel-spec.js'
import {terrace} from '../src/rock-spec.js'
import {tideCut,quayStrip} from '../src/embarcadero-spec.js'
import {navyGround} from '../src/navy-spec.js'
// Partition by triangle centre. A common quantization volume makes both
// sides of every tile boundary decode to exactly the same world coordinates.
import {carveIsland} from './spans/cutting.mjs'
import {gltf} from './lib/model.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {apronPlan} from '../src/seventh.js'
import {edgeDistance} from '../src/chart.js'
const doc=gltf()
// The gridded survey includes the crest of a modern fill mound. Carry the
// existing level down under the period wharf on both simplification tiers.
function madeGround(x,y,z){
 // The south approach and fort have their own cut stone bed. The DEM
 // rounds its sides over the rubble and leaves a band of exposed soil in
 // front of the revetment, particularly at the corner by the arch.
 if(x>900&&x<1084&&z> -122&&z<127)return Math.min(y,-3.324)
 // The 3DEP flight records today's piers as solid fill. Bury that
 // outline under the 1968 timber aprons on both terrain simplifications.
 if(x>1330&&x<4650&&z> -8094&&z< -5230){
  if(edgeDistance(tideCut,x,z)>-9.861)return Math.min(y,-4.817)
  if(edgeDistance(quayStrip,x,z)>-7.3)return Math.min(y,3.39)
 }
 if(x>1390&&x<3810&&z> -14990&&z< -11580){
  if(edgeDistance(apronPlan,x,z)>-104||x>2820&&x<3440&&z< -12990)
   return Math.min(y,4.264)
 }
 return navyGround(x,terrace(x,angelBanks(x,y,z),z),z)
}
function assemble(id,prefix,w){
 let data=new Float32Array(readFileSync('work/v2/'+id+'.vtx').buffer)
 let tri=new Uint32Array(readFileSync('work/v2/'+id+'.idx').buffer)
 ;[data,tri]=carveIsland(data,tri)
 ;[data,tri]=terraceDetail(data,tri,id==='reduced')
 // Crissy Field and the lawn in front of the former rescue station are a
 // shallow sand spit. At low elevations the general shore classifier makes
 // the entire site look like chert. Paint the blend on the shared survey
 // vertices so the wet margin follows the cut, including on reduced detail.
 const sat=t=>Math.min(1,Math.max(0,t))
 for(let i=0;i<data.length;i+=11){
  const x=data[i],y=data[i+1],z=data[i+2]
  if(x<1360||x>2070||y>8||z> -562||z< -2360)continue
  const w=sat((x-1360)/146)*sat((-562-z)/131)*sat((z+2360)/198)*sat((2070-x)/90)*sat((8-y)/3)
  const lawn=sat((y-1.462)*1.147)
  const paint=(idx,v)=>data[i+idx]+=(v-data[i+idx])*w
  paint(7,.052)
  paint(8,.041+.51*lawn)
  paint(9,.592*(1-lawn))
 }
 const batches=new Map()
 for(let i=0;i<tri.length;i+=3){
  const a=tri[i],b=tri[i+1],c=tri[i+2]
  const centroid=k=>(data[a*11+k]+data[b*11+k]+data[c*11+k])/3
  const tile=k=>Math.floor((centroid(k)+w*.5)/w)+9
  const key=tile(0)+'_'+tile(2)
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(a,b,c)
 }
 for(const [key,faces] of batches){
  const indices=new Map(),position=[],normal=[],color=[],uv=[],index=[]
  for(const f of faces){
   if(!indices.has(f)){
    const j=f*11
    indices.set(f,position.length/3)
    position.push(data[j],madeGround(data[j],data[j+1],data[j+2]),data[j+2])
    normal.push(data[j+3],data[j+4],data[j+5])
    color.push(data[j+6],data[j+7],data[j+8])
    uv.push(data[j+9],data[j+10])
   }
   index.push(indices.get(f))
  }
  doc.part(prefix+key,{position,normal,color,uv,index},'land')
 }
}
assemble('relief','Bay',4992)
assemble('reduced','Horizon',12000)
await doc.save('bay',{quantizationVolume:'scene',quantizeNormal:9,quantizeTexcoord:11,quantizeColor:8})
