import * as T from 'three/webgpu'
import {group,paint,sign,rand} from './kit.js'
import {Lamps} from './lamps.js'
import {materialParts} from './lading.js'
import {CLOSE,REFLECTED} from './visibility.js'
import {rockCentre,rockBearing,towerFoot,waterTank,raisedTank} from './rock-spec.js'

function lettering(island){
 // In 1970 the hand painted occupation slogans were still new. The dock
 // sign sits above the arches and the faded inscription follows the tank.
 const r=rand(19691120)
 const scrawl=(g,value,x,y,w,h,c='#51332a')=>{
  g.font=h+'px sans-serif'
  g.fillStyle=c
  g.textAlign='center'
  const step=w/value.length
  for(let j=0;j<value.length;j++){
   g.save()
   g.translate(x+step*(j-(value.length-1)/2),y+r()*h*.086)
   g.rotate((r()-.5)*.148)
   g.scale(.956,.93+.14*r())
   g.fillText(value[j],0,0,step*1.056)
   g.restore()
  }
 }
 const dock=paint(768,512,(g,w)=>{
  scrawl(g,'INDIANS',384,72,417,86)
  scrawl(g,'WELCOME',384,156,484,93)
  g.strokeStyle='#5c4a3b';g.lineWidth=3;g.strokeRect(241,173,276,155)
  g.textAlign='center';g.fillStyle='#493727'
  g.font='bold 33px serif'
  g.fillText('UNITED STATES',379,205,254)
  g.fillText('PROPERTY',379,237,209)
  g.font='16px sans-serif'
  for(let j=0;j<4;j++)g.fillText(['PERSONS PROCURING OR','CONCEALING ESCAPE OF','PRISONERS ARE SUBJECT','TO PROSECUTION'][j],379,258+18*j,254)
  scrawl(g,'INDIAN',375,199,214,43,'#873622')
  scrawl(g,'INDIAN',245,483,459,146)
  scrawl(g,'LAND',605,438,253,113)
 })
 const board=sign(island,dock,14,11.466,-82.277,7.27,4.27,Math.PI)
 board.layers.set(CLOSE)
 const writing=paint(2048,256,(g,w)=>{
  scrawl(g,'PEACE AND FREEDOM   •   WELCOME',w/2,91,1902,56,'#964d39')
  scrawl(g,'HOME OF THE FREE INDIAN LAND',w/2,184,1956,87,'#7b372a')
 })
 const [x,y,z]=waterTank
 const shape=new T.CylinderGeometry(6.989,6.989,4.26,64,1,true,Math.PI-1.99,3.981)
 const mark=new T.Mesh(shape,new T.MeshLambertMaterial({map:writing,transparent:true,depthWrite:false,opacity:.89}))
 mark.position.set(x,y+raisedTank-3.685,z)
 mark.layers.set(CLOSE);island.add(mark)
 return [board,mark]
}

export function rock(parent,assets,picture,day){
 const island=group(parent,rockCentre[0],0,rockCentre[1])
 island.rotation.y=rockBearing
 const coating=(map,gain=1)=>{
  const m=new T.MeshLambertMaterial({vertexColors:true})
  if(map)m.map=assets[map]
  m.color.setScalar(gain)
  return m
 }
 const neutral=coating(null,1.153)
 const surface={plain:neutral,trim:neutral,vista:neutral,stone:coating('caisson',1.503),
  roof:coating('shingle',2.26),lime:coating('clapboard',1.758)}
 const parts=[],painted=lettering(island)
 for(const [key,m] of Object.entries(materialParts(assets.alcatraz))){
  const kind=m.material.name
  if(!surface[kind])throw Error('Alcatraz finish '+kind)
  const mesh=new T.Mesh(m.geometry,surface[kind])
  mesh.matrixAutoUpdate=false
  mesh.matrix.copy(m.matrixWorld)
  mesh.layers.set(kind==='vista'?REFLECTED:CLOSE)
  mesh.name='Alcatraz '+key
  parts.push({mesh,kind,tower:key.startsWith('Beacon')})
  island.add(mesh)
 }
 const light=new Lamps(),[x,y,z]=towerFoot
 // Four apertures around the lantern so the point source isn't buried
 // inside the opaque daylight model. Culling follows the channel haze.
 for(const s of [-1,1]){
  light.lamp(x+s*1.59,y+25.883,z,0xfff1d2,8.26,1.35)
  light.lamp(x,y+25.883,z+s*1.59,0xfff1d2,8.26,1.35)
 }
 const lamp=light.finish(island,6500,0,true)
 return eye=>{
  const d=eye.distanceTo(island.position),low=picture.mode==='low'
  for(const {mesh,kind,tower} of parts){
   const full=d<(low?1580:tower?3240:2670)
   if(kind==='vista'){
    mesh.visible=d<(low?4680:7110)
    mesh.layers.set(full?REFLECTED:0)
   }else mesh.visible=full&&(kind!=='trim'||d<(low?589:1260))
  }
  for(const item of painted)item.visible=d<(low?615:1410)
  lamp.m.visible=d<6810
  lamp.intensity.value=.45+.55*(1-day.value)
 }
}
