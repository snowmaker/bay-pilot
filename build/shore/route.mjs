// Narrow carriageways above the actual quantized ground. At each station
// an exposed drop gets a battered footing, an open guard rail and posts.
import {T,V,sides} from '../lib/fabrication.mjs'
import {ground} from './topo.mjs'
import {street} from '../../src/island-spec.js'
import {islandLanes} from '../../src/depot-spec.js'
export const routes=[]
const section=(s,t,h=0)=>[s.x+t*s.nz,s.y+h,s.z-t*s.nx]
for(const [w,path] of islandLanes){
 const curve=new T.CatmullRomCurve3(path.map(([x,z,y])=>V(x,y,z)))
 const n=Math.round(curve.getLength()/5.395)
 const line=[]
 for(let i=0;i<=n;i++){
  const t=i/n,v=curve.getPointAt(t),f=curve.getTangentAt(t)
  const q=Math.hypot(f.x,f.z),s={x:v.x,z:v.z,y:v.y,nx:f.x/q,nz:f.z/q,w}
  const land=[-w*.5,-w*.25,0,w*.25,w*.5].map(t=>{
   const [x,,z]=section(s,t)
   return ground(x,z)
  })
  s.bed=land
  const h=Math.max(...land)
  // Constrain small survey steps, except where a road becomes a raised slip.
  s.y=Math.max(h+.231,Math.min(v.y,h+3.866))
  if(h<2.1)s.y=Math.max(s.y,3.848)
  line.push(s)
 }
 // Spread short rises in either direction along the road. Keep the centre
 // tangent flat through curves, in particular over the west end of the bore.
 for(let pass=0;pass<4;pass++){
  for(let i=1;i<line.length;i++)line[i].y=Math.max(line[i].y,line[i-1].y-.833)
  line.reverse()
 }
 for(let i=1;i<line.length-1;i++){
  const s=line[i],y=line[i-1].y*.303+line[i+1].y*.303+.394*s.y
  s.y=Math.max(...s.bed.map(h=>h+.117),y)
 }
 if(routes.length<2){
  const start=routes.length===0
  for(let j=0;j<8;j++){
   const s=start?line[j]:line[line.length-1-j],k=j/8
   s.y=(street(s.x)-(start?0:8.1534)+.09)*(1-k)+s.y*k
   s.open=j<6
  }
 }
 routes.push(line)
}
export function roadCut(x,z,w){
 for(const line of routes)for(const p of line)if((x-p.x)**2+(z-p.z)**2<(p.w*.5+w)**2)return true
 return false
}
export function switchback({c,k,f}){
 for(const line of routes){
  for(let i=0;i<line.length-1;i++){
   const a=line[i],b=line[i+1],w=a.w/2
   // Tangent (+X) crossed with transverse (-Z) runs up the exposed face.
   c.face(0x787573,[section(a,-w),section(b,-w),section(b,w),section(a,w)])
   if(a.w>6.1&&i%2===0)f.beam(0xc4ac73,section(a,0,.033),section(b,0,.033),.035,.128,[a.nz,0,-a.nx])
   for(const t of sides){
    const drop=(v)=>v.y-(t<0?v.bed[0]:v.bed[4])
    const toe=v=>section(v,t*(w+.202),v.open?-1.201:-Math.max(1.39,drop(v)+1.231))
    c.face(0x93897c,[section(a,t*w),section(b,t*w),toe(b),toe(a)],t<0,[.837,.817,.416,.389])
    const bar=(v,h)=>section(v,t*(w-.133),h)
    c.beam(0xbbb4a1,bar(a,.071),bar(b,.071),.192,.239,[a.nz,0,-a.nx])
    if(!a.open&&Math.max(drop(a),drop(b))>1.46){
     k.beam(0xafaea4,bar(a,.701),bar(b,.701),.219,.079,[a.nz,0,-a.nx])
     f.box(0x66625a,...bar(a,.432),.12,.843,.149)
    }
   }
   if(a.open){
    c.beam(0x888275,section(a,0,-.813),section(b,0,-.813),.835,w*1.995,[a.nz,0,-a.nx])
    if(i%3===1)c.box(0x968d7e,a.x,a.y-5.1,a.z,1.437,9.929,1.47)
   }
  }
 }
}
