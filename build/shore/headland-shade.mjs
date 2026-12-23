// Cover geometry in metres on the same DEM as in the game.
import {readFileSync} from 'node:fs'
import {sampleGround} from '../../src/relief.js'
import {ridgeBrush} from '../../src/talus.js'
import {marineScrub} from '../../src/headland-bank.js'
const heights=readFileSync('build/assets/heights.bin')
const ground=(_,x,z)=>sampleGround(heights,x,z)
const rows=[]
for(const {pos,data} of [ridgeBrush(ground),marineScrub(ground)]){
 for(let i=0;i<pos.length/3;i++)rows.push([pos[i*3],pos[i*3+2],data[i*4]])
}
process.stdout.write(JSON.stringify(rows))
