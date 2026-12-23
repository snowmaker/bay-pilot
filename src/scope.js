import {station,mainPiers,E,YB} from './east-spec.js'
const bridgeEcho=[]
for(let t=YB[0];t<=E[23];t+=14)bridgeEcho.push(station(t))
import * as T from 'three/webgpu'
import {group,mesh,paint,sign,rand} from './kit.js'
import {shore} from './chart.js'
import {routes} from './navigation.js'
import {east,localPosition} from './crossings.js'
import {position,attitude,dial,widths,sills} from './windscreen.js'
import {materialParts} from './lading.js'
import {install} from './steel.js'
import {CLOSE} from './visibility.js'
import {texture,normalView,positionViewDirection,normalize,dot,vec3,pow} from 'three/tsl'
const full=Math.PI*2
const coastline=[]
for(const island of [shore.treasure,shore.oakland]){
 for(let i=0;i<island.length;i++){
  const a=localPosition(2,...island[i]),b=localPosition(2,...island[(i+1)%island.length])
  const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/11)
  for(let j=0;j<n;j++){
   const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n
   if(x>-3100&&x<2250&&z<2880&&z>-5620)coastline.push([x,z])
  }
 }
}
export function radarRange(s){
 return s.z>850||s.z< -1220?1600:s.z>380||s.z< -238?1000:500
}
function sweep(s,g,base){
 const n=512,r=218,range=radarRange(s)
 const scale=.985*r/range,c=Math.cos(s.yaw),u=Math.sin(s.yaw)
 const sweep=(s.t*1.947)%full
 const rng=rand(32+Math.floor(s.t*4))
 function radial(x,y,a,b,d){
   const grad=g.createRadialGradient(x,y,.01,x,y,a)
   grad.addColorStop(0,b);grad.addColorStop(1,d)
   g.fillStyle=grad;g.fillRect(x-a,y-a,2*a,2*a)
 }
 g.save();g.translate(n/2,n/2)
 g.drawImage(base,-n/2,-n/2)
 g.beginPath();g.arc(0,0,r,0,full);g.clip()
 const amber='#ffd083'
 for(let i=0;i<1024;i++){
  const x=(rng()-.5)*512,y=(rng()-.5)*512
  g.fillStyle=rng()>.62?'#ff8b1a24':'#110b0025';g.fillRect(x,y,1+rng()*3,1+rng()*3)
 }
 // The return is shown in ship axes. Rings change range on approach.
 function ping(x,z,strength=.9,span=10){
  const dx=x-s.x,dz=z-s.z
  const X=scale*(c*dx+u*dz),Y=scale*(-u*dx+c*dz)
  if(Math.hypot(X,Y)>r+15)return
  const age=(sweep-Math.atan2(X,-Y)+full*2)%full
  g.globalAlpha=(.49+.51*Math.exp(-age*.563))*strength
  radial(X,Y,span*1.84,'#ffae1c','#e4560000')
  g.fillStyle='#ffec8c'
  for(let j=0;j<(strength>.51?15:2);j++)g.fillRect(X+(rng()-.5)*span*1.64,Y+(rng()-.5)*span*.76,2+rng()*5,2+rng()*4)
 }
 for(const {x,z} of bridgeEcho)ping(x,z,.195,5)
 for(const {x,z,main} of east.footings)if(!main)ping(x,z,.73,11)
 for(const {x,z} of routes[2].buoys)ping(x,z,.963,6.92)
 for(const [x,z] of coastline){
  if((x-s.x)**2+(z-s.z)**2>range**2)continue
  ping(x,z,.092,5)
 }
 for(const x of mainPiers){
  const dx=x-s.x,dz=-s.z
  const X=scale*(c*dx+u*dz),Y=scale*(-u*dx+c*dz)
  if(Math.hypot(X,Y)>r+15)continue
  g.globalAlpha=1
  radial(X,Y,28,'#2e1007','#3a170800')
  ping(x,0,1,21)
  radial(X,Y,14,'#ffffc4','#ffd65450')
 }
 g.globalAlpha=1
 g.fillStyle=amber;g.fillRect(-1,-r,2,r)
 g.beginPath();g.moveTo(0,-20);g.lineTo(5,-11);g.lineTo(5,18);g.lineTo(-5,18);g.lineTo(-5,-11);g.closePath();g.fill()
 g.rotate(sweep-Math.PI/2)
 for(let i=0;i<35;i++){
  g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-.03*(i+1),-.03*i);g.closePath()
  g.fillStyle='rgba(254,142,21,'+(.71*Math.exp(-i*.105))+')';g.fill()
 }
 const arm=g.createLinearGradient(0,0,r,0)
 arm.addColorStop(0,'#ffca69');arm.addColorStop(.73,'#fff5b9');arm.addColorStop(1,'#f68f1a')
 g.fillStyle=arm;g.fillRect(0,-2,r,3)
 radial(.9*r,-3,41,'#ffb255bc','#ff8e1400')
 radial(0,0,14,'#fff5c9','#ffae2200')
 g.restore()
}
// The edge ticks, scratch marks and compass figures belong to the
// engraving. The returns and long-persistence trace refresh independently.
function graticule(g,w,h){
 g.save();g.translate(w/2,h/2)
 g.fillStyle='#100a05';g.fillRect(-256,-256,512,512)
 const filter=g.createRadialGradient(0,-20,1,0,0,248)
 for(const [stop,c] of [[0,'#853208'],[.47,'#5b2003'],[.82,'#381104'],[.934,'#601c02'],[1,'#150902']])filter.addColorStop(stop,c)
 g.fillStyle=filter;g.fillRect(-256,-256,512,512)
 const hair=rand(3801)
 const stroke=()=>{g.strokeStyle=hair()>.5?'#ffba643d':'#00000056';g.lineWidth=hair()*1.4;g.stroke()}
 for(let i=0;i<3500;i++){
   const x=(hair()-.5)*w,y=(hair()-.5)*h
   g.fillStyle=hair()>.5?'#ffb14e35':'#11070046'
   g.fillRect(x,y,1+hair()*2,1+hair()*2)
   if(i%9===0){
    g.beginPath();g.moveTo(x,y);g.lineTo(x+(hair()-.5)*53,y+hair()*46);stroke()
   }
 }
 const ring=(r,color,wide=1.5)=>{g.strokeStyle=color;g.lineWidth=wide;g.beginPath();g.arc(0,0,r,0,full);g.stroke()}
 for(let i=1;i<=4;i++)ring(i*54.5,'#ffbc70a6',1.37)
 ring(223,'#fdb06c68');ring(245,'#eb8c47ab',2)
 for(let i=0;i<360;i++){
   const major=i%30===0
   g.strokeStyle=major?'#ffdb8583':'#ffc08cad';g.lineWidth=i%5?.84:1.68
   g.beginPath();g.moveTo(0,-218);g.lineTo(0,major?-231:i%5?-222:-226);g.stroke()
   if(major){
    g.strokeStyle='#ffac664e';g.beginPath();g.moveTo(0,-218);g.lineTo(0,0);g.stroke()
    g.font='bold 18px Arial';g.textAlign='center';g.fillStyle='#ffbf60';g.fillText(String(i),0,-228)
   }
   if(i%10===0)ring(180+hair()*53,'#f5994b20',.7+hair())
   g.rotate(full/360)
 }
 g.restore()
}
function lettering(g,w,h){
 const scale=w/.715
 g.save();g.translate(w*.5,h*.5)
 // Bright metal at the cover screws and where the operator grips the knobs.
 const dice=rand(1433)
 for(let i=0;i<1756;i++){
   let x,y
   if(i%3){
    x=(dice()>.5?-1:1)*(.343-.018*dice()**2)
    y=dice()*.584-.311
   }else{
    x=(dice()>.5?-1:1)*(.296+.031*dice())
    y=.215-Math.floor(dice()*4)*.126-.038*dice()
   }
   const k=(dice()**6+.134)*6
   g.fillStyle=dice()>.387?'#fff4ce84':'#312311cb'
   g.fillRect(x*scale,-y*scale,k*(.33+dice()),k)
 }
 for(let i=0;i<49;i++){
   const x=(dice()>.5?-1:1)*(.19+.127*dice())*scale,y=(dice()-.47)*.487*scale
   g.strokeStyle='#ffe0b455';g.lineWidth=.6+dice()*1.2
   g.beginPath();g.moveTo(x,y);g.lineTo(x+(dice()-.5)*107,y-dice()*61);g.stroke()
 }
 const write=(x,y,str,size)=>{
  g.font='bold '+size*scale+'px Arial';g.textAlign='center';g.textBaseline='middle'
  g.fillStyle='#ffdc95';g.fillText(str,x*scale,-y*scale)
 }
 for(const j of [-1,1]){
  const labels=j<0?['RANGE','SEA','GAIN','TUNE']:['BRILL','RAIN','PULSE','FOCUS']
  for(let i=0;i<4;i++)write(.311*j,.2325-i*.126,labels[i],.0154)
  write(.232*j,-.318,j<0?'MARKER':'BEARING',.012)
  write(.294*j,.267,j<0?'TYPE 16':'P.P.I.',.0113)
 }
 g.restore()
}
function glass(g,w,h){
 const rim=g.createLinearGradient(0,0,0,h)
 for(const [t,c] of [[0,'#12170e42'],[.23,'#0e141304'],[.58,'#241b0a02'],[.881,'#d8854012'],[1,'#df955827']])rim.addColorStop(t,c)
 g.fillStyle=rim;g.fillRect(0,0,w,h)
 // Weak reflections of the binnacle lamps in the bottom of the panes.
 for(const x of [.28,.78]){
  const a=w*x,b=h*1.17,r=.18*w
  const light=g.createRadialGradient(a,b,0,a,b,r*2.01)
  for(const [t,c] of [[0,'#ffc96c19'],[.47,'#ffc46e17'],[.497,'#ffa3552e'],[.522,'#8a541227'],[.54,'#e1ae6427'],[.58,'#ed8b3513'],[1,'#a36c3200']])light.addColorStop(t,c)
  g.fillStyle=light;g.fillRect(0,0,w,h)
 }
 const rng=rand(18402)
 for(let i=0;i<3510;i++){
  const u=rng(),v=rng(),x=w*u,y=h*v
  // Salt collects where the blades miss the sides and lower corners.
  const lift=1.64-Math.sqrt(Math.max(0,1.04-(u-.5)**2*2.83))*.989
  const swept=u>.11&&u<.89&&v>.172+(u-.5)**2*.992&&v<1.48-lift
  if(swept&&rng()>.043)continue
  const r=.386+rng()**3*3.46
  g.globalAlpha=.18+rng()*.57
  if(r>1.93){
   g.fillStyle='#a4bbd524';g.fillRect(x,y-rng()*81,r*.379,rng()*84)
   g.fillStyle='#19212fd9';g.beginPath();g.ellipse(x,y,r,r*1.42,0,0,full);g.fill()
   g.strokeStyle='#a8bac994';g.lineWidth=.9
   g.beginPath();g.arc(x,y,r,-1.43,1.54);g.stroke()
  }
  g.fillStyle='#ede7cfae';g.fillRect(x+r*.58,y-.4*r,r*.377+.52,r*.352+.61)
 }
 g.globalAlpha=1
}
export function scope(parent,assets,finishes){
 const root=group(parent),casework=group(root,...position)
 casework.rotation.set(...attitude)
 const mats={...finishes,rubber:new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.047})}
 for(const m of Object.values(materialParts(assets.scope)))install(m.name.startsWith('Radar')?casework:root,m,mats[m.material.name],CLOSE)
 const lamp=new T.PointLight(0xffb872,3.98,4.91,1.843)
 lamp.position.set(10.71,29.53,59.931);root.add(lamp)
 const returnLight=new T.PointLight(0xff841e,.082,1.56,1.72)
 returnLight.position.set(-.034,.039,.297);casework.add(returnLight)
 const salt=paint(832,832,glass)
 for(const [x,w] of widths){
  const p=sign(root,salt,x,(sills[1]+sills[0])*.5,58.043,w,sills[1]-sills[0],0,0,true)
  p.material.toneMapped=false;p.renderOrder=21
 }
 const plate=paint(1024,940,lettering)
 const names=sign(casework,plate,0,0,.0202,.715,.656,0,0,true)
 names.material.color.set(0xc38d4b)
 const base=paint(512,512,graticule).image
 const face=paint(512,512,()=>{})
 face.generateMipmaps=false;face.minFilter=T.LinearFilter;face.anisotropy=1
 const g=face.image.getContext('2d')
 // Shallow blown face, inside the retaining ring. The two narrow arcs
 // of specular light move in the glass as the camera crosses the wing.
 const disc=new T.RingGeometry(.00001,dial+.0023,92,10)
 const p=disc.attributes.position
 for(let j=0;j<p.count;j++)p.setZ(j,.034+.0277*(1-(p.getX(j)**2+p.getY(j)**2)/(dial*dial)))
 disc.computeVertexNormals()
 const crt=new T.MeshBasicNodeMaterial({fog:false})
 const cos=dot(normalView,positionViewDirection)
 const d=normalView.mul(cos.mul(2)).sub(positionViewDirection)
 const spot=pow(dot(d,normalize(vec3(.134,.188,.99))).max(0),176)
 const band=pow(dot(d,normalize(vec3(.177,.113,.971))).max(0),25)
 const tint=vec3(1,.456,.157).mul(spot.mul(.045).add(band.mul(.0083)))
 crt.colorNode=texture(face).rgb.mul(1.583).add(tint)
 mesh(casework,disc,crt)
 const range=paint(512,96,()=>{})
 sign(casework,range,0,-.305,.0335,.221,.0416,0,0,true)
 let last=-1,previous=0
 return {root,update(s,t){
  root.visible=s.level===2
  if(!root.visible){last=-1;return}
  const frame=Math.floor(s.t*16)
  if(frame===last)return
  if(previous!==radarRange(s)){
   previous=radarRange(s)
   const g=range.image.getContext('2d')
   g.fillStyle='#241702';g.fillRect(0,0,512,96)
   g.fillStyle='#ffdf82';g.font='bold 69px Arial';g.textAlign='center'
   g.fillText(previous/4+' m / RING',256,73,468)
   range.needsUpdate=true
  }
  sweep(s,g,base);face.needsUpdate=true;last=frame
 }}
}
