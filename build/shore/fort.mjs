// Fort Point before the park exhibits, with three tiers of casemates and
// an open parade. All cladding is made in local metres before projection.
import {Stock,T,V,up,sides,rgb} from '../lib/fabrication.mjs'
import {bake} from '../lib/occlude.mjs'
import {geometry} from '../lib/model.mjs'
import {rand} from '../../src/kit.js'
import {driveIntoFort,bluff,crown,bankXYZ,garrison,promenade,embrasures,lantern,fortLevel as floor,tier,battery as cap,entryFace} from '../../src/fort-spec.js'
const rnd=rand(197006),{PI,sin,cos,max,min,hypot,abs}=Math
const stone=0xdfd3b4,granite=0xc8bba4,keystone=0xf3e4ca,mortar=0x9d907b,
 brick=0xb87555,pink=0xcc8763,sienna=0x884938,burnt=0xaa5c42,metal=0x514947,
 raven=0x2b2c2b,voided=0x1e1716,grate=0x442c21,verde=0x4b5650
const crest=cap+2.636,top=crest+.28
const offset=([x,y,z],h)=>[x,y+h,z]
function sidesAt(p,q){
 const a=q[0]-p[0],b=q[1]-p[1],d=hypot(a,b)
 const f=(x,y,z=0)=>[p[0]+(a*x+b*z)/d,y,p[1]+(b*x-a*z)/d]
 return {f,d,angle:-Math.atan2(b,a)}
}
// In this frame the outer face normal points out from the edge (+offset).
function segment(form,f,col,u,v,y,Y,o=0,dim=null,inside=false){
 form.face(col,[f(u,y,o),f(v,y,o),f(v,Y,o),f(u,Y,o)],!inside,dim)
}
function closeSide(form,f,c,u,v,y,Y,front,rear){
 const A=f(u,y,front),B=f(v,y,front),C=f(v,Y,front),D=f(u,Y,front)
 const a=f(u,y,rear),b=f(v,y,rear),cc=f(v,Y,rear),d=f(u,Y,rear)
 form.face(c,[A,D,d,a],false,[1,1,.7,.7])
 form.face(c,[B,b,cc,C],false,[1,.7,.7,1])
 form.face(c,[A,a,b,B]);form.face(c,[D,C,cc,d])
}
function roofRing(kit,plan,hole,y,c){
 const loop=p=>p.map(([x,z])=>new T.Vector2(x,z))
 const faces=T.ShapeUtils.triangulateShape(loop(plan),[loop(hole)])
 const all=[...plan,...hole]
 for(const tri of faces){
  const coords=tri.map(j=>[all[j][0],y,all[j][1]])
  kit.face(c,coords,true)
 }
}
export function masonry(outer,trim,light,reveal,iron){
 const lower=0x9b543d,palette=[0xb8785b,0xc67c58,0xc1785a,0xb87959,0xbc7759]
 const turret=(i)=>i<6&&i>0||i>=9&&i<13
 for(const [i,p] of garrison.entries()){
  const {d,f}=sidesAt(p,garrison[(i+1)%garrison.length])
  const quarters=i===entryFace
  const lintel=(c,y,h,o,width,kit=trim)=>kit.beam(c,f(-.03,y,o),f(d+.03,y,o),width,h,up)
  // A massive stone plinth, granite cordon and coping tie the scarp
  // together. The shorter pieces at the returns alternate every course.
  lintel(mortar,floor+.21,.48,.02,.27)
  lintel(stone,floor+.495,.17,.076,.217)
  lintel(sienna,cap-.315,.382,.054,.16,outer)
  lintel(mortar,cap-.21,.397,.148,.375)
  lintel(keystone,cap+.013,.204,.179,.474)
  lintel(stone,crest+.146,.291,.088,.419)
  segment(outer,f,rgb(brick,1.14),0,d,cap,crest)
  segment(outer,f,burnt,0,d,cap,crest,-.761,[.59,.61,1,1],true)
  trim.beam(granite,f(-.02,top-.015,-.345),f(d+.02,top-.015,-.345),1.143,.142,up)
  for(const s of sides)for(let j=0;j<34;j++){
   const pitch=(crest-floor-.57)/34
   const w=j%2?.48:.815,y=floor+.571+j*pitch
   const [u,v]=s<0?[0,w]:[d-w,d]
   const color=rgb(stone,.727+.336*rnd())
   segment(trim,f,color,u,v,y,y+pitch-.018,.068)
  }
  // Close the rear of the embrasures at an oblique angle.
  segment(outer,f,0x37201a,0,d,floor,cap,-.738)
  const n=quarters?22:embrasures[i]
  for(let j=0;j<n;j++){
   const a=j*d/n,b=(j+1)*d/n,x=(a+b)/2
   const gate=quarters&&j===9
   const paint=rgb(palette[Math.floor(rnd()*palette.length)],.96+rnd()*.116)
   for(let r=0;r<3;r++){
    const bottom=floor+r*tier
    const y=bottom+(quarters?2.07:1.986)
    const w=gate&&!r?1.427:quarters?!r?.15:.411:turret(i)?.611:.657
    const h=gate&&!r?1.914:quarters?!r?.66:1.12:.538
    const panel=(left,right,lo,hi,c=paint)=>{
     if(hi-lo<.002||right-left<.001)return
     segment(outer,f,c,left,right,lo,hi,0,[.90,.89,1,1])
    }
    panel(a,b,bottom,y-h)
    panel(a,b,y+h,bottom+tier)
    panel(a,x-w,y-h,y+h)
    panel(x+w,b,y-h,y+h)
    // A dark back at every range. At closer range see the inward splay,
    // upper relieving arch of brick and projecting granite sill.
    const cut=quarters?.288:.596
    segment(outer,f,quarters?0x293034:0x211b1a,x-w-.002,x+w+.002,y-h,y+h,-cut)
    closeSide(reveal,f,quarters?brick:lower,x-w,x+w,y-h,y+h,.01,-cut)
    const capstone=quarters?granite:rgb(mortar,.876+rnd()*.148)
    reveal.beam(capstone,f(x-w-.118,y-h-.056,.045),f(x+w+.118,y-h-.056,.045),.256,.147,up)
    if(gate&&!r){
     sally(f,x,trim,iron)
     continue
    }
    if(quarters){
     if(r){
      segment(iron,f,metal,x-.052,x+.052,y-h,y+h,-cut+.067)
      for(let j=-1;j<=1;j++)segment(iron,f,0x736455,x-w,x+w,y+j*h*.52-.042,y+j*h*.52+.042,-cut+.044)
      segment(reveal,f,granite,x-w-.109,x+w+.099,y+h,y+h+.209,.049)
     }
    }else{
     segment(reveal,f,0x502f27,x-w-.098,x+w+.098,y+h+.023,y+h+.111,.036)
     const arch=(k,v)=>{
      const q=-1+k*.4
      return f(x+(w+.203+v*.109)*q,y+h+.062+.169*(1-q*q)+v*.288,.064)
     }
     for(let j=0;j<5;j++)reveal.face(j%2?burnt:pink,[arch(j,0),arch(j+1,0),arch(j+1,1),arch(j,1)],true)
     const bolts=0x583f36
     for(const s of sides)segment(iron,f,bolts,x+s*(w+.071)-.042,x+s*(w+.071)+.042,y-.203,y+.244,.063)
    }
   }
   if(!quarters){
    const a=f(x,cap+.233,-3.39)
    trim.cyl(mortar,...a,1.543,.41,12)
    trim.cyl(stone,...offset(a,.191),1.39,.17,12)
    trim.cyl(metal,...offset(a,.337),.283,.13,8)
    const arc=(r,t,h)=>f(x+r*sin(t),h,-3.39-r*cos(t))
    for(let l=0;l<6;l++)iron.beam(raven,arc(2.242,-.943+.314*l,cap+.076),arc(2.242,-.943+.314*(l+1),cap+.076),.121,.078,up)
   }
  }
 }
 roofRing(trim,garrison,promenade,cap+.041,0xbbb18e)
 trim.prism(0x998d74,promenade,floor-.07,floor+.059)
 galleries(outer,trim,reveal,iron)
 staircase(outer,trim,reveal,iron,light)
}
function sally(f,x,trim,iron){
 const Y=floor+4.026
 for(const s of sides){
  const u=x+s*1.845
  const stack=(c,y,w,t,h)=>trim.beam(c,f(u-w*.5,y,t),f(u+w*.5,y,t),t*2,h,up)
  stack(granite,floor+1.974,.837,.363,4.035)
  stack(stone,floor+.405,1.055,.463,.659)
  stack(keystone,floor+3.843,1.217,.485,.43)
  for(let i=0;i<7;i++)segment(iron,f,rgb(0x674836,.76+.25*rnd()),x+s*.698-.68+i*.195,x+s*.698-.503+i*.195,floor+.032,Y,-.173)
  for(const y of [.686,3.26])segment(iron,f,raven,x+s*.7-.663,x+s*.7+.653,floor+y,floor+y+.132,-.085)
 }
 for(const [y,h,w,b,c] of [[.356,.985,4.571,.883,granite],[.2,.361,4.587,.984,stone],
   [.894,.239,5.058,1.194,keystone],[1.128,.263,5.674,1.472,mortar],[1.304,.157,5.902,1.564,stone]]){
  trim.beam(c,f(x-w*.5,Y+y,b*.5-.105),f(x+w*.5,Y+y,b*.5-.105),b,h,up)
 }
 segment(iron,f,metal,x-1.54,x+1.54,Y+.363,Y+.776,.798)
 for(let i=-5;i<=5;i++)segment(iron,f,stone,x+i*.235-.069,x+i*.235+.08,Y+.454,Y+.691,.836)
 trim.beam(granite,f(x-2.399,floor+.112,.122),f(x+2.399,floor+.112,.122),2.13,.192,up)
}
function galleries(outer,trim,reveal,iron){
 const stairs=[]
 for(const [i,p] of promenade.entries()){
  const {d,f}=sidesAt(p,promenade[(i+1)%promenade.length])
  const n=[7,2,3,10,5][i]
  const r=d/n*.5-.431
  for(let k=0;k<n;k++)for(let j=0;j<3;j++){
   const B=floor+tier*j,u=(k+.5)*d/n
   const sp=B+2.35,rise=j===2?1.526:1.17
   const coat=j===0?0xbea382:rgb(brick,.881+.14*rnd())
   // Carry the vault all the way back to the recessed rear wall. Light
   // grazing the passage catches the whitewash behind the railing.
   segment(outer,f,0x97745d,u-.5*d/n-1.04,u+.5*d/n+1.04,B-.09,B+tier+.128,2.587,[.95,.88,.75,.72],true)
   segment(reveal,f,0xac8a6e,u-r,u+r,B+.16,B+3.467,2.536,[.924,.953,.309,.306],true)
   segment(iron,f,0x231915,u-r*.667,u+r*.667,B+.21,B+2.362,2.49,null,true)
   segment(iron,f,0xa08566,u-r*.741,u+r*.741,B+2.373,B+2.529,2.449,null,true)
   if(j<2)segment(iron,f,0x867460,u-.331,u+.331,B+.48,B+2.178,2.442,[.12,.15,.44,.47],true)
   const U=u-.5*d/n
   outer.beam(coat,f(U,B),f(U,B+tier),.94,1.321,[f(0,0,1)[0]-p[0],0,f(0,0,1)[2]-p[1]])
   trim.beam(granite,f(U,B+.095,1.06),f(U+d/n,B+.095,1.06),3.691,.259,up)
   for(const s of sides){
    const x=u+r*s
    reveal.face(coat,[f(x,B),f(x,sp),f(x,sp,2.61),f(x,B,2.61)],s>0,[.836,.929,.265,.317])
   }
   if(k===0&&j===0)stairs.push([p[0],p[1]])
   for(let l=0;l<8;l++){
    const curve=(k,depth=0,w=0)=>f(u+(r+w)*cos(k*PI/8),sp+(rise+w)*sin(k*PI/8),depth)
    const a=curve(l),b=curve(l+1)
    const top=v=>[v[0],B+tier,v[2]]
    outer.face(coat,[b,a,top(a),top(b)])
    reveal.face(l%2?burnt:pink,[curve(l+1,-.068),curve(l,-.068),curve(l,-.068,.253),curve(l+1,-.068,.253)])
    // Barrel vault visible from the parade.
    reveal.face(0xac775c,[a,b,curve(l+1,2.68),curve(l,2.68)],false,[.827,.891,.34,.34])
   }
   if(j>0){
    for(const h of [.535,1.064])iron.beam(verde,f(U,B+h,-.163),f(U+d/n,B+h,-.163),.063,.084,up)
    for(let j=-3;j<=3;j++){
     const t=u+r*j*.257
     segment(iron,f,metal,t-.029,t+.029,B+.187,B+1.11,-.167,null,true)
    }
   }
  }
  trim.beam(stone,f(0,cap+.082),f(d,cap+.082),.798,.379,up)
  for(let k=0;k<=n*3;k++){
   const u=k*d/n/3
   iron.cyl(metal,...f(u,cap+.711,.05),.054,1.235,5)
  }
  for(let k=1;k<=2;k++)iron.beam(raven,f(0,cap+.626*k),f(d,cap+.626*k),.068)
  if(i===3)for(let k=0;k<8;k++){
   const u=(k+.46)*d/8
   trim.beam(0x815641,f(u-.718,cap+.861,8),f(u+.718,cap+.861,8),.886,1.666,up)
   for(let j=-1;j<=1;j++)iron.cyl(raven,...f(u+.383*j,cap+2.251,8),.148,1.189,6)
  }
 }
 // Two penthouse caps on the spiral stairs. The iron beacon stands on
 // the third. There is no lit signal in this era.
 for(const [x,z] of [stairs[2],stairs[4]]){
  outer.cyl(brick,x,(cap+floor)*.5,z,2.331,cap-floor,8)
  trim.cyl(granite,x,cap+.312,z,2.551,.469,8)
  trim.cyl(0xb48160,x,cap+1.676,z,2.215,2.546,8)
  trim.cone(0x775549,x,cap+3.31,z,2.608,.696,1.09,8)
  for(let i=0;i<8;i++){
   const a=i*PI*.25
   iron.cyl(metal,x+2.234*sin(a),cap+1.617,z+2.234*cos(a),.09,2.567,5)
  }
 }
}
function staircase(outer,trim,reveal,iron,light){
 const [x,z]=lantern
 const bottom=cap+.418,post=bottom+4.91,deck=post+4.762,lan=deck+2.149
 const at=(i,y,r)=>[x+r*cos(i*PI/4),y,z+r*sin(i*PI/4)]
 outer.cyl(brick,x,(floor+cap)*.5,z,2.626,cap-floor,8)
 for(let j=0;j<=3;j++)trim.cyl(stone,x,floor+.231+j*tier,z,2.877,.413,8)
 light.cyl(raven,x,bottom+2.473,z,.155,5.082,9)
 light.cyl(verde,x,bottom+.063,z,2.653,.324,8)
 light.cone(0xe6e0cc,x,post+2.387,z,2.057,1.595,4.812,12)
 for(const y of [post,post+.544,post+3.981,deck])light.cyl(0x4e4642,x,y,z,2.14-(y-post)*.085,.114,16)
 light.cyl(raven,x,deck,z,2.239,.381,16)
 light.cyl(0x7e8684,x,deck+1.089,z,1.267,2.028,12)
 light.cyl(metal,x,lan,z,1.656,.203,16)
 light.cone(0x242623,x,lan+.46,z,1.61,.373,.803,16)
 light.cyl(raven,x,lan+1.359,z,.126,1.152,8)
 light.sphere(0x1d211f,[x,lan+1.054,z],.321)
 for(let j=0;j<8;j++){
  light.beam(0xe2dac7,at(j,bottom,2.469),at(j,post,1.923),.136)
  light.beam(0x95876f,at(j,bottom,2.469),at(j+1,post,1.923),.077)
  light.beam(0xd7cebc,at(j,bottom,2.469),at(j-1,post,1.923),.07)
  light.beam(raven,at(j,deck,2.082),at(j,deck+1,2.082),.081)
  light.beam(raven,at(j,deck,1.301),at(j,lan,1.301),.105)
  for(const h of [.52,1.004])light.beam(raven,at(j,deck+h,2.082),at(j+1,deck+h,2.082),.052)
  iron.beam(metal,at(j,post+.118,2.061),at(j,deck-.083,1.608),.043)
 }
 // An open iron stair beneath the lantern, with a continuous handrail.
 for(let j=0;j<25;j++){
  const y=bottom+(post-bottom)*j/25.0
  const a=j*.548
  iron.beam(raven,at(a,y,.112),at(a,y,1.231),.387,.079,up)
  iron.beam(raven,at(a,y+.879,1.237),at(a+.548,y+1.072,1.237),.061)
  if(j%2===0)iron.beam(raven,at(a,y,1.237),at(a,y+.895,1.237),.049)
 }
}
// Remaining approach cottages above the east parking apron. The high
// bluff is original ground, met with a retaining wall on the waterside.
export function landing(base,court,light,iron,coast){
 // Wind-cut cliff and ledges, meeting the terrace without a raised
 // rectangular footprint. Shared vertices at every return meet the turf.
 for(let j=0;j<bluff.length;j++){
  const a=bluff[j],b=bluff[(j+1)%bluff.length]
  const n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])*.794)
  const sample=(m,t)=>bankXYZ(j,m/n,t/10)
  for(let m=0;m<n;m++)for(let t=0;t<10;t++){
   const u=sample(m,t),v=sample(m+1,t),w=sample(m+1,t+1),a=sample(m,t+1)
   const c=t>7?rgb(0x97a678,.79+rnd()*.247):rgb(0xede2c5,.727+rnd()*.351)
   const value=y=>min(1,.527+(y-4)*.149)
   coast.face(c,[u,v,w],true,[value(u[1]),value(v[1]),value(w[1])])
   coast.face(c,[u,w,a],true,[value(u[1]),value(w[1]),value(a[1])])
  }
 }
 const high=bluff.map((_,i)=>{const [x,y,z]=bankXYZ(i,0,1);return [x,z]})
 coast.prism(0xa9ae78,high,crown-.225,crown)
 const shed=(x,z,a)=>{
  const y=crown,C=cos(a),S=sin(a)
  const pt=(u,h,v)=>[x+C*u+S*v,h+y,z-S*u+C*v]
  const box=(form,c,u,h,v,w,b,d)=>form.box(c,...pt(u,h,v),w,b,d,0,a)
  box(court,mortar,0,.333,0,8.91,.692,14.09)
  box(light,0xdacba3,0,3.27,0,8.61,5.921,13.69)
  for(const s of sides){
   court.face(0x654036,[pt(0,9.567,-7.657),pt(0,9.567,7.657),pt(s*4.921,6.036,7.657),pt(s*4.921,6.036,-7.657)],s<0)
   light.face(0xdaceb1,[pt(-4.309,6.218,s*6.837),pt(4.309,6.218,s*6.837),pt(0,9.567,s*6.837)],s<0)
   for(let i=-2;i<=2;i++){
    box(light,stone,s*4.349,3.46,i*2.434,.145,2.313,1.585)
    box(iron,0x3a413c,s*4.437,3.516,i*2.434,.098,1.874,1.267)
   }
   for(let row=0;row<2;row++)for(const u of [-2.47,2.47]){
    box(light,stone,u,2.327+row*3.619,s*6.89,1.589,2.379,.136)
    box(iron,0x363936,u,2.283+row*3.619,s*6.981,1.303,1.94,.088)
   }
   box(court,mortar,s*4.915,6.037,0,.171,.317,15.472)
  }
  for(const s of sides){
   for(const u of [-2.47,2.47])for(const y of [2.28,5.62]){
    box(iron,0xd9cda9,u,y,s*7.073,1.55,.094,.119)
    box(iron,0xd9cda9,u,y,s*7.073,.108,1.95,.114)
   }
   for(let j=-2;j<=2;j++)box(iron,0xdacfb8,s*4.516,3.492,2.434*j,.074,.096,1.287)
   box(court,0x594336,0,1.84,s*6.966,1.484,2.884,.112)
  }
  box(court,brick,2,8.66,1.73,.885,3.72,1.132)
  box(court,metal,2,10.648,1.73,1.13,.299,1.359)
  box(court,0xadac96,0,.154,-8.204,8.19,.316,2.82)
  box(court,0x765343,0,4.096,-8.15,8.561,.299,2.844)
  for(let j=-2;j<=2;j++)box(light,stone,j*1.97,2.044,-9.414,.188,3.842,.195)
  for(const s of sides){
   for(let j=0;j<11;j++)box(light,granite,s*(.965+.29*j),.919,-9.382,.104,1.23,.108)
   box(light,stone,s*2.386,1.539,-9.38,2.98,.126,.132)
  }
 }
 shed(1106.82,-51,-.335);shed(1125.7,-57.677,-.335)
 // Follow Marine Drive up the east side. A low flared abutment joins the
 // flat quay with the DEM, which drops abruptly below this reclaimed land.
 const shore=[[1165.82,-131.57],[1238,-208],[1263,-207],[1244,-65],[1165,-46]]
 base.prism(0x8e816f,shore,-3.7,floor-.048)
 const slope=sidesAt(shore[0],shore[1])
 base.beam(mortar,slope.f(0,floor-.042,-.416),slope.f(slope.d,floor-.042,-.416),1.206,.538,up)
 coast.face(0x958170,[slope.f(0,3.6),slope.f(slope.d,3.6),slope.f(slope.d,-2,7),slope.f(0,-2,7)])
 const grade=driveIntoFort
 const line=i=>{
  const [x,z]=grade[max(0,i-1)],[X,Z]=grade[min(grade.length-1,i+1)]
  const d=hypot(X-x,Z-z)
  return [3.424*(Z-z)/d,3.424*(x-X)/d]
 }
 for(let j=0;j<grade.length-1;j++){
  const [x,z,y]=grade[j],[X,Z,Y]=grade[j+1]
  const [u,v]=line(j),[U,V]=line(j+1)
  const lane=(t,s,h=0)=>[x+(X-x)*t+s*(u+(U-u)*t),y+(Y-y)*t+h+.04,z+(Z-z)*t+s*(v+(V-v)*t)]
  const pale=j<9?.63:.63+.37*(j-9)/4,next=j<9?.63:.63+.37*(j-8)/4
  const w=j<9?1:1+(j-9)*.065,W=j<9?1:1+(j-8)*.065
  const a=lane(0,-w),b=lane(0,w),c=lane(1,W),e=lane(1,-W)
  court.face(0x958774,[a,e,c,b],false,[pale,next,next,pale])
  for(const [P,Q] of [[a,e],[b,c]]){
   const p=P.slice(),q=Q.slice()
   p[1]=q[1]=j<3?-2:floor-.158
   base.face(mortar,[P,Q,q,p]);base.face(mortar,[P,Q,q,p],true)
  }
  if(j<10){
   const n=Math.ceil(hypot(X-x,Z-z)/6)
   for(let k=0;k<n;k++)iron.beam(0xc8ad68,lane(k/n,0,.032),lane((k+.486)/n,0,.032),.139,.028,up)
  }
 }
 for(let j=0;j<=11;j++){
  const x=1010.21+j*3.649
  iron.beam(0xc1b6a4,[x,floor+.041,-72.36],[x,floor+.041,-66.56],.132,.053,up)
  if(j<11)iron.box(stone,x+1.792,floor+.146,-72.516,2.224,.278,.203)
 }
 // Cars suggest scale against the long brick wall. Keep the drive clear
 // in front of the two-leaf gate.
 const auto=(x,z,a,c)=>{
  const v=(u,h,t)=>[x+u*cos(a)+t*sin(a),floor+h,z-u*sin(a)+t*cos(a)]
  const box=(col,u,y,t,w,h,d)=>iron.box(col,...v(u,y,t),w,h,d,0,a)
  box(raven,0,.244,0,1.868,.342,3.48)
  box(c,0,.732,0,1.876,.676,4.881)
  box(0x475056,0,1.339,-.113,1.554,.659,2.686)
  box(mortar,0,1.022,0,1.943,.067,4.743)
  box(raven,0,.732,2.448,.943,.336,.06)
  box(granite,0,.701,-2.45,.489,.28,.08)
  for(const s of sides){
   box(c,.799*s,1.321,-.177,.044,.696,.107)
   box(c,.797*s,1.341,-1.366,.051,.64,.191)
  }
  box(c,0,1.653,-.159,1.603,.116,2.798)
  for(const s of sides){
   box(granite,0,.521,s*2.448,1.842,.134,.229)
   for(const u of sides)box(s>0?0xcebda0:0x772d1f,u*.663,.908,s*2.463,.411,.156,.114)
   for(const j of sides)iron.axle(raven,v(.834*s,.422,1.569*j),[cos(a),0,-sin(a)],.369,.33,8)
  }
 }
 const cars=[0x695349,0x5a6a54,0xcbbda3,0x4e5b59,0xc2b7a4,0x823e2e,0xb29262]
 for(let i=0;i<11;i++){
  if(i===2||i===6||i===7)continue
  auto(1012+i*3.649,-69.6+rnd()*.453,-.082+rnd()*.167,cars[i%7])
 }
 for(const i of [0,1,3,4,6,7])auto(1011.52+i*3.888,56.63+i*4.614,.718+rnd()*.146,cars[(i+2)%7])
}
export function paintFort(doc,base,wall,trim,light,reveal,iron,coast,rocks){
 const dry=[wall,trim,light]
 if(!process.env.BAY_FAST)bake(dry,dry,{n:36,r:5.921,bias:.038,slope:1.129,trim:.046})
 for(const [name,m] of Object.entries({Masonry:base,Fort:wall,Court:trim,Lighthouse:light,Archways:reveal,Parade:iron,FortBank:coast,Riprap:rocks})){
  const data=geometry(m)
  if(m===iron||m===light)delete data.uv
  doc.part(name,data,m.name)
 }
}
