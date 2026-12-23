// Phone geometry. Attribute-major streams are expanded one time at boot.
// A single interleaved buffer serves the full view and the smaller reflection.
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {Vector3} from 'three'
import {catenary,road,anchor,half} from '../gate-spec.js'
import {halfWest,lowerFlange} from '../west-spec.js'
import {fleet} from '../fleet.js'

const sides=[-1,1]
const V=(...a)=>new Vector3(...a)
const tint=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
export function kit(){
 const p=[],ix=[]
 const face=(col,o,a,b)=>{
  const start=p.length/11,n=V().crossVectors(a,b).normalize()
  const color=Array.isArray(col)?col:tint(col)
  for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
   p.push(o.x+u*a.x+v*b.x,o.y+u*a.y+v*b.y,o.z+u*a.z+v*b.z,n.x,n.y,n.z,...color,0,0)
  }
  ix.push(start,start+1,start+2,start+2,start+1,start+3)
 }
 const box=(col,x,y,z,w,h,d,angle=0)=>{
  const o=V(x,y,z)
  const dirs=[V(Math.cos(angle),0,-Math.sin(angle)).multiplyScalar(w/2),V(0,h/2,0),V(Math.sin(angle),0,Math.cos(angle)).multiplyScalar(d/2)]
  for(let j=0;j<3;j++){
   const n=dirs[j],a=dirs[(j+1)%3],b=dirs[(j+2)%3]
   face(col,o.clone().add(n),a,b)
   face(col,o.clone().sub(n),b,a)
  }
 }
 // Pairs of intersecting strips give fine truss members a silhouette at
 // every camera bearing. Thick beams have four distinct lighted faces.
 const rod=(col,from,to,w,d=w,solid=false)=>{
  const a=V(...from),b=V(...to),o=V().lerpVectors(a,b,.5),r=b.sub(a).multiplyScalar(.5)
  const u=V().crossVectors(r,Math.abs(r.y)>r.length()*.99?Z:Y).normalize().multiplyScalar(w*.5)
  const v=V().crossVectors(r,u).normalize().multiplyScalar(d*.5)
  if(solid){
   for(const k of sides){
    face(col,o.clone().addScaledVector(v,k),r,u.clone().multiplyScalar(k))
    face(col,o.clone().addScaledVector(u,k),v,r.clone().multiplyScalar(k))
   }
  }else{face(col,o,r,u);face(col,o,v,r)}
 }
 const done=()=>{
  if(p.length>65535*11)throw Error('One phone batch exceeded the vertex limit')
  return {v:new Float32Array(p),i:new Uint16Array(ix)}
 }
 return {box,rod,face,done}
}
function suspension(west){
 const {box,rod,done}=kit(),color=west?0x898884:0xb94725,shadow=west?0x635d5e:0x892e1a
 const bottom=west?x=>lowerFlange(x):x=>road(x)-8.1
 const tower=west?halfWest:half,end=west?725:anchor
 const n=west?46:84,nSide=west?38:44
 const height=west?10.824:8.1,w=west?10:13.72
 const cable=west?x=>86+68*Math.min(1,Math.abs(x/halfWest))**2-69*Math.min(1,Math.max(0,(Math.abs(x)-halfWest)/370)):catenary
 const stations=[]
 for(let i=0;i<nSide;i++)stations.push(-end+(end-tower)*i/nSide)
 for(let i=0;i<2*n;i++)stations.push(-tower+2*tower*i/(2*n))
 for(let i=0;i<=nSide;i++)stations.push(tower+(end-tower)*i/nSide)
 for(let i=0;i+1<stations.length;i++){
  const x=stations[i],u=stations[i+1],a=bottom(x),b=bottom(u)
  box(0x514841,(x+u)*.5,(a+b)*.5+height-.54,0,u-x+.27,1.05,w*2+.68)
  if(west)box(0x494549,(x+u)*.5,(a+b)*.5+1.12,0,u-x+.21,.95,w*2)
  for(const sign of sides){
   const z=w*sign
   rod(shadow,[x,a,z],[u,b,z],.83)
   rod(color,[x,a+height,z],[u,b+height,z],1.4)
   rod(color,[x,a+(i%2?height:0),z],[u,b+(i%2?0:height),z],1.26)
   if(i%2===0||west){
    rod(color,[x,a,z],[x,a+height,z],.5)
    rod(color,[x,a+height,z],[x,cable(x),z],1.12)
   }
   rod(color,[x,cable(x),z],[u,cable(u),z],west?1.45:2.26,west?1.37:2.13,true)
  }
 }
 return done()
}
function approaches(){
 const {box,rod,done}=kit()
 for(const sign of sides){
  for(let i=0;i<6;i++){
   const x=sign*(anchor+42+i*84),y=road(x)
   box(0x7d3825,x,y-2.6,0,84.1,5.24,28)
   if(i%2===0)for(const side of sides){
    box(0xa55139,x,y/2,side*10,4.4,y,5.5)
    rod(0xb5472c,[x,12,side*10],[x,y-3,-side*10],2.8)
   }
  }
 }
 return done()
}
function sideTrusses(){
 const {box,rod,done}=kit()
 box(0x56545b,0,56.8,0,2200,2.2,21)
 for(const sign of sides)for(let j=0;j<5;j++){
  const x=(369+153*j)*sign
  box(0x827771,x,28,0,5,56,26)
  for(const z of [-10,10]){
   box(0x695e54,x+sign*76.5,74,z,154,1.3,1.3)
   for(let i=0;i<12;i++){
    const a=x+12.75*i*sign
    rod(0x967958,[a,i%2?57:74,z],[a+12.75*sign,i%2?74:57,z],1.25)
   }
  }
 }
 return done()
}
function lightDeck(){
 const {box,rod,done}=kit()
 const e=0xe6dcbc,b=0x373736
 rod(e,[0,12,-105.6],[0,25.7,-105.6],.26,.24,true)
 box(0x211815,0,25.75,-105.6,.46,.62,.46)
 box(0xff8b28,0,25.82,-105.6,.56,.22,.56)
 box(0xa71e12,1.2,24.4,-105.6,2.4,1.07,.13)
 box(0xdfdfcf,0,12,-91,9,1,6)
 for(const k of sides){
  for(const z of [-85,-93,-97]){
   box(b,k*3.3,13.2,z,1.34,1.28,2.2)
   rod(0x131b21,[k*3.3,14,z],[k*1.68,12,-105],.22)
  }
  rod(e,[k*11,11.5,-74],[0,23,-105.6],.075)
  for(let j=0;j<36;j++){
   const z=-77+j*3.67,x=k*(13.15+Math.min(1,j*.21)*2)
   box(e,x,11.55,z,.088,1.4,.093)
   box(0xb99668,x,12.24,z,.16,.109,3.82)
  }
  for(let j=0;j<10;j++){
   const z=-72+j*12.535
   box(0xb5a68a,k*13.47,11.71,z,1.25,1.87,.69)
   box(0x37332c,k*13.47,12.75,z,1.43,.34,.96)
  }
  for(let j=0;j<5;j++){
   const y=13+j*3.22
   rod(e,[k*12.3,y,58],[k*12.3,y,82],.145)
   rod(e,[k*12.3,y+.76,57],[k*12.3,y+.76,85],.145)
  }
 }
 return done()
}
function land(dem,data){
 const {step,x,z,nx,nz}=dem
 const p=[],ix=[]
 function h(i,j){
  const f=data[Math.max(0,Math.min(nx-1,i))+nx*Math.max(0,Math.min(nz-1,j))]
  return f*f/144-4
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const y=h(i,j)
  const n=V(h(i-1,j)-h(i+1,j),step*2,h(i,j-1)-h(i,j+1)).normalize()
  const grass=n.y>.912?.99:.79
  const color=(x+i*step>450&&z+j*step<1000)?[.52,.476,.42]:[.53*grass,.464*grass,.315*grass]
  p.push(x+i*step,y,z+j*step,n.x,n.y,n.z,...color,i*.7,j*.7)
 }
 // Index in tiles from side to side, keeping shared shoreline vertices.
 // Faces wholly below the waterline already fail the fragment test.
 const tiles=[]
 for(let a=1;a<nx;a+=14)for(let b=1;b<nz;b+=14){
  const first=ix.length
  for(let j=b;j<Math.min(b+14,nz);j++)for(let i=a;i<Math.min(a+14,nx);i++){
   if(Math.max(h(i,j),h(i-1,j),h(i-1,j-1),h(i,j-1))<-.17)continue
   const k=i+nx*j
   ix.push(k-nx-1,k-1,k-nx,k,k-nx,k-1)
  }
  if(first!==ix.length)tiles.push(ix.length)
 }
 return {v:new Float32Array(p),i:new Uint16Array(ix),tiles,map:'scrub'}
}
function port(){
 // Carry the existing apron underneath the far edges of the camera.
 const {box,done}=kit()
 for(const sign of sides){
  const x=sign>0?129:-150
  box(0x50473d,x+652*sign,1,-47,1297,3,1800)
 }
 box(0x50473d,0,1,-807,330,3,1297)
 return done()
}
function regatta(){
 const {box,rod,done}=kit()
 for(const {x,z,id,colour} of fleet){
  if(z< -495)continue
  const h=12+id%5
  const color=[0xf2cf89,0xfffbf1,0xd27433,0xbb4436,0x427788][colour]
  box(0x513b2b,x,1,z,3,1.8,9)
  rod(0x4b4545,[x,0,z],[x,h+1,z],.31)
  rod(color,[x,h,z],[x+2.9,4,z-1],3,2)
  box(0xe6e6dc,x,2.1,z,2.7,.74,7)
 }
 for(const x of [-54,54])for(const z of [-146,146]){
  box(0x703a1c,x,1,z,4.5,2.8,4.5)
  box(0xffc318,x,4,z,3.9,5,3.9)
  box(0xf7e700,x,9,z,1.2,8,1.2)
 }
 return done()
}
export function unpack(bytes){
 const raw=gunzipSync(bytes)
 const read=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 const size=read.getUint32(0,true)
 const {entries,dem}=JSON.parse(new TextDecoder().decode(raw.subarray(4,size+4)))
 let p=4+size
 const word=()=>{p+=2;return read.getUint16(p-2,true)}
 const parts={}
 for(const {name,map,n,min,scale,length} of entries){
  const v=new Float32Array(n*11),i=new Uint16Array(length)
  for(let j=0;j<3;j++){
   let prev=0
   for(let k=0;k<n;k++){
    prev=(prev+word())&65535
    v[k*11+j]=min[j]+scale[j]*prev
   }
  }
  for(let j=3;j<9;j++)for(let k=0;k<n;k++)v[k*11+j]=j<6?raw[p++]/127.5-1:raw[p++]/255
  if(map)for(let j=9;j<11;j++)for(let k=0;k<n;k++)v[k*11+j]=(word()<<16>>16)/16384
  for(let k=0,prev=0;k<length;k++){prev=(prev+word())&65535;i[k]=prev}
  parts[name]={v,i,map}
 }
 parts.land=land(dem,raw.subarray(p))
 parts.detail=lightDeck()
 return parts
}
export const extra={gate:()=>suspension(false),westRoad:()=>suspension(true),approach:approaches,eastRoad:sideTrusses,harbor:port,sailboats:regatta}
