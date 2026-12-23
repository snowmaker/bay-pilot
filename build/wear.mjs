import {section} from '../src/lines.js'
import {restore,visibility} from './lib/occlude.mjs'
import {writeFileSync} from 'node:fs'
import {Stock} from './lib/fabrication.mjs'
const W=512,H=3584,steps=W/32
const cells=new Float32Array(W*H),positions=[],normals=[],order=[]
cells.fill(1)
for(let j=0;j<H;j++){
 const z=(j+.5-H*.5)/steps,[,w,,h]=section(z)
 for(let i=0;i<W;i++){
  const x=(i+.5-W*.5)/steps
  if(Math.abs(x)>w+.23||z>109||z< -109)continue
  if(z>-79&&z<80&&Math.abs(x)<11.65)continue
  const y=h+.212*(1-(x/w)**2)*Math.min(1,w/6)
  order.push(j*W+i)
  positions.push(x,y+.024,z);normals.push(0,1,0)
 }
}
const aft=new Stock()
aft.box(0,0,17,71,24.34,15,27.48).box(0,0,16,85.09,12.03,13,8.24)
const vis=visibility([...restore('deck').slice(1),...restore('tackle'),aft],[{positions,normals}],47,3.6,.011)
for(let j=0;j<order.length;j++)cells[order[j]]=vis[j]
console.log(order.length+' contact samples from '+Math.round(order.length*47/1e6)+' million rays')
writeFileSync('work/v2/deck-light.bin',Buffer.from(cells.buffer))
