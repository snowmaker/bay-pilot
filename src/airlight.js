import * as T from 'three/webgpu'
import {uniform,texture,cameraPosition,positionWorld,vec2,vec3,float,length,normalize,atan,asin,exp2,exp,mix,smoothstep,dot,pow} from 'three/tsl'
import {CLOSE,UP} from './visibility.js'
import {V} from './kit.js'

// Angles are measured from the inbound track. The light, its radiance
// panorama, the specular track and the incident probe rotate as a unit.
const watches=[
 ['dusk',114,18.6,[.039,.069,.16],.158],
 ['dawn',16,4.8,[1,1,1],.83],
 ['cloud',171,34.8,[.085,.124,.176],.051],
 ['day',-128,37.95,[1,1,1],.97],
 ['dusk',167,3.66,[.8,.89,1.07],.82],
 ['dawn',16,4.8,[.93,.94,1],.83]
]
export function atmosphere(scene,assets,{sun,mist,fogColor}){
 const rotation=uniform(0),transmission=uniform(V(1,1,1))
 const horizonTint=uniform(V(.55,.47,.38)),direct=uniform(1),orb=uniform(V(1,.75,.52))
 const sky=texture(assets['sky-dawn'])
 for(const [id] of watches){
  const map=assets['sky-'+id]
  map.anisotropy=1
  map.wrapT=T.ClampToEdgeWrapping
  map.colorSpace=T.NoColorSpace
 }
 // A single radiometric lookup for the dome and every water facet. The
 // solar disc is carried separately to prevent compression ringing in glare.
 function radiance(rd,sea=false){
  const u=atan(rd.x,rd.z.negate()).mul(1/(2*Math.PI)).add(.5).sub(rotation)
  const y=sea?rd.y.abs():rd.y.max(0)
  const v=float(1).sub(asin(y.min(.999999)).mul(2/Math.PI))
  const texel=sky.sample(vec2(u,v)).level(sea?2.28:.28)
  const decoded=exp2(texel.rgb.mul(9.5).sub(5)).sub(.03125).max(0)
  const ds=length(rd.sub(sun))
  const color=decoded.mul(transmission)
  const scatter=exp(ds.mul(-16)).mul(.69).add(exp(ds.mul(-80)).mul(2.3))
  const shine=sea?scatter:scatter.add(float(1).sub(smoothstep(.0038,.00598,ds)).mul(67))
  const glow=color.add(orb.mul(direct).mul(shine))
  const light=mix(glow,horizonTint,exp(y.mul(-50)).mul(.39))
  return mix(light,fogColor,mist.mul(exp(y.mul(-2.6))))
 }
 const material=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false,fog:false})
 material.colorNode=radiance(normalize(positionWorld.sub(cameraPosition)))
 const dome=new T.Mesh(new T.SphereGeometry(16800,32,16),material)
 // Planar reflections store coverage of objects above the mean waterline.
 // Use the physical sky outside their silhouette, including at grazing angles.
 dome.layers.set(CLOSE);dome.layers.enable(UP)
 dome.renderOrder=99;dome.frustumCulled=false;scene.add(dome)
 function light(level,axis){
  const [name,az,angle,gain,probe]=watches[level],night=level===0||level===2,day=level===3
  const azimuth=az*Math.PI/180+axis.angle,a=angle*Math.PI/180
  rotation.value=azimuth/(2*Math.PI)
  transmission.value.set(...gain)
  horizonTint.value.set(...(night?[.071,.093,.127]:day?[.56,.75,.95]:level===4?[.55,.29,.23]:[.65,.472,.321]))
  orb.value.set(...(day?[1,.976,.903]:night?[.41,.61,1]:[1,.626,.308]))
  direct.value=night?0:1
  sky.value=assets['sky-'+name]
  sun.value.set(Math.cos(a)*Math.sin(azimuth),Math.sin(a),-Math.cos(a)*Math.cos(azimuth))
  scene.environment=assets[name+'-probe']
  scene.environmentIntensity=probe
  scene.environmentRotation.y=-axis.angle
 }
 return {light,dome,radiance,horizonTint,direct,orb}
}
