// Section, runway and access fittings for Oakland's A-frame cranes.
// Profiles are in the transverse plane, with Z along the water front.
import {Fitting} from '../lib/turning.mjs'
import {T,V,sides,turn,up,right,aft,unit,slide,cross} from '../lib/fabrication.mjs'
export const stock=name=>new Fitting(name,4.661)
export const red=0xdc692e,oxide=0xaa4d26,edge=0xe5813f,dark=0x422823,steel=0x645347,graphite=0x302d2a,
 tin=0x908577,zinc=0xb1a598,rope=0x514d45,gold=0xe9a640,ivory=0xe9d9b7,teal=0x425f5a,ochre=0xc7832c
export const mid=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
export const tone=(c,t)=>new T.Color(c).multiplyScalar(t)
const {abs,sin,cos,hypot}=Math
// Roll a box section with a change of width and depth. The welds
// interrupt long edges and the plate joints wrap around all four faces.
export function girder(m,p,q,dims,sizes,col=red,axis=aft,segments=2,fine=null){
 const vec=unit(p,q),u=cross(vec,axis),v=cross(u,vec)
 const corner=(a,b,t,f=0)=>{
  const [w,d]=mid(dims,sizes,t)
  return slide(slide(mid(p,q,t),u,(w*.5+f)*a),v,(d*.5+f)*b)
 }
 const ring=t=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>corner(a,b,t))
 const first=ring(0),last=ring(1)
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  const c=tone(col,[.85,1.052,.973,.938][i])
  m.face(c,[first[i],first[j],last[j],last[i]])
 }
 m.face(tone(col,.77),first,true)
 m.face(tone(col,1.124),last)
 if(!fine)return
 for(const side of sides)for(const s of sides){
  fine.beam(tone(col,1.177),corner(side,s,0),corner(side,s,1),.042,.052,axis)
 }
 for(let j=0;j<segments;j++){
  const t=(j+.168)/(segments-.632)
  if(t>1)continue
  for(const s of sides){
   fine.beam(tone(col,.72),corner(s,1,t,.019),corner(s,-1,t,.019),.081,.066,vec)
   fine.beam(tone(col,.82),corner(1,s,t,.019),corner(-1,s,t,.019),.083,.064,vec)
  }
 }
}
export function ladder(k,p,h,{dx=1,r=.286,gated=true,axis=right}={}){
 const a=axis,step=cross(a,up)
 const point=(x,y,z=0)=>slide(slide(slide(p,step,x),up,y),a,z*dx)
 for(const s of sides)k.tube(edge,point(r*s,0),point(r*s,h+.95),.041,7)
 const steps=Math.ceil(h/.316)
 for(let i=0;i<steps;i++)k.tube(tin,point(-r,h*i/steps),point(r,h*i/steps),.027,6,true)
 for(let i=.2;i<h-.2;i+=2.26){
  for(const s of sides)k.beam(oxide,point(r*s,i),point(r*s,i,-.458),.07,.08)
 }
 if(!gated||h<2) return
 for(let i=1.987;i<h+.75;i+=1.082){
  const hoops=Array.from({length:11},(_,j)=>point(.429*cos(.1*Math.PI*j),i,.441+.429*sin(.1*Math.PI*j)))
  k.pipe(red,[point(r,i),...hoops,point(-r,i)],.025,5)
 }
 for(const t of [.175,.5,.825]){
  const x=cos(t*Math.PI)*.429,z=.441+.429*sin(t*Math.PI)
  k.beam(edge,point(x,1.94,z),point(x,h+.46,z),.038,.027)
 }
}
export function guard(k,p,q,h=1.06,color=ivory,step=1.87){
 const a=V(...p).distanceTo(V(...q)),n=Math.ceil(a/step)
 if(!n)return
 for(let i=0;i<=n;i++){
  const v=mid(p,q,i/n)
  k.beam(color,v,slide(v,up,h),.046,.048)
 }
 for(const y of [h*.49,h])k.beam(color,slide(p,up,y),slide(q,up,y),.04,.046)
}
export function tackle(k,p,axis,r,n=14){
 k.axle(steel,p,axis,r,.17,n)
 for(const s of sides){
  k.axle(oxide,slide(p,axis,.086*s),axis,1.06*r,.04,n)
  k.axle(edge,slide(p,axis,.128*s),axis,.36*r,.122,10)
  k.axle(tin,slide(p,axis,.22*s),axis,.209*r,.075,9)
 }
}
export function face(k,p,u,v,w,h,x,y,bx,by,col=0xffffff){
 const path=[[-1,-1],[1,-1],[1,1],[-1,1]]
 k.face(col,path.map(([a,b])=>slide(slide(p,u,a*w*.5),v,b*h*.5)),false,null,
  path.map(([a,b])=>[(a>0?bx:x)/1024,(b<0?by:y)/1024]))
}
export function stay(m,c,p,q,width=.048,bow=.139,n=8){
 const pts=Array.from({length:n+1},(_,i)=>{const t=i/n
  return slide(mid(p,q,t),up,-4*bow*t*(1-t))})
 m.pipe(c,pts,width,6)
}
export function grating(m,p,w,d,heavy=false){
 const [x,y,z]=p
 m.box(steel,x,y,z,w,.083,d)
 for(const s of sides){
  m.box(oxide,x+w*.495*s,y,z,.066,.173,d)
  m.box(oxide,x,y,z+d*.495*s,w,.173,.065)
 }
 if(heavy)for(let i=-.45*w;i<.46*w;i+=.209)m.box(tin,x+i,y+.048,z,.022,.025,d)
}
