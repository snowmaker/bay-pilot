import * as T from 'three/webgpu'
import {attribute,vec2,vec3,positionWorld,positionGeometry,cameraPosition,uv,texture,Fn,mix,pow,exp,smoothstep,uniform,normalize,dot,length,float,sin} from 'three/tsl'
import {noiseMap} from './ocean.js'
import {rand} from './kit.js'
// Low marine layer. Each puff has several depth slices. At a grazing angle
// the eye looks through different densities, above it the layer flattens out.
export function marineLayer(parent,ocean,layout='gate'){
 const rng=rand(1803)
 const pos=[],st=[],props=[],seeds=[],indices=[]
 function puff(x,y,z,w,h,a){
  for(let i=-1;i<=1;i++){
   const k=pos.length/3,scale=1-.25*Math.abs(i),puffSeed=rng()*12
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    pos.push(x,y,z)
    st.push(u,v)
    seeds.push(w/1110,h/313,puffSeed,x*.013+z*.008+i*.08)
    props.push(w*.5*scale,h*scale,i*w*.17,a*(i===0?.50:.34))
   }
   indices.push(k,k+1,k+2,k,k+2,k+3)
  }
 }
 for(const sign of [-1,1]){
  for(let i=0;i<11;i++){
   const x=sign*(420+rng()*1000),z=-840+rng()*1250
   puff(x,17+rng()*18,z,480+rng()*790,34+rng()*54,(sign>0?.53:1)*(.28+rng()*.42))
  }
 }
 for(let i=0;i<11;i++){
  puff(-3000+610*i,10+rng()*11,-1190-rng()*1360,580+rng()*840,20+rng()*30,.24+rng()*.28)
 }
 for(let i=0;i<6;i++)puff(1370+rng()*2240,28+rng()*24,-3150-rng()*1620,1750,86,.36)
 // Shallow curls just clearing the hillside, with gaps for the foot
 // of the tower and the green light over the middle of the channel.
 if(layout==='gate')for(let j=0;j<9;j++){
  puff(-1240+rng()*640,37+rng()*51,-195+rng()*452,326+rng()*356,32+rng()*55,.32+rng()*.29)
 }
 if(layout==='strait'){
  for(let i=0;i<31;i++)puff(-568+rng()*1136,7+rng()*55,1620*rng()-251,325+rng()*533,51+rng()*84,.41+rng()*.39)
 }
 const geo=new T.BufferGeometry()
 const put=(k,v,n)=>geo.setAttribute(k,new T.Float32BufferAttribute(v,n))
 put('position',pos,3);put('uv',st,2);put('billow',props,4);put('seedTile',seeds,4)
 geo.setIndex(indices)
 const mat=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false})
 mat.forceSinglePass=true
 const data=attribute('billow','vec4'),map=noiseMap(),clock=ocean.clock,weight=uniform(1)
 mat.positionNode=Fn(()=>{
   const toEye=normalize(cameraPosition.xz.sub(positionGeometry.xz))
   const right=vec2(toEye.y,toEye.x.negate())
   const depthOffset=data.z.add(uv().y.mul(data.x).mul(.175))
   const xz=positionGeometry.xz.add(toEye.mul(depthOffset)).add(right.mul(uv().x.mul(data.x)))
   const drift=vec2(clock.mul(.061).add(positionGeometry.z.mul(.009)).sin().mul(51),clock.mul(.033).sin().mul(131))
   return vec3(xz.x.add(drift.x),positionGeometry.y.add(uv().y.mul(data.y)),xz.y.add(drift.y))
 })()
 const p=positionWorld
 // Ellipsoidal slices have their own volume coordinates. In particular,
 // looking along a cliff never projects the two noise axes onto one line.
 const seed=attribute('seedTile','vec4')
 const field=uv().mul(seed.xy).add(seed.zw)
 const drift=vec2(clock.mul(.0039),clock.mul(-.0014))
 const a=texture(map,field.add(drift))
 const curl=a.ba.sub(.5)
 const b=texture(map,field.mul(2.63).add(curl.mul(.13)).add(drift.mul(1.51)))
 const c=texture(map,field.mul(7.9).add(b.ab.mul(.24)).sub(drift.mul(1.38)))
 const shape=a.b.mul(.39).add(a.a.mul(.24)).add(b.b.mul(.265)).add(c.a.mul(.17))
 const zone=uv().add(b.ba.sub(.5).mul(.16)).add(curl.mul(.22))
 const fade=smoothstep(-.01,.78,float(1).sub(dot(zone,zone)))
 const density=smoothstep(.34,.72,shape.sub(uv().y.mul(.093)))
 const dist=length(p.sub(cameraPosition)),away=normalize(p.sub(cameraPosition))
 const light=pow(dot(away,ocean.sun).max(0),6)
 const sunlit=mix(vec3(.61,.611,.633),vec3(1.25,.85,.54),light)
 const shadow=vec3(.203,.222,.302)
 const cloud=mix(shadow,sunlit,uv().y.mul(.48).add(.58).add(b.a.sub(.5).mul(.5)).clamp())
 mat.colorNode=mix(cloud,mix(vec3(.056,.092,.142),ocean.fogColor.mul(1.24),a.a),ocean.night)
 mat.opacityNode=fade.mul(density).mul(data.w).mul(smoothstep(-9,12,p.y)).mul(smoothstep(20,179,dist)).mul(weight).clamp()
 const layer=new T.Mesh(geo,mat);layer.frustumCulled=false
 layer.renderOrder=8;parent.add(layer)
 return {layer,weight}
}
