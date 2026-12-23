// Small foundry of stock shapes. All models stay in metres until Meshopt.
import {Form,T,V,sides,rgb} from './model.mjs'
export {Form,T,V,sides,rgb}
export const pi=Math.PI,turn=2*pi,up=[0,1,0],right=[1,0,0],aft=[0,0,1]
export const sum=(p,q)=>p.map((x,i)=>x+q[i])
export const scaled=(p,s)=>p.map(x=>x*s)
export const slide=(p,v,d)=>p.map((x,i)=>x+v[i]*d)
export const unit=(a,b)=>V(...b).sub(V(...a)).normalize().toArray()
export const cross=(a,b)=>V(...a).cross(V(...b)).normalize().toArray()
export const translate=(p,u,v,n,x=0,y=0,z=0)=>slide(slide(slide(p,u,x),v,y),n,z)
const rings=new Map()
export class Stock extends Form{
 tube(c,a,b,r,n=8,open=false){return this.rod(c,a,b,r,r*2,n,open)}
 axle(c,p,axis,r,len,n=12,open=false){return this.tube(c,slide(p,axis,-len*.5),slide(p,axis,len*.5),r,n,open)}
 ring(c,p,normal,r,t=0.02,steps=16,f=6,sx=1,sy=1){
  const id=[r,t,steps,f].join()
  if(!rings.has(id))rings.set(id,new T.TorusGeometry(r,t,f,steps))
  const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),V(...normal).normalize())
  return this.add(rings.get(id),c,V(...p),V(sx,sy,1),q)
 }
 sphere(c,p,r,w=r,d=r,n=10){
  return this.add(new T.SphereGeometry(1,n,Math.round(n*.6)),c,V(...p),V(r,w,d),new T.Quaternion())
 }
 pipe(c,pts,r,n=6,steps=0,cycle=false){
  if(steps){
   const path=new T.CatmullRomCurve3(pts.map(p=>V(...p)),cycle)
   return this.add(new T.TubeGeometry(path,steps,r,n,cycle),c,V(),V(1,1,1),new T.Quaternion())
  }
  for(let j=0;j<pts.length-1;j++)this.tube(c,pts[j],pts[j+1],r,n,true)
  return this
 }
 // Work in a local frame and transform only the new faces, including normals.
 place(p,x,y,z,fn){
  const i=this.positions.length,q=new T.Matrix4().makeBasis(V(...x),V(...y),V(...z)),m=new T.Matrix3().getNormalMatrix(q)
  q.setPosition(V(...p))
  const start=this.indices.length
  fn(this)
  const v=V()
  for(let j=i;j<this.positions.length;j+=3){
   v.fromArray(this.positions,j).applyMatrix4(q).toArray(this.positions,j)
   v.fromArray(this.normals,j).applyMatrix3(m).normalize().toArray(this.normals,j)
  }
  if(q.determinant()<0)for(let j=start;j<this.indices.length;j+=3){
   const ind=this.indices
   ;[ind[j],ind[j+2]]=[ind[j+2],ind[j]]
  }
  return this
 }
}
export function surface(m,n,make,flip=false){
 const position=[],normal=[],uv=[],color=[],index=[]
 for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
  const [p,st,col,dir]=make(i,j)
  const tint=col?.isColor?col:new T.Color(col??0xffffff)
  position.push(...p);uv.push(...st);color.push(tint.r,tint.g,tint.b)
  if(dir)normal.push(...dir)
  if(i===m||j===n)continue
  const a=(n+1)*i+j,b=a+1,c=a+n+1,d=c+1
  if(flip)index.push(a,c,b,b,c,d)
  else index.push(a,b,c,b,d,c)
 }
 if(!normal.length){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setIndex(index)
  g.computeVertexNormals();normal.push(...g.attributes.normal.array)
 }
 return {position,normal,uv,color,index}
}
