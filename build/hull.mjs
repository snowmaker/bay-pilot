// Hull shell station mesh, cambered deck, ground tackle and running gear.
import {record,bake} from './lib/occlude.mjs'
import {gltf} from './lib/model.mjs'
import {Stock,V,surface,pi,turn,sides,up,right,aft,slide,translate,unit,cross,rgb} from './lib/fabrication.mjs'
import {sideLength as S,frame,atZ,mould,skin,mix,section} from '../src/lines.js'
import {rand} from '../src/kit.js'
const ship=gltf(),rng=rand(7211)
const iron=0x414449,black=0x171d21,tar=0x292926,blue=0x243746,cream=0xe4dec6,
 ochre=0xbf8d42,rust=0x633322,canvas=0x998362,plum=0x714234,flash=0xd69429,steel=0x848481
const main=new Stock('enamel'),gear=new Stock('enamel'),walking=new Stock('deck',9.3)
const arcs=[0]
let r=0
while(r<S){
 r=Math.min(S,r+(r<2||S-r<2?.16:r<25||S-r<23?.43:r<51||S-r<52?1.36:3.82))
 arcs.push(r)
}
const rows=[-9.45,-9.38,-9.22,-8.91,-8.48,-7.93,-7.1,-6,-4.8,-3.8,-2.75,-1.75,-1,-.51,-.24,0]
for(let j=1;j<=18;j++)rows.push(j/18)
const data=arcs.map(frame)
const center=arcs.length-1
const cap=z=>z<-84?Math.min(1.18,.081+(-z-84)*.57):z>93?Math.min(1.03,.081+(z-93)*.46):.081
const crown=(x,z,w)=>.212*(1-(x/Math.max(.01,w))**2)*Math.min(1,w/6)
function deckY(x,z){
 const [,w,,y]=section(z)
 return y+crown(x,z,w)
}
function profile(i){
 const idx=center-Math.abs(i-center)
 return [data[idx],arcs[idx],i<center?-1:1]
}
const shell=surface(2*center,rows.length-1,(i,j)=>{
 const [f,q,s]=profile(i)
 const y=rows[j]<=0?rows[j]:f[2]*rows[j]
 const shade=.98-.19*Math.max(0,1-Math.abs(y-f[2])/.23)-.16*Math.min(1,Math.max(0,-y/8))
 const p=skin(f,y,s)
 return [p,[.5+s*(S-q)/480,(14.4-y)/24],rgb(0xffffff,shade)]
},true)
// U increases around the stern from port to starboard.
ship.part('Hull',shell,'navy')
const deck=surface(center,20,(i,j)=>{
 const [z,w,h]=data[i],x=(j-10)*.1*w
 const rim=Math.min(1,(w-Math.abs(x))/.67)
 const ao=.37+.64*rim
 return [[x,h+crown(x,z,w),z],[.5+x/32,.5+z/224],rgb(0xffffff,ao)]
},true)
ship.part('Deck',deck,'deck')
for(let i=0;i<center;i++){
 const [a,b]=data.slice(i,i+2)
 main.face(0x412121,[[-a[8],-9.45,a[7]],[a[8],-9.45,a[7]],[b[8],-9.45,b[7]],[-b[8],-9.45,b[7]]])
}
function deckPoint(r,s,dy=0,delta=0){
 const [z,w,h]=frame(Math.min(r,S))
 const a=frame(Math.max(0,r-.05)),b=frame(Math.min(S,r+.05))
 const [x,_,t]=unit([s*a[1],0,a[0]],[s*b[1],0,b[0]])
 return [s*w+s*t*delta,h+dy,z-s*x*delta]
}
// Raised bow and quarter bulwarks, mooring chocks, scuppers and pipe rails.
for(const s of sides){
 const f=(q,d=0,b=0)=>deckPoint(q,s,d,b)
 for(let i=1;i<=center;i++){
  const q=arcs[i],p=arcs[i-1],a=cap(data[i-1][0]),b=cap(data[i][0])
  main.face(blue,[f(p),f(p,a),f(q,b),f(q)],s===-1,[.78,1,1,.78])
  main.face(rgb(0xb3573c,.77),[f(p,0,-.105),f(p,a,-.105),f(q,b,-.105),f(q,0,-.105)],s===1,[.57,.99,.99,.57])
  main.face(iron,[f(p,a,.04),f(p,a,-.146),f(q,b,-.146),f(q,b,.04)],s<0)
 }
 for(let q=.57;q<S;q+=1.43){
  const h=cap(frame(q)[0])
  if(h<.16)continue
  main.beam(plum,f(q,h-.05,-.124),f(q,.08,-.408),.13,.086)
 }
 const lo=atZ(-84.57),hi=atZ(93.3)
 const span=(a,b)=>{
  const k=Math.ceil((b-a)/2.43)
  for(let i=0;i<=k;i++){
   const q=mix(a,b,i/k),p=mix(a,b,(i+1)/k),col=i===0||i===k?cream:iron
   const A=f(q,.059,-.102),B=f(q,1.091,-.102)
   gear.rod(col,A,B,.035,.078)
   gear.rod(blue,A,f(q,.183,-.102),.078,.156)
   if(i%4===1)gear.rod(iron,B,f(q,.12,-.51),.021,.043)
   if(i===k)break
   for(const y of [.393,.728,1.091])gear.rod(y>1?cream:steel,f(q,y,-.102),f(p,y,-.102),y>1?.037:.022)
  }
 }
 if(s>0){span(lo,atZ(-6.82));span(atZ(-5.18),hi)}
 else span(lo,hi)
 for(const z of [-93.5,-79,-61,-49,-36,-23,-10,3,16,29,42,55,68,81,93,101]){
  const q=atZ(z),h=frame(q)[2]-.54
  const pos=skin(frame(q),h,s)
  const norm=unit(pos,skin(frame(q),h+.13,s)),long=unit(pos,skin(frame(q+.13),h,s))
  const axis=cross(norm,long).map(v=>v*s)
  gear.axle(iron,slide(pos,axis,.04),axis,.153,.122,9)
  gear.axle(black,slide(pos,axis,.103),axis,.119,.016,9)
 }
 const panama=[-104,-99.1,-92.8,-88.5,97.2,101.7,104.9,107.2,108.76]
 for(const z of panama){
  const r=atZ(z),p=f(r,.53,.033),t=unit(f(r-.1),f(r+.1)),n=cross(up,t).map(x=>s*x)
  gear.place(p,t,up,n,k=>{
   k.box(rust,0,.014,-.05,1.32,.662,.19)
   k.box(iron,0,0,.023,1.12,.58,.221)
   k.box(black,0,0,.139,.906,.377,.018)
   k.box(black,0,0,-.16,.906,.354,.023)
   for(const u of [-1,1]){
    k.cyl(steel,u*.399,0,.153,.086,.42,8)
    k.rod(0x65655d,[-.45,u*.203,.15],[.45,u*.203,.15],.068,.134,8)
   }
  })
 }
}
// Bitts on welded pads with chafing rings. The hawser goes to the pair,
// with clear space either side of the fairlead.
function bitt(x,z){
 const y=deckY(x,z)
 main.box(rust,x,y+.15,z,.92,.41,2.41)
 main.box(black,x,y+.364,z,.997,.12,2.49)
 for(const dir of sides){
  const p=z+dir*.673
  main.cyl(iron,x,y+.843,p,.294,.873,12)
  gear.cyl(tar,x,y+.527,p,.328,.142,12)
  main.cyl(ochre,x,y+1.265,p,.365,.123,14)
  gear.cyl(tar,x,y+1.326,p,.25,.019,12)
 }
}
for(const s of sides){
 for(const z of [-101,-91,-87,-81,-51,-22,23,49,92,97.4,102,105.4]){
  const [,w]=section(z)
  bitt(s*(w-(z<-84?2.15:z>86?2.46:1.03)),z)
 }
}
// Hall stockless anchors in bell-mouthed hawsepipes.
function anchor(s,p,shipped){
 const f=frame(S-p),y=9.41,foot=skin(f,y,s)
 const v=unit(foot,skin(f,y+.08,s))
 const tangent=unit(foot,skin(frame(S-p+.07),y,s))
 const n=cross(v,tangent).map(x=>x*s),u=cross(n,v).map(x=>x*s)
 gear.place(foot,u,v,n,k=>{
  const bell=shipped?1:.62
  k.axle(0x463733,[0,0,.03],aft,.97*bell,.32,28)
  k.axle(black,[0,0,.183],aft,.886*bell,.064,24)
  k.ring(0x413832,[0,0,.28],aft,.879*bell,.156*bell,28,8)
  k.ring(0x634a37,[0,0,.401],aft,.866*bell,.043*bell,30,6)
  k.ring(0x574133,[0,0,.19],aft,1.021*bell,.046,26,5)
  if(!shipped)return
  // Octagonal sections along the cast shank and the ribbed, tapering palms.
  function loft(sign,rows,color){
   let last
   for(const [x,y,z,w,d] of rows){
    const rim=[[-.78,-1],[.78,-1],[1,-.58],[1,.46],[.71,.89],[0,1.36],[-.73,.94],[-1,.64],[-1,-.53]]
     .map(([dx,dz])=>[sign*(x+dx*w),y,z+dz*d])
    if(last)for(let j=0;j<rim.length;j++){
     const m=(j+1)%rim.length
     k.face(rgb(color,[1.07,.91,.78,1.52,1.19,1.05,.89,.8,.77][j]),[last[j],last[m],rim[m],rim[j]],sign===1)
    }
    else k.face(0x6e5039,rim,sign===-1)
    last=rim
   }
   k.face(0x8a6a54,last,sign===1)
  }
  loft(1,[[0,-3.04,.67,.371,.296],[0,-2.57,.796,.48,.459],[0,-2.15,.89,.394,.318],[0,-.82,.65,.273,.249],[0,.22,.06,.19,.147]],0x3e3934)
  k.axle(0x483b32,[0,-2.47,.804],right,.309,2.81,18)
  for(const sign of sides){
   loft(sign,[[.782,-2.878,.71,.493,.387],[.804,-2.608,.717,.574,.424],[.844,-2.19,.815,.577,.41],[.91,-1.66,.814,.459,.331],
    [1.12,-1.112,.64,.345,.223],[1.38,-.42,.315,.179,.154],[1.59,.023,.172,.094,.103]],0x55483d)
   k.axle(0x3b3028,[1.402*sign,-2.47,.804],right,.212,.15,14)
   k.axle(0x78644e,[1.48*sign,-2.47,.804],right,.129,.049,7)
   k.beam(0x675649,[sign*.874,-2.338,1.361],[sign*1.38,-.418,.501],.109,.144)
   k.beam(0x554437,[sign*1.62,.011,.181],[sign*1.403,-.481,.47],.088,.076)
   k.ring(0x72503e,[1.393*sign,-2.47,.804],right,.316,.038,16,6)
  }
 })
}
for(const s of sides){anchor(s,220.6,true);if(s===1)anchor(s,224.1,false)}
// A pair of wearing bars protect the flank near the waterline.
for(const s of sides)for(const z of [-22,96]){
 const n=z<0?15:3
 let last
 for(let r=z-46;r<=z+n;r+=2.5){
  const p=mould(r,1.84,s)
  if(last)gear.rod(0x413736,last,p,.06,.096)
  last=p
 }
}
main.axle(0x64432b,[0,-4.95,92.45],aft,.83,6.34,14)
main.box(iron,0,-4.37,99,1.01,8.61,4.22)
record('deck',[deck,main,gear])
bake([main,gear],[deck,main,gear],{r:1.41,n:25,slope:1.27})
ship.part('Bulwarks',main)
ship.part('Tackle',gear)
await ship.save('pacific-lark')
