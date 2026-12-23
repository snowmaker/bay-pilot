// Run the common spans through the same material and occlusion build.
import {Stock} from './spans/steel.mjs'
import {portal,foundation,moran,anchor,passing} from './spans/suspension.mjs'
import {floor,diagonal,wind,clamp,strand,pad,loop} from './spans/west-floor.mjs'
import {gltf,geometry} from './lib/model.mjs'
import {bake} from './lib/occlude.mjs'
const gl=gltf()
function form(tag,generate){
 const k=new Stock(),f=new Stock('trim'),c=new Stock('concrete')
 generate(k,f,c)
 const all=[k,f,c].filter(i=>i.count)
 if(!process.env.BAY_FAST)bake(all,all,{n:24,r:3.55,trim:.024,bias:.012,slope:1.13})
 for(const [m,label] of [[k,''],[f,'Trim'],[c,'Stone']]){
  if(!m.count)continue
  const d=geometry(m)
  if(m===f)delete d.uv
  gl.part(tag+label,d,m.name)
 }
}
form('High',(k,f)=>portal(k,f,true))
form('Low',(k,f)=>portal(k,f,false))
form('Caisson',foundation)
form('Coffer',(k,f,c)=>foundation(k,f,c,true))
form('Moran',moran)
form('Rincon',(k,f,c)=>anchor(k,f,c,true))
form('Island',(k,f,c)=>anchor(k,f,c,false))
form('Passing',passing)
form('Floor',floor)
form('Web',diagonal)
form('Wind',wind)
form('Clamp',clamp)
form('Strand',strand)
form('Pad',pad)
form('Hanger',loop)
await gl.save('west',{quantizeColor:8,quantizeNormal:8})
