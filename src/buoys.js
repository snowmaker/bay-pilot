// A 9-foot steel bell buoy with an oil-weathered band at the waterline.
// The same station record supplies the painted number, lamp and chart.
import * as T from 'three/webgpu'
import {positionLocal,uniform,sin,vec3,cos} from 'three/tsl'
import {routes} from './navigation.js'
import {group} from './kit.js'
import {Lamps} from './lamps.js'
import {materialParts} from './lading.js'
import {enamel,install} from './steel.js'
import {CLOSE} from './visibility.js'
import {waterPoint} from './waves.js'
import {tide} from './tide.js'
import {flags,stakes} from './fleet.js'
const qtr=Math.PI*.5
function pennants(){
 const g=new T.BufferGeometry(),pts=[],uv=[],ind=[]
 for(let i=0;i<=28;i++)for(let j=0;j<=8;j++){
  const u=i/28,v=j/8
  pts.push(u*3.716,(.5-v)*(1-u*.963)*2.397,0);uv.push(u,v)
  if(i<28&&j<8){
   const a=i*9+j
   ind.push(a,a+1,a+9,a+1,a+10,a+9)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind)
 const fabric=new T.MeshStandardNodeMaterial({side:T.DoubleSide,color:0xffba12,roughness:.834,flatShading:true})
 const time=uniform(0),folds=positionLocal.x.mul(3.124).sub(time.mul(6.513)).add(positionLocal.y.mul(.936))
 const flaps=cos(folds).mul(.109).add(sin(folds.mul(.537)).mul(.185))
 const height=sin(folds.mul(.474)).mul(.064).sub(.077)
 fabric.positionNode=positionLocal.add(vec3(0,height,flaps).mul(positionLocal.x))
 return {g,fabric,time}
}
function enamelware(assets){
 const parts=materialParts(assets.beacons)
 const paint=enamel(assets,.53,.075,.624,1.635)
 const fouling=new T.MeshStandardMaterial({map:assets.daymarks,vertexColors:true,metalness:.068,roughness:.68})
 fouling.color.setScalar(1.318)
 const label=new T.MeshStandardMaterial({map:assets.daymarks,vertexColors:true,metalness:.086,roughness:.542})
 label.color.setScalar(1.287)
 const faces={}
 function stencil(name,id){
  const stamp=name+id
  if(faces[stamp])return faces[stamp]
  const src=parts[name],g=src.geometry.clone(),st=g.attributes.uv
  for(let i=0;i<st.count;i++){
   const n=name==='Hold'?20+Math.floor(i/4)%2:id
   st.setXY(i,((n%4)*256+st.getX(i)*256)/1024,(Math.floor(n/4)*116+st.getY(i)*116)/1024)
  }
  return faces[stamp]={geometry:g,name:stamp,matrixWorld:src.matrixWorld}
 }
 return {parts,paint,fouling,label,stencil}
}
export function marks(scene,assets,picture){
 const {parts,paint,fouling,label,stencil}=enamelware(assets)
 const rigs=new Map(),flag=pennants()
 const models=new Map()
 function body(name){
   const k=group(scene)
   const shell=install(k,parts[name],paint)
   const boot=parts[name+'Boot']&&install(k,parts[name+'Boot'],fouling)
   const bell=parts[name+'Bell']&&install(k,parts[name+'Bell'],paint,CLOSE)
   for(const m of [shell,boot,bell])if(m)m.castShadow=m.receiveShadow=true
   k.removeFromParent()
   models.set(name,k)
   return k
 }
 function marker(root,p,level){
  const {x,z,red,number}=p
  if(!p.kind&&!(number>=1&&number<=20))throw Error('Missing daymark '+number)
  const name=p.kind||(red?'Starboard':'Port'),station=name==='Station',shoal=name==='Shoal'
  const model=(models.get(name)||body(name)).clone()
  model.rotation.order="ZXY"
  root.add(model);model.position.set(x,0,z)
  const bell=model.getObjectByName(name+'Bell')
  const sign=install(model,station?stencil('Hold',20):shoal?stencil('Warning',22):stencil('Number',number-1),label)
  sign.receiveShadow=true
  let light,cloth
  if(station){
    cloth=new T.Mesh(flag.g,flag.fabric)
    cloth.position.set(0,6.813,0)
    cloth.frustumCulled=false;cloth.castShadow=true
    model.add(cloth)
  }else if(!shoal){
    const bulb=new Lamps()
    bulb.lamp(0,4.54,0,red?0xff1c0a:0x0bf972,red?6.31:5.71,red?5.77:3.93)
    // Keep a discernible coloured lens against the backlit morning sea.
    // This changes the optical halo only. Fog and close work use the
    // normal lamp falloff and the same steel buoy at every distance.
    light=bulb.finish(model,2950,.37,true,level===1?(red?.0134:.0103):undefined)
  }
  return {model,p,light,cloth,bell}
 }
 const rig=(level,r)=>{
  const root=group(scene),by=r.buoys.map(p=>marker(root,p,level))
  if(level===3)for(const [kind,points] of [['Station',flags],['Shoal',stakes]])for(const [i,[x,z]] of points.entries()){
    by.push(marker(root,{x,z,number:i+20,kind}))
  }
  rigs.set(r,{root,by})
 }
 let current
 function update(s,t){
  const r=routes[s.level]
  if(r&&!rigs.has(r))rig(s.level,r)
  current=rigs.get(r)
  for(const k of rigs.values())k.root.visible=k===current
  if(!current)return
  flag.time.value=t
  for(const {model,p,light,cloth} of current.by){
   const phase=p.number*1.58+t
   model.rotation.y=.163*Math.cos(phase*.43)+p.number*qtr
   if(cloth)cloth.rotation.y=.488-model.rotation.y+.174*Math.sin(t*1.17+p.number*2)
   if(light)light.intensity.value=((t+p.number*.131)%3<.79?1:.185)*(s.level===3?.49:1)
  }
 }
 const sample={}
 update.lod=(camera,s,t)=>{
  if(!current)return
  const far=s.level===2?1850:3460
  const fine=picture.mode==='low'?101:259

  const base=s.level===5?tide(s.t):0
  for(const {model,bell,p} of current.by){
   const d=model.position.distanceToSquared(camera.position)
   model.visible=d<far*far
   if(!model.visible)continue
   const a=waterPoint(p.x,p.z,t,s.level,Math.sqrt(d),picture.reflections,sample)
   const phase=p.number*1.58+t
   model.position.set(a.x,base+a.y-.046,a.z)
   model.rotation.z=.71*a.roll+.037*Math.sin(phase*1.9)+.017
   model.rotation.x=.71*a.pitch+.021*Math.sin(t*1.61+p.number*2.46)
   if(bell)bell.visible=d<fine*fine
  }
 }
 // HUD callouts project the same lamp transform used by the renderer.
 update.buoy=mark=>current?.by.find(item=>item.p===mark)?.model
 return update
}
