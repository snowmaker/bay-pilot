import * as T from 'three/webgpu'
import {texture,vec3,attribute,smoothstep,positionWorld} from 'three/tsl'
import {materialParts} from './lading.js'
import {group,paint,rand,V} from './kit.js'
import {Lamps} from './lamps.js'
import {CLOSE} from './visibility.js'
import {install} from './steel.js'
import {portainers} from './cranes.js'
import {waterfront,fronts} from './seventh.js'
import {pads,loads,lights,landCranes,sheds,boxcars,tracks,rows} from './outer-layout.js'
const west=1240,north=-14912,width=2496,length=3456
// One surface field ties together shadows from the trucks and lamps.
// The texture follows the survey, so its UVs do not change with the voyage.
function apronMask(){
 const grid=paint(1280,1920,(c,w,h)=>{
  c.scale(w/width,h/length)
  c.translate(-west,-north)
  c.fillStyle='#000';c.fillRect(west,north,width,length)
  c.globalCompositeOperation='lighter'
  const stain=(x,z,ang,s,t,shade=.53)=>{
   c.save();c.translate(x,z);c.rotate(-ang)
   for(const [q,a] of [[.5,.18],[1,.21],[2,.348],[4,.263]]){
    c.fillStyle='rgba(0,255,0,'+shade*a+')'
    c.fillRect(-s*.5-q,-t*.5-q,s+2*q,t+2*q)
   }
   c.restore()
  }
  for(const {p,angle} of boxcars)stain(p[0],p[2],angle,3.39,15.6,.839)
  for(const path of tracks){
   c.beginPath()
   for(const [x,z] of path)c.lineTo(x,z)
   c.strokeStyle='rgba(0,255,0,0.274)';c.lineWidth=6.28;c.stroke()
  }
  // Long bands of tar laid along the old parking lanes run across
  // individual concrete pours. Blue holds the worn yellow stop lines.
  for(const [key,stripes] of Object.entries(rows)){
   const {at,angle}=waterfront(key)
   const [x,,z]=at(0,0,0)
   c.save();c.translate(x,z);c.rotate(-angle)
   for(const [lo,hi,max] of stripes){
    for(let a=48;a<max+22;a+=34.81){
     c.fillStyle='rgba(0,255,0,0.189)';c.fillRect(a+10,lo-5,17,hi-lo+12)
     c.fillStyle='rgba(0,0,255,0.67)'
     for(const i of [-1,1])c.fillRect(a+i*8.36,lo,.886,hi-lo)
     for(let v=lo;v<hi;v+=11.4)c.fillRect(a+17.82,v,.637,6.28)
    }
   }
   c.restore()
  }
  for(const {p,turn,on,tractor} of loads)stain(p[0],p[2],turn,on?2.136:2.64,tractor?16.75:11.992,on?.775:.956)
  for(const [side,z,x,d,u] of sheds){
   const {at,angle}=waterfront(side),[a,,b]=at(x+u*.5,0,z+d*.5)
   stain(a,b,angle,u,d,.991)
  }
  for(const [x,,z,,a] of landCranes){
   for(const u of [-8.68,8.68])stain(x+u*Math.cos(a),z-u*Math.sin(a),a,2.482,19.17,.726)
  }
  // Patches in the roadbed and heavy black tyre tracks parallel to the rails.
  const rng=rand(81612)
  for(const key of Object.keys(fronts)){
   const {angle,l,at}=waterfront(key)
   const [x,,z]=at(0,0,0)
   c.save();c.translate(x,z);c.rotate(-angle)
   for(let i=0;i<113;i++){
    const u=rng()*83+.85,v=rng()*.917*l
    c.fillStyle='rgba(0,255,0,'+(.023+.069*rng())+')'
    c.fillRect(u,v,.75+rng()*12,4+rng()*43)
   }
   for(const u of [11.82,16.157,19.486,36.4]){
    for(const s of [-1,1]){
     c.fillStyle='rgba(0,255,0,0.128)'
     c.fillRect(u+.993*s,29.86,.849,l-62)
    }
   }
   c.restore()
  }
  for(const {pt:[x,y,z]} of lights){
   const fill=c.createRadialGradient(x,z,.6,x,z,39)
   fill.addColorStop(0,'rgba(255,0,0,.98)')
   fill.addColorStop(.36,'rgba(255,0,0,.47)')
   fill.addColorStop(1,'rgba(255,0,0,0)')
   c.fillStyle=fill;c.fillRect(x-40,z-40,80,80)
   stain(x,z,0,3.14,3.24,.47)
  }
 },true)
 grid.flipY=false
 grid.anisotropy=1
 return grid
}
// The camera sees only a short run of the 4.6 kilometres of piling at
// close range. Keep each type in one instance buffer with a live prefix.
function nearParts(root,part,mat,sites,distance){
 const subset=sites.map(({p,angle,turn,side})=>{
  const pos=V(...p)
  if(turn!==undefined)pos.y-=.069
  const matrix=new T.Matrix4().makeRotationY(turn??angle).setPosition(pos).multiply(part.matrixWorld)
  return {pos,matrix}
 })
 const m=new T.InstancedMesh(part.geometry,mat,subset.length)
 m.name='Outer'+part.name;m.layers.set(CLOSE);m.frustumCulled=false
 root.add(m)
 let last=V(3000,100,-3000),previous=0
 return (eye,factor,low)=>{
  const d=distance*factor
  if(last.distanceToSquared(eye)<12&&previous===d)return
  previous=d;last.copy(eye)
  let n=0
  for(const {pos,matrix} of subset)if(pos.distanceToSquared(eye)<d*d)m.setMatrixAt(n++,matrix)
  m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=!!n
  m.castShadow=!low&&!!n
 }
}
export function westOakland(parent,assets,picture){
 const root=group(parent)
 const gl=materialParts(assets.outer),inner=materialParts(assets.wharf),lanterns=new Lamps()
 const yard=new T.MeshStandardNodeMaterial({map:assets.quayside,vertexColors:true,metalness:.034})
 const gutter=texture(assets['quayside-light']),base=texture(assets.quayside)
 const sheet=texture(apronMask(),attribute('terminal','vec2'))
 const shade=sheet.g.mul(.749).oneMinus(),lit=sheet.r.mul(.613).add(.018).mul(shade)
 yard.colorNode=base.rgb.mul(shade).add(vec3(.569,.398,.146).mul(sheet.b));yard.roughnessNode=gutter.g.max(.23)
 yard.emissiveNode=base.rgb.mul(lit).mul(vec3(1,.413,.116)).mul(smoothstep(-1.6,3.2,positionWorld.y))
 const tar=new T.MeshStandardNodeMaterial({vertexColors:true,metalness:.05,roughness:.808})
 const paved=texture(assets.hardstand,attribute('terminal','vec2'))
 tar.colorNode=paved.rgb.mul(shade).mul(1.38).add(vec3(.514,.409,.188).mul(sheet.b))
 tar.emissiveNode=paved.rgb.mul(lit).mul(vec3(1.23,.46,.112))
 const cladding=new T.MeshStandardNodeMaterial({map:assets.quayside,vertexColors:true,metalness:.068})
 cladding.roughnessNode=gutter.g.max(.236)
 cladding.emissiveNode=vec3(.799,.486,.22).mul(gutter.r)
 const mats={wood:new T.MeshLambertMaterial({vertexColors:true}),
  freight:new T.MeshStandardMaterial({vertexColors:true,map:assets.freight,roughness:.704,metalness:.061}),
  slab:yard,shed:cladding}
 const v=V(),sections=[]
 for(const [name,p] of Object.entries(gl)){
  if(['Fender','Bollard','Ladder'].includes(name))continue
  const k=p.material.name,props=name.endsWith('Details'),paint=k==='freight'||props||name==='Railway'
  const m=install(root,p,name==='Mole'?tar:mats[k],paint?CLOSE:0)
  if(k==='slab'&&!p.geometry.attributes.terminal){
   const a=p.geometry.attributes.position,map=new Float32Array(2*a.count)
   for(let i=0;i<a.count;i++){
    v.fromBufferAttribute(a,i).applyMatrix4(m.matrix)
    map[i*2]=(v.x-west)/width;map[i*2+1]=(v.z-north)/length
   }
   p.geometry.setAttribute('terminal',new T.BufferAttribute(map,2))
  }
  sections.push({m,d:props?489:paint?1510:k==='wood'?2510:5360,box:p.geometry.boundingBox.clone().applyMatrix4(m.matrix)})
 }
 const fittings=[
  nearParts(root,gl.Fender,mats.wood,pads,475),
  nearParts(root,gl.Bollard,mats.wood,pads.filter(v=>v.bitt),263),
  nearParts(root,gl.Ladder,mats.wood,pads.filter(v=>v.ladder),214),
  nearParts(root,inner.Chassis,mats.wood,loads.filter(v=>v.on),231),
  nearParts(root,inner.Tractor,mats.wood,loads.filter(v=>v.tractor),286)]
 for(const {pt:[x,y,z]} of lights){
  lanterns.lamp(x,y-.367,z,0xffc16e,6.264,1.591)
 }
 for(const {p:[x,y,z],bitt,angle} of pads)if(bitt){
  lanterns.lamp(x-.615*Math.cos(angle),y+.297,z+.615*Math.sin(angle),0xff953f,2.234,.596)
 }
 const {intensity}=lanterns.finish(root,2906,.093,true)
 const gantries=group(root)
 const cranes=portainers(gantries,assets,picture,landCranes,7)
 const bounds=new T.Box3(V(1404,0,-14632),V(3206,78,-11726))
 const eye=V()
 root.lod=(camera,level)=>{
  root.worldToLocal(eye.copy(camera.position))
  const dist=bounds.distanceToPoint(eye),low=picture.mode==='low'
  root.visible=dist<(level===2?1730:low?4270:6420)
  if(!root.visible)return
  const scale=1/Math.max(.448,Math.tan(camera.fov*Math.PI/360)*1.81)
  const detail=(low?.483:1)*scale
  for(const {m,d,box} of sections){
   const sep=box.distanceToPoint(eye)
   m.visible=sep<d*(d>2000?1:detail)
   m.castShadow=m.visible&&sep<561&&!low
  }
  for(const draw of fittings)draw(eye,detail,low)
  gantries.visible=dist<3360
  if(gantries.visible)cranes(eye,camera)
  intensity.value=level===2?1.36:level===4?.93:.738
 }
 return root
}
