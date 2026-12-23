import {shop,vertical,sides,white,ivory,steel,zinc,iron,umber,oxide,plank,tar,fade,black,rgb} from './tiles.mjs'
import {up} from '../lib/fabrication.mjs'
// Long low transit houses break the continuous parapet. True slopes,
// glazing on the ridge lantern and pier-side truck doors cast a shadow
// over the return aprons. The port name is painted onto the roof fascia.
export function shed([side,v,x,d,w,len,t],skin,trim,fine,rng,index){
 const {at,l,level,base,end,front,angle}=shop(side)
 const y=level-.13,height=y+len,top=height+w*.079
 const n=Math.round(d/15.26),q=d/n
 const sb=side==='Army',name=index===0||index===2||index===6||side==='Outer'
 const eave=sb?0xdbc9ab:0xb7afa1
 const frontColor=rgb(white,t===1?1.081:.974)
 base(trim,tar,x+w*.5,y-.277,v+d*.5,w+2.946,.68,d+3.55)
 for(let i=0;i<n;i++){
  const a=v+i*q,b=a+q,k=i%4!==1? t:t===1?2:3
  for(const s of sides){
   const u=s<0?x:x+w,o=s<0?x-1:x+w+1
   const tone=rgb(frontColor,.871+.162*rng())
   front(skin,k,tone,u,a,b,y,height,s>0)
   const g=sb||t===1?5:4
   end(skin,g,rgb(white,g===4?.75+.186*rng():.854+.073*rng()),
    [[o,height+.039,a],[o,height+.039,b],[x+w*.5,top,b],[x+w*.5,top,a]],s>0,[.91,.9,1,.97])
   base(fine,eave,u+.102*s,(height+y)*.5,a,.422,len,.519)
   base(fine,iron,u+.316*s,y+len*.336,a+.222,.18,len*.67,.207)
   if(i%3!==2&&s===-1){
    // Loading porch with cantilevered tie rods.
    const h=y+len*.579
    base(trim,steel,u-2.114,h,a+q*.5,4.993,.197,q)
    base(fine,0x8a674b,u-4.472,h-.049,a+q*.5,.197,.347,q)
    for(const z of [a+.79,b-.773])fine.beam(iron,at(u-.201,h+1.923,z),at(u-4.446,h,z),.117,.092)
   }
  }
 }
 for(const s of sides){
  const u=x+w*.5+s*w*.5
  base(trim,iron,u+s*.912,height-.133,v+d*.5,.27,.527,d+.12)
  base(trim,eave,u+s*.378,height-.51,v+d*.5,.813,.677,d+.294)
  const z=s<0?v:v+d
  for(let i=0;i<3;i++){
   const a=x+w*i/3,b=a+w/3
   end(skin,3,frontColor,[[a,height,z],[a,y,z],[b,y,z],[b,height,z]],s<0,vertical)
  }
  trim.face(zinc,[[x,height,z],[x+w,height,z],[x+w*.5,top,z]].map(p=>at(...p)),s<0)
  for(const a of [x,x+w])trim.beam(iron,at(a,height,z),at(x+w*.5,top,z),.57,.32)
 }
 const h=top+.611
 base(trim,zinc,x+w*.5,h,v+d*.5,5.47,2.528,d-5)
 for(const s of sides)base(trim,0x413b39,x+w*.5+s*2.753,h+.17,v+d*.5,.101,1.255,d-6.5)
 base(trim,steel,x+w*.5,h+1.481,v+d*.5,6.973,.458,d-3)
 for(let i=1;i<n;i++){
  const a=v+i*q
  base(fine,eave,x+w*.5,h,a,5.845,2.357,.317)
  if(i%2===0){
   const u=x+w*.738
   trim.axle(iron,at(u,top-.61,a),up,.906,2.568,8)
   trim.axle(zinc,at(u,top+.719,a),up,1.237,.318,8)
  }
 }
 if(name){
  const u=x-.671,mid=v+d*.5,size=sb?55:42
  const h=height+2.511
  base(trim,iron,u+.111,h,mid,1.307,5.493,size+1.11)
  end(skin,15,white,[[u-.556,h+2.56,mid-size*.5],[u-.556,h-2.56,mid-size*.5],
   [u-.556,h-2.56,mid+size*.5],[u-.556,h+2.56,mid+size*.5]],false,[1,.984,.982,1],0,.006,1,.247)
  for(let j=-2;j<=2;j++){
   const z=mid+j*size/4.32
   fine.beam(steel,at(u+.411,h+2.073,z),at(u+6.398,height+.917,z),.176,.166)
  }
 }
}
// A set of riveted cylindrical oil tanks and their floating roof rims.
// Reuse the weathered tank, shed and galvanised sheet portions of the atlas.
export function tank(key,x,z,r,height,skin,trim,fine,rng){
 const {at,base,level}=shop(key),a=level-.479,y=level+height
 const n=20
 const color=rgb([0xffe7c9,0xc7c2b5,0xe6ded4,0xacafb0][Math.trunc(rng()*4)],.9+rng()*.226)
 const p=(i,y,k=r)=>at(x+k*Math.cos(i*2*Math.PI/n),y,z+k*Math.sin(i*2*Math.PI/n))
 for(let i=0;i<n;i++){
  const u=i%5/5,v=u+.2,t=i*Math.PI*2/n
  const cell=(x,y)=>[(.012+.976*x)/4,(3.012+.976*y)/4]
  skin.face(color,[p(i,y),p(i,a),p(i+1,a),p(i+1,y)],true,[1,.696,.706,.969],[cell(u,0),cell(u,1),cell(v,1),cell(v,0)])
  if(i%2===0)fine.beam(iron,p(i,y),p(i,y+1.517),.136,.103)
  fine.beam(iron,p(i,y+1.426),p(i+1,y+1.426),.094,.102,up)
 }
 trim.axle(0x56453d,at(x,a,z),up,r+.823,2.01,16)
 trim.axle(zinc,at(x,y,z),up,r+.179,.346,20)
 trim.axle(steel,at(x,y+.207,z),up,r-.57,.277,20)
 base(trim,iron,x-r,(a+y)*.5,z,1.045,height+2,1.522)
 base(trim,steel,x-r-.957,y+.232,z,3.037,.643,3.816)
 for(const k of sides)base(fine,steel,x-r-.814,(a+y)*.5,z+k*.515,.217,height+1,.24)
}
