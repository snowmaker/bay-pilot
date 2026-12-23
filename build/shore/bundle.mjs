// Group houses by material within a district. Join joinery into a fine
// detail mesh independently culled from the roofs and larger facades.
import {Stock} from '../lib/fabrication.mjs'
import {geometry} from '../lib/model.mjs'
import {bake} from '../lib/occlude.mjs'
export function architecture(gl,tag,make,radius=3.285,weight=1){
 const o={k:new Stock(),s:new Stock('wood',2.437),r:new Stock('roof'),c:new Stock('concrete'),f:new Stock('trim')}
 make(o)
 const all=Object.values(o).filter(m=>m.count>0)
 if(!process.env.BAY_FAST&&weight>0){
  // Narrow trim sits at panel corners. Using it as a sky blocker would
  // cast a window frame's tiny shadow across a whole wall or roof slope.
  const planes=weight<1?all:[o.s,o.r],base=planes.map(m=>m.colors.slice())
  bake(all,all.filter(t=>t!==o.f),{n:28,r:radius,trim:.044,bias:.016,slope:1.18})
  for(const [j,m] of planes.entries()){
   const a=(m===o.s||m===o.r?.49:1)*weight
   for(let i=0;i<m.colors.length;i++)m.colors[i]=m.colors[i]*a+base[j][i]*(1-a)
  }
 }
 const suffix={k:'Metal',c:'Stone',s:'Siding',r:'Roof',f:'Detail'}
 for(const key in o){
  const m=o[key]
  if(!m.count)continue
  const d=geometry(m)
  if(m.name==='trim')delete d.uv
  gl.part(tag+suffix[key],d,m.name)
 }
}
