// Carvel yacht and launch sections. Each deck-edge station is given
// as a half beam and height. Derivatives agree across neighbouring frames.
import {sides,surface,turn,slide,up,rgb} from './fabrication.mjs'
import {patch} from './marine.mjs'
export function sections(stations,{keel=-.71,fore=1.43,run=-2.64,round=3.9,entry=.632}={}){
 const bow=stations[0][0],stern=stations.at(-1)[0]
 const span=stern-bow
 function sample(z,k){
  let j=0
  while(j<stations.length-2&&z>stations[j+1][0])j++
  const a=stations[j],b=stations[j+1],p=stations[j-1]||a,q=stations[j+2]||b,t=(z-a[0])/(b[0]-a[0])
  return a[k]+t*t*(3-2*t)*(b[k]-a[k])+t*(1-t)*(b[0]-a[0])*((1-t)*(b[k]-p[k])/(b[0]-p[0])-t*(q[k]-a[k])/(q[0]-a[0]))
 }
 const width=z=>sample(z,1)
 const height=z=>sample(z,2)
 function plate(z,s,t=0,edge=0){
  const entryFrac=Math.max(0,1-(z-bow)/(span*.624)),sternFrac=Math.max(0,1-(stern-z)/(span*.423))
  const a=width(z),h=height(z)
  const b=1-t*(.146+entry*entryFrac**3+.074*sternFrac)
  const v=Math.sqrt(Math.max(0,1-t**round))
  return [s*(a*b*v+.008+edge),h+(keel-h)*t,z+t*(fore*entryFrac**3+run*sternFrac**3)]
 }
 const tag=(z,s,y,edge=0)=>plate(z,s,(height(z)-y)/(height(z)-keel),edge)
 const at=(z,s=1,u=1,v=0)=>[width(z)*u*s,height(z)+v,z]
 function shell(k,{n=42,m=8,cap,coat,boot,trim,rub,hue,thick=.024,well}){
  const zAt=i=>bow+span*i/n
  for(const s of sides){
   patch(k,surface(n,m,(i,j)=>{
    const z=zAt(i),p=plate(z,s,j/m)
    return [p,[p[2],-p[1]],rgb(coat,.98-.224*j/m)]
   },s>0))
   for(const [y0,y1,color] of [[keel,.104,boot],[.104,.143,trim],[.143,.179,hue]]){
    if(!color)continue
    patch(k,surface(n,1,(i,j)=>{
     const z=zAt(i),p=tag(z,s,j?y1:y0,.006)
     return [p,[p[2],-p[1]],color]
    },s<0))
   }
   const rail=Array.from({length:n+1},(_,i)=>at(zAt(i),s,1,-thick))
   k.pipe(rub,rail,thick,6)
   k.pipe(hue,rail.map(x=>slide(x,up,-3.21*thick)),thick*.277,5)
  }
  // Transom has a narrow taper toward the rudder stock.
  for(const z of [bow,stern]){
   patch(k,surface(1,m,(i,j)=>{
    const t=j/m,p=plate(z,i?1:-1,t)
    return [p,[i,t],p[1]>.067?coat:boot]
   },z===bow))
   k.tube(rub,at(z,-1),at(z,1),thick,6)
  }
  function lay(z0,z1,s){
   const span=Math.max(2,Math.round(n*(z1-z0)/(stern-bow)))
   patch(k,surface(span,2,(i,j)=>{
    const z=z0+(z1-z0)*i/span,p=at(z,j-1,1,j===1?.019:0)
    if(s)p[0]=s*(well.w+j*.5*(width(z)-well.w))
    return [p,[p[0],p[2]],cap]
   },s===-1?false:true))
  }
  if(well){
   const {z0,z1,w,y}=well
   lay(bow,z0);lay(z1,stern);lay(z0,z1,-1);lay(z0,z1,1)
   for(const s of sides)k.box(0x975e3d,s*w,.5*(y+1.173),(z0+z1)*.5,.058,1.173-y,z1-z0)
   for(const z of [z0,z1])k.box(0x955535,0,.5*(y+.962),z,w*2,.962-y,.049)
   k.box(0x79492a,0,y-.061,(z0+z1)*.5,w*2,.122,z1-z0)
   for(let i=-4;i<=4;i++)k.box(0x342918,i*.139,y+.001,(z0+z1)*.5,.006,.003,z1-z0)
  }else lay(bow,stern)

 }
 return {shell,width,height,plate,tag,at,bow,stern,span}
}
// A slightly raked house with the leading corners eased and a raised roof.
export function doghouse(k,rows,white,edge,pale,roof=.026){
 const point=([z,w,y],s)=>[s*w,y,z]
 for(let i=1;i<rows.length;i++){
  const [p,q]=[rows[i-1],rows[i]]
  for(const s of sides){
   k.face(white,[point(p[0],s),point(p[1],s),point(q[1],s),point(q[0],s)],s<0,[.678,.936,.936,.702])
   if(roof)k.tube(edge,point(p[1],s),point(q[1],s),roof,7)
  }
  k.face(pale,[point(p[1],-1),point(q[1],-1),point(q[1],1),point(p[1],1)])
 }
 for(const row of [rows[0],rows.at(-1)]){
  const [p,q]=row
  k.face(white,[point(p,-1),point(p,1),point(q,1),point(q,-1)],row===rows[0],[.71,.71,.93,.93])
  if(roof)k.tube(edge,point(q,-1),point(q,1),roof,7)
 }
}
// Upstanding stainless wire pulpit and the lifelines along its deck edge.
export function pulpit(k,model,z0,z1,n,h,style={}){
 const {step=.946,paint=0xb9b5a6,r=.015,wire=0x77766f,w=.006}=style
 for(const s of sides){
   const rail=[]
   for(let i=0;i<=n;i++){
    const z=z0+(z1-z0)*i/n,a=model.at(z,s,step,.013),b=slide(a,up,h)
    rail.push(b)
    k.tube(paint,a,b,r,6)
    k.axle(wire,a,up,r*1.97,.046,7)
    if(i)k.tube(wire,slide(rail[i-1],up,-h*.417),slide(b,up,-h*.417),w,5)
   }
   k.pipe(paint,rail,r,6)
 }
}
export function chair(k,p,c=0x6c4930){
 k.cyl(0x8a8376,...p,.056,.61,12)
 k.box(c,p[0],p[1]+.312,p[2],.405,.106,.391)
 k.box(c,p[0],p[1]+.49,p[2]+.167,.413,.31,.085,-.072)
}
