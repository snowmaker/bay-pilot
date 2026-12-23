import {sampleGround} from './relief.js'
import {strata} from './stone.js'
import {foreshore} from './foreshore.js'
import * as T from 'three/webgpu'
import {texture,mix,positionWorld,normalWorld,abs,attribute,uv,vec2,vec3,vec4,dot,normalize,clamp,cameraViewMatrix,smoothstep,float} from 'three/tsl'
import {materialParts} from './lading.js'
import {CLOSE,REFLECTED} from './visibility.js'

let heights
export function ground(id,x,z){
 return sampleGround(heights,x,z)
}

function terrain(assets,far,ocean){
 const chart=ocean.chart
 const m=new T.MeshStandardNodeMaterial({metalness:0,roughness:.94})
 const p=positionWorld,n=normalWorld
 const soil=attribute('color','vec3')
 // A broad detail sample breaks repetition well before individual flowers
 // or channels of scree can be discerned. The shore is lit as wet rock.
 const broad=texture(assets.scrub,p.xz.mul(.00417))
 const uv0=p.xz.mul(.017).add(broad.a.mul(.18))
 const grit=texture(assets.oatgrass,uv0)
 const wet=smoothstep(.67,5.2,p.y)
 const n2=abs(n)
 const w=n2.mul(n2).mul(n2)
 const weights=w.div(w.x.add(w.y).add(w.z).max(.001))
 const x=p.zy.mul(vec2(.039,-.056))
 const z=p.xy.mul(vec2(.039,-.056))
 let rock,green
 if(far){
  // Sloping faces on Low previously stretched the single overhead
  // sample into diagonal bands. Keep the three colour projections here
  // while leaving the separate relief and foliage maps to High.
  rock=texture(assets.chert,x).mul(weights.x)
   .add(texture(assets.chert,uv0.mul(1.671)).mul(weights.y))
   .add(texture(assets.chert,z).mul(weights.z))
  green=broad.rgb
 }else{
  const warp=vec2(broad.a,grit.a).sub(.5).mul(.073)
  const face=strata(assets,n,x.add(warp),uv0.mul(1.671),z.sub(warp),weights,soil.g.mul(.967).add(.147))
  rock=face.tint
  green=texture(assets.scrub,p.xz.mul(.0315).add(warp)).rgb
  m.normalNode=face.light
 }
 const plan=vec2(dot(p.xz,chart.zw),dot(p.xz,vec2(chart.w.negate(),chart.z))).add(chart.xy)
 // Marin rises through a belt of bare chert into dry grass with pockets
 // of chaparral. Use the broad drainage pattern and the fine soil sample
 // at both distances. A fixed elevation boundary reads as a terrace.
 const marin=smoothstep(231,532,plan.x.negate()).mul(smoothstep(-2100,-1580,plan.y))
 const shelter=marin.mul(smoothstep(8,55,p.y.add(broad.a.sub(.5).mul(91))))
  .mul(smoothstep(.446,.814,n.y.add(grit.a.sub(.5).mul(.477))))
 const herb=smoothstep(.12,.67,soil.b.add(grit.a.sub(.5).mul(.48)).add(broad.a.sub(.5).mul(.63))
  .add(shelter.mul(.214)))
 const exposed=smoothstep(.19,.754,soil.g.add(rock.a.sub(.5).mul(.57)).sub(broad.a.sub(.5).mul(.346))
  .sub(shelter.mul(.858)))
 const shade=texture(assets.groves,plan.div(8192).add(.5)).rgb.mul(smoothstep(3890,4096,abs(plan.x).max(abs(plan.y))).oneMinus())
 // Break up the broad, filtered edges of the 4 m grove map with the
 // finer grain already sampled from the underlying rock and grass.
 const breaks=grit.a.sub(.523).mul(.92).sub(rock.a.sub(.48).mul(.59)).sub(.14)
 const thicket=shade.r.add(shade.g.mul(.529))
 const leaf=smoothstep(.078,.541,thicket.mul(breaks.mul(marin).add(1).max(.185)))
 const brush=mix(grit.rgb.mul(1.12),green.mul(1.32),herb.max(leaf))
 // The exposed sandstone around Alcatraz is much paler above the
 // high-water band than the red headland chert across the bay.
 const island=smoothstep(388,452,plan.sub(vec2(-204,-4941)).length()).oneMinus()
 const salt=island.mul(wet).mul(smoothstep(.3,.626,rock.a.add(grit.a.sub(.5).mul(.46))))
 const bare=rock.rgb.mul(mix(vec3(1.09,1.041,.966),vec3(2.24,2.205,2.145),salt))
 const roots=leaf.mul(marin).mul(wet).mul(.621)
 const base=mix(brush,bare,exposed.mul(roots.oneMinus()))
 const garden=mix(base,mix(vec3(.128,.119,.096),vec3(.195,.166,.14),grit.a),uv().x)
 const mottled=broad.a.mul(.48).add(.77).mul(uv().y.mul(.39).add(.758))
 m.colorNode=garden.mul(soil.r).mul(mix(vec3(1),vec3(.486,.533,.641),ocean.light.terrain(plan))).mul(mottled).mul(float(1).sub(shade.b.mul(.33))).mul(wet.mul(.63).add(.5))
 m.roughnessNode=wet.mul(.55).add(.352)
 return m
}

export function buildCoast(parent,assets,picture,ocean){
 heights=new Uint8Array(assets.heights)
 const surface=terrain(assets,false,ocean),distant=terrain(assets,true,ocean)
 const tiles=[],detail=foreshore(parent,assets,ground)
 for(const part of Object.values(materialParts(assets.bay))){
  const small=part.name.startsWith('Horizon')
  const tile=new T.Mesh(part.geometry,small?distant:surface)
  tile.name=part.name
  tile.matrixAutoUpdate=false
  tile.matrix.copy(part.matrixWorld)
  tile.receiveShadow=!small
  tile.layers.set(small?REFLECTED:CLOSE)
  const box=tile.geometry.boundingBox.clone().applyMatrix4(tile.matrix)
  parent.add(tile)
  tiles.push({small,tile,box})
 }
 return {lod(eye,level,density,camera){
  const low=picture.mode==='low'
  const reach=level===2?Math.min(20500,7/density):level===0?9900:28300
  detail(eye,low,reach,camera)
  for(const {small,tile,box} of tiles){
   tile.visible=(small||!low)&&box.distanceToPoint(eye)<reach
   if(small)low?tile.layers.enable(CLOSE):tile.layers.disable(CLOSE)
  }
 }}
}
