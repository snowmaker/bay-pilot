import {vec3,vec2,attribute,cameraPosition,positionWorld,dot,normalize,texture,uniform,smoothstep,mix} from 'three/tsl'
import * as T from 'three/webgpu'
import {V,mesh,group} from './kit.js'
import {period,overhead,showTime,flight,roll} from './flypast.js'
import {materialParts} from './lading.js'
import {install} from './steel.js'
import {CLOSE} from './visibility.js'

function squadron(assets,picture){
 const parts=materialParts(assets.phantom)
 const paint=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.376,metalness:.27,clearcoat:.37,clearcoatRoughness:.245})
 paint.color.setScalar(1.31)
 const stencil=paint.clone()
 stencil.map=assets['flight-paint']
 const glass=new T.MeshPhysicalMaterial({vertexColors:true,metalness:.42,roughness:.104,clearcoat:1,clearcoatRoughness:.063,transparent:true,opacity:.798})
 return (root,i)=>{
  const model=group(root)
  const body=install(model,parts.Airframe,paint)
  const detail=[install(model,parts.Spars,paint,CLOSE),install(model,parts.Canopies,glass,CLOSE),install(model,parts.Navy,stencil,CLOSE),install(model,parts['Code'+(i+1)],stencil,CLOSE)]
  return {model,lod(camera){
   const reach=picture.mode==='low'?248:594
   const close=model.position.distanceToSquared(camera.position)<reach*reach
   for(const part of detail)part.visible=close
   body.castShadow=close&&model.position.y<145&&picture.mode!=='low'
  }}
 }
}

const sides=10,length=105
function smokeGeo(){
 const n=length,data=new Float32Array(n*sides*3),col=[],ind=[]
 for(let i=0;i<n;i++){
  for(let j=0;j<sides;j++){
   col.push((1-i/(n-1))**1.86)
   const a=i*sides+j,b=i*sides+(j+1)%sides
   if(i>0)ind.push(a-sides,b-sides,a,a,b-sides,b)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage))
 g.setAttribute('density',new T.Float32BufferAttribute(col,1))
 g.setAttribute('radial',new T.BufferAttribute(new Float32Array(data.length),3).setUsage(T.DynamicDrawUsage))
 g.setIndex(ind)
 return g
}
export function airshow(root,assets,picture){
 const make=squadron(assets,picture),clock=uniform(0),opacity=uniform(0)
 const mat=new T.MeshBasicNodeMaterial({side:T.DoubleSide,transparent:true,depthWrite:false})
 const edge=dot(normalize(attribute('radial','vec3')),normalize(cameraPosition.sub(positionWorld))).abs()
 // Use world-space coordinates in the moving air mass. The noise keeps
 // advancing downwind after the aircraft has left the point of emission.
 const p=positionWorld.xz.add(positionWorld.y.mul(vec2(-.557,.781))).sub(vec2(4.72,-2.94).mul(clock))
 const coarse=texture(assets.wind,p.mul(.0127))
 const fine=texture(assets.wind,p.mul(.0572).add(coarse.rg.mul(.033)))
 const curl=coarse.r.sub(.5).mul(.837).add(fine.b.sub(.5).mul(.468)).add(coarse.a.sub(.5).mul(.8))
 const core=smoothstep(.04,.81,edge.add(curl))
 const depth=attribute('density','float')
 const warm=mix(vec3(.632,.712,.806),vec3(1.541,1.562,1.58),attribute('radial','vec3').y.mul(.377).add(.521).add(curl).clamp(0,1))
 mat.colorNode=warm
 mat.opacityNode=depth.mul(core).mul(curl.add(.457).clamp(.112,.759)).mul(opacity)
 mat.forceSinglePass=true
 const jets=Array.from({length:4},(_,i)=>{
  const geometry=smokeGeo(),smoke=mesh(root,geometry,mat)
  smoke.frustumCulled=false
  return {...make(root,i),geometry,smoke}
 })
 const up=V(0,1,0),right=V(),vertical=V(),look=V(),dir=V(),position=V(),m=new T.Matrix4()
 const sine=[],cos=[]
 for(let k=0;k<sides;k++){
  sine.push(Math.sin(k*Math.PI*2/sides));cos.push(Math.cos(k*Math.PI*2/sides))
 }
 function update(s){
  const n=Math.floor(s.t/period),pass=n%3,t=s.t-period*n-overhead
  clock.value=t
  opacity.value=Math.max(0,Math.min(1,(t+7.9)*.72,(9.34-t)*.52))
  const fly=showTime(s)
  for(let i=0;i<4;i++){
   const {model,smoke,geometry}=jets[i]
   model.visible=smoke.visible=fly
   if(!fly)continue
   const p=flight(i,pass,t,model.position),q=flight(i,pass,t+.01,look)
   m.lookAt(p,q,up)
   model.quaternion.setFromRotationMatrix(m)
   model.rotateZ(roll(i,pass,t))
   const coords=geometry.attributes.position,radial=geometry.attributes.radial
   for(let j=0;j<length;j++){
    const u=j/(length-1),age=u*6.4,tau=t-.039-age
    flight(i,pass,tau,position);flight(i,pass,tau+.009,look)
    dir.subVectors(look,position).normalize()
    right.crossVectors(dir,up).normalize()
    vertical.crossVectors(right,dir)
    const w=(.798+Math.sqrt(u)*2.16+u*8.577)*(1+.103*Math.sin(tau*15.53+i)+.054*Math.sin(tau*30.4))
    const swirl=u*(2.54*Math.cos(tau*4.6+i)+1.739*Math.cos(tau*13.19+i))
    position.x+=4.72*age+swirl*right.x
    position.z+=-2.94*age+swirl*right.z
    position.y+=u*(7.372+3.711*Math.sin(tau*5.67+i)+2.038*Math.cos(tau*8.09+i))-.169
    for(let k=0;k<sides;k++){
     const a=sine[k],b=cos[k]
     const x=right.x*a+vertical.x*b,y=right.y*a+vertical.y*b,z=right.z*a+vertical.z*b
     const r=w*(1+.123*Math.cos(k*1.88+tau*21.32)+.071*Math.sin(k*2.54-tau*15.35))
     coords.setXYZ(j*sides+k,position.x+r*x,position.y+r*y,position.z+r*z)
     radial.setXYZ(j*sides+k,x,y,z)
    }
   }
   coords.needsUpdate=radial.needsUpdate=true
  }
 }
 return {jets,update,lod(camera){for(const jet of jets)jet.lod(camera)}}
}
