// Clip the triangles of the original survey in bridge coordinates. Each
// portal has a floor and an independently sampled hill above it. A single
// height field would drape a triangle across the opening like a curtain.
import {localPosition} from '../../src/crossings.js'
import {mouth,link,match,cut,street} from '../../src/island-spec.js'
const start=link+1.33,end=mouth-1.33
const stations=[cut-11,cut,link-36,link-12,start,start+8,end-8,end,mouth+12,mouth+43,match]
const edges=[-37,-27,-16,-12.956,0,12.956,16,27,37]
function part(points,index,t){
 const a=[],b=[]
 let p=points.at(-1),d=p[index]-t
 for(const q of points){
  const f=q[index]-t
  if(d*f< -1e-10){
   const v=d/(d-f)
   const z=p.map((x,i)=>x+(q[i]-x)*v)
   z[index]=t
   a.push(z);b.push(z)
  }
  if(f<=0)a.push(q)
  if(f>=0)b.push(q)
  p=q;d=f
 }
 return [a,b]
}
function slices(p,index,limits,fn){
 let lo=Math.min(...p.map(q=>q[index])),hi=Math.max(...p.map(q=>q[index]))
 for(const t of limits)if(t>lo+1e-6&&t<hi-1e-6&&p.length>=3){
  const [a,b]=part(p,index,t)
  if(a.length>=3)fn(a)
  p=b;lo=t
 }
 if(p.length>=3)fn(p)
}
function it(x){return Math.max(0,Math.min(1,x))}
function trim(v,ceiling){
 const a=v[11],z=Math.abs(v[12]),h=v[1],grade=street(a)
 if(z>=37||a<=cut-11||a>=match)return h
 const d=it((37-z)/21)
 if(ceiling){
  const abut=it((12-Math.min(a-start,end-a))/8)
  // Tuck the edge inside the spandrel at the top of the three arches.
  const shoulder=grade+12.307-1.43*it((z-12)/9)
  return h+d*((shoulder-h)*abut+Math.max(0,shoulder-h)*(1-abut))
 }
 const approach=it((a-cut+11)/35)*it((match-a)/33)
 const level=grade-10.081
 return h-it((27-z)/14)*approach*Math.max(0,h-level)
}
export function carveIsland(data,tri){
 const extra=[],idx=[],map=new Map(),attr=new Map()
 const get=i=>{
  if(attr.has(i))return attr.get(i)
  const p=Array.from(data.subarray(i*11,i*11+11))
  const {x,z}=localPosition(5,p[0],p[2])
  p.push(x,z)
  attr.set(i,p)
  return p
 }
 function vertex(p,top){
  const y=trim(p,top),id=Math.round(p[0]*1e4)+'/'+Math.round(p[2]*1e4)+'/'+Math.round(y*100)
  if(map.has(id))return map.get(id)
  const i=(data.length+extra.length)/11
  const q=p.slice(0,11)
  if(Math.abs(q[1]-y)>.5){
   q[6]*=.86
   q[8]=Math.max(q[8],.39)
  }
  q[1]=y
  extra.push(...q)
  map.set(id,i)
  return i
 }
 function append(p){
  const x=p.reduce((s,v)=>s+v[11],0)/p.length
  const ids=p.map(q=>vertex(q,x>=start&&x<=end))
  for(let j=2;j<p.length;j++)if(ids[0]!==ids[j-1]&&ids[0]!==ids[j]&&ids[j-1]!==ids[j])
    idx.push(ids[0],ids[j-1],ids[j])
 }
 // A slice can also terminate on an unmodified triangle. Identify all
 // such boundary edges before clipping. Otherwise a rounded midpoint and
 // an uncut edge no longer touch after 16-bit position quantization.
 const borders=new Set(),outside=[],size=data.length/11
 const edge=(a,b)=>Math.min(a,b)*size+Math.max(a,b)
 for(let i=0;i<tri.length;i+=3){
  const a=tri[i],b=tri[i+1],c=tri[i+2]
  const x=data[a*11],z=data[a*11+2]
  if(x<1530||x>3035||z<-10660||z>-9020){idx.push(a,b,c);continue}
  const p=[get(a),get(b),get(c)]
  if(p.every(v=>v[11]<cut-15)||p.every(v=>v[11]>match+11)||p.every(v=>v[12]>52)||p.every(v=>v[12]< -52)){
   outside.push(i);continue
  }
  for(let j=0;j<3;j++){
   const key=edge(tri[i+j],tri[i+(j+1)%3])
   if(borders.has(key))borders.delete(key)
   else borders.add(key)
  }
  slices(p,11,stations,poly=>slices(poly,12,edges,append))
 }
 for(const i of outside){
  const ids=[tri[i],tri[i+1],tri[i+2]]
  const ring=[]
  for(let j=0;j<3;j++){
   const a=ids[j],b=ids[(j+1)%3]
   ring.push(a)
   if(!borders.has(edge(a,b)))continue
   const p=get(a),q=get(b),stops=[]
   for(const [k,planes] of [[11,stations],[12,edges]])for(const limit of planes){
    const t=(limit-p[k])/(q[k]-p[k])
    if(t>1e-7&&t<1-1e-7)stops.push(t)
   }
   for(const t of stops.sort((x,y)=>x-y)){
    const mid=p.map((v,k)=>v+(q[k]-v)*t)
    const id=vertex(mid,false)
    if(id!==ring.at(-1))ring.push(id)
   }
  }
  if(ring.length===3){idx.push(...ring);continue}
  const p=ids.map(get)
  const center=vertex(p[0].map((v,j)=>(v+p[1][j]+p[2][j])/3),false)
  for(let j=0;j<ring.length;j++)idx.push(ring[j],ring[(j+1)%ring.length],center)
 }
 const points=new Float32Array(data.length+extra.length)
 points.set(data)
 points.set(extra,data.length)
 return [points,new Uint32Array(idx)]
}
