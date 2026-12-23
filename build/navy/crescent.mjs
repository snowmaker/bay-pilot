// The seaplane terminal became Building One. A truncated U, stepped
// central clerestory, eleven tall casements and an eight-sided tower.
// All radii use the same centre in the entrance court.
import {up,aft,sides} from '../lib/fabrication.mjs'
import {orient} from '../shore/quarters.mjs'
import {airhead,roadLevel as Y,innerRadius as I,terminalRadius as R} from '../../src/navy-spec.js'
import {inlay} from '../lib/inlay.mjs'
const PI=Math.PI,light=0xeadcc3,deep=0xafa18b,pearl=0xf1e9d7,
 steel=0x635d54,copper=0x836748,recess=0x5f5149,pane=0x2f444e,mullion=0x726554
const point=(a,r,h)=>[Math.sin(a)*r,h,-Math.cos(a)*r]
function sector(o,col,a,b,r0,r1,base,top,n=20,cap=col){
 for(let i=0;i<n;i++){
  const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n
  const plane=(r,h)=>[point(p,r,h),point(q,r,h)]
  for(const r of [r0,r1])o.face(col,[...plane(r,base),...plane(r,top).reverse()],r===r1,[.838,.838,1,1])
  o.face(cap,[...plane(r0,top),...plane(r1,top).reverse()])
  o.face(recess,[...plane(r0,base),...plane(r1,base).reverse()],true)
 }
 for(const t of [a,b])o.face(col,[point(t,r0,base),point(t,r1,base),point(t,r1,top),point(t,r0,top)],t===a)
}
function shade(f,a,r,cb,outer=false){
 const c=Math.cos(a),s=Math.sin(a),k=outer?-1:1
 f.place(point(a,r,0),[k*c,0,k*s],up,[-s*k,0,c*k],cb)
}
function casement(g,w,h,b,n,m,grill=false){
 const y=b+h*.5
 g.box(recess,0,y,.036,w+.184,h+.176,.127)
 g.box(pane,0,y,.112,w,h,.12)
 g.box(light,0,b-.082,.143,w+.335,.124,.376)
 for(let i=0;i<=n;i++)g.box(mullion,(i/n-.5)*w,y,.176,.042,h+.084,.048)
 for(let i=0;i<=m;i++)g.box(steel,0,b+h*i/m,.179,w+.067,.042,.045)
 if(grill){
  for(const t of sides){
   g.box(pearl,t*(w*.5+.228),y,.12,.113,h+1.146,.414)
   g.box(light,t*(w*.5+.412),y,.094,.093,h+1.258,.313)
   for(let i=0;i<3;i++){
    const x=t*(.084+i*.127)
    g.box(copper,x,y,.218,.035,h-.771-i*.478,.059)
   }
   for(let j=0;j<2;j++){
    const a=[0,b+1.301+j*3.972,.246],c=[t*.751,a[1]+1.352,.246]
    g.beam(copper,a,c,.044,.044,aft)
    g.beam(copper,c,[t*.086,a[1]+.702,.246],.044,.044,aft)
   }
  }
 }
}
function facade({c,k,f}){
 const core=.605,full=1.438
 sector(c,light,-full,full,I,R,-1.492,9.67,52,deep)
 sector(c,pearl,-full,full,I-.17,R+.132,9.498,9.903,52,steel)
 sector(c,light,-core,core,I-.51,R+1.978,-.226,14.117,22,deep)
 sector(c,light,-core,core,I+2.409,R+.23,13.83,17.212,22,steel)
 sector(c,pearl,-core-.013,core+.013,I-.733,R+2.19,13.833,14.316,22)
 sector(c,pearl,-core-.013,core+.013,I+2.199,R+.462,17.07,17.453,22)
 sector(c,light,-full,full,I-.35,I+.45,-.617,1.093,52)
 for(const t of sides){
  const a=.577*t,b=1.463*t
  sector(c,light,Math.min(a,b),Math.max(a,b),I+5.838,R-1.251,9.434,12.759,16,steel)
  sector(c,pearl,Math.min(a,b),Math.max(a,b),I+5.555,R-1.291,12.412,12.871,16)
  for(let i=0;i<8;i++){
   const a=t*(core+.047+i*.0992)
   shade(f,a,I,g=>casement(g,1.584,2.286,6.013,2,5))
   if(i!==7)shade(f,a+.048*t,I,g=>casement(g,1.607,2.365,1.714,2,5))
   shade(f,a,I+5.839,g=>casement(g,1.807,1.708,10.241,3,2))
  }
  // Raised end blocks with tripartite windows at the end of each wing.
  const p=point(t*1.424,(R+I)*.5,0)
  c.box(pearl,p[0],5.262,p[2],R-I+2.567,12.371,11.872)
  c.box(deep,p[0],11.57,p[2],R-I+2.791,.395,12.093)
  for(let j=-1;j<=1;j++){
   f.place([p[0]+j*3.36,0,p[2]+5.958],[1,0,0],up,[0,0,1],g=>casement(g,2.296,6.311,3.309,3,4))
   f.box(pearl,p[0]+j*3.414,1.851,p[2]+6.199,2.799,.271,.953)
  }
  for(const j of [-1,1])c.box(light,p[0]+j*7.691,5.294,p[2]+6.391,1.61,12.355,1.413)
 }
 // Bronze entry doors beneath the projecting canopy.
 for(let j=-5;j<=5;j++){
  const a=j*.106
  shade(f,a,I-.512,g=>{
   casement(g,1.919,7.003,5.196,3,6,true)
   if(Math.abs(j)<2){
    casement(g,3.187,3.092,.103,3,2)
    g.box(copper,0,2.663,.314,3.262,.198,.219)
   }else casement(g,2.131,2.129,1.181,3,3)
  })
 }
 sector(c,pearl,-core-.027,core+.027,I-4.611,I-.175,3.911,4.229,30)
 sector(c,deep,-core-.027,core+.027,I-4.673,I-4.458,3.735,3.942,30)
 for(let j=-16;j<=16;j++){
  const a=j*.081
  shade(f,a,Math.abs(a)<core?R+1.971:R,g=>{
   for(const b of [1.026,5.326])casement(g,1.982,2.273,b,2,2)
   if(Math.abs(a)<core||Math.abs(a)>.699)casement(g,1.982,1.577,10.215,2,2)
  },true)
 }
 for(let i=-4;i<=4;i++)shade(f,i*.126,I+2.409,g=>casement(g,2.079,1.702,14.824,3,2))
 // Octagonal control tower and viewing terrace, before civilian reuse.
 const r=R-3.323
 c.cyl(light,0,17.227,-r,5.234,1.067,8)
 c.cyl(pearl,0,18.553,-r,3.513,2.172,8)
 k.cyl(pane,0,20.77,-r,3.351,2.529,8)
 c.cyl(pearl,0,22.277,-r,3.674,.428,8)
 c.cone(0x82786a,0,22.778,-r,3.494,.664,.592,8)
 for(let i=0;i<8;i++){
  const a=i*PI/4,x=3.36*Math.sin(a),z=3.36*Math.cos(a)-r
  f.cyl(0xd9d2c1,x,20.754,z,.113,2.841,5)
  f.cyl(steel,5.148*Math.sin(a),18.297,5.148*Math.cos(a)-r,.043,1.237,5)
 }
 for(const y of [18.231,18.896])f.ring(steel,[0,y,-r],up,5.17,.048,8,4)
 f.cyl(steel,0,25.419,-r,.072,6.937,7)
 // Projecting corner blocks and an incised name strip.
 f.box(0x453933,0,4.055,-I+4.738,9.228,.653,.263)
 inlay(f,pearl,0,4.055,-I+4.906,8.219,.392,'NAVAL STATION','DejaVuSans-Bold',.135)
}
export function crescent(o){
 const [x,z]=airhead
 orient(o,x,Y,z,0,()=>facade(o))
}
