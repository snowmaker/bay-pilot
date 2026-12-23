import {T,Stock,rgb,sides} from '../lib/fabrication.mjs'
import {waterfront,apronPlan,quayTop} from '../../src/seventh.js'
export {Stock,rgb,sides}
export const ivory=0xecdfc4,steel=0x65615c,white=0xffffff,honey=0xbd8544,red=0x823c23,oxide=0xb4532b,umber=0x574336,
 black=0x252531,iron=0x494745,zinc=0x9f9485,ochre=0xedac29,fade=0xb9a994,plank=0x46352d,tar=0x362f2e
export const vertical=[1,.728,.781,.957]
export function tile(id,u,v){
 return [(id%4+.009+.982*u)/4,(Math.floor(id/4)+.009+.982*v)/4]
}
export function panel(m,t,c,pts,rev=false,ao,u=0,v=0,x=1,y=1){
 m.face(c,pts,rev,ao,[[u,v],[u,y],[x,y],[x,v]].map(([s,b])=>tile(t,s,b)))
}
export function shop(key){
 const {at,l,angle,level}=waterfront(key),s=Math.sin(angle),c=Math.cos(angle)
 const local=(m,run)=>m.place(at(0,0,0),[c,0,-s],[0,1,0],[s,0,c],run)
 const base=(m,col,x,y,z,w,h,d,rx=0)=>m.box(col,...at(x,y,z),w,h,d,rx,angle,0)
 const end=(m,t,col,pts,rev,shade,u,v,x,y)=>panel(m,t,col,pts.map(p=>at(...p)),rev,shade,u,v,x,y)
 const front=(m,t,col,x,a,b,y,h,rev=false,shade=vertical)=>end(m,t,col,[[x,h,a],[x,y,a],[x,y,b],[x,h,b]],rev,shade)
 return {local,at,l,angle,level,base,end,front}
}
// Tile the irregular top of the fill. Cuts for each triangle keep the
// shared high-water line intact and avoid sampling through a texture atlas.
function cut(points,k,axis,low){
 const result=[]
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const a=points[j],b=points[i],da=a[axis]-k,db=b[axis]-k
  if((da<0)!==(db<0)){
   const t=da/(da-db)
   result.push(a.map((v,i)=>v+t*(b[i]-v)))
  }
  if((db<0)===low)result.push(b)
 }
 return result
}
export function site(m,plan=apronPlan,h=quayTop-.082){
 const pts=plan.map(p=>new T.Vector2(...p)),id=T.ShapeUtils.triangulateShape(pts,[])
 const step=36
 for(const row of id){
  const poly=row.map(j=>plan[j])
  let xs=poly.map(p=>p[0])
  for(let x=Math.floor(Math.min(...xs)/step)*step;x<Math.max(...xs);x+=step){
   const stripe=cut(cut(poly,x,0,false),x+step,0,true)
   if(!stripe.length)continue
   const ys=stripe.map(p=>p[1])
   for(let z=Math.floor(Math.min(...ys)/step)*step;z<Math.max(...ys);z+=step){
    const path=cut(cut(stripe,z,1,false),z+step,1,true).filter((p,i,a)=>{
     const q=a[(i+1)%a.length]
     return Math.hypot(q[0]-p[0],q[1]-p[1])>.0001
    })
    if(path.length<3)continue
    const a=path[0],b=path[1],d=path[2]
    const area=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
    if(Math.abs(area)<1e-7)continue
    const col=rgb(0xf4ebdf,.876+.027*Math.cos(.312*x+.059*z))
    const swap=Math.sin(.47*x+4.173*z)>0
    const st=path.map(([a,b])=>{
     const u=(a-x)/step,v=(b-z)/step
     return tile(9,swap?v:u,swap?1-u:v)
    })
    m.face(col,path.map(([a,b])=>[a,h,b]),area>0,null,st)
   }
  }
 }
}
// Five visible surfaces in the freight sheet. The destination end
// carries the shippers' doors or a refrigeration compressor.
const stripes=[[0,768],[768,384],[1152,768],[1920,192],[2112,192]]
function freight(row,kind,invert){
 const [x,w]=stripes[kind]
 return [[0,0],[0,1],[1,1],[1,0]].map(([u,v])=>[(x+6+(invert?1-u:u)*(w-12))/2304,(row*192+5+v*182)/2304])
}
export function cases(m,load){
 const {row,high,on,p:[X,Y,Z],turn}=load
 const sn=Math.sin(turn),cs=Math.cos(turn)
 const at=(x,y,z)=>[X+x*cs+z*sn,Y+y-.069,Z-x*sn+z*cs]
 for(let n=0;n<high;n++){
  const rowId=n>0?(row+3)%12:row
  const box=(ps,back,kind,sh)=>m.face(white,ps.map(a=>at(...a)),back,sh,freight(rowId,kind,back))
  const a=1.217,y=(on?1.235:0)+2.587*n,h=y+2.584,l=6.063
  const shade=[.928,.682,.697,.898]
  for(const v of sides){
   box([[v*a,h,-l],[v*a,y,-l],[v*a,y,l],[v*a,h,l]],v===1,0,shade)
   box([[-a,h,l*v],[-a,y,l*v],[a,y,l*v],[a,h,l*v]],v<0,v<0?3:4,shade)
  }
  if(n===high-1)box([[-a,h,-l],[-a,h,l],[a,h,l],[a,h,-l]],false,2,[.938,.972,.993,.917])
 }
}
