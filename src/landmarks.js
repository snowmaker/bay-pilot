import {angel} from './angel.js'
import {presidio} from './presidio.js'
import {waterfront,coit} from './waterfront.js'
import {rock} from './alcatraz.js'
import {downtown} from './downtown.js'
import {cityPiles} from './city-piers.js'
import {group} from './kit.js'

export function makeLandmarks(scene,ocean,assets,picture){
 const root=group(scene),details=rock(root,assets,picture,ocean.day),dock=waterfront(root)
 const skyline=downtown(root,assets,ocean,picture)
 const wharves=cityPiles(root,assets,picture,ocean.day)
 const airfield=presidio(root,assets,picture,ocean.day)
 const island=angel(root,assets,picture,ocean.day)
 coit(root)
 root.lod=eye=>{
  island(eye)
  airfield(eye)
  details(eye)
  dock(eye)
  skyline(eye)
  wharves(eye)
 }
 return root
}
