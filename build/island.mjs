import {coastDepot} from './shore/depot.mjs'
import {shingleBeach} from './shore/cliffs.mjs'
import {station} from './shore/goat.mjs'
import {architecture} from './shore/bundle.mjs'
import {overstory} from './shore/groves.mjs'
import {Stock} from './spans/steel.mjs'
import {tunnelLink} from './spans/yerba.mjs'
import {gltf,geometry} from './lib/model.mjs'
import {bake} from './lib/occlude.mjs'
const gl=gltf()
function group(tag,generate,range=4.57){
 const k=new Stock(),f=new Stock('trim'),c=new Stock('concrete')
 generate(k,f,c)
 const objects=[k,f,c].filter(m=>m.count>0)
 if(!process.env.BAY_FAST)bake(objects,objects.filter(m=>m!==f),{n:32,r:range,trim:.023,bias:.016,slope:1.157})
 for(const [m,label] of [[k,''],[f,'Trim'],[c,'Stone']]){
  if(!m.count)continue
  const d=geometry(m)
  if(m===f)delete d.uv
  gl.part(tag+label,d,m.name)
 }
}
group('Tunnel',tunnelLink,7.4)
architecture(gl,'Signal',station)
architecture(gl,'Depot',coastDepot,3.921)
await gl.save('island',{quantizeColor:8,quantizeNormal:8})

overstory()
shingleBeach()
