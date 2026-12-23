// Keep land lines lighter than any course or light marking. Draw from the
// same shore and terminal surveys used by the 3D world, once per sheet.
import {contours} from './contours.js'
import {localPosition} from './crossings.js'
import {quayPt} from './navy-spec.js'
import {billets,streets} from './campus.js'
import {quayFaces,quayFrame} from './terminal.js'
import {footings} from './yard-lights.js'
import {rows} from './outer-layout.js'
import {waterfront} from './seventh.js'

export function geography(c,n,layout,land) {
 const {to,pos,scale}=layout
 const ground=(x,z)=>to(localPosition(n,x,z))
 function draw(points,stroke,width,fill=''){
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
 }
 const wall=(at,u,v)=>{
  const [x,,z]=at(u,0,v)
  return n===4?pos(x,z):ground(x,z)
 }
 const warehouse=(at,x,z,w,d)=>draw([
  wall(at,x,z),wall(at,x+w,z),wall(at,x+w,z+d),wall(at,x,z+d)
 ],'#4d4a388a',1.8,'#6653374d')
 c.save()
 c.beginPath()
 for(const poly of land){
  c.moveTo(...poly[0])
  for(const p of poly)c.lineTo(...p)
  c.closePath()
 }
 c.clip()
 if(n===4){
   for(const [id,x,z,w,d] of footings)warehouse(quayFrame(id).at,x,z,w,d)
   for(let id=0;id<quayFaces.length;id++){
    const {at,l,inner}=quayFrame(id)
    const k=inner?30:13
    draw([wall(at,k,0),wall(at,k,l)],'#58452d73',2.2)
    draw([wall(at,k+8,0),wall(at,k+8,l)],'#67533880',1.1)
    if(!inner){
     c.setLineDash([2,4])
     draw([wall(at,9.72,0),wall(at,9.72,l)],'#48453988',4)
     c.setLineDash([])
    }
   }
   for(const [x,z,w,d] of [[-327,76,15,703],[308,220,19,987],[0,-330,723,16],[-524,0,23,1340]]){
    const [u,v]=pos(x-w/2,z-d/2)
    c.strokeStyle='#63533970';c.lineWidth=1.25
    c.strokeRect(u,v,-d*scale,w*scale)
   }
 }else{
   for(const row of contours){
    if(scale<.215&&row[0]%2===0&&row[0]%5)continue
    const trace=[]
    let visible=false
    for(let j=1;j<row.length;j+=2){
     const t=ground(row[j]*16-6208,row[j+1]*16-17856)
     if(t[0]>=-32&&t[0]<=1320&&t[1]>36&&t[1]<815)visible=true
     trace.push(t)
    }
    if(visible)draw(trace,'#82623f72',row[0]%5===0?1.9:1.08)
   }
   if(n===2||n===5){
    const grid=(x,z)=>{const a=quayPt(x,z);return ground(a.x,a.z)}
    for(const [w,street] of streets)draw(street.map(q=>grid(...q)),'#68513784',Math.max(1,w*scale))
    const at=(x,z,w,d,a)=>{
     const cs=Math.cos(a),sn=Math.sin(a)
     const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>grid(x+(cs*w*u+sn*d*v)/2,z+(cs*d*v-sn*w*u)/2))
     draw(corners,'#5a48363b',1.2,'#674f3338')
    }
    for(const b of billets)at(b.x,b.z,b.w,b.d,b.a)
    for(const [x,z] of [[1282,616],[1271,397]])at(x,z,68,101,0)
   }
   if(n===5)for(const [site,parks] of Object.entries(rows)){
    const {at}=waterfront(site)
    for(const [v,end,w,m] of parks)
     for(let i=0;i<m;i++)warehouse(at,34+i*w/m,v,w*.59/m,end-v)
   }
 }
 c.restore()
}

export function rule(c,n,scale){
 const d=scale<.16?1000:scale<.37?500:scale<.73?250:scale<1.45?200:100
 const [x,y]=n===1||n===2?[68,686]:[67,183]
 c.save();c.translate(x,y)
 c.lineWidth=1.9;c.strokeStyle=c.fillStyle='#31474b'
 const l=d*scale/4
 for(let i=0;i<4;i++){
  c.fillStyle=i%2?'#faf4dd':'#33474b'
  c.fillRect(i*l,0,l,7)
  c.strokeRect(i*l,0,l,7)
 }
 c.font='bold 21px Arial, sans-serif'
 c.textAlign='left'
 c.letterSpacing='.35px'
 c.fillStyle='#253f41';c.strokeStyle='#fcf5dc';c.lineWidth=4
 const label=d+' m'
 c.strokeText(label,0,-9);c.fillText(label,0,-9)
 c.restore()
}
