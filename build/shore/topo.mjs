import {topography} from '../lib/heights.mjs'
import {chartPosition} from '../../src/crossings.js'
const terrain=await topography(980,-10660,3260,-8680)
export function ground(x,z){
 const q=chartPosition(5,x,z)
 return terrain(q.x,q.z)
}
