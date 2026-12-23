// Pack flat, metre-scaled surfaces in a single light map. We only bake
// indirect contact. Direct light and reflections still turn with the ship.
import {Stock,up,right,aft,translate,slide,cross,unit,V} from './fabrication.mjs'
import {visibility} from './occlude.mjs'
import {writeFileSync} from 'node:fs'
export function coating(name,px=23,W=2048,pad=4){
 const panels=[],sheet=new Stock('sides')
 function add(a,b,h,col=0xffffff,flag='',v=up){
  const u=unit(a,b),n=cross(u,v),l=V(...a).distanceTo(V(...b))
  const point=(x,y,z=0)=>translate(a,u,v,n,x,y,z)
  const panel={a,u,v,n,l,h,col,flag,point,width:Math.max(3,Math.round(l*px)),height:Math.max(3,Math.round(h*px))}
  panels.push(panel)
  return panel
 }
 function exportSheet(casters,options={}){
  let next=0,lines=[]
  panels.sort((a,b)=>b.height-a.height||b.width-a.width)
  for(const item of panels){
   const w=item.width+pad*2,h=item.height+pad*2
   if(w>W)throw Error('Atlas width')
   let line=lines.find(l=>l.h>=h&&l.x+w<=W)
   if(!line){line={x:0,y:next,h};lines.push(line);next+=h}
   item.x=line.x+pad;item.y=line.y+pad
   line.x+=w
  }
  const H=4*Math.ceil(next/4)
  const pixels=panels.reduce((n,p)=>n+p.height*p.width,0)
  console.log(name,panels.length+' panels, '+W+' x '+H+', '+Math.round(pixels*100/W/H)+'% coverage')
  const positions=new Float32Array(3*pixels),normals=new Float32Array(3*pixels)
  let cursor=0
  for(const p of panels){
   const {point,l,h,n,flag,x,y,width,height,col}=p
   sheet.face(col,[point(0,h),point(0,0),point(l,0),point(l,h)],false,undefined,[
     [x/W,y/H],[x/W,(y+height)/H],[(x+width)/W,(y+height)/H],[(x+width)/W,y/H]
   ])
   for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const u=l*(i+.5)/width,v=h*(1-(j+.5)/height)
    for(let k=0;k<3;k++){
     positions[cursor]=p.a[k]+p.u[k]*u+p.v[k]*v
     normals[cursor]=n[k];cursor++
    }
   }
  }
  const edges=visibility([sheet,...casters],[{positions,normals}],options.rays||28,options.radius||2.11,options.bias||.009)
  writeFileSync('work/v2/'+name+'-surface.bin',Buffer.from(edges.buffer))
  writeFileSync('work/v2/'+name+'-surface.json',JSON.stringify({panels,W,H,px,pad}))
  return sheet
 }
 return {add,exportSheet,panels,sheet}
}
