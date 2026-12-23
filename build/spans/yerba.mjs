// Original Yerba Buena Crossing after the change to two one-way decks.
// HAER CA-32 sections 6, 13. The cut, portals, arches and reinforcing
// courses meet the same two grade lines as the approach viaducts.
import {sides,iron,steel,neutral,shadow,up,aft,right,galv,web,standard,rgb} from './steel.mjs'
import {link,mouth,cut,match,clearWidth,street,vault} from '../../src/island-spec.js'
const plaster=0xb4af9e,slab=0x9d9788,sill=0x8c8576,ledge=0xc2bba7,deep=0x6c655f
const p=(x,y,z)=>[x,street(x)+y,z],dh=8.1534
const strip=(o,c,x,X,y,z,w,d=w)=>o.beam(c,p(x,y,z),p(X,y,z),w,d,aft)

function portals(f,c,x,s){
 // Segmental rings step inward by successive courses. The wing walls
 // extend back into the existing island, a separate surface on each side.
 const r=clearWidth*.5,y=street(x),steps=48
 function point(t,d,h,side){
  return [x+side*s,y+vault(t*r)+h,t*(r+d)]
 }
 for(let i=0;i<steps;i++){
  const t=i*2/steps-1,u=t+2/steps
  for(let j=0;j<3;j++){
   const r=j*1.58,g=j*1.612,X=.032+j*.819
   const a=point(t,r,g,X),b=point(u,r,g,X),d=point(t,r+1.58,g+1.612,X),e=point(u,r+1.58,g+1.612,X)
   const face=[a,d,e,b]
   c.face([0xa9a190,0xb1aa99,0xbdb4a2][j],face,s===-1)
   const v=j===0?-1.052:X-.819
   c.face(j===0?0x605a54:0x685f55,[a,b,point(u,r,g,v),point(t,r,g,v)],s<0)
   if(j===2){
    const p=[e[0],y+17.786,e[2]],q=[d[0],y+17.786,d[2]]
    c.face(plaster,[d,q,p,e],s===-1)
    c.face(slab,[p,q,[x-s*2.591,q[1],q[2]],[x-s*2.591,p[1],p[2]]],s<0)
   }
   if(i%6===0)f.beam(0x746e65,a,d,.026,.049,right)
   // Narrow shadow reveals separating the three segmental arches.
   f.beam(j===0?0x433e39:0x5d5349,a,b,.126,.082,right)
   if(j===2&&i%8===0){
    f.beam(sill,d,[d[0],y+17.55,d[2]],.051,.037,aft)
   }
  }
 }
 for(const t of sides){
  for(let i=0;i<3;i++){
   const center=t*(r+1.58*(i+.5)),bottom=-10.502,top=vault(r)+1.612*(i+1)
   c.box(i===2?slab:plaster,x+s*(-.846+i*.4095),y+(top+bottom)*.5,center,1.756+i*.819,top-bottom,1.584)
  }
  for(let j=0;j<4;j++){
   const width=6.133,low=-10.37,high=17.784-.21*j
   const d=t*(r+4.7+width*(j+.5))
   c.box(j===0?plaster:slab,x-.208*s,y+(low+high)*.5,d,3.76,high-low,width+.018)
   c.box(ledge,x-.203*s,y+high,d,4.16,.304,width+.055)
   f.box(sill,x+1.661*s,y+7.983,d-t*(width*.5-.056),.253,18.01,.091)
   for(let m=0;m<3;m++)f.box(0x898278,x+1.685*s,y+m*4.37+.27,d,.064,.071,width)
  }
  // Projecting jambs and tapered cheeks beside the cut.
  for(let j=0;j<6;j++){
   const w=5.239,X=x+s*(j+.68)*w
   const z=(16.39+j*.53)*t,top=7.38-j*1.592
   c.box(j%2===0?slab:0x9c978d,X,y+(top-11.32)*.5,z,w+.033,top+11.32,1.452)
   c.box(ledge,X,y+top,z,w+.066,.264,1.616)
   c.box(0x888277,X,y+top-.271,z,w+.027,.293,1.483)
  }
  // Behind the cheeks the split-grade cut holds a walk and a utility
  // bench. Continue the retaining structure under the rising fill.
  const u=x+s*20.58
  c.box(0x8c8779,u,y-5.69,t*14.972,38.51,10.722,8.71)
  c.box(0x827d6b,u,y-.283,t*14.972,38.612,.273,8.718)
  c.box(0xb0a894,u,y-.173,t*10.861,38.804,.652,.438)
  c.box(ledge,x+s*1.712,y+8.874,16.871*t,.502,17.918,.59)
  standard(f,x+17.28*s,street(x+17.28*s),t)
  standard(f,x+48.77*s,street(x+48.77*s),t)
 }
 c.box(ledge,x-.374*s,y+17.733,0,4.484,.336,33.625)
 c.box(sill,x-.214*s,y+17.412,0,3.971,.147,33.584)
}
function tunnel(k,f,c){
 const step=36,r=clearWidth*.5
 for(let j=0;j<step;j++){
  const a=-r+2*r*j/step,b=-r+2*r*(j+1)/step
  for(let i=0;i<14;i++){
   const x=link+(mouth-link)*i/14,X=link+(mouth-link)*(i+1)/14
   // Lamps at the shoulders graze the tile, leaving the central
   // vault in shadow. The west and east returns catch low sky light.
   const flux=(u,z)=>.31+.54*Math.exp(-Math.abs(Math.abs(z)-10.1)*.781)+.32*Math.exp(-Math.min(u-link,mouth-u)/13)
   c.face(j%3?0xb5b097:0xbcb9a4,[p(x,vault(a),a),p(X,vault(a),a),p(X,vault(b),b),p(x,vault(b),b)],
    false,[flux(x,a),flux(X,a),flux(X,b),flux(x,b)])
   if(i>0)f.beam(0x8d887f,p(x,vault(a)-.013,a),p(x,vault(b)-.013,b),.044,.067,right)
  }
 }
 for(const t of sides){
  strip(c,0xb9b5a7,link,mouth,-2.82,t*(r+.533),11.763,1.092)
  for(let i=0;i<=23;i++){
   const a=link+(mouth-link)*i/23
   const len=(mouth-link)/23
   if(i===23)continue
   f.box(0x7d7a70,...p(a,-2.784,t*(r-.024)),.082,11.201,.108)
   for(const h of [1.03,-dh+.967]){
    const off=h>0?3.56:3.019
    f.box(0xded8a9,...p(a+len*.5,h+off,10.056*t),len*.886,.136,.511)
    f.box(iron,...p(a+len*.5,h+off+.182,10.056*t),len,.329,.597)
   }
  }
  strip(c,0x837969,link,mouth,.446,11.698*t,.802,.788)
  strip(c,0xaaa598,link,mouth,-1.335,11.262*t,1.338,2.406)
 }
 portals(f,c,link,-1)
 portals(f,c,mouth,1)
}
function span(k,f,c,start,end,count,enclosed=false){
 for(let j=0;j<count;j++){
  const x=start+(end-start)*j/count,b=start+(end-start)*(j+1)/count,m=(x+b)*.5
  for(const y of [0,-dh]){
   const dip=enclosed?.32+.26*Math.exp(-Math.min(m-link,mouth-m)/16):1
   strip(c,rgb(y===0?0x827e77:0x676462,dip),x-.027,b+.027,y-.319,0,.654,enclosed?24.612:21.022)
   for(const t of sides){
    const z=10.061*t
    if(t<0&&!enclosed&&start===cut&&((j===13&&y===0)||(j===9&&y!==0)))continue
    strip(c,y===0?0x999285:0x898478,x,b,y-.627,z,2.451,.932)
    strip(c,0xb6af9e,x,b,y+.742,z,.276,1.048)
    strip(c,slab,x,b,y+.337,9.077*t,.798,.543)
    strip(f,galv,x,b,y+1.029,9.077*t,.156,.157)
    for(let i=0;i<6;i++)f.box(iron,...p(x+(b-x)*i/6,y+.851,9.077*t),.115,.434,.115)
    if(!enclosed){
     c.box(plaster,...p(x,y-1.117,z),2.154,3.566,1.271)
     for(const s of sides)f.beam(sill,p(x,y-.866,z+s*.532),p(x,y+.774,z+s*.532),.618,.132)
    }
   }
   for(let i=-5;i<=5;i++){
    strip(f,web,x,b,y-.924,i*1.786,.692,.238)
    strip(f,iron,x,b,y-1.239,i*1.786,.14,.511)
   }
   c.box(0x797567,...p(x,y-1.478,0),1.142,1.711,20.544)
   for(const z of [-5.175,-1.725,1.725,5.175])for(const t of sides){
    const i=m+t*(b-x)*.25
    strip(f,rgb(y===0?0xdad2bd:0xb1ac9f,dip),i-1.791,i+1.791,y+.042,z,.014,.149)
   }
   if(!enclosed)for(const t of sides){
    const z=t*10.059
    c.box(slab,...p(x,y-4.89,z),1.911,6.722,1.195)
    c.box(plaster,...p(x,y-2.11,z),2.34,.78,1.442)
    for(const s of sides)c.beam(slab,p(x,y-2.354,z),p(x+s*Math.min(6.32,(b-x)*.46),y-1.66,z),.71,1.161)
   }
  }
  if(enclosed)continue
  for(const t of sides){
   const z=10.033*t
   c.box(slab,x,(street(x)+3.96-9.662)*.5,z,2.352,street(x)-13.568,1.995)
   c.box(0x857c6c,x,9.124,z,2.866,12.108,2.763)
  }
  if(j%3===0&&Math.min(Math.abs(x-link),Math.abs(x-mouth))>64){
   const t=j%2?1:-1
   f.cyl(iron,...p(x,4.561,9.855*t),.101,9.062,7)
   f.beam(galv,p(x,8.978,9.855*t),p(x,9.778,7.273*t),.138,.136,right)
   f.box(0xe6d4ac,...p(x,9.712,7.182*t),.44,.231,1.054)
  }
 }
}
export function tunnelLink(k,f,c){
 tunnel(k,f,c)
 span(k,f,c,cut,link,14)
 span(k,f,c,link,mouth,13,true)
 span(k,f,c,mouth,match,6)
}
