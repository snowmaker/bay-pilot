// The ship's sun map is too coarse for the few millimetres between
// the enamel and the needle. Project a soft moving shadow in dial space.
// Directions are unit vectors from the spindle to the end of the hand.
import * as T from 'three/webgpu'
import {dot,length,mix,output,smoothstep,uniform,uv,vec2,vec4} from 'three/tsl'

export function alongHand(v,rotation){
 return v.set(-Math.sin(rotation),Math.cos(rotation))
}
export function handShadow(dial,lever){
 const u=uniform(new T.Vector2(0,1))
 const st=uv().mul(2).sub(1)
 const p=st.add(lever?vec2(-.045,.067):vec2(-.033,.041))
 const h=dot(p,u)
 const x=dot(p,vec2(u.y,u.x.negate())).abs()
 const hub=smoothstep(lever?.225:.078,lever?.359:.206,length(p)).oneMinus()
 let cast
 if(lever){
  // Two arms of the order handle spread from the mounting, then meet
  // again where the pointer crosses the engraved engine-order arc.
  const gap=h.mul(.177).add(.107).mul(smoothstep(.13,.31,h)).mul(smoothstep(.808,.99,h).oneMinus())
  const yoke=smoothstep(.004,.081,x.sub(gap).abs()).oneMinus()
  const jaw=smoothstep(.04,.112,x).oneMinus().mul(smoothstep(.76,.93,h))
  cast=yoke.max(jaw).mul(smoothstep(.12,.25,h))
 }else{
  const thickness=mix(.053,.023,smoothstep(-.26,.85,h))
  cast=smoothstep(thickness.mul(.45),thickness.add(.049),x).oneMinus()
    .mul(smoothstep(-.299,-.216,h)).mul(smoothstep(.789,.978,h).oneMinus())
 }
 const shade=cast.mul(lever?.443:.407).max(hub.mul(.54)).oneMinus()
 dial.material.outputNode=vec4(output.rgb.mul(shade),output.a)
 return rotation=>alongHand(u.value,rotation)
}
