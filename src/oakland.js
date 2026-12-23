import {railside} from './railside.js'
import * as T from 'three/webgpu'
import {texture,vec3,attribute,smoothstep} from 'three/tsl'
import {rand,Kit,group,paint,V} from './kit.js'
import {Lamps} from './lamps.js'
import {eastBay} from './eastbay.js'
import {portainers} from './cranes.js'
import {quayFrame} from './terminal.js'
import {port} from './crossings.js'
import {materialParts} from './lading.js'
import {install} from './steel.js'
import {CLOSE} from './visibility.js'
import {doorways,masts,footings,trucks} from './yard-lights.js'
export const portOrigin=[port.x,port.z]
const ze=-416,xe=-1072,dx=1736,dz=3174
// The light spill belongs to the apron and the vertical face below it.
// Draw in surveyed metres. Only the red and green bands are sampled for
// incandescent light and baked contact shade respectively.
function sodium(lights){
 const rng=rand(5117)
 const field=paint(1024,2048,(c,w,h)=>{
  c.scale(w/dx,h/dz);c.translate(-xe,-ze)
  c.fillStyle='#000000';c.fillRect(xe,ze,dx,dz)
  c.globalCompositeOperation='lighter'
  const spot=(x,z,angle,a,b,k,ch=0)=>{
   c.save();c.translate(x,z);c.rotate(-angle);c.scale(a,b)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   const tint=ch?'rgba(0,255,0,':'rgba(255,0,0,'
   for(const [d,f] of [[0,1],[.25,.695],[.44,.422],[.72,.147],[1,0]])g.addColorStop(d,tint+(f*k)+')')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  for(const [id,x,h,z] of masts){
   const {angle,at,inner}=quayFrame(id)
   const [u,y,v]=at(x-4,h,z)
   lights.lamp(u,y,v,0xffab52,inner?8.35:6.87,inner?2.24:1.42)
   const r=inner?1:.814
   const [u1,,v1]=at(x-18,0,z),[u2,,v2]=at(1,0,z)
   spot(u1,v1,angle,32*r,23*r,r*(.57+.31*rng()))
   spot(u,v,angle,18*r,15*r,.24*r)
   spot(u2,v2,angle,3,14*r,.31*r)
  }
  for(const [x,y,z] of doorways){
   lights.lamp(x,y,z,0xffbc79,3.5,.84)
   spot(x,z,0,8,8,.48)
  }
  for(const [x,z,turn,cab] of trucks){
   c.save();c.translate(x,z);c.rotate(-turn)
   c.fillStyle='rgba(0,255,0,.442)'
   c.fillRect(-1.43,cab?-10.2:-5.89,2.86,cab?16.46:12.18);c.restore()
  }
  for(let s of [-1,1])for(const x of [s*172,s*244,s*299]){
   const z=-229
   lights.lamp(x,26,z,0xffaa50,9.1,2.51)
   spot(x,z,0,42,46,.814)
   spot(x,z-41,0,24,26,.465)
  }
  for(const [id,x,z,w,d] of footings){
   const {at,angle}=quayFrame(id)
   const [u,,v]=at(x,0,z)
   c.save();c.translate(u,v);c.rotate(-angle)
   for(let q=0;q<=10;q+=2){
    c.fillStyle='rgba(0,255,0,'+(.24-q*.021)+')'
    c.fillRect(-q,-q,w+q*2,d+2*q)
   }
   c.restore()
  }
  for(const [id,x,z] of [[0,14.72,345],[0,14.72,233],[0,14.72,120],[0,14.72,42],[1,14.75,65],[1,14.75,244],[1,14.75,321]]){
   const {at,angle}=quayFrame(id)
   for(const a of [-8.68,8.68])for(const b of [-7,7]){
    const [u,,v]=at(x+a,0,z+b)
    spot(u,v,angle,6,8,.88,1)
   }
  }
  for(const id of [0,1,2]){
   const {at,angle,l}=quayFrame(id)
   const [x,,z]=at(42.44,0,16)
   c.save();c.translate(x,z);c.rotate(-angle)
   for(let q=0;q<=4;q++){
    c.fillStyle='rgba(0,255,0,'+(.213-.029*q)+')'
    c.fillRect(-q,-q,16+q*2,l-34+q*2)
   }
   c.restore()
  }
 },true)
 field.flipY=false;field.wrapS=field.wrapT=T.ClampToEdgeWrapping
 return field
}
function terminal(root,assets,lights,picture){
 const gl=materialParts(assets.wharf)
 const signal=sodium(lights)
 const yard=new T.MeshStandardNodeMaterial({map:assets.quayside,vertexColors:true,roughness:.82,metalness:.04})
 const second=texture(assets['quayside-light'])
 const bc=texture(assets.quayside)
 const uv2=attribute('berth','vec3')
 const coverage=texture(signal,uv2.xy)
 const shade=coverage.g.mul(.731).oneMinus()
 const spill=coverage.r.mul(.93).add(.021).mul(shade)
 yard.roughnessNode=second.g.max(.239)
 yard.colorNode=bc.rgb.mul(shade)
 yard.emissiveNode=bc.rgb.mul(spill).mul(vec3(1.11,.411,.128)).mul(smoothstep(-.85,3.91,uv2.z))
   .add(vec3(1.034,.538,.217).mul(second.r))
 const types={yard,trim:new T.MeshLambertMaterial({vertexColors:true}),
  iron:new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.628}),
  boxes:new T.MeshStandardMaterial({vertexColors:true,map:assets.freight,roughness:.715,metalness:.057})}
 const groups=[]
 const pt=V()
 for(const [id,p] of Object.entries(gl)){
  if(id==='Chassis'||id==='Tractor')continue
  const style=p.material.name
  const m=install(root,p,types[style],style==='iron'||style==='boxes'?CLOSE:0)
  const a=m.geometry.attributes.position
  if(style==='yard'&&!m.geometry.attributes.berth){
   const map=new Float32Array(a.count*3)
   for(let i=0;i<a.count;i++){
    pt.fromBufferAttribute(a,i).applyMatrix4(m.matrix)
    map[i*3]=(pt.x-xe)/dx;map[i*3+1]=(pt.z-ze)/dz;map[i*3+2]=pt.y
   }
   m.geometry.setAttribute('berth',new T.BufferAttribute(map,3))
  }
  groups.push({m,style,box:m.geometry.boundingBox.clone().applyMatrix4(m.matrix)})
 }
 const chassis=[]
 const instance=new T.Matrix4(),bind=new T.Matrix4()
 for(const name of ['Chassis','Tractor']){
  const p=gl[name],units=name==='Tractor'?trucks.filter(r=>r[3]):trucks
  const m=new T.InstancedMesh(p.geometry,types.trim,units.length)
  m.name=name
  for(const [i,[x,z,turn]] of units.entries()){
   instance.makeRotationY(turn).setPosition(x,4.074,z)
   m.setMatrixAt(i,bind.multiplyMatrices(instance,p.matrixWorld))
  }
  root.add(m)
  m.layers.set(CLOSE)
  chassis.push(m)
 }
 // Three well-separated green lamps distinguish the checked fenders from
 // the long line of sodium lights illuminating the cargo apron.
 for(const z of [-126,0,126]){
  lights.lamp(130.21,9.49,z,0x74ffc1,4.46,3.36)
  lights.lamp(128.5,4.39,z,0xffc270,5.1,1.615)
 }
 return pos=>{
  const low=picture.mode==='low'
  for(const m of chassis){
   m.visible=pos.z<(low?204:556)
   m.castShadow=false
  }
  for(const {m,style,box} of groups){
   const d=box.distanceToPoint(pos)
   m.visible=d<(style==='iron'?low?235:521:style==='boxes'?low?524:941:3900)
   m.castShadow=m.visible&&d<510&&!low
  }
 }
}
export function oakland(parent,assets,picture){
 const root=group(parent,port.x,0,port.z)
 const lights=new Lamps(),eye=V()
 const town=new Kit()
 eastBay(town,lights);town.finish(root)
 const facing=terminal(root,assets,lights,picture),inland=railside(root,lights)
 const cranes=portainers(root,assets,picture,[
  [143.75,4.12,-92,'Raised'],[143.75,4.12,87,'Raised'],[143.75,4.12,164,'Working'],
  ...[-136,-24,89,167].map((z,i)=>[-164.72,4.12,-z,i%2?'Raised':'Working',Math.PI])
 ])
 lights.finish(root,2000)
 root.lod=camera=>{
  root.worldToLocal(eye.copy(camera.position))
  facing(eye);inland(eye);cranes(eye,camera)
 }
 return root
}
