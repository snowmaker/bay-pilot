import {shoal as flats} from './fleet.js'
import {lace} from './wash.js'
import {spindrift} from './spindrift.js'
import {atmosphere} from './airlight.js'
import {reflectFrom} from './visibility.js'
import {swell,entry} from './waves.js'
import {axisFor} from './crossings.js'
import {tide} from './tide.js'
/* A periodic, seeded ocean spectrum. Red & green store wave slopes, blue and
   alpha are two independent fractals used by the marine layer and whitewater. */
import * as T from 'three/webgpu'
import {reflector,Fn,If,uniform,texture,vec3,vec2,float,mix,dot,sin,smoothstep,pow,normalize,
  positionWorld,cameraPosition,clamp,reflect,length,exp,atan} from 'three/tsl'
import {towPosition} from './towage.js'
import {wakeTrace} from './traces.js'
import {profileMap,hullClearance} from './waterline.js'
import {V,rand} from './kit.js'

let common
export function noiseMap(){
 if(common)return common
 const size=512,S=size*size,out=new Uint8Array(4*S),rng=rand(21006)
 const h=new Float32Array(S),cells=new Float32Array(S)
 for(let i=0;i<S;i++)cells[i]=rng()-.5
 function octave(nx,ny,k,off){
  const mx=nx-1,my=ny-1
  for(let y=0;y<size;y++){
   const v=y*ny/size,ty=v|0,fy=v-ty,b=fy*fy*(3-2*fy)
   const r0=((ty+off)&my)*size,r1=((ty+off+1)&my)*size
   for(let x=0;x<size;x++){
    const u=x*nx/size,tx=u|0,fx=u-tx,a=fx*fx*(3-2*fx),l=(tx+off*3)&mx,r=(tx+off*3+1)&mx
    h[y*size+x]+=k*((cells[r0+l]*(1-a)+cells[r0+r]*a)*(1-b)+(cells[r1+l]*(1-a)+cells[r1+r]*a)*b)
   }
  }
 }
 const byte=x=>Math.max(0,Math.min(255,Math.round(127.5+x*255)))
 for(let ch=2;ch<4;ch++){
  h.fill(0)
  for(let n=4;n<=256;n*=2)octave(n,n,.62*(4/n)**.60,ch===2?0:51)
  for(let j=0;j<S;j++)out[j*4+ch]=byte(h[j])
 }
 h.fill(0)
 for(let n=4;n<=128;n*=2)octave(n,n*2,4.2*(4/n)**.86,33)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x
  out[i*4]=byte((h[y*size+((x+1)&511)]-h[y*size+((x-1)&511)])*1.6)
  out[i*4+1]=byte((h[((y+1)&511)*size+x]-h[((y-1)&511)*size+x])*1.1)
 }
 const map=common=new T.DataTexture(out,size,size,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 return map
}
const tint=(hex)=>{const c=new T.Color(hex);return vec3(c.r,c.g,c.b)}
const expFall=(d,k)=>exp(d.mul(-k))
const lift=(x,k)=>pow(clamp(x,0,1),k)
export function makeOcean(scene,assets,light){
 const map=noiseMap(),chopField=assets.wind,channel=assets.soundings
 channel.wrapS=channel.wrapT=T.ClampToEdgeWrapping
 channel.anisotropy=chopField.anisotropy=1
 const chart=uniform(new T.Vector4())
 const seaLevel=uniform(0),clock=uniform(0),sun=uniform(V(.715,.139,-1).normalize()),boat=uniform(new T.Vector4()),surge=uniform(1),thrust=surge.max(0),record=wakeTrace()
 const night=uniform(0),day=uniform(0),mist=uniform(0),swellSize=uniform(1),gate=uniform(1)
 const dockWater=uniform(0),towing=uniform(new T.Vector3())
 const towAxes=[uniform(new T.Vector4()),uniform(new T.Vector4())],towOrigin={}
 const launch=uniform(new T.Vector4(0,0,0,0)),launchAttitude=uniform(new T.Vector4(0,0,1,0))
 const fogColor=uniform(V(.116,.143,.181)),mistFall=uniform(.0005)
 const air=atmosphere(scene,assets,{sun,mist,fogColor}),dome=air.dome
 const spray=spindrift(scene,clock,thrust,night,map)
 const waves=swell({boat,launch,launchAttitude,thrust,clock,gate,swellSize})
 const sections=profileMap(),attitude=uniform(new T.Vector4(0,1,0,1)),freeboard=uniform(0)
 const mat=new T.MeshBasicNodeMaterial({fog:false})
 const mirror=reflector({resolutionScale:.439,generateMipmaps:true,bounces:true}),baseUV=mirror.uvNode
 mirror.target.rotation.x=-Math.PI/2
 scene.add(mirror.target)
 mat.positionNode=waves.displace(true)
 const surface=live=>Fn(()=>{
  const world=positionWorld,p=world.xz,ray=world.sub(cameraPosition),rd=normalize(ray),d=length(ray)
  const a=texture(map,p.mul(.0052).add(vec2(clock.mul(.002),clock.mul(.016))))
  const b=texture(map,vec2(p.y.mul(.011).sub(p.x.mul(.008)),p.x.mul(.012).add(p.y.mul(.011))).add(clock.mul(vec2(-.006,.022))))
  const c=texture(map,p.mul(.048).add(clock.mul(vec2(.013,.039))))
  const swell=waves.seaState,energy=swell.w
  const reach=smoothstep(135,752,d)
  // Advect three crossing wave trains at their own phase speeds. The
  // second frequency is rotated, so no repeat edges coincide in world space.
  const ripple=p.add(waves.surfaceDrift)
  const mid=texture(chopField,ripple.mul(.01289).add(clock.mul(vec2(-.0075,.0267)))).bias(-.86)
  const crossUV=vec2(dot(ripple,vec2(.827,-.562)),dot(ripple,vec2(.562,.827)))
  const small=texture(chopField,crossUV.mul(.0347).add(clock.mul(vec2(.003,.057)))).bias(-.67)
  const gusts=texture(chopField,p.mul(.0981).add(clock.mul(vec2(.023,.084)))).bias(-.53)
  const gust=a.a.mul(.56).add(b.b.mul(.44))
  const strength=energy.mul(.53).add(.46).mul(gust.mul(.53).add(.74))
  const sideWave=small.rg.sub(.5)
  const across=vec2(dot(sideWave,vec2(.827,.562)),dot(sideWave,vec2(-.562,.827)))
  const wind=mid.rg.sub(.5).mul(vec2(.225,.267)).add(across.mul(.216)).add(gusts.rg.sub(.5).mul(.149))
  // Direction-space residual slope at grazing angles where one pixel
  // filters an entire wave packet. Movement stays locked to the horizon.
  // A cylindrical filter gives water in the lee the same wave scale as
  // water facing the dawn, even looking over a shoulder at Alcatraz.
  const az=atan(rd.x,rd.z.negate()).mul(1/(Math.PI*2))
  const windUV=vec2(az.mul(11),rd.y.mul(9.26)).add(clock.mul(vec2(.0012,.021)))
  const sparkle=texture(chopField,windUV).rg.sub(.5)
  const salt=texture(map,vec2(az.mul(32),rd.y.mul(21)).add(clock.mul(vec2(.005,.022)))).rg.sub(.5)
  const far=sparkle.mul(.191).add(salt.mul(.109))
  const grain=wind.add(far.mul(reach)).mul(strength)
  const slope=swell.xz.add(grain)
  const normal=normalize(vec3(slope.x,float(1).sub(swell.y),slope.y))
  const reflection=reflect(rd,normal)
  const face=clamp(dot(normal,rd.negate()),0,1)
  const edge=lift(float(1).sub(face),4.7)
  const gold=lift(dot(sun,reflection),10)
  const skyReflection=air.radiance(reflection,true)
  // Signed coastal distance and bottom tint from the same surveyed shore
  // used for contact. Chart coordinates stay fixed as the local axis turns.
  const xy=vec2(dot(p,chart.zw),dot(p,vec2(chart.w.negate(),chart.z))).add(chart.xy)
  const offset=a.ba.sub(.5).mul(11).add(c.ab.sub(.5).mul(5))
  const relief=texture(channel,xy.add(offset).add(vec2(11520,20736)).div(vec2(22528,26624))).rgb
  const sounding=mix(relief,vec3(.494,.889,0),dockWater)
  // Outside the Gate the flood brings a deep green-grey. The sheltered
  // piers and slips retain a little silt without a luminous shelf.
  const exposed=smoothstep(-2810,551,xy.y)
  const exposedWater=mix(vec3(.016,.057,.062),vec3(.009,.029,.039),sounding.r)
  const sheltered=mix(vec3(.019,.041,.047),vec3(.008,.028,.038),sounding.r)
  const clear=mix(sheltered,exposedWater,exposed)
  const silt=mix(vec3(.018,.041,.039),vec3(.069,.119,.095),exposed)
  const blue=mix(silt,clear,sounding.g).mul(gust.mul(.378).add(.796))
    .mul(mix(.063,1,float(1).sub(night))).mul(day.mul(.47).add(.92))
  // A long swell on its own is opaque. Break the transmitted light into
  // the small compressed ridges on the upper sunward part of the wave.
  // For a Gerstner surface sea_state.y is minus the horizontal divergence.
  const squeeze=swell.y.add(mid.b.sub(.5).mul(.29)).add(small.b.sub(.5).mul(.19))
  const crestLight=smoothstep(.022,.232,squeeze)
  const lip=smoothstep(-.29,.948,world.y.sub(seaLevel).add(mid.b.sub(.5).mul(.486)))
  const forward=lift(dot(rd,sun),2.12)
  const transmitted=crestLight.mul(lip.mul(.78).add(.22)).mul(forward.mul(.716).add(.284))
   .mul(air.direct).mul(gusts.b.mul(.78).add(.61)).mul(energy.min(1))
  const translucent=vec3(.005,.037,.026).mul(transmitted)
  const along=dot(slope,rd.xz),acrossEye=dot(slope,vec2(rd.z,rd.x.negate()))
  const stretch=mix(.172,.304,reach).mul(mix(.56,1,smoothstep(8,72,d)))
  const distortion=vec2(acrossEye.mul(.622),along).mul(stretch)
    .add(c.rg.sub(.5).mul(vec2(.008,.017))).add(salt.mul(vec2(.024,.089)).mul(reach))
  if(live){
   mirror.uvNode=baseUV.add(distortion)
   mirror.levelNode=reach.mul(1.37).add(.28)
  }
  const distant=mix(mix(vec3(.39,.32,.43),vec3(1.37,.631,.291),gold),vec3(.052,.089,.149),night)
  const skyLight=mix(distant,vec3(.46,.69,.88),day)
  let reflected,cover=float(0)
  if(live){
    const base=skyReflection.min(vec3(2.9,1.87,1.34))
    cover=mirror.a.clamp()
    const image=mirror.rgb.add(base.mul(float(1).sub(cover)))
    reflected=mix(image,base,reach.mul(.246).mul(float(1).sub(edge.mul(.5))))
  }
  else{
   // Intersect the reflected ray with the Gate's plane. Keep the pier
   // colour in low detail without drawing a second copy of the scene.
   const f=cameraPosition.z.mul(ray.z.negate()).div(ray.z.mul(ray.z).add(.03))
   const w=ray.x.mul(f).add(cameraPosition.x)
   const y=cameraPosition.y.mul(f.sub(1))
   const cutoff=gate.mul(smoothstep(.96,1.03,f)).mul(float(1).sub(smoothstep(196,252,y)))
   const spread=y.clamp(0,227).mul(.17).add(15)
   const dx=w.abs().sub(640).add(slope.x.mul(spread).mul(5.4))
   const pier=float(1).sub(smoothstep(spread.mul(.19),spread.mul(1.56),dx.abs()))
   const girder=expFall(y.sub(73).add(slope.y.mul(279)).abs(),.063)
     .mul(float(1).sub(smoothstep(895,1150,w.abs())))
   const shadow=pier.mul(.7).add(girder.mul(.38)).mul(cutoff).mul(sparkle.y.add(.88)).clamp()
   reflected=mix(mix(skyReflection,skyLight,edge),vec3(.255,.057,.027),shadow)
  }
  const fresnel=edge.mul(.79).add(.048)
  const normalWater=mix(blue.add(translucent),reflected,fresnel)
  // The same bank governs chart hatching, marker stakes and groundings.
  const bankUV=p.sub(vec2(flats.x,flats.z)).div(vec2(flats.rx,flats.rz))
  const radius=length(bankUV).add(a.a.sub(.5).mul(.147)).add(c.b.sub(.5).mul(.062))
  const shoal=smoothstep(.62,1.47,radius).oneMinus()
  const bank=mix(vec3(.022,.185,.185),vec3(.235,.201,.111),smoothstep(.19,.96,radius).oneMinus())
  const bankLight=shoal.mul(a.a.mul(.58).add(.53)).mul(face.mul(.627).add(.157))
  const water=mix(normalWater,bank,day.mul(bankLight))
  const solar=live?light.shade.x:float(1)
  const sunbeam=solar.mul(light.terrain(xy).mul(.958).oneMinus())
  const sunDot=dot(reflection,sun)
  const occult=float(1).sub(cover.mul(.94)).mul(air.direct).mul(sunbeam)
  const glitter=lift(sunDot,2860).mul(19.2).add(lift(sunDot,594).mul(.63)).mul(occult)
  const litSea=water.mul(sounding.g.mul(.13).add(.87)).mul(sunbeam.mul(.22).add(.78))
  const rel=p.sub(boat.xy),local=vec2(dot(rel,boat.zw),dot(rel,vec2(boat.w.negate(),boat.z)))
  const aft=local.y.add(103.46)
  const width=local.x.abs()
  const shell=hullClearance(sections,local,world.y.sub(freeboard),attitude)
  const nearHull=shell
  // The spreading bow ridge, windrows and Kelvin arms share the same
  // position as the displaced surface. Advect the bubble skin separately.
  const swellNoise=mid.ba.sub(.5).mul(2).add(small.ba.sub(.5))
  const roll=b.ba.sub(.5).mul(7.323).add(c.ba.sub(.5).mul(3.428)).add(swellNoise.mul(1.632))
  const field=record.read(p.add(roll))
  const edgeCells=texture(chopField,p.mul(.0423).add(clock.mul(vec2(.0057,-.0122))).add(c.ab.mul(.157)))
  const cells=edgeCells.a.mul(.67).add(gusts.a.mul(.33))
  const bubbles=mid.a.mul(.33).add(cells.mul(.44)).add(c.a.mul(.23))
  // Leave small vortices in the water as the ship changes course.
  const path=p.add(roll.mul(.516))
  const churn=texture(map,vec2(dot(path,vec2(.052,-.019)),dot(path,vec2(.012,.036))).add(clock.mul(vec2(.019,-.023))).add(b.ba.mul(.168)))
  const wakeSpeed=thrust.mul(float(1).sub(launch.w.mul(.78)))
  const shoulder=entry(width,aft).add(roll.x.mul(smoothstep(0,46,aft).mul(.525).add(.202)))
  const pressure=expFall(shoulder.abs(),.402).mul(smoothstep(-3,12,aft)).mul(expFall(aft.max(0),.013)).mul(wakeSpeed)
  const kelvin=width.sub(aft.mul(.355)).add(roll.y.mul(.46))
  const wavelet=kelvin.mul(1.084).add(sin(aft.mul(.18)).mul(2.1)).add(aft.mul(.081)).sub(clock.mul(2.48))
  const ripples=lift(sin(wavelet).mul(.5).add(.5),4).mul(expFall(kelvin.abs(),.062)).mul(smoothstep(9,33,aft))
      .mul(expFall(aft.max(0),.0083)).mul(wakeSpeed)
  // The shoulder throws water clear of the hull. Between bow and
  // quarter only an occasional crest breaks alongside the parallel body.
  const boil=smoothstep(.354,.753,c.b.mul(.46).add(b.a.mul(.32)).add(churn.b.mul(.22)).add(swell.y.mul(.36)))
  const wash=mix(.294,.91,boil).add(smoothstep(62,91,local.y).mul(.21))
  const side=expFall(shell,.384).mul(smoothstep(1,26,aft)).mul(float(1).sub(smoothstep(190,216,aft))).mul(wash)
  const hullWake=side.mul(wakeSpeed).mul(.711).add(pressure.mul(1.29)).add(ripples.mul(.61))
  const wake=field.r.mul(.632).add(field.g.mul(.628)).add(field.b.mul(.99)).add(field.a.mul(.466)).add(hullWake)
  const frothing=churn.b.sub(.5).mul(.31).add(c.a.sub(.5).mul(.42)).add(mid.b.sub(.5).mul(.21)).add(bubbles.sub(.5))
  // The deeper screw-race stays aerated after the surface clears.
  // Aft of the counter expose the green core between the two crests.
  const boilOff=smoothstep(103,158,local.y).mul(.194).add(.111)
  const core=field.r.mul(boilOff).mul(churn.a.mul(.754).add(.65))
  const surfaceWake=wake.sub(core).max(0)
  const foam=smoothstep(.101,.881,surfaceWake.add(frothing).add(cells.sub(.5).mul(.69))).mul(surfaceWake.mul(1.85).clamp())
  const foamCover=foam.mul(cells.mul(1.08).add(.207)).mul(churn.a.mul(.64).add(.54))
  const baseDist=length(vec2(p.x.abs().sub(640),p.y)).sub(36).max(0)
  const turbulence=gate.mul(expFall(baseDist,.054)).mul(smoothstep(.34,.81,bubbles)).mul(.81)
  const contact=float(1).sub(expFall(nearHull,.067).mul(.73)).mul(float(1).sub(expFall(baseDist,.086).mul(.84).mul(gate)))
  const shade=expFall(length(vec2(local.x.add(21).abs().sub(14).max(0),local.y.sub(17).abs().sub(100).max(0))),.134)
  const fineSpray=texture(map,p.mul(.31).add(clock.mul(vec2(.063,-.34))))
  const mistNoise=fineSpray.b.mul(.53).add(fineSpray.a.mul(.29)).add(fineSpray.g.mul(.18))
  // Project the water patch on each tug's own keel. The wash starts
  // at its screw and goes the other way when the tug backs on its line.
  const tugWake=float(0).toVar(),matShade=float(1).toVar()
  If(towing.z.greaterThan(.5),()=>{
   const splash=smoothstep(.383,.766,c.a.mul(.24).add(mistNoise.mul(.47)).add(cells.mul(.29)))
   function screw(axis,force){
    const relative=p.sub(axis.xy)
    const fore=dot(relative,axis.zw)
    const lateral=dot(relative,vec2(axis.w,axis.z.negate()))
    const breadth=lateral.abs(),radius=length(vec2(breadth,fore.abs().sub(7.41).max(0)))
    const d=radius.sub(3.88).max(0)
    matShade.mulAssign(float(1).sub(expFall(d,.481).mul(.668)))
    const wave=expFall(d,.572).mul(smoothstep(.001,.55,surge.abs())).mul(smoothstep(6.28,9.34,fore.negate()))
    const drift=lateral.add(c.b.sub(.5).mul(3.38)).add(roll.x.mul(.496))
    const race=fore.sub(10.18).mul(force.sign()).negate()
    const pattern=length(vec2(drift.mul(.948),race.sub(7.283).mul(.466)))
    const jet=expFall(pattern,.192).mul(force.abs()).mul(smoothstep(-3,2.31,race))
    tugWake.addAssign(jet.mul(1.526).add(wave.mul(1.452)).mul(splash))
   }
   screw(towAxes[0],towing.x)
   screw(towAxes[1],towing.y)
  })
  const onshore=smoothstep(.376,.911,sounding.b.add(a.a.sub(.5).mul(.427)).add(b.a.sub(.5).mul(.31)))
  // The breaking line forms in pulses on the exposed, rocky shore.
  // Keep only a narrow broken fringe next to sheltered working aprons.
  const runup=world.y.sub(seaLevel).mul(.16).add(swell.y.mul(1.15)).add(b.b.sub(.5).mul(.291)).add(a.a.sub(.5).mul(.29))
  const scum=smoothstep(.523,.833,mistNoise.mul(.42).add(bubbles.mul(.51)).add(a.b.mul(.267)).add(runup))
  const breakingSea=onshore.mul(scum).mul(energy.mul(.45).add(.184)).mul(exposed.mul(.91).add(.09))
  const whitecaps=smoothstep(.58,.77,swell.y.add(mid.b.mul(.47)).add(gusts.b.mul(.17)).add(small.b.mul(.34))).mul(energy)
  const white=whitecaps.mul(smoothstep(.49,.66,cells)).mul(.48)
  const collar=expFall(shoulder.abs(),.31).mul(smoothstep(-3.08,1.57,aft)).mul(expFall(aft.max(0),.034)).mul(wakeSpeed)
  const whiteBow=smoothstep(.19,.758,collar.add(frothing.mul(.41)).add(small.b.sub(.5).mul(.51))).mul(collar.mul(3.7).clamp())
  // Foam slides off the standing wave onto its outer face. At the
  // hull the water stays green under the lip. Use the local section at
  // this elevation, including the roll and flare, for the contact line.
  const bloom=foamCover.max(whiteBow.mul(.91)).toVar()
  If(aft.greaterThan(-4).and(aft.lessThan(66)).and(width.lessThan(41)),()=>{
   const zone=smoothstep(-4,1,aft).mul(smoothstep(24,66,aft).oneMinus())
     .mul(smoothstep(28,41,width).oneMinus()).mul(wakeSpeed)
   const churned=mistNoise.sub(.5).mul(1.317).add(frothing.mul(.761)).add(cells.sub(.5).mul(.37))
   const pockets=smoothstep(-.336,.216,churned.add(collar.mul(.363)))
   const ridge=smoothstep(-.228,1.463,shoulder.add(churned.mul(1.64)))
   const hollow=smoothstep(.257,2.872,shell.add(churned.mul(1.28))).mul(.94).add(.06)
   const broken=bloom.min(1.12).mul(hollow).mul(ridge.mul(.746).add(.254)).mul(pockets.mul(.794).add(.255))
   bloom.assign(mix(bloom,broken,zone))
  })
  const skin=bloom.add(turbulence).add(tugWake).add(breakingSea).add(white).clamp()
  const brightness=mix(vec3(.701,.779,.801),vec3(.046,.068,.11),night)
    .mul(mistNoise.mul(.373).add(cells.mul(.31)).add(.635))
  const froth=mix(vec3(.043,.162,.154),vec3(.008,.028,.049),night)
  // Submerged bubbles scatter blue-green light outside the patches
  // of white foam. Keep the separate tug and launch tracks dark at night.
  const airRate=field.r.mul(.67).add(field.g.mul(.88)).add(field.a.mul(.47)).mul(night.oneMinus())
  const milky=froth.add(vec3(.036,.066,.068).mul(airRate.min(1)))
  const blown=mix(litSea,milky,wake.add(airRate.mul(.41)).mul(.943).clamp())
  const unrippled=blown.add(air.orb.mul(glitter).mul(float(1).sub(mist.mul(.97)))).mul(contact)
  const boatside=mix(unrippled,brightness,skin).mul(matShade).mul(float(1).sub(shade.mul(.23)))
  const lineShade=float(1).sub(expFall(shell,.976).mul(.56))
  const crest=boatside.mul(mix(lineShade,1,collar.mul(2.11).clamp()))
  const color=lace(crest,p,launch,launchAttitude,clock,map,chopField,mistNoise)
  const haze=mix(tint(0xd3a195),vec3(2.30,.83,.255),lift(dot(rd,sun),5))
  const distanceTint=mix(mix(haze,tint(0xc5dce8),day),vec3(.049,.091,.154),night)
  const horizon=mix(color,mix(air.horizonTint,distanceTint,.33),float(1).sub(expFall(d.mul(d),.000000051)))
  return mix(horizon,fogColor,mist.mul(float(1).sub(exp(d.mul(mistFall).negate()))))
 })()
 const economy=new T.MeshBasicNodeMaterial({fog:false})
 economy.positionNode=waves.displace(false)
 mat.colorNode=surface(true);economy.colorNode=surface(false)
 const sea=new T.Mesh(waves.high,mat);sea.frustumCulled=false;scene.add(sea)
 return {sea,air,light,chart,boat,sun,clock,launch,launchAttitude,night,day,mist,fogColor,mistFall,swellSize,gate,setReflection:enabled=>{sea.material=enabled?mat:economy;sea.geometry=enabled?waves.high:waves.low},update(s,camera,t,root){
   const {x:pitch,z:heel}=root.rotation
   attitude.value.set(Math.sin(pitch),Math.cos(pitch),Math.sin(heel),Math.cos(heel))
   freeboard.value=root.position.y
   clock.value=t
   waves.align(camera)
   const axis=axisFor(s.level)
   chart.value.set(axis.x,axis.z,Math.cos(axis.angle),Math.sin(axis.angle))
   boat.value.set(s.x,s.z,Math.cos(s.yaw),Math.sin(s.yaw))
   dockWater.value=s.level===4||s.docked?1:0
   towing.value.set(s.tugs?.[0].power||0,s.tugs?.[1].power||0,s.level===4?1:0)
   if(s.level===4)for(let i=0;i<2;i++){
    const o=towPosition(s,i,towOrigin)
    towAxes[i].value.set(o.x,o.z,o.aftX,o.aftZ)
   }
   // With sternway the tugs still displace water, but the ship has
   // no forward pressure crest. Historical wash drifts independently.
   surge.value=Math.max(-1,Math.min(1,s.u*.19))
   record.update(s)
   dome.position.copy(camera.position)
   const level=s.level===5?tide(s.t):0
   spray(s,level,camera.position,sea.material===mat)
   reflectFrom(mirror,camera)
   seaLevel.value=level
   mirror.target.position.y=level
   sea.position.set(camera.position.x,level,camera.position.z)
 }}
}
