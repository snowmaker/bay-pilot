import {gltf} from './lib/model.mjs'
import {Stock,sides,right,up,aft,pi,turn,unit,cross,slide,sum,translate,rgb,V} from './lib/fabrication.mjs'
import {coating} from './lib/panels.mjs'
import {bake,restore,record} from './lib/occlude.mjs'
import {rand} from '../src/kit.js'
import {boats} from './lifeboats.mjs'
const ship=gltf(),rng=rand(913827)
const ivory=0xf1e9d4,cream=0xe3dbc4,old=0xc7c3ac,grey=0x959588,marble=0xb5b7ac,
 buff=0xd9a657,ochre=0xc19950,teak=0x805338,brass=0xa8783d,white=0xfffbeb,red=0xb4331d,redLead=0x844138,
 trim=0x51483d,navy=0x193043,graphite=0x25272a,black=0x0a1114,cast=0x3e4041,
 olive=0x54584a,deck=0x62675e,green=0x366256,orange=0xe4551d,rope=0x816644
const main=new Stock('enamel',5.382),works=new Stock('enamel',3.38),small=new Stock('enamel',2.86)
const windows=new Stock('glass'),lights=new Stock('lights'),fine=new Stock('enamel',2.382)
const walls=coating('house',25),stack=new Stock('houseflag')
const z0=57.063,y0=10.58,F=2.8,wing=27.38
const S=(c,t)=>rgb(c,t)

function rail(k,a,b,height=1.016,steps=2.03,c=cream,handle=ivory,posts=true){
 const l=V(...a).distanceTo(V(...b)),n=Math.max(1,Math.round(l/steps))
 for(const [y,r] of [[.37,.023],[.684,.023],[1,.036]]){
  k.rod(y===1?handle:c,slide(a,up,y*height),slide(b,up,y*height),r)
 }
 if(posts)for(let j=0;j<=n;j++){
  const p=V(...a).lerp(V(...b),j/n).toArray()
  k.rod(c,p,slide(p,up,height),.033,.058)
 }
}
function climb(x,y,z,h,dir=1,across=false,bar=cream){
 const axis=across?aft:right
 for(const s of sides){
  const p=slide([x,y,z],axis,s*.249),n=across?right:aft
  const last=slide(p,up,h+.88)
  works.rod(bar,p,last,.037,.079)
  for(let u=.265;u<h;u+=1.262)small.rod(old,slide(p,up,u),slide(slide(p,up,u),n,-.269*dir),.027,.052)
  small.pipe(cream,[last,slide(slide(last,n,-.21*dir),up,.117),slide(last,n,-.451*dir),slide(slide(last,n,-.451*dir),up,-.862)],.029,6,8)
 }
 for(let v=.181;v<h;v+=.297)works.axle(bar,[x,y+v,z],axis,.024,.511,5,true)
}
function stair(x,y,z,sign,dir,dy=F,rise=2.898,w=1.031){
 const steps=Math.round(dy/.234),side=sign
 for(const s of sides){
  const a=[x+s*w*.5,y,z],b=[x+s*w*.5,y+dy,z+dir*rise]
  works.beam(cream,slide(a,up,-.078),slide(b,up,-.078),.186,.069,right)
  rail(works,a,b,.967,1.01,old,s===side?teak:ivory)
  small.rod(grey,a,b,.028)
 }
 for(let i=0;i<steps;i++){
  const p=z+dir*(i+.44)*rise/steps
  works.box(0x71665a,x,y+(i+.56)*dy/steps,p,w,.085,rise/steps+.032)
  small.box(old,x,y+(i+.737)*dy/steps,p-dir*.127,w,.037,.041)
 }
}
function lifering(k,p,n,rad=.387){
 const u=cross(up,n)
 let last
 for(let i=0;i<=24;i++){
  const q=slide(slide(p,up,rad*Math.cos(i*turn/24)),u,rad*Math.sin(i*turn/24))
  if(i)k.tube(i%6<2?ivory:red,last,q,.079,6,true)
  last=q
 }
 fine.ring(rope,p,n,rad+.132,.016,22,4)
}
function bulb(k,p,n,wide=false){
 const r=wide?.189:.102
 k.axle(cast,p,n,r*1.21,.123,9)
 lights.axle(wide?0xe3b271:0xffbe6d,slide(p,n,.097),n,r,.091,9)
 k.axle(cream,slide(p,up,r),up,r*1.23,.053,10)
}
// Place fittings on arbitrary bulkheads in the wall's tangent space.
function cabin(f,x,y,kind,options={}){
 const {u:U,v:V,n:N}=f,P=(a,b,c=0)=>f.point(x+a,y+b,c)
 const place=(k,c,a,b,d,w,h,t)=>k.beam(c,P(a-w*.5,b,d),P(a+w*.5,b,d),h,t,N)
 const box=(...args)=>place(works,...args),pane=(...args)=>place(windows,...args)
 if(kind==='port'){
  const r=options.r||.318
  const face=P(0,0,.079)
  works.axle(0x666259,face,N,r+.044,.116,15)
  windows.axle(rgb(0x586a6b,.42+rng()*.58),P(0,0,.147),N,r*.877,.027,16)
  small.ring(cream,P(0,0,.161),N,r,.037,14,5)
  small.pipe(cream,[P(-r*.991,.12,.125),P(-r*.746,r*.96,.125),P(0,r+.12,.125),P(r*.749,r*.96,.125),P(r*.995,.12,.125)],.041,5,8)
  return
 }
 if(kind==='entry'){
  const w=options.w||1.018
  box(0x746a58,0,0,.041,w+.138,2.27,.139)
  box(ivory,0,0,.114,w+.087,2.242,.088)
  box(0x837d6f,0,0,.16,w*.997,2.189,.025)
  box(S(old,.91),0,0,.191,w*.936,2.123,.051)
  box(cream,0,.025,.223,w*.804,1.839,.026)
  box(old,0,1.178,.223,w*1.45,.078,.598)
  box(grey,0,-1.071,.296,w+.18,.145,.478)
  for(const d of [-.765,0,.765]){
   place(small,old,-.388,d,.253,.25,.108,.094)
   place(small,brass,.372,d,.261,.197,.061,.057)
  }
  place(small,brass,.306,-.172,.307,.304,.06,.126)
  works.axle(cast,P(0,.432,.254),N,.254,.083,14)
  windows.axle(0x304348,P(0,.432,.311),N,.198,.03,14)
  fine.ring(cream,P(0,.432,.321),N,.233,.024,14,5)
  return
 }
 const wheel=kind==='helm',w=options.w||(wheel?1.468:.873),h=options.h||(wheel?1.568:.942)
 const paneShade=options.lit?0xf3b366:rgb(wheel?0x43565b:0x4a6063,.58+.47*rng())
 box(cast,0,0,.032,w+.142,h+.168,.072)
 box(wheel?ivory:old,0,.043,.061,w+.118,h+.126,.081)
 box(0x38312c,0,0,.109,w+.018,h+.012,.061)
 place(options.lit?lights:windows,paneShade,0,0,.147,w-.081,h-.069,.04)
 place(small,wheel?old:cream,0,h*.5+.142,.149,w+.235,.058,.343)
 place(small,ivory,0,-h*.5-.047,.127,w+.112,.046,.15)
 if(wheel){
  fine.rod(graphite,P(w*.314,h*.536,.215),P(-w*.228,-h*.074,.235),.019)
  fine.rod(black,P(-w*.281,.286,.24),P(-w*.196,-h*.372,.24),.026)
  place(fine,graphite,w*.307,h*.558,.217,.156,.143,.139)
 }else if(options.shutter){
  for(let l=0;l<=4;l++)place(fine,old,0,h*.36-l*.078,.18,w-.038,.04,.048)
 }
}
function grate(f,x,y,w,h,n=7){
 const P=(dx,dy,d)=>f.point(x+dx,y+dy,d)
 const beam=(c,dy,d,t,v)=>works.beam(c,P(-w*.5,dy,d),P(w*.5,dy,d),t,v,f.n)
 beam(old,0,.082,h+.173,.158);beam(black,0,.174,h,.125)
 for(let j=0;j<n;j++){
  const a=h*(.452-j/n)
  small.beam(grey,P(-w*.483,a,.34),P(w*.483,a,.34),.47*h/n,.212,f.n)
  small.beam(old,P(-w*.48,a-.036,.442),P(w*.48,a-.036,.442),.027,.042,f.n)
 }
 for(const j of [-.5,.5])works.rod(cream,P(j*w,-h*.52,.289),P(j*w,h*.53,.289),.047,.367)
 if(w>1.91)works.rod(cream,P(0,-h*.512,.41),P(0,h*.512,.41),.046,.133)
}
// Outside edge of the deck, contrasting deck paint on top and grey-green
// underside. Rain sheds over a small lip outboard of the channel section.
function platform(y,plan,h=.229){
 main.prism(old,plan,y-h,y-.052)
 const draw=new Stock()
 draw.prism(cream,plan,y-.064,y)
 for(let i=0;i<draw.count;i++){
  const bright=draw.normals[i*3+1]>.9?rgb(deck):rgb(cream)
  bright.toArray(draw.colors,i*3)
 }
 const base=main.count
 main.positions.push(...draw.positions);main.normals.push(...draw.normals);main.colors.push(...draw.colors)
 for(const idx of draw.indices)main.indices.push(base+idx)
 for(let i=0;i<plan.length;i++){
  const j=(i+1)%plan.length
  const p=[plan[i][0],y-h*.315,plan[i][1]],q=[plan[j][0],y-h*.315,plan[j][1]]
  works.beam(ivory,p,q,h*.698,.073,up)
 }
}
function faceSet(y,w,z,r,h,c=.47,flag=''){
 const loop=[[-w,z+c],[-w,r-c],[-w+c,r],[w-c,r],[w,r-c],[w,z+c],[w-c,z],[-w+c,z]]
 const f=loop.map(([x,z],i)=>{
  const [u,v]=loop[(i+1)%loop.length]
  return walls.add([x,y,z],[u,y,v],h,ivory,flag)
 })
 return {port:f[0],star:f[4],aft:f[2],fore:f[6],corners:[f[1],f[3],f[5],f[7]],loop}
}
function plan(x,p,q,r=.347){
 return [[-x,p+r],[-x,q-r],[-x+r,q],[x-r,q],[x,q-r],[x,p+r],[x-r,p],[-x+r,p]]
}
function knee(k,x,y,z,n,w,h,g=.081){
 k.beam(cream,[x,y-h,z],[x+n[0]*w,y,z+n[2]*w],.131,g,up)
 const h1=[x+n[0]*w*.875,y,z+n[2]*w*.875],h2=[x,y-h*.845,z],h3=[x,y,z]
 k.face(old,[h1,h2,h3]);k.face(old,[h3,h2,h1])
}
function gutter(k,p,axis,d,length,c=cream){
 const [x,y,z]=p
 k.tube(c,p,slide(p,up,length),d,8)
 for(let h=.143;h<length;h+=1.388){
  k.cyl(old,x,y+h,z,d*1.29,.072,7)
  k.tube(marble,[x,y+h,z],slide([x,y+h,z],axis,.327),d*.43,6)
 }
}
function sideAccess(x,y,z,h,s,level){
 const a=z+1.673,run=3.127
 stair(x*s,y,a,s,1,h,run,.813)
 if(level%3===0)lifering(small,[s*x,y+1.394,z+6.336],[s,0,0])
}
// A, B and C decks share a broad forward screen below the boat deck.
for(let i=0;i<6;i++){
 const y=y0+i*F,broad=i<3
 const w=broad?11.981:i===3?9.48:8.664
 const from=broad?z0:i===3?57.63:58.712,to=broad?84.141:i===3?79.12:i===4?77.45:74.447
 const f=faceSet(y,w,from,to,F,.634)
 const span=w-.634
 // The sweep of the front bulkhead breaks at the narrow officer decks.
 const n=broad?9:7
 for(let j=0;j<n;j++){
  const x=j-(n-1)*.5
  if(i===1&&x===0||i===4&&x===0)continue
  const door=i===0&&Math.abs(x)===3
  const kind=door?'entry':i<3?'port':'window'
  cabin(f.fore,span+x*(broad?2.287:2.164),door?1.245:1.558,kind,{shutter:i>=3&&j%3===1})
 }
 main.box(cream,0,y+.041,from-.015,(w-.64)*2,.144,.077)
 if(!broad&&i!==5){
  const fx=from-.949
  if(i!==3)platform(y,plan(w+1.383,fx-.197,to+.79))
  rail(works,[-w, y,fx],[w,y,fx])
  for(let j=-4;j<=4;j++)knee(small,j*2.041,y-.196,from,[0,0,-1],1.026,.63)
 }else if(i<3){
  platform(y+.021,plan(w+.132,from-.14,to+.163),.155)
 }else platform(y,plan(9.48,from-.812,to+.937))
 for(let index=0;index<2;index++){
  const s=sides[index],a=s<0?f.port:f.star
  const sideZ=z=>s<0?z-from-.634:to-.634-z
  const door=from+2.04
  cabin(a,sideZ(door),1.247,'entry')
  for(let j=0;j<(broad?7:i<4?5:4);j++){
   const z=from+5.227+2.94*j
   if(z>to-1.5)break
   if(j===(broad?4:2)&&i!==5){
    if(i===2||i===3)cabin(a,sideZ(z),1.247,'entry')
    else grate(a,sideZ(z),1.523,1.492,.817,5)
    continue
   }
   if(i<2)cabin(a,sideZ(z),1.617,'port',{r:.303})
   else cabin(a,sideZ(z),1.617,'window',{lit:(i*11+j*5+index)%8===0,shutter:j%4===2})
  }
  if(i!==5){
   const deckX=(broad?13.45:i===3?10.79:10.587)*s
   const lane=from+1.053
   if(i<2)main.box(cream,12.632*s,y+F-.113,71.13,1.553,.265,25.286)
   const x=broad?13.283:Math.abs(deckX)
   if(i>0&&i<3)rail(works,[s*x,y,lane+4.687],[s*x,y,83.77])
   else if(i>=3)rail(works,[s*x,y,lane+4.687],[s*x,y,to-.25])
   if(i<2){
    for(const z of [59.3,63.788,66.652,69.52,72.384,75.249,78.12,81.27,83.276]){
     main.box(old,s*13.228,y+1.394,z,.119,2.84,.183)
     knee(works,s*13.23,y+F-.201,z,[-s,0,0],1.09,.572)
    }
   }
   sideAccess(x-.412,y,lane,F,s,i)
   for(let j=0;j<6;j++){
    const z=from+1.604+j*3.081
    if(z>to-1.5)continue
    small.box(0x8e866f,s*(w+.417),y+2.52,z,.782,.112,.086)
    small.box(cream,s*(w+.417),y+2.441,z,.782,.058,.132)
   }
   works.rod(old,[s*(w+.141),y+2.427,from+.947],[s*(w+.141),y+2.427,to-.601],.043)
  }
  for(const idx of [0,1]){
   const z=to-1.242-idx*.304
   gutter(small,[s*(w+.178),y,z],[-s,0,0],idx?.061:.087,F+.042)
  }
  if(i>=2){
   const pos=[s*(w+.238),y+1.539,from+3.194]
   if(i%2===0)lifering(small,pos,[s,0,0])
   else bulb(small,pos,[s,0,0])
  }
  if(broad)for(let j=0;j<2;j++)cabin(f.aft,span+s*(7.49+j*2.417),1.61,i===0?'port':'window',{lit:i===2&&s===1})
 }
}
const boat=y0+3*F
platform(boat,plan(14.514,57.491,86.578,.841),.368)
for(const s of sides){
 for(const z of [59.01,61.57,64.67,67.55,70.44,73.45,76.439,79.53,82.6])
  knee(main,12*s,boat-.283,z,[s,0,0],2.3,1.281,.19)
 rail(works,[13.971*s,boat,58.721],[13.971*s,boat,71.842])
 rail(works,[13.971*s,boat,84.216],[13.971*s,boat,86.334])
 rail(works,[13.971*s,boat,86.334],[6.07*s,boat,86.334])
 for(let i=0;i<2;i++)gutter(works,[s*(10.783-i*.33),10.604,56.872],[0,0,1],.089-i*.034,8.234)
}
// Projecting bridge deck with a continuous catwalk beneath the sill.
// The outsides of the wings and their teak handrails belong to the live helm.
const flat=27.38
platform(flat,[[16.19,58.012],[9.266,58.012],[7.457,57.361],[-7.457,57.361],[-9.266,58.012],[-16.19,58.012],[-16.19,74.97],[-15.721,75.596],[15.721,75.596],[16.19,74.97]],.403)
for(const s of sides){
 for(const z of [58.97,60.517,62.91,65.304,67.742,70.03,72.486,74.619]){
  works.beam(ivory,[s*8.54,flat-.411,z],[s*16.12,flat-.411,z],.345,.183,aft,.045)
  const depth=z>72?1.3:z<61?1.186:1.614
  knee(main,s*8.639,flat-.469,z,[s,0,0],5.577,depth,.207)
 }
 works.beam(cream,[s*13.69,flat-.427,58.16],[s*13.69,flat-.427,75.368],.293,.181,right,.055)
 works.beam(cream,[s*15.952,flat-.39,58.302],[s*15.952,flat-.39,74.803],.166,.116,right)
 // The after rail returns from the outside wing to the chartroom.
 rail(works,[s*16.099,flat,66.746],[s*16.099,flat,75.135])
 rail(works,[s*16.024,flat,75.147],[s*9.131,flat,75.147])
 rail(works,[s*9.131,flat,75.15],[s*9.131,flat,71.86])
 const screen=[s*.05+16*s,flat+.68,59.587]
 const light=s>0?0x168054:0x9a2516
 works.box(light,...screen,.417,.917,1.337)
 main.box(cream,s*16.201,flat+.191,59.579,.782,.148,1.52)
 main.box(cream,s*16.245,flat+.722,60.292,.727,1.048,.147)
 works.cyl(graphite,16.445*s,27.763,59.586,.205,.155)
 lights.cyl(s>0?0x41ff95:0xff2c15,16.445*s,28.017,59.586,.196,.411)
 works.cyl(trim,16.445*s,28.274,59.586,.207,.114)
 works.box(cream,s*14.398,27.068,58.012,3.507,.555,.261)
}
for(let j=-6;j<=6;j++)knee(works,j*1.37,flat-.306,58.79,[0,0,-1],1.312,.848,.108)
rail(small,[-7.22,flat,57.557],[7.22,flat,57.557])
for(const s of sides)rail(small,[s*7.22,flat,57.557],[s*8.978,flat,58.055])
const h=3.273
const cabinPlan=faceSet(flat,8.874,59.319,72.913,h,1.242)
for(const [side,id] of [[cabinPlan.fore,0],[cabinPlan.star,1],[cabinPlan.aft,2],[cabinPlan.port,3],...cabinPlan.corners.map((s,i)=>[s,4+i])]){
 const n=id===0?10:id===2?9:id>=4?1:7
 const pitch=side.l/n
 for(let j=0;j<n;j++){
  const p=pitch*(j+.5)
  if((id===1&&j===5)||(id===3&&j===1)){
   cabin(side,p,1.325,'entry',{w:1.197})
   continue
  }
  if((id===1&&j<2)||(id===3&&j>4)){
    cabin(side,p,1.817,'window',{h:1.066,w:.944,shutter:true})
    continue
  }
  // Glazing tips out above the observer to avoid reflected light at night.
  const tilt=(id===0||id>5)?.134:.039,k=Math.cos(tilt)
  const axis=slide(up,side.n,tilt)
  const project=(a,b,c)=>slide(side.point(a,b*k,c),side.n,.018+tilt*b)
  const f={n:side.n,u:side.u,v:axis,point:project}
  cabin(f,p,1.924,'helm',{w:pitch-.152,h:id===2?1.395:1.581,lit:id===2&&(j===2||j===6)})
  works.beam(ivory,side.point(p,1.06,.068),project(p,1.104,.057),pitch,.101,up)
  works.beam(cream,side.point(p,2.726,.041),project(p,2.733,.122),pitch,.117,up)
  for(const s of sides)works.beam(old,project(p+(pitch*.5-.036)*s,1.029,.111),project(p+(pitch*.5-.036)*s,2.976,.119),.104,.29,side.n)
 }
}
const roof=flat+h+.154
platform(roof,plan(9.71,58.493,73.591,1.455),.297)
for(const s of sides){
 const x=9.453*s
 rail(works,[x,roof,59.936],[x,roof,72.12])
 rail(works,[x,roof,59.936],[7.971*s,roof,58.73])
 rail(works,[x,roof,72.12],[8.052*s,roof,73.332])
 for(let j=0;j<=5;j++){
  const z=60.293+j*2.336
  works.box(cream,s*9.221,roof-.343,z,.89,.146,.155)
 }
 climb(s*9.471,flat,71.688,roof-flat,s,true)
}
rail(works,[7.979,roof,58.73],[-7.979,roof,58.73])
rail(works,[8.052,roof,73.332],[-8.052,roof,73.332])
// Locations for the two arc searchlights and their traversing yokes.
for(let s of sides){
 const p=[s*7.872,roof,60.114],n=[s*.59,.091,-.803]
 main.cyl(cream,p[0],roof+.466,p[2],.142,.971)
 main.cyl(old,p[0],roof+.916,p[2],.363,.171,14)
 const o=slide(p,up,1.366)
 works.axle(cream,o,n,.448,.725,18)
 works.axle(black,slide(o,n,.344),n,.431,.126,16)
 windows.axle(0x799ba3,slide(o,n,.417),n,.359,.033,16)
 small.ring(0x876c40,slide(o,n,.43),n,.409,.053,24)
 for(const z of [59.912,62.164,66.994])small.cyl(grey,s*8.874,roof+2.428,z,.028,4.82,5)
 for(const t of sides){
  const a=slide(o,cross(up,n),.452*t)
  works.rod(ochre,a,slide(a,up,-.588),.053,.123)
  works.rod(trim,a,slide(o,cross(up,n),.538*t),.096)
 }
}
// Signal mast, aerials, flag halyards, spreaders and a rotating radar.
const az=63.079
main.cone(ochre,0,37.883,az,.619,.315,14.291,18)
main.cyl(cream,0,46.118,az,.137,3.311,12)
main.cyl(black,0,48.431,az,.071,1.573,9)
climb(0,roof,az+.668,13.094)
for(const [y,reach] of [[35.724,6.948],[39.045,5.07],[42.733,3.677]]){
 works.axle(ochre,[0,y,az],right,.108,reach*2,10)
 works.axle(cream,[0,y+.041,az],right,.044,reach*2+.139,7)
 for(const s of sides){
  works.tube(0x5c5648,[0,y+1.667,az],[s*reach,y,az],.026,5)
  works.beam(ochre,[0,y-.651,az],[s*reach*.497,y,az],.093,.084,aft)
  works.cyl(old,s*reach,y+.222,az,.057,.565,6)
  lights.cyl(0xffe3b9,s*reach,y+.557,az,.102,.172,6)
  for(let j=0;j<(reach>5?4:1);j++){
   const p=[s*(reach-.411-j*.797),y,az]
   fine.rod(rope,p,[s*(reach+.639-j*.467),roof+.781,69.636+j*.078],.018,.021)
  }
 }
}
for(const s of sides){
 for(let i=0;i<3;i++){
  const a=42.69-i*3.313
  small.rod(0x554f48,[s*.17,a,az],[s*(8.34-i*.781),roof+.147,72.76],.032,.05)
 }
 main.cyl(cream,1.816*s,32.208,67.821,.229,2.872)
 main.box(olive,s*1.816,33.721,67.821,1.082,.288,1.149)
}
main.box(cream,0,34.078,61.161,2.678,.276,3.706)
for(const s of sides)works.beam(ochre,[0,32.532,az],[1.185*s,34.11,59.589],.143,.156,aft)
main.cyl(ivory,0,34.727,60.529,.558,1.196,12)
main.cyl(cast,0,35.366,60.529,.481,.183,12)
main.cyl(black,0,44.836,az,.418,.527,12)
lights.cyl(0xffcb87,0,45.284,az,.268,.432)
// Engine casing, ventilation trunks, pipe runs and the fan house.
const cover=faceSet(10.462,5.871,82.27,89.468,7.864,.469)
const rear=faceSet(18.133,6.088,78.433,89.047,8.777,.638)
for(const s of sides){
 cabin(cover.aft,5.39+s*4.076,1.721,'entry')
 grate(cover.aft,5.39+s*1.434,3.701,2.264,1.156,7)
 grate(rear.aft,5.435+s*2.464,5.472,4.031,3.576,15)
 grate(s===1?rear.star:rear.port,5.076,4.971,5.925,3.527,16)
 cabin(s===1?rear.star:rear.port,4.138,1.793,'entry')
 for(const x of [5.992,6.267])gutter(works,[s*x,11.17,89.12],[0,0,-1],.084,15.756)
 for(const t of [-1,0,1]){
  const x=s*(5.25+t*.205)
  small.pipe(old,[[x,11.311,89.537],[x,16.32,89.537],[x-.16*s,16.85,89.78],[x-.72*s,17.39,89.88],[x-.72*s,18.095,89.88]],.068,7,11)
 }
 works.box(cream,s*5.141,25.368,89.257,.367,2.937,.566)
 works.cyl(old,s*6.71,22.676,82.609,.539,8.727,16)
 works.cone(ivory,s*6.71,26.353,82.609,.537,.252,1.094)
 for(let y=19.667;y<26.84;y+=1.035)small.ring(marble,[s*6.71,y,82.609],up,.542,.047,16,5)
 works.box(cream,s*6.87,18.187,81.58,.562,.177,6.957)
 const x=7.544*s
 platform(18.866,[[s*5.69,79.147],[x,79.147],[x,89.821],[5.69*s,89.821]],.228)
 rail(works,[x,18.866,85.646],[x,18.866,89.656])
 rail(works,[x,18.866,89.656],[s*4.609,18.866,89.656])
 // Engine-room uptake cowls inboard of the two davits.
 for(const k of [-1,1]){
  const x=(7.978+k*.607)*s
  main.cyl(old,x,22.785,78.776,.505,7.797,16)
  main.cyl(ivory,x,26.669,78.776,.542,1.117,14)
  small.cyl(black,x,27.306,78.776,.482,.208,16)
  main.cone(cream,x,27.574,78.776,.589,.38,.315,16)
 }
}
platform(18.138,plan(6.883,83.469,90.983,.32))
rail(works,[-6.577,18.139,90.841],[-3.373,18.139,90.841])
rail(works,[-2.523,18.139,90.841],[2.524,18.139,90.841])
rail(works,[3.381,18.139,90.841],[6.577,18.139,90.841])
for(const s of sides){
 climb(s*2.976,11.181,91.122,7.01)
 for(let j=0;j<3;j++)knee(main,(1.087+j*2.11)*s,17.91,89.29,aft,1.663,1.56)
 bulb(works,[s*3.926,13.744,89.691],aft)
}
lifering(works,[-1.078,13.096,89.654],aft)
lifering(works,[4.328,19.521,89.337],aft)
climb(-5.034,18.186,89.726,8.97)
platform(27.083,plan(6.911,76.783,89.822,.362))
platform(27.364,plan(3.741,71.056,79.034,.449))
for(const s of sides){
 rail(works,[s*6.77,27.083,77.151],[s*6.77,27.083,89.406])
 rail(works,[s*6.663,27.083,89.651],[s*.117,27.083,89.651])
 rail(works,[s*3.673,27.369,73.486],[s*3.673,27.369,77.181])
}
// Lark Lines funnel. A raked elliptical shell with a black, soot-stained
// cap and a swept house mark painted on each broad face.
const stackPt=(a,y,d=0)=>[(3.847+d)*Math.sin(a),y,83.086+(y-25)*.192+(5.399+d)*Math.cos(a)]
const cuts=[26.901,27.413,29.11,31.882,34.716,35.549,36.133,37.596,39.074,39.22]
for(let i=0;i<64;i++){
 const a=turn*i/64,b=turn*(i+1)/64
 for(let j=1;j<cuts.length;j++){
  const y=cuts[j-1],h=cuts[j]
  const ao=y<27?.64:y>37?.89:1
  const st=(angle,y)=>[angle/pi,(39.22-y)/(39.22-26.901)]
  stack.face(0xffffff,[stackPt(a,y),stackPt(b,y),stackPt(b,h),stackPt(a,h)],false,
    [ao,ao,1,1],[st(a,y),st(b,y),st(b,h),st(a,h)])
  // Preserve curvature at plate joins for the reflected sky.
  for(const [j,t] of [a,b,b,a].entries()){
   const z=Math.cos(t)/5.399
   V(Math.sin(t)/3.847,-z*.192,z).normalize().toArray(stack.normals,(stack.count-4+j)*3)
  }
 }
 main.face(black,[stackPt(a,39.21),stackPt(b,39.21),[0,39.21,85.78]])
 for(const y of [27.863,30.348,33.29,36.26,39.163]){
  small.rod(y<34?0xc7954c:cast,stackPt(a,y),stackPt(b,y),y>39?.131:.026)
 }
}
for(const s of sides){
 const x=1.28*s
 main.cyl(0x1b1d22,x,39.67,85.942,.969,1.458,24)
 main.cyl(black,x,40.362,85.942,.931,.159,24)
 small.ring(0x413a33,[x,40.391,85.942],up,.965,.082,24,7)
 for(let j=0;j<4;j++){
  const z=78.345-j*.441
  works.cyl(j===0?buff:cream,s*(2.641+j*.541),30.194,z,.146,6.211,8)
  works.cyl(cast,s*(2.641+j*.541),33.426,z,.192,.357,8)
 }
}
const exhaustZ=y=>88.485+(y-25)*.192+.214
for(let j=0;j<38;j++){
 const y=27.518+j*.309
 small.axle(0x65523d,[-.308,y,exhaustZ(y)],right,.026,.512,5)
}
for(const x of [-.578,-.054])works.tube(0x4a3f31,[x,27.184,exhaustZ(27.184)],[x,39.331,exhaustZ(39.331)],.041,6)
const davits=boats({main,works,small,fine,lines:ship})
const units=[main,works,small,windows,lights,fine,stack,...davits.map(d=>d.mesh)]
const cladding=walls.exportSheet(units,{radius:2.64,rays:37})
const scene=[...units,cladding,...restore('deck').slice(0,1)]
bake([main,works,small,fine,stack,...davits.map(d=>d.mesh)],scene,{n:39,r:2.73,slope:1.39,trim:.026})
for(const [name,k] of Object.entries({Accommodation:cladding,Frame:main,Rails:works,Pipework:small,Rigging:fine,Glazing:windows,Fittings:lights,Stack:stack})){
 console.log(name,k.indices.length/3)
 ship.part(name,k)
}
for(const {name,mesh} of davits)ship.part(name,mesh)
await ship.save('accommodation')
