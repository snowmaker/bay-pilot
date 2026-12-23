// Early container port on an older break-bulk waterfront. World coordinates
// here follow the chart. Split at each end of the shipping basin so the
// 16-bit position range can resolve individual wharf timber courses.
import {sidings} from './terminals/sidings.mjs'
import {gltf} from './lib/model.mjs'
import {bake} from './lib/occlude.mjs'
import {rand} from '../src/kit.js'
import {Stock,site,shop,cases,sides,white,plank,steel,iron,zinc,fade,rgb} from './terminals/tiles.mjs'
import {shed,tank} from './terminals/goods.mjs'
import {fender,bollard,wharfLadder,pilings} from './terminals/piling.mjs'

import {loads,sheds,reservoirs} from '../src/outer-layout.js'
const gl=gltf(),rng=rand(711968)
function pack(name,m,unpack=false){
 if(unpack)gl.part(name,{position:m.positions,normal:m.normals,color:m.colors,index:m.indices},m.name)
 else gl.part(name,m)
}
for(const [name,make] of [['Fender',fender],['Bollard',bollard],['Ladder',wharfLadder]]){
 const iron=new Stock('wood')
 make(iron)
 bake([iron],[iron],{n:32,r:1.284,trim:.008})
 pack(name,iron,true)
}
const apron=new Stock('slab')
site(apron)
site(apron,[[1773,-13932],[1499,-14247],[1419,-14227],[1465,-13842],[1540,-13833],[1676,-13933]])
pack('Mole',apron)
const railway=new Stock('wood')
sidings(railway);pack('Railway',railway,true)
for(const [tag,areas] of [
 ['Front',['Delivery','Seventh']],['Base',['Army','Outer']],['Yard',['Goods']],['South',['Middle','Rim']]
]){
 const skin=new Stock('shed'),runs=new Stock('slab'),trim=new Stock('wood'),fine=new Stock('wood'),boxes=new Stock('freight')
 for(const side of areas)if(side!=='Goods')pilings(side,runs,trim,fine,rng)
 for(const [idx,row] of sheds.entries())if(areas.includes(row[0]))shed(row,skin,trim,fine,rng,idx)
 for(const load of loads)if(areas.includes(load.side))cases(boxes,load)
 if(tag==='Base'){
  for(const [x,v,n,r] of reservoirs){
   for(let k=0;k<n;k++)tank('Army',x,v+k*(2*r+5),r,16+10*rng(),skin,trim,fine,rng)
  }
  const {at,angle,level}=shop('Army')
  for(const x of [97,187,247,301]){
   for(const s of sides)trim.tube(steel,at(x+s,level+1.48,542),at(x+s,level+1.48,871),.632,7)
   for(let j=0;j<15;j++)fine.box(iron,...at(x,level+.63,543+j*22.9),3.87,1.32,.69,0,angle)
  }
 }
 // Bake steel and boards at an eight-metre radius. The larger
 // shadows of parked chassis on asphalt use the site mask in mole.js.
 bake([skin,runs,trim,boxes],[skin,runs,trim,fine,boxes],{n:18,r:8.1,bias:.044,slope:.937,trim:.037})
 for(const [id,part] of Object.entries({Houses:skin,Quay:runs,Beams:trim,Details:fine,Loads:boxes})){
  if(!part.positions.length)continue
  pack(tag+id,part,part.name==='wood')
 }
}
await gl.save('outer')
