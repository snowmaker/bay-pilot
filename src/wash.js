// Close wake of the pilot launch. The shader, the spray origins and the
// boat use one moving frame. The finer chop still travels in world space.
import {If,vec2,vec3,float,normalize,mix,texture,dot,sin,exp,length,smoothstep} from 'three/tsl'
const fall=(p,a)=>exp(p.mul(-a))
export function station(p,launch,att){
 const rel=p.sub(launch.xy)
 const t=normalize(att.zw),z=vec2(t.y.negate(),t.x)
 const xy=vec2(dot(rel,t),dot(rel,z))
 const beam=xy.x.abs(),d=xy.y.add(7.32)
 const cut=d.max(0)
 const ridge=cut.mul(.291).add(fall(cut,.586).oneMinus().mul(.868)).add(.205)
 return {xy,t,z,d,beam,crest:beam.sub(ridge)}
}
export function slipway(xz,height,grade,total,launch,att,clock){
 const y=height.toVar()
 If(launch.w.greaterThan(.01),()=>{
   const {xy,t,z,d,crest}=station(xz,launch,att)
   const oval=length(xy.mul(vec2(.218,.106)))
   const follow=smoothstep(.604,2.287,oval).oneMinus()
   const heave=launch.z.add(dot(xy,att.xy)).add(.054).add(total.y.mul(.12))
   const pulse=sin(d.mul(1.478).sub(clock.mul(5.52)))
   const dx=crest.add(pulse.mul(.076))
   const arc=fall(dx.mul(dx),1.383).mul(smoothstep(-1.42,.686,d)).mul(fall(d.max(0),.133)).mul(.842)
   const tilt=arc.mul(dx).mul(1.68)
   const slope=t.mul(xy.x.sign()).sub(z.mul(.428)).mul(tilt)
   const wind=t.mul(att.x).add(z.mul(att.y))
   const forward=wind.mul(follow).negate().add(slope)
   grade.addAssign(vec3(forward.x,0,forward.y))
   y.assign(mix(y,heave,follow).add(arc))
 })
 return y
}
export function lace(base,p,launch,att,clock,map,wind,shine){
 const colour=base.toVar()
 If(launch.w.greaterThan(.01),()=>{
   const {xy,d,beam,crest}=station(p,launch,att)
   const rel=xy.sub(vec2(0,clock.mul(4.59)))
   const layer=texture(map,rel.mul(vec2(.136,.081)))
   const ripple=texture(wind,rel.mul(.123).add(layer.ab.mul(.133))).a
   const dotting=texture(wind,rel.mul(vec2(.432,.334)).add(layer.ba.mul(.173))).a
   const cells=ripple.mul(.61).add(dotting.mul(.39))
   const silt=layer.a.sub(.5).mul(1.66).add(layer.b.sub(.5).mul(.52)).add(ripple.sub(.5).mul(.36))
   const line=crest.add(silt.mul(.786)).abs()
   const shoulder=fall(line,1.597).mul(smoothstep(-.94,.468,d)).mul(fall(d.max(0),.092)).mul(1.797)
   const strip=beam.sub(smoothstep(.21,5.071,d).mul(1.73).add(.309)).add(silt.mul(.571)).abs()
   const side=fall(strip,1.824).mul(smoothstep(.839,3.52,d)).mul(smoothstep(12.72,16.77,d).oneMinus()).mul(.797)
   const vent=beam.add(silt).sub(.761).abs()
   const wash=fall(vent,.717).mul(smoothstep(11.6,16.12,d)).mul(fall(d.sub(16).max(0),.048)).mul(.842)
   const stroke=shoulder.add(side).add(wash)
   const froth=smoothstep(.089,.967,stroke.add(cells.sub(.48).mul(1.362))).mul(stroke.mul(2.806).clamp())
   const flash=shine.mul(.18).add(.675).add(layer.a.mul(.42))
   const tint=mix(vec3(.046,.087,.147),vec3(.212,.297,.409),smoothstep(.295,.812,cells)).mul(flash)
   const silted=base.mul(fall(stroke,.478)).add(vec3(.009,.021,.031).mul(stroke.clamp()))
   colour.assign(mix(silted,tint,froth))
 })
 return colour
}
