import {shoreStones,ridgeBrush} from './talus.js'
import {rockMargins,marineScrub} from './headland-bank.js'
import {rockStands} from './rock-distance.js'
import {fromRock} from './rock-spec.js'
import {clearPost,palaceSite,presidioPlots,insidePlot,onPlot} from './post-spec.js'
import {bankXYZ,bluff} from './fort-spec.js'
import {pioneer} from './city-spec.js'
import {rand} from './kit.js'
import {campusTrees} from './campus.js'
import {quayPt,roadLevel} from './navy-spec.js'
import {strata} from './stone.js'
import * as T from 'three/webgpu'
import {attribute,modelWorldMatrixInverse,cameraPosition,vec3,vec4,positionGeometry,positionWorld,uv,
 texture,vec2,mix,smoothstep,normalize,cameraViewMatrix,normalWorld,abs} from 'three/tsl'
import {materialParts} from './lading.js'
import {localPosition} from './crossings.js'
import {shadeTrees} from './island-spec.js'
import {CLOSE} from './visibility.js'

// Geometry, plan and elevation share the survey frame. Each stand can be
// culled independently. At range the terrain colour carries the scrub.
function canopy(parent,assets,details,ground){
 const main=new Uint8Array(assets.stands),trees=new Uint8Array(assets.overstory)
 const table=new Uint8Array(main.length+trees.length)
 table.set(main)
 table.set(trees,main.length)
 const cells=new Map(),map=assets.canopy
 map.anisotropy=1
 const mat=new T.MeshLambertNodeMaterial({side:T.DoubleSide,alphaTest:.326})
 const trunk=attribute('origin','vec3'),data=attribute('canopy','vec4')
 const eye=modelWorldMatrixInverse.mul(vec4(cameraPosition,1)).xz
 const direction=normalize(eye.sub(trunk.xz)),right=vec2(direction.y,direction.x.negate())
 const xz=trunk.xz.add(right.mul(positionGeometry.x).mul(data.x))
 mat.positionNode=vec3(xz.x,trunk.y.add(positionGeometry.y.mul(data.y)),xz.y)
 const stem=vec2(data.z.mod(4),data.z.div(4).floor())
 const st=uv().add(stem).mul(.25)
 const leaf=texture(map,st)
 // The lower third of a tree receives very little open sky. Bake this into
 // the receiver and bend the normal over the crown for broad skylight.
 const ao=uv().y.oneMinus().mul(.71).add(.44).mul(data.w)
 const plant=leaf.rgb.pow(.67).mul(vec3(1.04,1.02,.94))
 const shrub=smoothstep(3.98,4,data.z).oneMinus()
 mat.colorNode=plant.mul(ao.mul(.88).add(.26)).add(vec3(.055,.049,.021).mul(shrub).mul(ao))
 mat.opacityNode=leaf.a
 mat.normalNode=normalize(cameraViewMatrix.mul(vec4(0,.86,0,0)).xyz.add(vec3(uv().x.sub(.5),uv().y.oneMinus().mul(.27),.29)))
 const short=new Int16Array(table.buffer)
 for(let j=0;j<table.length;j+=10){
  const i=j/2,x=short[i]*.5,y=short[i+1]*.1,z=short[i+2]*.5
  if(j<main.length&&x>1500&&x<2800&&z< -9040&&z> -10450){
   const u=localPosition(5,x,z)
   if(shadeTrees(u.x,u.z))continue
  }
  if(clearPost(x,z))continue
  if(x> -5350&&x< -2930&&z< -3250&&z> -5840)continue
  if(x> -465&&x<75&&z< -4670&&z> -5230)continue
  if(x>974&&x<1177&&z> -133&&z<96)continue
  const herb=table[j+8]<4
  const key=Math.floor(x/1450)*256+Math.floor(z/1450)+(herb?80000:0)
  let cell=cells.get(key)
  if(!cell)cells.set(key,cell={pos:[],data:[],herb})
  cell.pos.push(x,y,z)
  cell.data.push(table[j+6]/8,table[j+7]/8,table[j+8],table[j+9]/168)
 }
 const station={pos:[],data:[],herb:false}
 for(const [u,v,h,i] of campusTrees){
  const {x,z}=quayPt(u,v)
  station.pos.push(x,roadLevel,z)
  station.data.push(h*.963,h,i,.776)
 }
 cells.set('Station',station)
 const street={pos:[],data:[],herb:false}
 const pick=rand(2704)
 // Dense crown of Pioneer Park, the gardens below Nob Hill and a line of
 // smaller trees on the Lombard and Broadway grades. Leave the top open.
 for(const [x,z,r,gap,n] of [[...pioneer,119,28,422],[3753,-5441,56,2,57],[3330,-6392,44,0,24]]){
  for(let i=0;i<n;i++){
   const a=pick()*6.283185,t=gap+Math.sqrt(pick())*(r-gap)
   const u=x+Math.cos(a)*t,v=z+Math.sin(a)*t
   const y=ground('city',u,v),h=6.8+pick()*12.49
   if(y<2.56)continue
   street.pos.push(u,y-h*.17,v)
   street.data.push(h*(.69+.63*pick()),h,4+Math.floor(pick()*12),.44+pick()*.53)
  }
 }
 cells.set('Pioneer',street)
 const avenues={pos:[],data:[],herb:false}
 const plantTree=(x,z,h)=>{
  const y=ground('city',x,z)
  if(y<2.02)return
  avenues.pos.push(x,y-h*.09,z)
  avenues.data.push(h*(.61+pick()*.49),h,5+Math.floor(pick()*11),.622+pick()*.346)
 }
 for(let i=0;i<200;i++){
  const a=pick()*6.28,r=52+pick()*132
  const x=palaceSite.x+Math.cos(a)*r,z=palaceSite.z+Math.sin(a)*r
  if(x<2061||x>2355||z> -2260||z< -2402||Math.abs(Math.hypot(x-palaceSite.x,z-palaceSite.z+98)-140)<42)continue
  plantTree(x,z,5.2+pick()*10.6)
 }
 for(let i=0;i<122;i++){
  const a=pick()*6.283185,r=pick()*18+8,f=.884+.057*Math.sin(a*5)+.038*Math.cos(3*a)
  const x=palaceSite.x+Math.sin(a)*(117*f+r),z=palaceSite.z-80+Math.cos(a)*(49*f+r)
  if(Math.hypot(x-palaceSite.x,z-palaceSite.z)>42&&z< -2429&&x>2058)plantTree(x,z,8+pick()*8.6)
 }
 const visibleYard=(x,z)=>!presidioPlots.some(p=>insidePlot(p,x,z,7))
 for(let i=0;i<98;i++){
  const u=4+pick()*61,v=-11-pick()*28
  const [x,z]=onPlot(presidioPlots[7],u,v)
  if(visibleYard(x,z))plantTree(x,z,5.4+pick()*8.3)
 }
 for(const side of [-1,1])for(let i=0;i<33;i++){
  const [x,z]=onPlot(presidioPlots[65],-28+11.45*i,side>0?37:142)
  if(visibleYard(x,z)&&z< -1460&&x>2220)plantTree(x,z,6.2+pick()*9.2)
 }
 for(let i=0;i<150;i++){
  const x=2128+pick()*505,z=-1820+pick()*562
  if(!clearPost(x,z))plantTree(x,z,7.2+pick()*10.9)
 }
 for(let i=0;i<50;i++)plantTree(1796+i*.85,-2490+i*2.11,7.4+pick()*5.67)
 cells.set('Presidio',avenues)
 // The bluff overlooking the sally port is a hand-surveyed cut, higher
 // than the underlying DEM. Anchor each stand on its own section.
 const cover=rand(382),fort={pos:[],data:[],herb:false}
 for(let i=0;i<bluff.length-1;i++){
  const n=i===4||i===5?47:73
  for(let j=0;j<n;j++){
   const t=cover(),tall=j%9===0
   if(i===1&&t>.62&&tall||i===2&&t<.449&&tall)continue
   const k=tall?.96:.082+.836*cover()
   const [x,y,z]=bankXYZ(i,t,k)
   const h=tall?4.64+cover()*5.68:1.71+cover()*2.853
   fort.pos.push(x,y-h*(tall?.324:.245),z)
   fort.data.push(h*(.846+cover()*.637),h,tall?6+Math.floor(cover()*10):Math.floor(4*cover()),.496+cover()*.467)
  }
 }
 cells.set('Battery',fort)
 const gardens=new Float32Array(assets.gardens)
 const garden={pos:[],data:[],herb:false}
 for(let i=0;i<gardens.length;i+=7){
  garden.pos.push(gardens[i],gardens[i+1],gardens[i+2])
  garden.data.push(gardens[i+3],gardens[i+4],gardens[i+5],gardens[i+6])
 }
 cells.set('Gardens',garden)
 cells.set('Coastal',marineScrub(ground))
 cells.set('Headlands',ridgeBrush(ground))
 // Group by ravine so an approach to the south face doesn't pay for
 // every tree in the gullies of the north side.
 const brush=new Float32Array(assets.copse)
 for(let j=0;j<brush.length;j+=7){
  const x=brush[j],z=brush[j+2],herb=brush[j+5]<4
  const key='Angel'+Math.floor(x/910)+'/'+Math.floor(z/910)+'/'+herb
  let cell=cells.get(key)
  if(!cell)cells.set(key,cell={pos:[],data:[],herb})
  cell.pos.push(x,brush[j+1],z)
  cell.data.push(brush[j+3],brush[j+4],brush[j+5],brush[j+6])
 }
 for(const {pos,data,herb} of cells.values()){
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-.55,-.038,0,.55,-.038,0,.55,1.096,0,-.55,1.096,0],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2))
  g.setAttribute('origin',new T.InstancedBufferAttribute(new Float32Array(pos),3))
  g.setAttribute('canopy',new T.InstancedBufferAttribute(new Float32Array(data),4))
  g.instanceCount=pos.length/3
  g.setIndex([0,1,2,0,2,3])
  g.boundingBox=new T.Box3().setFromArray(pos).expandByScalar(38)
  g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
  const m=new T.Mesh(g,mat)
  m.name=herb?'Underbrush':'Evergreens'
  m.layers.set(CLOSE)
  m.receiveShadow=true
  parent.add(m)
  details.push({m,box:g.boundingBox,far:herb?1390:3910,low:herb?0:1830})
 }
}
function rocks(parent,assets,ground){
 const parts=materialParts(assets.outcrops)
 const seaStone=new T.MeshStandardNodeMaterial({roughness:.86,metalness:0,vertexColors:true})
 const p=positionWorld,n=normalWorld
 const w=abs(n).pow(3)
 const weights=w.div(w.x.add(w.y).add(w.z).max(.001))
 const skew=p.y.mul(.0231)
 const rock=strata(assets,n,p.zy.mul(vec2(.127,-.196)).add(vec2(skew,0)),p.xz.mul(.159),
  p.xy.mul(vec2(.126,-.183)).sub(vec2(skew,0)),weights,1.488)
 seaStone.normalNode=rock.light
 const film=smoothstep(.86,4.2,p.y)
 const streak=texture(assets.chert,p.xz.add(vec2(p.y,p.y)).mul(.039)).a
 seaStone.colorNode=rock.tint.rgb.mul(vec3(1.7,1.91,2.17)).mul(film.mul(.643).add(.45))
  .mul(streak.mul(.534).add(.698))
 seaStone.roughnessNode=film.mul(.46).add(.426)
 const main=shoreStones(new Float32Array(assets.scree),ground),island=new Float32Array(assets.bluffs)
 const bank=new Float32Array(assets.shinglebank),toe=rockMargins()
 const data=new Float32Array(main.length+island.length+bank.length+toe.length)
 data.set(main);data.set(island,main.length);data.set(bank,main.length+island.length)
 data.set(toe,data.length-toe.length)
 const rocks=[],e=new T.Euler(),rot=new T.Quaternion()
 for(let j=0;j<data.length;j+=11){
  const [id,x,y,z,w,h,d,pitch,a,roll,tone]=data.subarray(j,j+11)
  // The unobstructed intertidal sand beside the active airstrip.
  if(x>1650&&x<1817&&z< -1055&&z> -2380)continue
  if(x> -854&&x< -749&&z>75&&z<255&&y>45&&id===0)continue
  if(x> -475&&x<85&&z< -4670&&z> -5230){
   const [u,v]=fromRock(x,z)
   if(u> -96&&u<182&&v< -49||v> -55&&v<63&&u> -235&&u<235||h>17)continue
  }
  const rotation=rot.setFromEuler(e.set(pitch,a,roll,'YXZ'))
  const basis=new T.Matrix4().compose(new T.Vector3(x,y,z),rotation,new T.Vector3(w,h,d))
  rocks.push({id,basis,tone,width:Math.max(w,h,d)})
 }
 return rockStands(parent,parts,seaStone,rocks)
}
export function foreshore(parent,assets,ground){
 const details=[]
 canopy(parent,assets,details,ground)
 const stones=rocks(parent,assets,ground)
 return (eye,isLow,reach,camera)=>{
  stones(eye,isLow,reach,camera)
  for(const {m,box,far,low} of details){
   const limit=Math.min(reach,isLow?low:far)
   m.visible=limit>0&&box.distanceToPoint(eye)<limit
  }
 }
}
