// Spray sheet at the raised forefoot. A stiffer core of rising water breaks
// into a fan of aerated filaments, larger lobes and droplets. At a missed
// grab an impulse against the shell throws a short extra shower inboard.
import * as T from 'three/webgpu'
import {attribute,uniform,float,vec2,vec3,vec4,modelViewMatrix,cameraProjectionMatrix,positionGeometry,uv,
  smoothstep,dot,mix,fract,sin,texture} from 'three/tsl'
import {rand} from './kit.js'
import {CLOSE} from './visibility.js'
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
function droplets(catchSplash){
 const rng=rand(catchSplash?5182:857),points=[],profiles=[],quad=[],drift=[],indices=[]
 const n=catchSplash?1823:7321
 for(let i=0;i<n;i++){
  const k=rng(),film=k<.271,veil=k>.27&&k<.488
  const sign=catchSplash?-1:i%2===0?1:-1
  const d=.143+Math.pow(rng(),1.586)*4.4
  const y=.456+.253*rng()-.059*d
  const x=sign*(.208+.294*d+.856*(1-Math.exp(-.543*d))+(rng()-.57)*.191)
  const point=catchSplash?[-2.179-.091*rng(),.716+rng()*.354,-5.426+1.76*rng()]:[x,y,-7.24+d]
  const r=film?.055+.119*rng():veil?.021+.06*rng():.002+.013*rng()**2
  const rise=catchSplash?5.21+rng()*3.65:1.15+rng()**.729*(film?1.759:veil?2.238:3.429)
  const f=catchSplash?1:rise*.215+.169
  const u=catchSplash?-.467+1.998*rng():sign*(1.32+3.17*rng()**.695)
  const v=catchSplash?-2.37+5.12*rng():3.819+2.53*rng()
  const spec=[u,rise,v,f]
  const params=[rng(),r,k,film?.386+rng()*.132:veil?.391:.781]
  for(const c of corners){
   points.push(...point)
   drift.push(...spec)
   profiles.push(...params)
   quad.push(...c)
  }
  const a=i*4
  indices.push(a,a+1,a+2,a+2,a+3,a)
 }
 const geo=new T.BufferGeometry()
 for(const [name,size,b] of [['position',3,points],['uv',2,quad],['flight',4,drift],['mist',4,profiles]]){
   geo.setAttribute(name,new T.Float32BufferAttribute(b,size))
 }
 geo.setIndex(indices)
 return geo
}
export function bowSpray(root,map){
 const clock=uniform(0),force=uniform(.88),delay=uniform(0)
 const make=burst=>{
  const vel=attribute('flight','vec4'),m=attribute('mist','vec4')
  const mtl=new T.MeshBasicNodeMaterial({fog:false,depthWrite:false,transparent:true})
  const age=burst?delay.sub(m.x.mul(.233)):fract(clock.div(vel.w).add(m.x))
  const flying=smoothstep(0,.086,age).mul(smoothstep(.631,1,age).oneMinus())
  const t=age.mul(vel.w).clamp(0,2)
  const pressure=burst?float(1):force.mul(sin(positionGeometry.z.mul(2.1).sub(clock.mul(7.19))).mul(.126).add(.873))
  const time=t.mul(pressure)
  const lift=vel.y.sub(time.mul(4.903)).mul(time)
  const wind=vel.xz.mul(time).mul(float(1).sub(t.mul(.293)))
  const origin=positionGeometry.add(vec3(wind.x,lift,vel.z.mul(t)))
  const view=modelViewMatrix.mul(vec4(origin,1))
  const haze=smoothstep(.23,.88,view.z.negate())
  const fine=smoothstep(.474,.511,m.z)
  const radius=m.y.mul(age.mul(.721).add(.66)).mul(haze)
  const q=uv().mul(mix(vec2(1.479,.876),vec2(.754,1.578),fine)).mul(radius)
  mtl.vertexNode=cameraProjectionMatrix.mul(view.add(vec4(q,0,0)))
  const noise=texture(map,uv().mul(.128).add(vec2(m.x,m.z)).add(age.mul(.054)))
  const d=dot(uv(),uv())
  const taper=smoothstep(.037,.927,d).oneMinus()
  const fringe=noise.b.sub(.5).mul(1.679).add(noise.a.sub(.5).mul(1.033))
  const lobe=smoothstep(.013,.816,taper.add(fringe.mul(fine.oneMinus())))
  const opacity=lobe.mul(taper).mul(m.w).mul(flying).mul(haze)
  const bright=mix(vec3(.078,.139,.188),vec3(.283,.421,.552),noise.b.mul(.373).add(m.x.mul(.54)))
  const glare=mix(bright,vec3(.711,.735,.571),fine.mul(.37))
  mtl.colorNode=glare.mul(burst?1.238:1).mul(mix(.83,1.087,lobe))
  mtl.opacityNode=opacity
  const g=new T.Mesh(droplets(burst),mtl)
  g.frustumCulled=false;g.renderOrder=8;g.layers.set(CLOSE)
  g.name=burst?'Missed hold':'Throwing spray'
  root.add(g)
  return g
 }
 make(false)
 const splash=make(true)
 return (t,b)=>{
   clock.value=t
   force.value=.901+.157*b.heave+.081*Math.sin(t*1.734)
   delay.value=1.073-b.splash
   splash.visible=b.splash>0
 }
}
