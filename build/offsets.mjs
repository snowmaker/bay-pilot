import {frame,sideLength} from '../src/lines.js'
import {writeFileSync} from 'node:fs'
const xy=Array.from({length:1001},(_,i)=>{
 const q=sideLength*i/1000
 return [q,...frame(q)]
})
writeFileSync('work/v2/offsets.json',JSON.stringify(xy))
