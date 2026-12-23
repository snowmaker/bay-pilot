import * as T from 'three/webgpu'
import {paint,mesh} from './kit.js'
const sides=[-1,1]
export function watch(k,x,y,z,dir=1){
 const coat=0x263243
 for(const a of sides){
  k.rod(0x202332,[x+a*.165,y+.1,z+.059*a],[x+a*.108,y+.91,z],.089,.18,6)
  k.box(0x121722,x+a*.165,y+.085,z+.074*dir+.059*a,.18,.17,.34)
  k.rod(coat,[x+a*.209,y+1.32,z],[x+a*.259,y+1,z+.11*dir],.085,.174,6)
  k.rod(coat,[x+a*.26,y+1.01,z+.11*dir],[x+a*.145,y+1.04,z+.36*dir],.066,.16,6)
 }
 k.cyl(coat,x,y+1.07,z,.246,.74,7)
 k.cyl(0x172636,x,y+1.435,z,.198,.156,7)
 k.cyl(0x192232,x,y+.932,z,.254,.09,7)
 k.cyl(0x182330,x,y+.76,z,.274,.23,7)
 k.cyl(0x8c5334,x,y+1.58,z+.043*dir,.134,.267,8)
 k.cyl(0x392a20,x,y+1.67,z-.001*dir,.14,.103,8)
 k.cyl(0x141c27,x,y+1.723,z+.041*dir,.168,.103,8)
 k.box(0x141d29,x,y+1.696,z+.185*dir,.24,.04,.153)
}
export function ensignPrint(){
 return paint(380,200,(g,w,h)=>{
  g.fillStyle='#f5eed8';g.fillRect(0,0,w,h)
  g.fillStyle='#ad3029'
  for(let i=0;i<13;i+=2)g.fillRect(0,h*i/13,w,h/13)
  g.fillStyle='#233b61';g.fillRect(0,0,152,h*7/13)
  g.fillStyle='#ede6d4'
  for(let i=0;i<9;i++)for(let j=0;j<(i%2?5:6);j++){
   g.beginPath()
   const x=12.67*(1+2*j+i%2),y=10.77*(1+i)
   for(let a=0;a<10;a++){
    const b=a*Math.PI/5,r=a%2?2.15:5.17
    g.lineTo(x+r*Math.sin(b),y-r*Math.cos(b))
   }
   g.closePath();g.fill()
  }
 })
}
export function ensign(parent){
 const tex=ensignPrint()
 const g=new T.PlaneGeometry(1,1,14,3)
 const flag=mesh(parent,g,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}),0,18.83,107.1)
 const p=g.attributes.position
 g.boundingSphere=new T.Sphere(new T.Vector3(),5)
 return (s,t)=>{
  const angle=.90+Math.sin(t*.74)*.21-.034*s.u,lean=1-Math.min(.61,Math.abs(s.u)*.066)
  for(let j=0;j<=3;j++)for(let i=0;i<=14;i++){
   const u=i/14,b=.5-j/3,l=u*4.02,d=u*(Math.sin(t*7.33-u*7+b*.35)*.39+Math.sin(t*11-u*13+b*.71)*.092)
   p.setXYZ(j*15+i,Math.sin(angle)*l+Math.cos(angle)*d,b*2.1-u*lean+Math.sin(4.2*t-u*7)*.15*u,
    Math.cos(angle)*l-Math.sin(angle)*d)
  }
  p.needsUpdate=true;g.computeVertexNormals()
 }
}
