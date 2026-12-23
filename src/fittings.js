import * as T from 'three/webgpu'
import {attribute,vec3,vec4,vec2,uv,exp,positionGeometry,modelViewMatrix,cameraProjectionMatrix,dot,mix,texture,uniform,fract,sin,float} from 'three/tsl'
import {mesh,rand,paint} from './kit.js'
import {noiseMap} from './ocean.js'
import {clamp} from './sim.js'
export function pennant(parent){
 const g=new T.PlaneGeometry(1,1,12,1)
 const m=new T.MeshLambertMaterial({color:0xe43116,emissive:0x480900,side:T.DoubleSide})
 const cloth=mesh(parent,g,m,0,25.64,-105.58),p=g.attributes.position
 cloth.frustumCulled=false
 return (s,t)=>{
  const a=.55+.2*Math.sin(.9*t)
  for(let j=0;j<2;j++)for(let i=0;i<=12;i++){
   const l=i/12,fold=Math.sin(l*8-t*9.1)+.27*Math.cos(l*15-t*11),k=l*4.72
   p.setXYZ(13*j+i,k*a+l*.62*fold,(.5-j)*1.86*(1-l*.64)-l*(.27+.12*fold),k*.82-.4*fold*l)
  }
  p.needsUpdate=true;g.computeVertexNormals()
 }
}
export function plume(root){
 const p=[],tex=[],data=[],index=[],rng=rand(110)
 for(let i=0;i<19;i++){
  const first=p.length/3
  for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   p.push(0,40.27,85.9);tex.push(x,y);data.push(i/19)
  }
  index.push(first,first+1,first+2,first,first+2,first+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 g.setAttribute('seed',new T.Float32BufferAttribute(data,1))
 g.setIndex(index)
 const mat=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false})
 const clock=uniform(0),power=uniform(0),drift=uniform(0),seed=attribute('seed','float')
 const u=fract(clock.mul(.159).add(seed)),wobble=sin(clock.mul(1.42).add(seed.mul(29))).mul(u)
 const offset=vec3(u.mul(17).add(wobble.mul(2)),u.mul(29).add(wobble.mul(3)),u.mul(drift))
 const view=modelViewMatrix.mul(vec4(positionGeometry.add(offset),1))
 const size=u.mul(14).add(2.33)
 mat.vertexNode=cameraProjectionMatrix.mul(vec4(view.xy.add(uv().mul(size)),view.zw))
 const eddy=texture(noiseMap(),uv().mul(.29).add(seed.mul(9)).add(clock.mul(.028))).b
 const density=exp(dot(uv(),uv()).mul(-5)).mul(eddy).mul(float(1).sub(u).pow(2))
 mat.colorNode=vec3(.057,.053,.064)
 mat.opacityNode=density.mul(power)
 const m=mesh(root,g,mat);m.frustumCulled=false;m.renderOrder=5
 return (s,t)=>{
   clock.value=t;power.value=.045+Math.min(.31,Math.abs(s.shaft)*.039)
   drift.value=22+s.u*5.35
 }
}
// A strip of scraped primer conforms to the hull at the recorded contact.
export function scars(root,mould){
 const rng=rand(78)
 const map=paint(512,128,(g,w,h)=>{
   g.translate(w/2,h/2)
   for(const [fill,scale] of [['#060d19',1],['#77513b',.77],['#b6a08a',.51],['#e3cab1',.18]]){
    g.fillStyle=fill
    for(let i=0;i<43;i++){
     const y=rng()*2-1
     g.fillRect((rng()-.5)*190-149*(1-y*y),y*scale*42,12+rng()*271*(1-y*y),.9+rng()*3.3)
    }
   }
 })
 const material=new T.MeshLambertMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide})
 const slots=[]
 return (s,t)=>{
  const marks=s.dents.filter(d=>d.t<=s.t).slice(-6)
  for(let i=0;i<Math.max(marks.length,slots.length);i++){
   let m=slots[i],contact=marks[i]
   if(!m){m=slots[i]=mesh(root,new T.PlaneGeometry(1,1,16,6),material);m.renderOrder=3}
   m.visible=!!contact
   if(!contact||m.userData.contact===contact)continue
   m.userData.contact=contact
   const g=m.geometry,p=g.attributes.position
   for(let row=0;row<7;row++)for(let col=0;col<=16;col++){
    const z=clamp(-contact.f+(col-8)*.9,-102,102)
    const y=5.6+(row-3)*.62
    const x=mould(z,y,contact.side)[0]+contact.side*.101
    p.setXYZ(17*row+col,x,y,z)
   }
   p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
  }
 }
}
