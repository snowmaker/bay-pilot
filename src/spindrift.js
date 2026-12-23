import * as T from 'three/webgpu'
import {attribute,vec4,vec3,vec2,modelViewMatrix,cameraProjectionMatrix,exp,uv,dot,float,fract,sin,texture,smoothstep,mix} from 'three/tsl'
import {rand} from './kit.js'
import {entry} from './waves.js'
import {bowProfile,pressureAt,count,cut,spacing} from './bow.js'
import {CLOSE} from './visibility.js'

// Sample the long waves once per station, then add the sharp standing
// crest separately at each release point. Only the 13 kB of local wave
// elevations change on a frame. The pressure coefficients stay on the GPU.
export function spindrift(parent,clock,thrust,night,map){
 const r=rand(23947),xyz=[],params=[],lip=[],n=3362
 const profile=new Float32Array(count*2),before=new Uint8Array(n),fraction=new Float32Array(n)
 for(let i=0;i<n;i++){
  const sign=i%2?1:-1,film=i<981
  const z=.04+Math.pow(r(),1.36)*23.96
  const x=sign*(-entry(0,z)-.043+r()*.332)
  const station=Math.floor(z/spacing)
  before[i]=station+(sign>0?count:0)
  fraction[i]=z/spacing-station
  const flight=film?.513+r()*.529:.611+r()*.617
  const size=film?.021+r()*.066:.005+r()**2*.017
  xyz.push(x,z-cut,z)
  lip.push(...pressureAt(z))
  params.push(flight,size,sign*(2.64+r()*2.81),r())
 }
 const geo=new T.InstancedBufferGeometry()
 const corners=[-1,-1,1,-1,1,1,-1,1]
 geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,0,0,0,0,0,0,0,0],3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(corners,2))
 geo.setIndex([0,1,2,0,2,3])
 geo.instanceCount=n
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,2,-87),27)
 const inst=(name,size,list)=>geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(list),size))
 inst('station',3,xyz);inst('lip',2,lip);inst('burst',4,params)
 const sea=new T.InstancedBufferAttribute(new Float32Array(n),1)
 sea.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('sprayLevel',sea)
 const mat=new T.MeshBasicNodeMaterial({depthWrite:false,transparent:true})
 const base=attribute('station','vec3'),wave=attribute('lip','vec2')
 const burst=attribute('burst','vec4'),age=fract(clock.div(burst.x).add(burst.w))
 const elapsed=age.mul(burst.x)
 const puff=sin(base.z.mul(.83).sub(clock.mul(4.45)))
 const gust=sin(clock.mul(2.2).add(base.y.mul(.251))).mul(.174).add(.826)
 const surface=attribute('sprayLevel','float').add(wave.x.add(wave.y.mul(puff)).mul(thrust))
 // A small scatter of starting depths, a ballistic arc and a return
 // into the trough. Drop below the moving lip before the particle resets.
 const fall=age.mul(1.21).add(burst.w.mul(.231)).add(.109)
 const height=elapsed.mul(burst.x.sub(elapsed)).mul(4.905).mul(thrust).mul(gust).sub(fall)
 const x=base.x.sub(puff.mul(.201).mul(base.x.sign())).add(burst.z.mul(elapsed).mul(thrust))
 const local=vec3(x,surface.add(height),base.y.add(elapsed.mul(6.62).mul(thrust)))
 const view=modelViewMatrix.mul(vec4(local,1)),radius=burst.y.mul(age.mul(.96).add(.77))
 mat.vertexNode=cameraProjectionMatrix.mul(view.add(vec4(uv().mul(vec2(1.13,.794)).mul(radius),0,0)))
 const noise=texture(map,uv().mul(.483).add(burst.w)).a
 const dist=dot(uv(),uv())
 const coverage=smoothstep(.01,.741,float(1).sub(dist).add(noise.sub(.5).mul(3.84))).mul(smoothstep(.11,.922,dist).oneMinus())
 mat.colorNode=mix(vec3(.879,.878,.83),vec3(.036,.078,.13),night)
 mat.opacityNode=coverage.mul(exp(dist.mul(-.91))).mul(age.oneMinus()).mul(thrust).mul(mix(.65,.243,smoothstep(.013,.067,burst.y)))
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Bow spray';mesh.layers.set(CLOSE);mesh.renderOrder=5;parent.add(mesh)
 return (s,water,eye,fine)=>{
  const dx=s.x+Math.sin(s.yaw)*91-eye.x,dz=s.z-Math.cos(s.yaw)*91-eye.z
  mesh.visible=s.u>1.1&&dx*dx+dz*dz<530*530
  if(!mesh.visible)return
  bowProfile(profile,s,clock.value,eye,fine)
  for(let i=0;i<n;i++){
   const j=before[i]
   sea.array[i]=profile[j]+(profile[j+1]-profile[j])*fraction[i]
  }
  sea.needsUpdate=true
  mesh.position.set(s.x,water,s.z)
  mesh.rotation.y=-s.yaw
 }
}
