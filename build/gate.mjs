// Pacific approach. All metre dimensions converted once, using drawings in
// Western Construction News (July 1935 pp 181–184) and GGB 1937 elevation.
import {Form,gltf,sides,rgb,T,V} from './lib/model.mjs'
import {rand} from '../src/kit.js'
import {Stock} from './lib/fabrication.mjs'
import {fortLevel,curtain} from '../src/fort-spec.js'
import {masonry,landing,paintFort} from './shore/fort.mjs'
import {foot as ft,side as S,panel as P,half,anchor,road,catenary} from '../src/gate-spec.js'
const doc=gltf(),rnd=rand(1937)
const paint=0xc54527,sun=0xcd4c2b,deep=0xa33720,rim=0x932e1a,oxide=0xa23c28,iron=0x5a3027
const concrete=0x968777,gangway=0x773427,rail=0xb44528
const cell=ft*3.5,deck=road(half)
const steps=[13.41,60.96,107.2,145.68,184.15,221.62,227.4]
const colorGrade=(c,q)=>rgb(c,q)
function finish(name,form){if(form.count)doc.part(name,form)}
function section(halfLength,transverse){
 // The 15 x 5 cell spine is flanked by shoulders 9 and 5 cells wide.
 // The outer cells end at successive horizontal struts.
 const a=halfLength*.5*cell,b=Math.max(1.5,halfLength*.5-2.98)*cell
 const c=Math.max(.5,b/cell-1.997)*cell
 const d=transverse*.5*cell
 const top=[[-a,-d],[-b,-d],[-b,-d-cell],[-c,-d-cell],[-c,-d-cell*2],
  [c,-d-cell*2],[c,-d-cell],[b,-d-cell],[b,-d],[a,-d]]
 return top.concat(top.map(([x,z])=>[-x,-z]))
}
function footprint(){
 const masonry=new Form('concrete',7.68),coaming=new Form('concrete',9.5),rimWork=new Form('steel')
 const clipped=(x,z,a)=>[[-x+a,-z],[x-a,-z],[x,-z+a],[x,z-a],[x-a,z],[-x+a,z],[-x,z-a],[-x,-z+a]]
 masonry.prism(0x645847,clipped(11.86,23.4,1.5),-4,2.4)
 masonry.prism(0x857460,clipped(11.55,23,1.4),2.36,3.55)
 masonry.prism(concrete,clipped(11.3,22.9,1.3),3.51,12.88)
 masonry.prism(0xa19687,clipped(11.55,23.08,1.41),12.76,13.41)
 for(const sign of sides){
   for(let i=-5;i<=5;i++){
    const z=i*2.24
    masonry.box(0x52473d,11.29*sign,8.51,z,.28,8.38,1.32)
    masonry.box(0x71614f,11.37*sign,8.61,z,.28,8.12,.99)
    masonry.box(0xab9b84,11.59*sign,8.51,z-1.1,.67,8.69,.93)
   }
   for(let i=-4;i<=4;i++){
    masonry.box(0x76644f,i*2.25,8.14,sign*22.88,1.29,7.87,.056)
    masonry.box(0x978671,i*2.25,8.2,sign*22.96,.96,7.73,.11)
   }
 }
 // Curved cutwater with an open well. The south tower alone has this fender.
 const ring=(i,y,off=0)=>{
  const t=2*Math.PI*i/96
  return [(23+off)*Math.sin(t),y,(39.2+off)*Math.cos(t)]
 }
 const rings=[[.1,-3],[.12,.5],[0,1.6],[-.08,3.05],[.02,3.1],[-.03,3.45],[-2.18,3.46],[-2.2,0]]
 for(let i=0;i<96;i++){
  const p=(j,u=0)=>ring(i+u,rings[j][1],rings[j][0])
  const f=.88+.19*rnd()
  const fade=[.14,.34,.65,.89,.57,.91,1,.36]
  for(let j=0;j<7;j++)coaming.face(colorGrade(0xa99e84,f),[p(j),p(j,1),p(j+1,1),p(j+1)],false,[fade[j],fade[j],fade[j+1],fade[j+1]])
  if(i%4===0){
    rimWork.rod(0x3b322e,ring(i,.4,.17),ring(i,3.36,.15),.135,.33,6)
    rimWork.cyl(iron,...ring(i,3.59,-.69),.122,.41,7)
  }
 }
 for(const s of sides){
  coaming.box(0x8c8372,0,4.4,s*37.62,3.83,2.2,3.52)
  rimWork.cyl(0x503c35,0,6.55,s*37.54,.24,2.4,9)
  rimWork.cyl(0xb22514,0,7.95,s*37.54,.31,.64,10)
  rimWork.cyl(iron,0,8.42,s*37.54,.42,.23,10)
 }
 finish('Foot',masonry);finish('Fender',coaming);finish('Fittings',rimWork)
}
function shaft(){
 const core=new Form(),facade=new Form(),detail=new Form(),railing=new Form()
 for(const s of sides){
  const z=s*S
  for(let y=0;y<6;y++){
    const neck=section([15,15,13,11,9,9][y],[5,3,3,3,3,3][y]).map(([u,v])=>[u,v+z])
    const lo=steps[y],hi=steps[y+1],h=hi-lo,w=(hi+lo)/2
    core.prism(paint,neck,lo,hi,index=>[.78,.78,1,.92])
    for(let j=0;j<neck.length;j++){
     const a=neck[j],b=neck[(j+1)%neck.length]
     const dx=b[0]-a[0],dz=b[1]-a[1],leng=Math.hypot(dx,dz)
     const nx=dz/leng,nz=-dx/leng
     const at=(t,k,r)=>[a[0]+dx*t+nx*r,k,a[1]+dz*t+nz*r]
     const beam=(t,start,end,r,c)=>facade.beam(c,at(t,start,r),at(t,end,r),.077,.092,[nx,0,nz])
     // Black return at corners. Rivet lines on the rolled faces continue
     // between splice plates in the steel normal map.
     if(leng>.6)beam(.036/leng,lo,hi,.02,j%2?deep:sun)
     const n=Math.round(leng/cell)
     if(leng>2)for(let u=1;u<n;u++)beam(u/n,lo,hi,.026,j%4===0?sun:0xc34728)
     if(leng>.5){
      for(let u=lo+4.267;u<hi;u+=4.267){
       const thick=Math.abs(((u-lo)/4.267)%3)<.01?.28:.084
       detail.beam(thick>.1?paint:deep,at(.001,u,.022),at(.999,u,.022),thick,.055,[nx,0,nz])
      }
     }
    }
    if(y>0){
     const w=Math.max(...neck.map(p=>p[0]))
     for(const end of sides){
      const xx=end*(w+.05)
      facade.box(oxide,xx,lo+.24,z,.29,.49,3*cell+.24)
      facade.box(sun,xx+end*.064,lo+.54,z,.33,.138,3*cell+.29)
      facade.box(iron,xx,lo-.09,z,.36,.14,3*cell+.13)
      if(y>1)for(let q=0;q<4;q++){
       const span=[w+1.02,w+.85,w+.55,w+.236][q]
       facade.box(paint,end*span,lo+.34*q,z,(w+1.064-span)*1.95+.17,.5,3*cell-.12)
      }
     }
    }
  }
  for(const e of sides){
    core.box(oxide,e*7.99,16.58,z,.95,6.33,6)
    core.box(deep,e*7.94,13.74,z,1.72,.76,6.42)
    for(let i=0;i<5;i++){
     facade.box(sun,e*8.47,16.41,z+cell*(i-2),.62,5.78,.22)
    }
    facade.box(paint,e*8.19,19.43,z,1.08,.44,6.07)
  }
  // Wrapping platforms, guard rail and access ladders.
  for(const y of [deck-.32,steps[2],steps[3],steps[4],steps[5]]){
    const x=y<100?8.4:y<135?7.4:y<169?6.38:5.32
    const a=z+s*4.17
    for(const f of sides){
     const b=f*(x+.18)
     facade.box(rim,b,y,z,1.37,.28,6.93)
     for(const h of [.5,1.08]){
      railing.beam(rail,[b+.6*f,y+h,z-3.42],[b+.6*f,y+h,z+3.42],.067)
     }
     for(let i=-3;i<=3;i++){
      railing.box(paint,b+.6*f,y+.55,z+i*1.13,.068,1.1,.066)
      if(i%2===0)railing.beam(deep,[b-.75*f,y-1.15,z+i*1.13],[b+.61*f,y-.11,z+i*1.13],.115)
     }
    }
    facade.box(oxide,0,y,a,4.57,.22,1.13)
    for(const h of [.5,1.08])railing.beam(paint,[-2.23,y+h,a+.51*s],[2.23,y+h,a+.51*s],.067)
    for(let i=-2;i<=2;i++)railing.box(paint,1.11*i,y+.55,a+.51*s,.068,1.1,.066)
  }
  core.box(paint,0,227.56,z,9.78,1.15,7.92)
  core.box(deep,0,228.43,z,8.39,.74,6.92)
  for(const e of sides){
   core.box(paint,e*2.88,228.98,z,1.83,.86,6.65)
   core.box(sun,e*2.88,229.53,z,1.73,.49,6.39)
  }
  core.box(deep,0,229.72,z,5.84,1.32,3.41)
  core.cyl(rim,0,231.04,z,.68,1.73)
  core.cyl(0xb62e17,0,232.3,z,.56,.91)
  // Hooded obstruction lamps, cable saddle rails and road-level bypass.
  for(const k of sides){
   facade.cyl(iron,0,230.31,z+2.45*k,.42,2.24,8)
   detail.cyl(0xad2616,0,231.81,z+2.45*k,.35,.76,9)
   detail.cyl(iron,0,232.31,z+2.45*k,.42,.165,9)
   for(const y of [228.91,229.36])railing.box(paint,0,y,z+3.71*k,9.56,.074,.073)
   for(let i=-4;i<=4;i++)railing.box(paint,i,228.95,z+3.71*k,.075,1.27,.08)
  }
  const edge=(i,y,r=0)=>[Math.sin(i*.5*Math.PI/6)*10.82,y,z+s*(.22+Math.cos(i*.5*Math.PI/6)*(6.51+r))]
  for(let i=-6;i<6;i++){
   for(const h of [0,.87,1.29])railing.beam(paint,edge(i,deck+h),edge(i+1,deck+h),.113)
   railing.beam(rail,edge(i,deck),edge(i,deck+1.32),.183)
   core.beam(oxide,edge(i,deck-.41,-.78),edge(i+1,deck-.41,-.78),.76,1.77,[0,0,1])
   facade.beam(oxide,edge(i,deck-.14),edge(i+1,deck-.14),.553,.182)
   facade.beam(deep,edge(i,deck-.827),edge(i,deck-4.03,-3.17),.29,.27)
  }
 }
 // Heavy lower X bracing. Independent web, flange and bolted fishplates.
 for(const y of [19.58,40.55,60.96]){
  core.box(paint,0,y,0,8.16,3.29,20.14)
  for(const e of sides){
   core.box(deep,0,y+1.61*e,0,8.65,.3,20.49)
   for(let i=-8;i<9;i+=2)facade.box(paint,4.12*e,y,i,.24,3.12,.27)
  }
 }
 for(const [lo,hi] of [[19.5,40.55],[40.55,60.96]]){
  for(const s of sides){
   core.beam(paint,[0,lo+.3,s*10.24],[0,hi-.3,-s*10.24],2.83,6.62,[1,0,0])
   for(const a of sides){
    facade.beam(sun,[a*3.31,lo+.37,s*10.13],[a*3.31,hi-.37,-s*10.13],2.92,.24,[1,0,0],.083)
    core.box(paint,a*3.4,(hi+lo)*.5,0,.21,4.04,4.19)
   }
  }
 }
 for(const [idx,y] of steps.slice(2,6).entries()){
  const width=[10.74,9.72,8.61,8.16][idx],h=idx===3?8.89:9.19
  core.box(paint,0,y,0,width,h,20.41)
  for(const f of sides){
   const x=f*width*.5
   // Nine pressed Art Deco bays with folded edges.
   core.box(deep,x,y,0,.158,h-.92,17.81)
   for(let i=0;i<9;i++){
    const l=(i-4.5)*1.94,r=l+1.93,c=(l+r)*.5
    const a=x+f*.094,b=x+f*.621
    const v=h*.313
    const l0=[a,y-v,l],l1=[a,y+v,l],r0=[a,y-v,r],r1=[a,y+v,r]
    const mid0=[b,y-v+.49,c],mid1=[b,y+v-.49,c]
    core.face(paint,[l0,l1,mid1,mid0],f<0,[.68,.71,1,1])
    core.face(paint,[mid0,mid1,r1,r0],f<0,[1,1,.76,.72])
    core.face(sun,[l1,r1,mid1],f<0)
    core.face(deep,[l0,mid0,r0],f<0)
   }
   for(const e of sides){
    core.box(e===1?sun:paint,x,y+h*.48*e,0,.837,.48,20.84)
    facade.box(iron,x+f*.29,y+h*.438*e,0,.32,.18,19.45)
    facade.box(sun,x+f*.33,y+h*.401*e,0,.215,.15,19.37)
   }
  }
  // Four concentric stepped shoulders, including the return underneath.
  for(const s of sides)for(const b of (idx===3?[-1]:sides)){
   for(let j=0;j<4;j++){
    const w=(3.35-.75*j)*(b>0?.46:1)
    const hi=b>0?.297:.721
    core.box(paint,0,y+b*(h/2+(j+.47)*hi),s*(10.17-w*.5),width*.936-j*.201,hi+.038,w+.4)
    for(const f of sides)facade.box(b<0?deep:sun,f*(width*.468-.095*j),y+b*(h/2+(j+.22)*hi),s*(10.17-w*.5),.18,.199,w+.41)
   }
  }
 }
 finish('Tower',core);finish('SteelTrim',facade);finish('Splices',detail);finish('Walks',railing)
}
footprint();shaft()
function lattice(){
 const web=new Form(),joints=new Form(),trim=new Form(),fine=new Form(),off=new Form(),roadway=new Form('deck',6)
 const L=6*P,h=-8.28,cap=-.934
 const deckbox=(k,c,z,y,w,d)=>k.box(c,L/2,y,z,L+.008,w,d)
 deckbox(roadway,0x625c54,0,-.32,.643,21.02)
 deckbox(off,0x553c35,0,-.371,.763,27.04)
 // Transverse floor beams carry a concrete deck. Open chords and transverse
 // diagonals are never backed by an opaque panel on the full-detail tile.
 for(let j=-4;j<=4;j++){
  const z=j*2.32
  deckbox(web,j===0?deep:rim,z,-1.04,.91,.196)
  deckbox(joints,j%2?deep:oxide,z,-1.56,.19,.357)
 }
 for(const s of sides){
  const z=S*s
  deckbox(roadway,0x827971,12.1*s,-.108,.45,3.23)
  deckbox(web,paint,10.46*s,.15,.613,.437)
  deckbox(web,deep,10.431*s,.84,.112,.156)
  deckbox(web,paint,z,cap,1.075,.788)
  deckbox(web,deep,z,h,.871,.73)
  deckbox(off,paint,z,-1,1,.68)
  deckbox(off,oxide,z,h,.78,.74)
  deckbox(joints,deep,z-.2*s,-.46,.16,1.45)
  deckbox(joints,sun,z,-1.5,.156,1.02)
  deckbox(joints,paint,z,-7.79,.153,.917)
  deckbox(joints,rim,z,-8.78,.18,1.05)
  deckbox(joints,oxide,s*10.39,-7.63,.118,.91)
  deckbox(web,oxide,z,.224,.53,.32)
  deckbox(web,paint,z,1.452,.141,.242)
  for(const y of [.57,1.19])deckbox(trim,deep,z,y,.085,.105)
  for(let j=0;j<12;j++){
   const x=j*P*.5
   web.box(paint,x, .863,z,.164,1.31,.18)
   web.box(rim,x,.584,s*10.49,.183,.673,.173)
   trim.box(sun,x,.958,z,.241,.47,.23)
   trim.box(oxide,x,.59,s*10.44,.225,.071,.211)
   for(let k=1;k<9;k++)fine.box(paint,x+P*.5*k/9,.902,z,.047,.92,.052)
  }
  for(let i=0;i<6;i++){
    const x=i*P
    const a=i%2?h:cap,b=i%2?cap:h
    const upright=i%2?0x9c351f:0xb13d22
    off.beam(paint,[x,a,z],[x+P,b,z],.492,.382)
    off.box(oxide,x,-4.6,z,.318,6.78,.34)
    web.beam(oxide,[x,a,z],[x+P,b,z],.485,.248)
    web.box(upright,x,-4.6,z,.392,6.97,.349)
    for(const e of sides){
     joints.beam(e>0?paint:sun,[x,a,z+e*.145],[x+P,b,z+e*.145],.608,.082)
     joints.box(paint,x,-4.59,z+e*.246,.572,6.72,.124)
     for(let r=0;r<2;r++){
      const base=r===0?h+.37:cap-.49,dir=r===0?1:-1,wide=(Math.abs((r===0?h:cap)-a)<1)?1.56:.69
      const f=z+e*.397
      const plate=[[x-wide,base,f],[x+wide,base,f],[x+.48,base+dir*.98,f],[x-.48,base+dir*.98,f]]
      joints.face(sun,plate,e*dir<0,[.96,.88,1,.82])
      if(e*s===1)for(let p=0;p<8;p++){
       const u=x+(p-3.5)*wide*.215
       fine.box(deep,u,base+.13*dir,f+e*.025,.062,.07,.055)
      }
     }
    }
    // Maintenance deck, its suspension rods, and the edge stringers.
    joints.rod(rim,[x,-1.03,s*10.44],[x,-7.64,s*10.44],.057,.112,5,true)
    trim.box(rim,x,-7.26,s*10.39,.049,.924,.067)
    web.beam(rim,[x,h+.06,s*.22],[x+P,h+.06,s*13.46],.346,.268,[0,1,0])
    trim.beam(oxide,[x,-2,s*.3],[x+P,-2,s*13.52],.192,.16,[0,1,0])
    if(i%2===0){
      // Paired suspender eyes and their bolted shoes.
      const a=x+P
      joints.box(paint,a,-.607,z+s*.298,1.17,2.06,.465)
      trim.box(rim,a,-.549,z+s*.481,.947,1.42,.163)
      for(const f of sides)trim.box(paint,a+f*.212,.44,z+s*.392,.263,1.085,.254)
    }
  }
  // Shepherd's hook luminaires, three 50-foot bays apart.
  const x=L*.5,z1=s*(S-.35)
  web.cone(paint,x,4.59,z1,.207,.123,9.22,8)
  joints.cone(oxide,x,1.084,z1,.276,.22,1.89,8)
  let last=[x,9.13,z1]
  for(let r=1;r<=7;r++){
    const a=Math.PI*.5*r/7,p=[x,9.13+.864*Math.sin(a),z1-s*.94*(1-Math.cos(a))]
    web.rod(paint,last,p,.12,.24,6,true);last=p
  }
  web.rod(paint,last,[x,9.989,z1-s*2.1],.12,.24,6,true)
  web.box(iron,x,9.83,s*(S-2.39),.643,.374,1.48)
  web.box(0xffb666,x,9.59,s*(S-2.39),.53,.174,1.21)
 }
 for(let j=0;j<6;j++){
  const x=P*j
  web.box(rim,x,-1.833,0,.42,1.013,26.99)
  joints.box(oxide,x,-2.314,0,.636,.193,26.99)
  web.box(deep,x,h+.148,0,.408,.693,27.3)
  joints.box(oxide,x,h-.22,0,.58,.12,27.06)
  if(j%2===0)for(let n=0;n<6;n++){
   const z=(n-3)*S/3,high=n%2===0
   web.beam(0x833222,[x,high?-2.31:h+.27,z],[x,high?h+.27:-2.31,z+S/3],.28,.32,[1,0,0])
   joints.box(deep,x,-5.12,z,.252,5.81,.236)
  }
 }
 finish('Roadway',roadway);finish('Chord',web);finish('Web',joints)
 finish('SafetyRails',trim);finish('Balusters',fine);finish('Broadside',off)
}
function hang(){
 const primary=new Form(),strand=new Form(),pairs=new Form(),seats=new Form(),clamps=new Form()
 // Discretize the parabolic cable at a quarter of a panel. Short sections
 // reduce the chord error at the saddles and at centre span.
 for(const b of sides){
  const z=b*S
  let p
  for(let i=0;i<=516;i++){
   const x=-anchor+i*.5*P,q=[x,catenary(x),z]
   if(p)primary.rod(paint,p,q,.464,.928,10,true)
   p=q
  }
  for(let n=-64;n<=64;n++){
   if(n===-42||n===42)continue
   const x=n*P*2,y=catenary(x),l=road(x),d=(catenary(x+.5)-catenary(x-.5))
   const a=[x-.53,y-.53*d,z],c=[x+.53,y+.53*d,z]
   primary.rod(oxide,a,c,.569,1.138,7)
   seats.rod(sun,a,c,.597,1.194,8,true)
   seats.box(rim,x,y-.07,z,.791,.293,1.46,0,0,Math.atan(d))
   for(const k of sides){
    const x1=x+k*.135,z1=z+b*.395
    pairs.rod(paint,[x1,l+.659,z1],[x1,y+.13,z1],.043,.086,6,true)
    clamps.cyl(oxide,x1,l+1.15,z1,.113,1.01,6)
    clamps.cyl(rim,x1,y-.62,z1,.104,.745,6)
    for(const r of [0,.38])clamps.cyl(deep,x1,l+.86+r,z1,.146,.097,6)
   }
   // A single softened line at distance replaces each of the narrow pairs.
   strand.box(0xa54834,x,(l+y)*.5,z,.177,y-l,.161)
  }
 }
 finish('Main',primary);finish('Hangers',strand);finish('Pairs',pairs)
 finish('Seats',seats);finish('Clasps',clamps)
}
lattice();hang()
function approaches(){
 const arch=new Form(),face=new Form('concrete',7),roadDeck=new Form('deck'),low=new Form()
 const shaft=(x,y,z,w,d,b=2)=>{
  const s=Math.sign(x)
  // Fluted concrete pylons, stepped cap and narrow wings above the road.
  face.box(0x928673,x,(y+b)/2,z,w,y-b,d)
  face.box(0x79705e,x,b,z,w+2.2,5.6,d+2.8)
  face.box(0x6e614d,x,b+2.7,z,w+2.46,.57,d+3.14)
  for(const k of sides){
   const a=road(x)
   const pos=z+k*(d-.64)*.5
   for(let j=0;j<5;j++){
    const t=a+5.8+(j===2?3.68:j%2?2.49:1.15),from=b+2.61
    face.box([0xb3a58d,0xbcaf96,0xc7b8a3,0xaa9f8e,0xb4a78e][j],x+(j-2)*w/5,(t+from)/2,pos+k*.23,w*.202,t-from,1.4+(j===2?.8:j%2?.46:.06))
   }
   face.box(0xab9e86,x,a+1.25,pos-k*1.05,w*.76,11.07,2.76)
   face.box(0x897866,x,a+5.6,pos-k*1.14,w*.84,.428,2.77)
   for(let m=-1;m<=1;m++){
    face.box(0x887963,x+m*1.1,a+5.61,pos+k*1.38,.71,3.07,.07)
    face.box(0xe3d0ab,x+m*1.1,a+5.66,pos+k*1.44,.53,2.86,.18)
   }
  }
  for(let j=-4;j<5;j++){
   const h=y-b-3.21
   face.box(0x71654e,x-s*w*.5,y-h*.5,j*2.76,.33,h,1.66)
   face.box(0xaaa090,x-s*(w*.5+.2),y-h*.5,j*2.76,.38,h,1.38)
  }
 }
 const start=anchor+7.06,len=320*ft,end=start+len
 shaft(anchor,road(anchor)-.21,0,14.41,30.1,1.1)
 shaft(-anchor,road(anchor)-.21,0,14.41,30.1,41)
 shaft(end+7.17,road(end)-.23,0,14.22,30.91,8)
 shaft(-end-7.17,road(end)-.23,0,14.22,30.91,8)
 // Four independent hinged ribs in the 320 ft Fort Point arch. Their
 // radial frames carry an open spandrel up to the deck truss.
 const N=16
 const point=(n,j=0,r=0)=>{
  const t=n/N,u=t*2-1
  const y=12.7+35.97*(1-u*u)+r*(6.01-(1-u*u)*.71)
  return [start+len*t,y,(j-1.5)*8.87]
 }
 const upper=(n,j)=>[start+len*n/N,road(start+len*n/N)-7.57,(j-1.5)*8.87]
 for(let j=0;j<4;j++){
  for(let n=0;n<=N;n++){
   const b=point(n,j,0),a=point(n,j,1),f=upper(n,j)
   arch.beam(paint,b,a,.396,.42)
   arch.beam(oxide,a,f,.494,.626)
   if(j<3){
    arch.beam(deep,b,point(n,j+1),.222,.28)
    arch.beam(rim,a,point(n,j+1,1),.267,.28)
    arch.beam(rim,f,upper(n,j+1),.32,.4)
    if(n%2===1){
     arch.beam(oxide,a,upper(n,j+1),.221,.31,[1,0,0])
     arch.beam(oxide,f,point(n,j+1,1),.221,.31,[1,0,0])
    }
   }
   if(n===N)continue
   const c=point(n+1,j),d=point(n+1,j,1)
   arch.beam(paint,b,c,.771,.837,[0,0,1],.118)
   arch.beam(paint,a,d,.64,.746,[0,0,1],.118)
   arch.beam(oxide,n%2?a:b,n%2?c:d,.343,.353)
   if(n<5||n>N-6)arch.beam(deep,n<N/2?a:f,n<N/2?upper(n+1,j):d,.257,.32)
   if(j<3){
    arch.beam(rim,b,point(n+1,j+1),.187,.204)
    arch.beam(oxide,point(n,j+1),c,.187,.204)
    arch.beam(rim,a,point(n+1,j+1,1),.203,.255)
   }
  }
 }
 for(const s of sides){
  // South approach climbs the ridge, north approach crosses Fort Baker.
  const count=s>0?59:62
  for(let i=0;i<count;i++){
   const x=(anchor+i*P)*s,u=x+s*P,y=road(x),v=road(u)
   roadDeck.beam(0x59514a,[x,y-.46,0],[u,v-.46,0],.92,27.42)
   for(const a of sides){
    const z=a*13.15
    arch.beam(paint,[x,y+.94,z],[u,v+.94,z],.158)
    arch.beam(oxide,[x,y,z],[u,v,z],.36,.407)
    arch.beam(deep,[x,y-1.03,z],[u,v-1.03,z],.693,.61)
    arch.beam(rim,[x,y-7.53,z],[u,v-7.53,z],.847,.619)
    arch.box(paint,x,y-4.15,z,.41,6.82,.446)
    arch.beam(paint,[x,y-(i%2?7.53:1.03),z],[u,v-(i%2?1.03:7.53),z],.39,.39)
    arch.box(deep,x,y+.53,z,.115,1,.129)
    if(i%6===2){
     arch.cyl(oxide,x,y+4.51,z,.157,9,6)
     arch.beam(deep,[x,y+8.9,z],[x,y+9.91,z-a*1.71],.189)
    }
   }
   if(i%2===0){
    arch.box(rim,x,y-1.2,0,.34,.81,26.3)
    arch.box(deep,x,y-7.61,0,.39,.49,26.3)
    arch.beam(rim,[x,y-7.63,13.1],[x-s*P*2,y-7.51,-13.1],.21,.25)
   }
   if(i%12===4&&(s<0||i>16)){
    for(const z of [-12.7,12.7]){
     face.box(concrete,x,8,z,6,19,4)
     arch.box(oxide,x,(y+5)*.5,z,3.14,y-24,1.15)
     for(const f of sides){
      arch.box(paint,x+f*1.62,(y+5)*.5,z,.408,y-24,1.52)
     }
    }
    for(let j=0;j<3;j++){
     const v=17.09+j*(y-24)/3
     for(const a of sides)arch.beam(rim,[x,v,a*12.63],[x,v+(y-24)/3,-a*12.63],.636,.843,[1,0,0])
    }
   }
  }
 }
 // Simplified suspension profile reserved for distant water reflections.
 for(let i=-27;i<=27;i++){
  const x=i*36.5
  low.box(oxide,x,road(x)-4.49,0,36.68,8.9,27.4)
 }
 for(const s of sides){
   low.box(0x82705f,s*half,5,0,23,17,46)
   for(const a of sides){
    low.box(paint,s*half,119,a*S,11.3,215,8.5)
    for(let j=2;j<=5;j++)low.box(oxide,s*half,steps[j],0,9.6,9.7,20.3)
   }
   for(let i=0;i<32;i++){
    const x=s*i*2*P*2,u=x+s*P*2*2
    low.beam(paint,[x,catenary(x),0],[u,catenary(u),0],1.94,1.34)
    const y=catenary(x)
    low.box(deep,x,(road(x)+y)/2,0,.454,y-road(x),.46)
   }
 }
 finish('Approach',arch);finish('Pylons',face);finish('ApproachRoad',roadDeck);finish('Silhouette',low)
}
approaches()
function fortPoint(){
 const base=new Stock('concrete',8),wall=new Stock('brick',6),court=new Stock('stone',5)
 const light=new Stock('white',4),reveal=new Stock('stone',3),iron=new Stock('white')
 const coast=new Stock('fortChert',14.13),stones=new Stock('fortStone',7.612)
 const ground=fortLevel,terrace=curtain
 base.prism(0x7b7567,terrace,-3,3.66)
 base.prism(0x978d7b,terrace,3.57,ground)
 masonry(wall,court,light,reveal,iron)
 // Random-sized quarried stone under a low concrete curb, animated surf
 // comes from the bathymetry map. A sagging chain follows the walkway.
 // Break a few common rock shapes on their own bedding planes. The
 // deformation is a function of direction, so adjacent triangles agree.
 const forms=[]
 for(let i=0;i<7;i++){
  const g=new T.IcosahedronGeometry(1,1),q=g.attributes.position
  for(let j=0;j<q.count;j++){
   const x=q.getX(j),y=q.getY(j),z=q.getZ(j)
   const r=.865+.163*Math.sin(x*4.71+i*.776+z*3.112)+.115*Math.cos(y*5.22+x*3.1-i*.226)
   q.setXYZ(j,x*r+.175*y,Math.max(-.731,Math.min(.716,y*r))+.149*x,z*r)
  }
  g.computeVertexNormals()
  forms.push(g)
 }
 const granite=[0xc8bdaa,0xd5cfbc,0xd7c5af,0xf3e4c8,0xbfb3a2,0xddcaa6,0xb1adb1]
 for(let i=0;i<terrace.length;i++){
  if(i===2)continue
  const a=terrace[i],b=terrace[(i+1)%terrace.length]
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)
  const at=(t,h,r)=>[a[0]+dx*t+dz*r/L,h,a[1]+dz*t-dx*r/L]
  base.beam(0x988d77,at(0,ground,-.521),at(1,ground,-.521),.93,1.16,[0,1,0])
  const n=Math.ceil(L/4.55)
  for(let j=0;j<n;j++){
   light.cyl(0x473d2e,...at(j/n,ground+.55,-.56),.112,1.33,6)
   for(let k=0;k<4;k++){
    const chain=u=>at((j+u)/n,ground+1.12-Math.sin(Math.PI*u)*.26,-.56)
    light.beam(0x342e24,chain(k/4),chain((k+1)/4),.06)
   }
  }
  // The bed follows the outer edge so that there is no sliver of sea
  // between the blockwork and the revetment even at lowest tide.
  coast.face(0x807870,[at(0,3.54,.06),at(1,3.54,.06),at(1,-2,6.35),at(0,-2,6.35)])
  court.beam(0x373431,at(0,ground+.069,-2.53),at(1,ground+.069,-2.53),3.62,.12,[0,1,0])
  for(let j=0;j<Math.round(L*1.738);j++){
   const t=rnd(),m=rnd(),r=rnd()*1.162+.826
   const p=V(...at(t,2.927-m*3.63+rnd()*.42,.91+m*5.27))
   if(p.x<1001&&Math.abs(p.z)<18)continue
   const q=new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6))
   const c=rgb(granite[(rnd()*granite.length)|0],1.127-.612*m)
   stones.add(forms[j%7],c,p,V(r*1.334,r*1.098,r*1.052),q)
  }
 }
 landing(base,court,light,iron,coast)
 paintFort(doc,base,wall,court,light,reveal,iron,coast,stones)
}
fortPoint()
await doc.save('golden-gate')
