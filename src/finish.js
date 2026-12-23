import * as T from 'three/webgpu'
import {uniform,texture,normalMap,vec2,vec3} from 'three/tsl'
import {mesh} from './kit.js'
import {enamel as coating} from './steel.js'
export const nightGlow=uniform(1)
// Machine-turned brass, worn timber and marine enamel. All three respond
// to the same sun and radiance probe as the rest of the ship.
export function wingMaterials(assets){
 const varnish=new T.MeshPhysicalNodeMaterial({vertexColors:true,map:assets.teak,clearcoat:.32,clearcoatRoughness:.236})
 const relief=texture(assets['teak-relief'])
 varnish.normalNode=normalMap(vec3(relief.rg,1),vec2(.5,-.5))
 varnish.roughnessNode=relief.b.clamp(.174,.676)
 varnish.color.setScalar(1.51)
 const brass=new T.MeshStandardNodeMaterial({vertexColors:true})
 const film=texture(assets.polish)
 const micro=texture(assets.chasing)
 brass.colorNode=vec3(film.r).mul(vec3(1.136,1.039,.93))
 brass.roughnessNode=film.g.clamp(.134,.644)
 brass.metalnessNode=film.b.add(.07).clamp(.49,.946)
 brass.normalNode=normalMap(vec3(micro.rg,1),vec2(.59,-.59))
 const paint=coating(assets,.623,.1,.35,1.26)
 return {brass,varnish,paint}
}
// Bakelite and brass on the range set in Voyage Two.
export const brass=()=>new T.MeshStandardMaterial({color:0xf8cb73,metalness:.776,roughness:.27})
export const antique=()=>new T.MeshStandardMaterial({color:0xaa8548,metalness:.8,roughness:.396})
export const bronze=()=>new T.MeshStandardMaterial({color:0x604933,metalness:.72,roughness:.367})
export const enamel=()=>new T.MeshStandardMaterial({color:0x171b1b,metalness:.13,roughness:.45})
export function ring(parent,r,t,z,material=brass(),segments=48){
 return mesh(parent,new T.TorusGeometry(r,t,8,segments),material,0,0,z)
}
export function disk(parent,r,z,depth,material=brass(),segments=48){
 const cap=mesh(parent,new T.CylinderGeometry(r,r,depth,segments),material,0,0,z)
 cap.rotation.x=Math.PI*.5
 return cap
}
