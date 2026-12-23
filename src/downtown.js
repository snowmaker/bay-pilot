import * as T from 'three/webgpu'
import {attribute,texture,uv,vec2,vec3,dot,float,mix,positionWorld,smoothstep,normalWorld} from 'three/tsl'
import {crown,transamerica} from './city-spec.js'
import {materialParts} from './lading.js'
import {Lamps} from './lamps.js'
import {ground} from './coast.js'
import {CLOSE,REFLECTED} from './visibility.js'
import {V} from './kit.js'

// All windows, including those in the clock tower's reflection, are supplied
// by the same four-by-four sheet of mipped elevations. Concentrate light in
// occupied rooms. The diffuse masonry darkens below neighbouring roof lines.
export function downtown(root,assets,ocean,picture){
 const panes=new T.MeshStandardNodeMaterial({roughness:.514,metalness:.103})
 const block=new T.MeshLambertNodeMaterial()
 const window=texture(assets.sashes,uv())
 const shade=attribute('color','vec3')
 const {day,chart}=ocean
 const p=positionWorld.xz
 const xz=vec2(dot(p,chart.zw),dot(p,vec2(chart.w.negate(),chart.z))).add(chart.xy)
 assets['city-light'].wrapS=assets['city-light'].wrapT=T.ClampToEdgeWrapping
 const roof=texture(assets['city-light'],xz.sub(vec2(1696,-7808)).div(vec2(4096,6144)))
 const elevation=mix(mix(roof.r,roof.g,day),roof.b,smoothstep(.39,.46,ocean.night))
 const shaded=smoothstep(-3.4,7.8,elevation.mul(255).sub(positionWorld.y))
 const up=smoothstep(.3,.9,normalWorld.y)
 const sunlight=mix(.849,1.061,day).mul(mix(vec3(1),vec3(.366,.479,.627),shaded))
 const warm=mix(.143,.63,smoothstep(.398,.493,ocean.night))
 panes.colorNode=shade.mul(window.rgb).mul(sunlight)
 panes.emissiveNode=vec3(1.21,.61,.307).mul(warm).mul(window.a).mul(float(1).sub(day))
 block.colorNode=shade.mul(sunlight).mul(up.mul(.12).oneMinus())
 const offices=[],centre=V(3500,96,-6310)
 const distant=new T.MeshLambertMaterial({vertexColors:true})
 for(const [name,part] of Object.entries(materialParts(assets.skyline))){
  const vista=name.endsWith('Vista'),trim=name.endsWith('Trim')
  const mesh=new T.Mesh(part.geometry,vista?distant:name.endsWith('Bays')?panes:block)
  mesh.matrixAutoUpdate=false
  mesh.matrix.copy(part.matrixWorld)
  mesh.name='City '+name;mesh.layers.set(vista?REFLECTED:CLOSE)
  root.add(mesh)
  offices.push({mesh,vista,trim,range:name.startsWith('Montgomery')?7920:name.startsWith('Market')?6190:name.startsWith('Hills')?5340:4430})
 }
 const lamps=new Lamps()
 for(const [[x,z],dx,dy,dz] of [[crown,17,246,0],[transamerica,-9.3,163,1.2],[transamerica,18.32,155,.81]]){
  lamps.lamp(x+dx,ground('city',x,z)+dy,z+dz,0xff3518,5.826,1.291)
 }
 const lights=lamps.finish(root,5570)
 return eye=>{
  const d=centre.distanceTo(eye),low=picture.mode==='low'
  lights.m.visible=d<12100
  lights.intensity.value=day.value?.128:1
  for(const {mesh,vista,trim,range} of offices){
   const near=d<range*(low?.556:1)
   if(vista){
    mesh.visible=d<18000
    if(near)mesh.layers.disable(CLOSE)
    else mesh.layers.enable(CLOSE)
   }else mesh.visible=near&&(!trim||d<(range===7920?4170:2990)*(low?.477:1))
  }
 }
}
