import mesh from './data/harbor.gz'
import hull from './data/shell.webp'
import freight from './data/freight.webp'
import house from './data/quarters.webp'
import quay from './data/quayside.webp'
import deck from './data/weatherdeck.webp'
import flag from './data/house-flag.webp'
import hills from './data/scrub.webp'
import sea from './data/wind.webp'
import dawn from './data/sky-dawn.webp'
import day from './data/sky-day.webp'
import dusk from './data/sky-dusk.webp'
import {unpack} from './models.js'

const photos={shell:hull,freight,quarters:house,weatherdeck:deck,'house-flag':flag,
 scrub:hills,quayside:quay,wind:sea,'sky-dawn':dawn,'sky-day':day,'sky-dusk':dusk}

export async function cargo(report){
 const images={}
 let n=0
 await Promise.all(Object.entries(photos).map(async ([key,src])=>{
  const pic=new Image()
  pic.src=src
  await pic.decode()
  images[key]=pic
  report('Preparing the ship',25+4*++n)
 }))
 report('Charting the bay',70)
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 const geometry=unpack(mesh)
 report('Lighting the harbor',89)
 return {geometry,images}
}
