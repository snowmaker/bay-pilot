import * as T from 'three/webgpu'
import {attribute,vec4,vec3,positionGeometry,modelViewMatrix,cameraProjectionMatrix,exp,smoothstep,uv,dot,uniform} from 'three/tsl'
export const lampExtinction=uniform(0),seaFog=uniform(0)
// Camera-facing bulbs with a small soft halo. Share one draw for a whole run of lights.
export class Lamps{
 constructor(){this.p=[];this.data=[];this.tex=[];this.inds=[]}
 lamp(x,y,z,hex=0xffae49,size=4,power=1){
  const n=this.p.length/3
  const c=new T.Color(hex).multiplyScalar(power)
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   this.p.push(x,y,z);this.tex.push(a,b)
   this.data.push(c.r,c.g,c.b,size)
  }
  this.inds.push(n,n+1,n+2,n,n+2,n+3)
  return this
 }
 finish(parent,reach=4200,forward=0,optics=false,spread=.0035){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.tex,2))
  g.setAttribute('bulb',new T.Float32BufferAttribute(this.data,4))
  g.setIndex(this.inds)
  const mat=new T.MeshBasicNodeMaterial({transparent:true,blending:T.CustomBlending,depthWrite:false,fog:false,
    // Lamps add radiance to water but must not write their rectangular
    // bounds into the reflection target's silhouette channel.
    blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:forward?T.OneMinusSrcAlphaFactor:T.OneFactor,
    blendEquationAlpha:T.AddEquation,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})
  const bulb=attribute('bulb','vec4')
  const view=modelViewMatrix.mul(vec4(positionGeometry,1))
  const diffusion=seaFog.mul(1.34).add(1)
  // When the brass and glass subtend several pixels, expose them.
  // The broad, distant flare shrinks toward the diameter of the lens.
  const far=smoothstep(12,196,view.z.negate())
  const gain=optics?far.mul(.824).add(.176):1
  const size=bulb.a.add(view.z.negate().mul(spread)).mul(diffusion).mul(gain)
  // Offset an optical centre out of a small physical lantern so the
  // fixture is still visible at a glancing angle in the water reflection.
  const pos=forward?view.xyz.mul(view.z.add(forward).div(view.z.min(-.015))):view.xyz
  mat.vertexNode=cameraProjectionMatrix.mul(vec4(pos.xy.add(uv().mul(size)),pos.z,1))
  // In a wet atmosphere spread the outer halo without scaling up
  // the central lens or turning its navigation colour to white.
  const halo=dot(uv(),uv()),d=halo.mul(diffusion.mul(diffusion))
  const f=exp(halo.mul(-5.8)).mul(seaFog.mul(.173).add(.18))
   .add(exp(d.mul(-58)).mul(1.25)).add(exp(d.mul(-189)).mul(4.8))
  const intensity=uniform(1),visibility=uniform(reach)
  const atten=exp(view.z.div(visibility).add(view.z.mul(lampExtinction)))
  const light=bulb.rgb.mul(f).mul(atten).mul(intensity).mul(optics?far.mul(.812).add(.188):1)
  if(forward){
   // A coloured Fresnel lens subtends less than one sample near the
   // horizon. Cover its projected centre and preserve a coloured core
   // through the tonemapper. The outer halo still adds to the scene.
   // Never mask the sky where the luminous centre has already faded.
   // Exposure also dims a lantern at dawn and at broad daylight.
   const flux=light.x.max(light.y).max(light.z)
   const morning=spread>.009
   const lens=smoothstep(morning?.013:.003,morning?.106:.048,d).oneMinus().mul(smoothstep(.058,.74,flux))
   const limit=seaFog.mul(-.82).add(2.64)
   // Against the sun at the Gate, clipping the channels independently
   // turns the red Fresnel glass orange at the peak of each flash.
   mat.colorNode=morning?light.mul(limit.div(flux.max(limit))):light.min(limit)
   mat.opacityNode=lens.mul(.977)
  }else mat.colorNode=light
  const m=new T.Mesh(g,mat);m.renderOrder=42;m.layers.set(3);parent.add(m)
  return {m,intensity,visibility}
 }
}
