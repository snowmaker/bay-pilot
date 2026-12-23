import {Vector3} from 'three/webgpu'
import {billets} from './campus.js'
import {fixtures,pierDeck,walks} from './navy-spec.js'
import {Lamps} from './lamps.js'
import {Kit} from './kit.js'
import {naval,roadLevel as Y,airhead,hangars,hangarWidth as W,hangarLength as D,hangarCrown as H,innerRadius as I,terminalRadius as R} from './navy-spec.js'
import {seating,steelworks} from './span.js'
function profile(o){
 for(const {x,z,d,w,h,a} of billets)o.box(0xaba394,x,Y+2.749*h,z,w,9*h,d,0,a)
 for(const [[x,z],[a,b],w] of walks()){
  const h=pierDeck*.5
  o.box(0x6c5843,(x+a)/2,h,(z+b)/2,Math.hypot(a-x,b-z),2*h,w,0,Math.atan2(z-b,a-x))
 }
 const [x,z]=airhead,r=(I+R)*.5
 for(let j=-5;j<=5;j++){
  const a=j*.259,h=Math.abs(j)<3?16.82:11.923
  o.box(0xd4ccbf,x+r*Math.sin(a),Y+h/2-1,z-r*Math.cos(a),14.32,h+2,R-I,0,-a)
 }
 o.cyl(0xada89e,x,Y+19,z-50,3.56,6.48,8)
 for(const [x,z] of hangars){
  o.box(0xdbd2c0,x,Y+7.24,z,W,17.439,D)
  o.box(0x9d958c,x,Y+19.345,z,W*.756,H-15.653,D)
 }
 o.box(0xc2bbae,1299,Y+4,798,102.53,11,46.85)
}
export function activeStation(parent,assets,picture){
 const {root,batch,lod,parts}=steelworks(parent,naval,assets,picture,'navy')
 const stations={}
 for(const {kind,x,z,a,h,w,d} of billets){
  const m=seating(x,Y,z,a)
  m.scale(new Vector3(w/13,h,d/42))
  ;(stations[kind]??=[]).push(m)
 }
 for(const name of Object.keys(parts)){
  const trim=name.endsWith('Detail')
  const kind=Object.keys(stations).find(k=>name.startsWith(k))
  if(kind)batch(name,stations[kind],trim?316:5190,!trim)
  else batch(name,[seating()],trim?779:6120,!trim)
 }
 const o=new Kit()
 profile(o)
 const select=lod(o.finish(root),4760)
 const row=new Lamps()
 for(const [x,z,h] of fixtures())row.lamp(x,pierDeck+h-.083,z,0xffb254,3.56,1.21)
 for(let i=0;i<billets.length;i++){
  const {x,z,w,d,a}=billets[i]
  if(z>380||i%3===2)continue
  const u=Math.sin(a),v=Math.cos(a)
  for(const side of [-1,1]){
   const l=(i%9-4)*d*.082
   row.lamp(x+u*l+side*v*(w*.5+.151),Y+4.93,z+v*l-u*side*(w*.5+.151),0xffc578,1.386,.484)
  }
 }
 const lights=row.finish(root,1674,.417,true)
 return (eye,level,density)=>{
  select(eye,level,density)
  lights.m.visible=level===2||level===5
  lights.intensity.value=level===2?.952:.155
 }
}
