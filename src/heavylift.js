import {portainers} from './cranes.js'
import {Kit,group} from './kit.js'
import {Lamps} from './lamps.js'
import {deckX,deckY,cargoZ,scale} from './tide.js'
const iron=0x252830,rust=0xae4822,coal=0x2e3034
// On this cargo run the ordinary centreline staff is hidden behind
// four gantries. Rig a parallel sightline over the starboard rail.
export function bearingPole(k,bulbs){
 const x=11.03,z=-86.26,cream=0xf0dfb2,red=0xc03816
 k.box(iron,x,11.392,z,.932,.486,.943)
 k.cyl(iron,x,12.02,z,.29,1.347,14)
 k.cyl(cream,x,16.616,z,.153,8.47,12)
 for(const s of [-1,1]){
  const v=z+s*5.4
  k.rod(coal,[x,20.214,z],[x-.781,11.483,v],.039,.078,6)
 }
 for(let j=0;j<6;j++)k.cyl(j%2?red:cream,x,20.88+.802*j,z,.181,.803,14)
 k.cyl(iron,x,25.35,z,.284,.145,14)
 k.cyl(cream,x,25.593,z,.167,.38,12)
 k.cyl(iron,x,25.828,z,.224,.107,12)
 bulbs.lamp(x,25.618,z+.172,0xffc074,2.36,.914)
}
export function heavyLift(parent,assets,picture){
 const root=group(parent),k=new Kit(),bulbs=new Lamps()
 bearingPole(k,bulbs)
 const locations=cargoZ.map(z=>[deckX,deckY,z,'Shipping',0,scale])
 const lod=portainers(root,assets,picture,locations)
 // The sea strops tie the four structures together just below the rails.
 for(const [i,z] of cargoZ.entries()){
  if(i===cargoZ.length-1)continue
  for(const [x,h,a] of [[-8.378,26.49,-8.592],[1.751,26.49,6.384]]){
   const dx=deckX+x*scale,y=deckY+h*scale,lower=deckX+a*scale
   const one=z+5.3*scale,two=cargoZ[i+1]-5.3*scale
   k.rod(0x863119,[dx,y,one],[dx,y,two],.16,.381)
   for(const s of [0,1]){
    const p=s?two:one,q=s?one:two
    k.rod(iron,[dx,y-.197,p],[lower,27.496,q],.054,.108,6)
    k.box(rust,dx,y,p,.79,.847,.637)
   }
  }
 }
 k.finish(root)
 bulbs.finish(root,720,.146,true)
 root.lod=lod
 return root
}
