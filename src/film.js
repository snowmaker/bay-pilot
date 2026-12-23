import {halfEast} from './east-spec.js'
import * as T from 'three/webgpu'
import {Fn,Loop,If,float,vec2,vec3,vec4,dot,pow,mix,normalize,uniform,texture,texture3D,
  length,interleavedGradientNoise,uv,screenCoordinate,getViewPosition,smoothstep,exp} from 'three/tsl'

// Expose the scene once in linear HDR, including the reflection and inset.
// Stop integration at the first surface, so a pilot standing just in front
// of a fog bank is clear even when the horizon behind him disappears.
function quad(code){
 const mat=new T.NodeMaterial()
 mat.fragmentNode=code
 mat.depthWrite=mat.depthTest=false
 const q=new T.QuadMesh(mat)
 return (r,target=null)=>{
  r.setRenderTarget(target)
  q.render(r)
 }
}
const screen=(options={})=>new T.RenderTarget(16,16,{type:T.HalfFloatType,depthBuffer:false,...options})
const fit=(t,x,y,r)=>t.setSize(Math.max(1,Math.floor(x*r)),Math.max(1,Math.floor(y*r)))
const square=x=>x.mul(x)
function sinus(p,detail,clock){
 return p.x.mul(.016).add(p.z.mul(.012)).add(clock.mul(.073)).sin().mul(13)
  .add(p.z.mul(.027).sub(p.x.mul(.007)).sub(clock.mul(.089)).sin().mul(7))
  .add(detail.x.sub(.5).mul(34))
}
function updraft(data){
 const map=new T.Data3DTexture(new Uint8Array(data),96,96,96)
 map.format=T.RGFormat;map.type=T.UnsignedByteType
 map.magFilter=map.minFilter=T.LinearFilter
 map.wrapS=map.wrapT=map.wrapR=T.RepeatWrapping
 map.unpackAlignment=1;map.needsUpdate=true
 return map
}
export function atmospherePass(renderer,assets,picture,ocean){
 const lens=uniform(new T.Vector2())
 const depth=new T.DepthTexture(16,16)
 depth.minFilter=depth.magFilter=T.NearestFilter
 const hdr=screen({depthBuffer:true,depthTexture:depth,samples:renderer.samples})
 const layer=screen({magFilter:T.NearestFilter,minFilter:T.NearestFilter})
 const hot=screen(),wide=screen(),soft=screen()
 const dims=new T.Vector2(),px=uniform(new T.Vector2()),dx=uniform(new T.Vector2())
 const inv=uniform(new T.Matrix4()),pose=uniform(new T.Matrix4()),eye=uniform(new T.Vector3())
 const vapour=updraft(assets.vapour)
 const {gate,mist,sun,day,night,clock}=ocean
 const ray=(st)=>getViewPosition(st,texture(depth,st).r,inv)
 const morning=gate.mul(night.oneMinus())
 const cover=Fn(()=>{
  const st=uv(),jitter=interleavedGradientNoise(screenCoordinate)
  const view=ray(st)
  const rd=normalize(pose.mul(vec4(view,0)).xyz)
  const range=length(view)
  const z=view.z.negate().max(.04)
  const shade=float(0).toVar()
  // Opposed horizon comparisons cancel the slope of a flat bulkhead.
  // Relative radii keep the same footprint at the wheel and at the bow.
  If(z.lessThan(1370),()=>{
   for(const [x,y] of [[2.2,.44],[-.6,2.2],[4,5.1],[-5.2,3.78]]){
    const off=vec2(x,y).mul(px).mul(jitter.mul(.47).add(.82))
    const radius=z.mul(off.y.abs().add(off.x.abs())).mul(1.35).max(.004)
    const horizon=p=>{
     const delta=ray(p).z.add(z)
     const ratio=delta.div(radius)
     return ratio.mul(ratio.mul(ratio).add(1).inverseSqrt()).mul(smoothstep(5,18,ratio.abs()).oneMinus())
    }
    const dark=horizon(st.add(off)).add(horizon(st.sub(off))).sub(.119).clamp(0,1.36)
    shade.addAssign(dark.mul(.108))
   }
  })
  // Slab intersection bounds the march for a high or downward-looking
  // camera. Only the low Pacific air is integrated. The upper sky is clear.
  const v=rd.y.abs().max(.0001).mul(rd.y.lessThan(0).select(-1,1))
  const floor=eye.y.negate().sub(5).div(v)
  const ceiling=mix(164,278,mist).sub(eye.y).div(v)
  const lo=floor.min(ceiling).max(mix(63,5,mist))
  const hi=floor.max(ceiling).min(range).min(mix(3850,862,mist))
  const den=float(0).toVar(),brightness=float(0).toVar()
  If(hi.greaterThan(lo).and(morning.add(mist).greaterThan(.01)),()=>{
   const N=23,step=hi.sub(lo).div(N),dusk=mix(.00297,ocean.mistFall.mul(1.53),mist)
   const drift=vec3(clock.mul(.00074),clock.mul(.00085),clock.mul(.00384))
   const start=lo.add(step.mul(jitter.mul(.72).add(.14)))
   Loop(N,({i})=>{
    const u=start.add(float(i).mul(step))
    const p=eye.add(rd.mul(u))
    const basis=p.mul(vec3(.00089,.00436,.00068)).sub(drift)
    const a=texture3D(vapour,basis).level(0).rg
    const b=texture3D(vapour,basis.mul(3.87).sub(drift.mul(.36))).level(0).rg
    const c=texture3D(vapour,basis.mul(10.3).add(a.xyx.mul(.137))).level(0).r
    const w=a.x.mul(.535).add(b.x.mul(.253)).add(c.mul(.14)).add(a.y.mul(.072))
    const north=vec2(p.x.add(823).mul(.00191),p.z.sub(41).mul(.00163))
    const south=vec2(p.x.sub(1130).mul(.00169),p.z.add(545).mul(.000804))
    const driftBank=vec2(p.x.add(1518).mul(.000837),p.z.add(1510).mul(.00185))
    const cold=exp(dot(north,north).negate()).mul(1.07)
    const inlet=exp(dot(south,south).negate()).mul(.51)
    const bank=mix(cold.add(inlet).add(exp(dot(driftBank,driftBank).negate()).mul(.538)),.89,mist)
    const swell=a.x.sub(.5).mul(53).add(a.y.sub(.5).mul(23)).add(b.x.sub(.5).mul(27))
    const top=mix(cold.mul(76).add(24),217,mist).add(swell).max(10)
    const ridge=sinus(p,b,clock).mul(mist.oneMinus())
    const lift=p.y.sub(top.mul(mix(.526,.349,mist))).add(ridge).div(top.mul(mix(.57,.719,mist)))
    const eddy=smoothstep(.321,.736,w.add(bank.mul(.07)).sub(.013).sub(square(lift).mul(.248)))
    const vapor=bank.mul(eddy).mul(step).mul(dusk).mul(smoothstep(mix(75,16,mist),mix(193,112,mist),u))
    const transmission=exp(den.negate())
    const rim=smoothstep(.32,.83,w)
    const scatter=mix(.406,1.23,smoothstep(-5,81,p.y)).mul(float(1).sub(rim.mul(.235)))
    // In the night bank integrate warm light from the bridge deck,
    // the pier work lights and the Lark's house. Use the same sample
    // positions for extinction and in-scattering so a moving patch
    // of fog catches light as it drifts through it.
    const source=scatter.toVar()
    If(mist.greaterThan(.5),()=>{
     const spread=square(p.y.sub(73)).add(square(p.z))
     const road=float(2460).div(spread.add(2640)).mul(smoothstep(473,656,p.x.abs()).oneMinus())
     const pile=square(p.x.abs().sub(halfEast)).add(square(p.y.sub(39))).add(square(p.z))
     const pier=float(3481).div(pile.add(1050))
     const rel=p.xz.sub(ocean.boat.xy)
     const along=dot(rel,vec2(ocean.boat.w.negate(),ocean.boat.z))
     const beam=dot(rel,ocean.boat.zw)
     const ship=square(along.sub(67)).add(square(beam)).add(square(p.y.sub(23)))
     const cabin=float(1498).div(ship.add(423))
     const side=square(along.mul(.34)).add(square(beam.abs().sub(15))).add(square(p.y.sub(16)))
     const cargo=float(505).div(side.add(433))
     source.assign(road.mul(.827).add(pier.mul(1.398)).add(cabin.mul(.734)).add(cargo.mul(.493)).mul(1.09))
    })
    brightness.addAssign(transmission.mul(exp(vapor.negate()).oneMinus()).mul(source))
    den.addAssign(vapor)
   })
  })
  return vec4(shade,exp(den.negate()).oneMinus(),brightness,z.min(21000))
 })()
 const renderAir=quad(cover)
 const at=st=>texture(hdr.texture,st).rgb
 const radiance=Fn(()=>{
  const color=vec3(0).toVar()
  for(const [x,y] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
   const source=at(uv().add(vec2(x,y).mul(px)))
   const peak=source.r.max(source.g).max(source.b)
   const threshold=mix(1.98,.311,night)
   const gain=peak.sub(threshold.mul(.71)).max(0).div(peak.add(.46))
   color.addAssign(source.min(17).mul(gain).mul(.25))
  }
  return vec4(color,1)
 })()
 const extract=quad(radiance)
 // Two soft separable lobes. Filter after reducing the highlights, not
 // the full-resolution deck or the fine dark rigging.
 function diffuse(source,direction,r){
  const kernel=[[0,.203],[1.392,.309],[-1.392,.309],[3.231,.0895],[-3.231,.0895]]
  return quad(Fn(()=>{
   const color=vec3(0).toVar()
   for(const [offset,k] of kernel){
    const st=uv().add(px.mul(direction).mul(r*offset))
    color.addAssign(texture(source.texture,st).rgb.mul(k))
   }
   return vec4(color,1)
  })())
 }
 const along=diffuse(hot,vec2(1,0),5.85),up=diffuse(wide,vec2(0,1),6.1)
 const composite=quad(Fn(()=>{
  const st=uv(),view=ray(st),z=view.z.negate().max(.04)
  const direction=normalize(pose.mul(vec4(view,0)).xyz)
  // Joint bilateral upsample. Never bleed distant fog into a near rail.
  const grid=st.div(dx).sub(.5),f=grid.fract()
  // The sky and a very distant wire have the same optical depth
  // once both are behind the bank. Match them in the upsampler even
  // when a wire occupies less than one coarse pixel.
  const limit=mix(7200,float(2.49).div(ocean.mistFall.max(.0025)).clamp(279,826),mist)
  const span=z.min(limit)
  const total=float(.0001).toVar(),accum=vec3(0).toVar()
  for(let y=0;y<=1;y++)for(let x=0;x<=1;x++){
   const sample=texture(layer.texture,grid.floor().add(vec2(x+.5,y+.5)).mul(dx))
   const spread=sample.a.min(limit).sub(span).div(span.mul(.119).add(.018))
   const weight=(x?f.x:f.x.oneMinus()).mul(y?f.y:f.y.oneMinus()).div(square(spread).add(1))
   total.addAssign(weight);accum.addAssign(sample.rgb.mul(weight))
  }
  const field=accum.div(total)
  const incidence=dot(direction,sun).max(0)
  const sunFog=mix(vec3(.579,.586,.606),vec3(1.39,.797,.441),pow(incidence,5.8))
  const cloud=mix(sunFog,ocean.fogColor.mul(1.34),night)
  const bankTone=ocean.fogColor.mul(mix(.636,1.238,smoothstep(-.27,.19,direction.y)))
  const sodium=vec3(.147,.057,.0109)
  const radiance=mix(cloud.mul(field.z),bankTone.mul(field.y).add(sodium.mul(field.z)),mist)
  const ambient=field.x.min(.497).mul(.884).oneMinus()
  // Circle of confusion from the taking lens, in image pixels. Only
  // the pilot transfer uses it. Reject foreground samples which are not
  // out of focus themselves, keeping narrow ropes free of a dark fringe.
  const exposed=at(st).toVar()
  If(lens.y.greaterThan(0),()=>{
    const radius=lens.y.mul(lens.x.sub(float(1).div(z)).abs()).min(6.1)
    const amount=smoothstep(.19,.94,radius)
    const gather=exposed.mul(.93).toVar(),weight=float(.93).toVar()
    for(let j=0;j<15;j++){
     const r=Math.sqrt((j+.81)/15.36),a=j*2.399963
     const coord=st.add(px.mul(vec2(r*Math.sin(a),r*Math.cos(a))).mul(radius))
     const other=ray(coord).z.negate().max(.04)
     const support=lens.y.mul(lens.x.sub(float(1).div(other)).abs()).min(6.1)
     const allowed=smoothstep(-.304,.29,support.sub(radius.mul(r)))
     const cover=smoothstep(.014,.12,z.sub(other).div(z)).oneMinus()
     const k=mix(allowed,1,cover)
     gather.addAssign(at(coord).mul(k));weight.addAssign(k)
    }
    exposed.assign(mix(exposed,gather.div(weight),amount))
  })
  const lit=exposed.mul(ambient).mul(field.y.oneMinus()).add(radiance)
  const flare=texture(soft.texture,st).rgb.mul(mix(.146,.243,night)).add(texture(hot.texture,st).rgb.mul(.051))
  const edge=st.sub(.5)
  const falloff=dot(edge,edge).mul(.313).oneMinus()
  const grain=interleavedGradientNoise(screenCoordinate).sub(.5).mul(.0034)
  return vec4(lit.add(flare).mul(falloff).add(grain).max(0),1)
 })())
 return (scene,camera)=>{
  if(picture.mode==='low'||!picture.reflections){
   renderer.render(scene,camera)
   return
  }
  renderer.getDrawingBufferSize(dims)
  const {x,y}=dims
  fit(hdr,x,y,1)
  fit(layer,x,y,.51)
  fit(hot,x,y,.25);fit(wide,x,y,.1875);fit(soft,x,y,.1875)
  px.value.set(1/x,1/y)
  const focus=camera.userData.focus
  if(focus){
   const sensor=.02025,focal=sensor*.5/Math.tan(camera.fov*Math.PI/360)
   lens.value.set(1/focus,y*focal*focal/(2*1.82*sensor))
  }else lens.value.set(0,0)
  dx.value.set(1/layer.width,1/layer.height)
  eye.value.copy(camera.position)
  pose.value.copy(camera.matrixWorld)
  renderer.setRenderTarget(hdr)
  renderer.render(scene,camera)
  // Rendering installs the backend projection on the first frame.
  inv.value.copy(camera.projectionMatrixInverse)
  renderAir(renderer,layer)
  extract(renderer,hot)
  along(renderer,wide)
  up(renderer,soft)
  composite(renderer)
 }
}
