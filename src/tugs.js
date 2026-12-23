import {section} from './lines.js'
import {tide} from './tide.js'
import {localPosition} from './crossings.js'
import {pads} from './outer-layout.js'
import {cargoLanding,waterfront} from './seventh.js'
import * as T from 'three/webgpu'
import {vec3,attribute} from 'three/tsl'
import {group,V,Kit,mesh,paint,sign} from './kit.js'
import {enamel,install} from './steel.js'
import {materialParts} from './lading.js'
import {CLOSE} from './visibility.js'
import {Lamps} from './lamps.js'
import {waterPoint} from './waves.js'
import {point} from './sim.js'
import {towPosition} from './towage.js'

// A continuous dynamic tube with a three-strand lay and fixed endpoints.
// Reconstruct its bight at every frame so a paused replay needs no solver.
function hawser(parent,width=.069){
 const L=19,N=7,g=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array((L+1)*N*3),3)
 const normals=new T.BufferAttribute(new Float32Array(pos.array.length),3)
 const colors=[],indices=[]
 for(let i=0;i<=L;i++)for(let j=0;j<N;j++){
  const a=i*N+j,b=i*N+(j+1)%N
  if(i<L)indices.push(a,b,a+N,b,b+N,a+N)
  const t=.68+.268*Math.cos(i*1.46+j*.913)
  colors.push(.557*t,.366*t,.186*t)
 }
 g.setAttribute('position',pos);g.setAttribute('normal',normals)
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices)
 const cord=mesh(parent,g,new T.MeshLambertMaterial({vertexColors:true}))
 cord.frustumCulled=false;cord.layers.set(CLOSE)
 const center=V(),forward=V(),side=V(),up=V(),radial=V()
 return (from,to,sag,bow=0)=>{
  const ax=to.x-from.x,az=to.z-from.z,s=1/(Math.hypot(ax,az)||1)
  for(let i=0;i<=L;i++){
   const t=i/L,k=4*t*(1-t),v=4-8*t
   center.copy(from).lerp(to,t)
   center.x+=az*s*bow*k;center.y-=sag*k;center.z-=ax*s*bow*k
   forward.set(ax+az*s*bow*v,to.y-from.y-sag*v,az-ax*s*bow*v).normalize()
   side.set(az,0,-ax).normalize()
   up.crossVectors(forward,side).normalize()
   side.crossVectors(up,forward)
   for(let j=0;j<N;j++){
    const theta=j*Math.PI*2/N
    radial.copy(up).multiplyScalar(Math.sin(theta)).addScaledVector(side,Math.cos(theta))
    normals.setXYZ(i*N+j,radial.x,radial.y,radial.z)
    radial.multiplyScalar(width).add(center)
    pos.setXYZ(i*N+j,radial.x,radial.y,radial.z)
   }
  }
  normals.needsUpdate=pos.needsUpdate=true
 }
}
function badge(parent,name){
 const letters=paint(512,128,(c,w,h)=>{
  c.fillStyle='#231f1b';c.fillRect(0,0,w,h)
  c.strokeStyle='#a68954';c.lineWidth=9;c.strokeRect(5,5,w-10,h-10)
  c.fillStyle='#ffefc3';c.font='bold 88px Arial,sans-serif';c.textAlign='center'
  c.fillText(name,w/2,94,w-26)
 })
 for(const s of [-1,1])sign(parent,letters,s*2.252,5.108,-2.69,2.358,.576,s*Math.PI/2)
 sign(parent,letters,0,5.084,-5.547,2.34,.579,Math.PI)
 sign(parent,letters,0,5.086,-.666,2.33,.574)
}
// A pair of closed roller chocks and independent double bitts on the
// outboard stringer. The line bends over each polished lower roller.
const cheeks=[[15.038,10.816,-74],[15.586,10.748,74]]
function fairleads(parent){
 const k=new Kit(),iron=0x292520,worn=0x897965
 for(const [x,y,z] of cheeks){
  k.box(iron,x-.39,y-.269,z,1.037,.21,1.791)
  k.box(iron,x-.134,y+.671,z,.54,.162,1.556)
  for(const side of [-1,1]){
   k.cyl(iron,x-.129,y+.195,z+side*.692,.172,.947)
   k.cyl(worn,x-.08,y+.278,z+side*.444,.118,.66,14)
   k.cyl(iron,x-.797,y+.146,z+side*.341,.211,.804,16)
   k.cyl(worn,x-.797,y+.539,z+side*.341,.282,.106,14)
  }
  k.rod(worn,[x-.103,y-.119,z-.623],[x-.103,y-.119,z+.623],.154,.312,16)
  k.rod(0x9b7c51,[x-.108,y+.09,z],[x-.892,y+.09,z],.068,.136,8)
 }
 k.finish(parent).layers.set(CLOSE)
}
// Bake a small warm pool of light below the eaves and over the winch once
// in model space. It moves with both tugs without extra shadow maps.
function lightDeck(parts){
 const p=V(),normal=V()
 for(const m of Object.values(parts)){
  if(!['enamel','iron','trim','hue','cloth'].includes(m.material.name))continue
  const g=m.geometry,points=g.attributes.position,n=g.attributes.normal
  const glow=new Float32Array(points.count),nm=new T.Matrix3().getNormalMatrix(m.matrixWorld)
  for(let i=0;i<points.count;i++){
   p.fromBufferAttribute(points,i).applyMatrix4(m.matrixWorld)
   normal.fromBufferAttribute(n,i).applyNormalMatrix(nm)
   const side=p.x<0?-1:1
   const pool=(x,y,z,s)=>{
    const dx=x-p.x,dy=y-p.y,dz=z-p.z
    const d=dx*dx+dy*dy+dz*dz,nd=dx*normal.x+dy*normal.y+dz*normal.z
    return Math.max(0,1-d/34)*s*(.209+.791*Math.max(0,nd/Math.sqrt(d+.015)))/(1+d)
   }
   const e=pool(side*3.68,4.25,2.112,1.54)+pool(0,5.01,6.342,1.23)+pool(side*2.683,7.45,-4.207,.57)+pool(.03,6.891,-3.81,1.195)
   glow[i]=Math.min(1,e)
  }
  g.setAttribute('warm',new T.BufferAttribute(glow,1))
 }
}
function deckLight(mat){
 const m=new T.MeshStandardNodeMaterial({color:mat.color,vertexColors:true,map:mat.map,normalMap:mat.normalMap,
  roughness:mat.roughness,metalness:mat.metalness})
 m.normalScale.copy(mat.normalScale)
 const tint=attribute('color','vec3').mul(.74).add(.061)
 m.emissiveNode=vec3(1,.431,.117).mul(tint).mul(attribute('warm','float')).mul(1.357)
 return m
}
export function makeTugs(root,ship,assets,picture){
 const parts=materialParts(assets.tugs)
 fairleads(ship)
 lightDeck(parts)
 const glass=new T.MeshStandardMaterial({color:0x90d2ef,metalness:.372,roughness:.153,vertexColors:true,emissive:0x120f09,transparent:true,opacity:.587,depthWrite:false})
 const shared={enamel:deckLight(enamel(assets,.657,.081,.498,1.612)),iron:deckLight(enamel(assets,.514,.217,.412,1.563)),
  trim:deckLight(new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:.077})),
  glass,lens:new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(3.1,3.1,3.1)}),cloth:deckLight(new T.MeshStandardMaterial({vertexColors:true,roughness:.894}))}
 const rigs=[0,1].map(i=>{
  const model=group(root),hue=enamel(assets,.623,.126,.481)
  hue.color.set(i?0xb7442a:0x116561).multiplyScalar(1.43)
  const materials={...shared,hue:deckLight(hue)},kit={}
  for(const [name,p] of Object.entries(parts)){
   kit[name]=install(model,p,materials[p.material.name],['Sheer','Stripe','Outfit'].includes(name)?0:CLOSE)
  }
  badge(model,i?'JUNEAU':'SABLE')
  const lamps=new Lamps()
  for(const s of [-1,1]){
   lamps.lamp(s*2.431,7.71,-3.31,s>0?0x2cff6a:0xff241a,2.381,2.1)
   lamps.lamp(s*2.972,4.096,2.122,0xffb35f,2.672,1.39)
  }
  for(const y of [11.705,13.05])lamps.lamp(0,y,-2.48,0xffedc9,2.031,1.792)
  lamps.lamp(.797,8.072,-4.812,0xffe4b8,3.183,1.724)
  lamps.lamp(0,4.833,12.823,0xffeacc,1.938,1.364)
  lamps.lamp(0,4.122,5.348,0xffb057,2.386,1.05)
  lamps.finish(model,750,.35,true)
  return {model,kit,line:hawser(root),position:{}}
 })
 const a=V(),b=V(),sea={},p=V()
 function update(s,t){
  for(let i=0;i<2;i++){
   const {model,line,position}=rigs[i],u=s.tugs[i]
   const o=towPosition(s,i,position)
   waterPoint(o.x,o.z,t,4,23,picture.mode!=='low',sea)
   model.position.set(o.x,sea.y*.763+.036*Math.sin(t*1.8+i),o.z)
   const sn=Math.sin(o.angle),cs=Math.cos(o.angle)
   model.rotation.set(.312*(sea.pitch*cs-sea.roll*sn)+.012*Math.sin(t*1.44+i)+o.power*.026,o.angle,
    .563*(sea.roll*cs+sea.pitch*sn)+.022*Math.cos(t*1.531+i),'YXZ')
   ship.localToWorld(a.fromArray(cheeks[i]))
   model.localToWorld(b.set(0,4.16,-12.19))
   const slack=1-Math.max(0,u.power)-.325*Math.max(0,-u.power)
   line(a,b,.26+slack*(1.491+.18*Math.sin(t*1.664+i)),slack*(.31+.11*Math.cos(t*.904+i)))
  }
 }
 function lod(camera){
  for(const {model,kit} of rigs){
   model.getWorldPosition(p)
   const d=p.distanceTo(camera.position)*Math.tan(camera.fov*.00872665)*1.73
   const low=picture.mode==='low'
   kit.Details.visible=d<(low?61:161)
   kit.Deckhands.visible=d<(low?85:214)
   kit.Bulbs.visible=d<(low?58:113)
   kit.Windows.visible=d<492
  }
 }
 return {rigs,update,lod}
}
// Bow and stern springs are made fast on a successful arrival.
// The line runs from the starboard cheek or chock to the actual
// nearest casting on the long Seventh Street berth. Only the first
// two lines are made fast in the shorter Inner Harbor turning exercise.
export function deliveryLines(){
 const {at,level}=waterfront('Delivery')
 const castings=pads.filter(q=>q.bitt&&q.side==='Delivery')
 return [[-74,-39],[74,47],[-91,-125],[97.4,133]].map(([z,v])=>{
  const choose=p=>Math.abs(p.v+2.427-cargoLanding-v)
  const post=castings.reduce((a,b)=>choose(a)<choose(b)?a:b)
  const [x,,q]=at(1.11,level,post.v+2.427+(z<0?.584:-.584))
  const [,w,,h]=section(z)
  const [u,y]=Math.abs(z)===74?cheeks[z<0?0:1]:[w-.027,h+.836]
  const p=localPosition(5,x,q)
  return {z,u,y,to:V(p.x,level+.565,p.z)}
 })
}
export function mooringLines(parent){
 const group0=group(parent),links=Array.from({length:4},()=>hawser(group0,.088))
 const a=V(),b=V(),seventh=deliveryLines()
 return s=>{
  group0.visible=s.level===4&&s.status==='won'||s.level===5&&s.docked===true
  if(!group0.visible)return
  links.forEach((link,i)=>{
   group0.children[i].visible=s.level===5||i<2
   if(s.level===5){
    const {z,u,y,to}=seventh[i]
    const e=point(s,-z,u)
    a.set(e.x,y+tide(s.t)+.098,e.z)
    link(a,to,.32+.247*i)
   }else if(i<2){
    const side=i?-1:1,end=point(s,89*side,-9.1)
    a.set(end.x,11.9,end.z);b.set(130.23,4.69,side*110)
    link(a,b,.95)
   }
  })
 }
}
