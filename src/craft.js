import {group,Kit,panel} from './kit.js'

export const rubber=0x151c21,cream=0xe9dbbc,coal=0x262e34,
 orange=0xe75220,teak=0x825034,glass=0x172a37,brass=0xb18956
export const signs=[-1,1]
/* Plate a small displacement hull. Each station describes a position along
   the keel, the half beam there and the local sheer height. */
export function smallHull(k,rows,base,top,deck=teak){
 const levels=[[-1,.62],[-.11,.88],[.18,.95],[.72,1],[.94,.996],[1,.991]]
 const colors=[0x9e3324,base,top,rubber,top]
 function point(st,s,i){
  const [z,x,y]=st,[f,b]=levels[i]
  return [x*b*s,f*y,z]
 }
 const last=levels.length-1
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j]
  for(let s of signs)for(let i=0;i<last;i++){
   panel(k,colors[i],[point(a,s,i),point(a,s,i+1),point(b,s,i+1),point(b,s,i)],s<0,[.71,1,1,.81])
   if(i===3)k.rod(rubber,point(a,s,i+1),point(b,s,i+1),.118,.22,6)
  }
  panel(k,deck,[point(a,-1,last),point(b,-1,last),point(b,1,last),point(a,1,last)])
 }
 for(let i=0;i<last;i++)for(let r of [rows[0],rows.at(-1)]){
  panel(k,colors[i],[point(r,-1,i),point(r,1,i),point(r,1,i+1),point(r,-1,i+1)],r===rows[0])
 }
}
export function lifeRing(root,x,y,z,angle=0,r=.42){
 const base=group(root,x,y,z)
 base.rotation.y=angle
 const k=new Kit()
 for(let i=0;i<20;i++){
  const pos=j=>[Math.cos(.1*Math.PI*j)*r,Math.sin(.1*Math.PI*j)*r,0]
  k.rod(i%5<1?cream:orange,pos(i),pos(i+1),r*.22,r*.44,7)
 }
 k.finish(base)
}
