import * as T from 'three/webgpu'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export function rand(seed=1){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const boxG=new T.BoxGeometry(),color=new T.Color()
const up=V(0,1,0), a=V(),b=V(),m=new T.Matrix4(),q=new T.Quaternion(),v=V(),e=new T.Euler(),n=V(),normal=new T.Matrix3()
const cylinders=new Map()
// Static mesh assembler. All primitives in one kit become a single indexed draw.
export class Kit{
 constructor(){this.positions=[];this.normals=[];this.colors=[];this.indices=[]}
 add(geo,col,pos,scale,quat){
  m.compose(pos,quat,scale)
  normal.getNormalMatrix(m)
  color.set(col)
  const offset=this.positions.length/3, {position,normal:norm}=geo.attributes
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(m)
   this.positions.push(v.x,v.y,v.z)
   n.fromBufferAttribute(norm,i).applyNormalMatrix(normal)
   this.normals.push(n.x,n.y,n.z)
   this.colors.push(color.r,color.g,color.b)
  }
  if(geo.index)for(const i of geo.index.array)this.indices.push(offset+i)
  else for(let i=0;i<position.count;i++)this.indices.push(offset+i)
  return this
 }
 box(col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  return this.add(boxG,col,a.set(x,y,z),b.set(w,h,d),q.setFromEuler(e.set(rx,ry,rz,'YXZ')))
 }
 rod(col,p1,p2,r,d=r*2,sides=0,open=false){
  a.fromArray(p1);b.fromArray(p2).sub(a)
  const len=b.length();if(len<.0001)return this
  a.addScaledVector(b,.5)
  q.setFromUnitVectors(up,b.normalize())
  if(sides>0){
   const key=open?-sides:sides
   if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(1,1,1,sides,1,open))
   return this.add(cylinders.get(key),col,a,b.set(r,len,d*.5),q)
  }
  return this.add(boxG,col,a,b.set(r*2,len,d),q)
 }
 cyl(col,x,y,z,r,h,sides=12){
  return this.rod(col,[x,y-h/2,z],[x,y+h/2,z],r,2*r,sides)
 }
 finish(parent,material=new T.MeshLambertMaterial({vertexColors:true})){
  const g=new T.BufferGeometry()
  for(const [name,arr] of [['position',this.positions],['normal',this.normals],['color',this.colors]]){
   g.setAttribute(name,new T.Float32BufferAttribute(arr,3))
  }
  g.setIndex(this.indices)
  const mesh=new T.Mesh(g,material)
  parent.add(mesh)
  return mesh
 }
}
export function mesh(parent,geometry,material,x=0,y=0,z=0){
 const m=new T.Mesh(geometry,material);parent.add(m);m.position.set(x,y,z);return m
}
export function rgb(hex,level=1){return new T.Color(hex).multiplyScalar(level)}
// Flat shaded, wound quads and triangles for custom hulls, decks and fittings.
export function panel(kit,col,pts,flip=false,shades){
 const base=kit.positions.length/3
 const A=V().fromArray(pts[0]),B=V().fromArray(pts[1]),C=V().fromArray(pts[2])
 const N=B.sub(A).cross(C.sub(A)).normalize().multiplyScalar(flip?-1:1)
 color.set(col)
 pts.forEach((p,i)=>{
  kit.positions.push(...p);kit.normals.push(N.x,N.y,N.z)
  const k=shades?shades[i]:1
  kit.colors.push(color.r*k,color.g*k,color.b*k)
 })
 for(let i=2;i<pts.length;i++)kit.indices.push(base,base+(flip?i:i-1),base+(flip?i-1:i))
}
export function paint(w,h,fn,linear=false){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 fn(canvas.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(canvas)
 if(!linear)tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return tex
}
export function sign(parent,map,x,y,z,w,h,ry=0,rx=0,lit=false){
 const Material=lit?T.MeshBasicMaterial:T.MeshLambertMaterial
 const board=mesh(parent,new T.PlaneGeometry(w,h),new Material({map,transparent:true,depthWrite:false}),x,y,z)
 board.rotation.set(rx,ry,0,'YXZ')
 return board
}
