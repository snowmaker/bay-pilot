// Naval demonstration flight. Cross-sections of the paired engine bays,
// flared intakes, tandem cockpit and radar fairing. Nose looks down -Z.
import {Stock,pi,turn,aft,up,sides,surface,sum} from './lib/fabrication.mjs'
import {gltf,rgb} from './lib/model.mjs'
import {bake} from './lib/occlude.mjs'
const out=gltf(),kit=new Stock('paint'),trim=new Stock('trim'),windows=new Stock('greenhouse'),letter=new Stock('insignia')
const blue=0x132e62,light=0x1a407e,deep=0x0e1c38,canopy=0x254758,black=0x090f15,gold=0xffc326,metal=0x968f81
const sine=Math.sin,cos=Math.cos,sp=(v,n)=>Math.sign(v)*Math.abs(v)**n
function skin(k,m,n,fn,flip=false,seal=false){
 const r=surface(m,n,fn,flip)
 // All lofts share the two normal vectors along the seam.
 if(seal)for(let i=0;i<=m;i++){
  const j=i*(n+1)*3,l=j+n*3
  for(let c=0;c<3;c++)r.normal[j+c]=r.normal[l+c]=.5*(r.normal[j+c]+r.normal[l+c])
 }
 const start=k.count
 k.planar()
 k.positions.push(...r.position);k.normals.push(...r.normal)
 k.tex.push(...r.uv);k.colors.push(...r.color)
 for(const i of r.index)k.indices.push(start+i)
}
function loft(k,c,forms,x=0,n=28,ex=1){
 skin(k,forms.length-1,n,(i,j)=>{
   const [z,y,w,h=w,offset=0,incline=0,colour=c]=forms[i],a=turn*j/n,v=sp(cos(a),ex)
   return [[x+offset+w*sp(sine(a),ex),y+h*v,z-v*incline],[z,j/n],colour]
 },true,true)
}
const frames=[
 [-9.796,-.073,.012],[-9.73,-.068,.077],[-9.44,-.05,.194],[-8.62,-.014,.401],[-8.01,.019,.529],
 [-7.36,.046,.612],[-7.22,.04,.619],[-6.57,.044,.633,.701],[-5.55,.04,.693,.745],
 [-4.01,.033,.702,.796],[-2.45,.033,.729,.839],[-1.61,.091,.838,.905],[-.18,.079,1.028,.936],
 [1.34,.047,1.191,.907],[2.41,.025,1.196,.857],[3.31,.011,1.125,.816],
 [4.42,.059,.922,.734],[5.63,.189,.691,.605],[6.7,.378,.439,.444],[7.45,.521,.318,.298],
 [8.11,.611,.207,.212],[8.47,.668,.131,.154],[8.71,.661,.026,.079],[8.72,.659,.006,.012]]
loft(kit,blue,frames,0,32,.849)
for(const i of [5,7,9]){
 const [z,y,w,h=w]=frames[i]
 trim.ring(i===7?light:deep,[0,y,z],aft,1,.012,32,5,w,h)
}
kit.tube(blue,[0,-.075,-9.86],[0,-.072,-9.73],.026,9)
// Cockpit arches and spine behind the rear seat. Crown and sill are
// distinct, with two narrow, solid frames dividing the transparencies.
const crown=[
 [-6.83,.814,.265,.592],[-6.5,1.042,.442,.604],[-6.07,1.29,.458,.611],
 [-5.98,1.328,.465,.614],[-5.71,1.396,.487,.627],[-5.38,1.432,.497,.632],
 [-5.03,1.417,.499,.639],[-4.69,1.384,.513,.65],[-4.43,1.406,.529,.66],
 [-4.281,1.439,.521,.662],[-4.11,1.469,.522,.665],[-3.67,1.509,.518,.68],
 [-3.15,1.502,.513,.695],[-2.88,1.46,.501,.736],[-2.48,1.397,.48,.743],
 [-2.11,1.359,.482,.776],[-1.26,1.259,.53,.717],[1.126,1.066,.497,.737],
 [2.617,.976,.461,.727],[4.1,.903,.436,.667],[4.7,.835,.291,.668]]
function arch(i,j){
 const [z,y,w,h]=crown[i],a=pi*(j-.5)
 return [w*sp(sine(a),.862),h+(y-h)*sp(cos(a),.831),z]
}
for(const [start,end,k,c] of [[0,2,windows,canopy],[2,3,kit,deep],[3,7,windows,canopy],[7,9,kit,blue],[9,13,windows,canopy],[13,20,kit,blue]]){
 skin(k,end-start,20,(i,j)=>[arch(i+start,j/20),[i,j],c],true)
}
for(let i of [2,3,7,9,13]){
 trim.pipe(i===2?metal:deep,Array.from({length:17},(_,j)=>arch(i,j/16)),.023,6)
}
for(const h of sides){
 const p=h>0?1:0
 trim.pipe(gold,crown.slice(0,15).map((v,i)=>{const [,y,z]=arch(i,p);return [Math.max(Math.abs(arch(i,p)[0]),.32)*h,y+.036,z]}),.032,7)
 trim.pipe(deep,[arch(0,p),arch(1,.5+h*.24),arch(2,.5+h*.193)],.018)
}
for(const z of [-5.28,-3.68]){
 trim.box(deep,0,.932,z+.275,.47,.51,.096,-.123)
 trim.box(black,0,1.16,z+.306,.279,.31,.114,-.13)
 trim.sphere(0xe3be36,[0,1.189,z],.14,.157,.15,10)
 trim.sphere(black,[0,1.169,z-.112],.141,.08,.082,8)
}
// Continue the coachline around the base of the canopies.
for(const d of sides){
 const seam=[[-6.77,.659,.287],[-6.33,.659,.413],[-5.55,.691,.499],[-4.71,.717,.528],[-4.18,.752,.566],[-3.67,.792,.551],[-3.15,.832,.538],[-2.88,.916,.509],[-2.48,1.069,.445],[-2.11,1.247,.341],[-1.26,1.255,.139],[.63,1.096,.013]]
 for(let j=1;j<seam.length;j++){
  const p=([z,h,x],s)=>[d*(x-(z>-3?.026:.016)*s),h+(.053+.019*Math.cos(z))*s,z]
  kit.face(gold,[p(seam[j-1],-1),p(seam[j-1],1),p(seam[j],1),p(seam[j],-1)],d<0)
 }
}
for(const z of [-5.282,-3.69]){
 trim.sphere(0x374649,[0,.908,z-.013],.245,.296,.197,8)
 trim.sphere(0x171d23,[0,.97,z-.328],.302,.133,.153,8)
}
// Intake shoulders and separate boundary-layer splitter plates.
const bay=[
 [-4.11,-.023,.389,.654,.312,.216],[-3.994,-.036,.418,.693,.312,.205],
 [-3.42,-.026,.473,.739,.292,.142],[-2.41,-.024,.507,.775,.293,.074],
 [-1.03,-.042,.571,.831,.232],[.56,-.079,.633,.815,.162],[1.99,-.131,.668,.76,.117],
 [3.33,-.143,.699,.725,.074],[4.153,-.147,.684,.689,.036],[4.952,-.162,.655,.655,0],
 [5.323,-.167,.637,.629,-.014]]
function lettering(k,uv,p,q=4,r=1,flip=false){
 const [x,y,w,h]=uv
 skin(k,q,r,(i,j)=>[p(i/q,j/r),[(x+w*i/q)/1024,(y+h*j/r)/512],0xffffff],flip)
}
const hMark=[8,6,1008,211]
for(const s of sides){
 const frames=bay.map(([z,y,w,h,o,t])=>[z,y,w,h,s*o,t])
 loft(kit,blue,frames,.732*s,28,.653)
 const lip=([z,y,w,h,o,t],d=0,f=1)=>Array.from({length:29},(_,j)=>{
  const a=turn*j/28,c=sp(cos(a),.653)
  return [.732*s+o+w*f*sp(sine(a),.653),y+h*f*c,z-c*t+d]
 })
 const rim=lip(frames[0]),throat=lip(frames[0],.71,.809)
 trim.pipe(metal,rim,.029,6)
 for(let i=0;i<28;i++){
  kit.face(0x394555,[rim[i],rim[i+1],throat[i+1],throat[i]],false,[.72,.72,.12,.12])
  kit.face(black,[[1.051*s,0,-3.362],throat[i+1],throat[i]],true)
 }
 const outer=[[.752,-4.82],[-.764,-4.306],[-.763,-3.03],[.695,-2.97]]
 for(const x of [.753,.807])kit.face(blue,outer.map(([y,z])=>[s*x,y,z]),(x>.76)===(s>0))
 const spl=outer.map(([y,z])=>[s*.78,y,z])
 trim.beam(light,spl[0],spl[1],.059,.059)
 for(let j=0;j<36;j++){
  const h=turn*j/36,w=turn*(j+1)/36
  const p=(a,z,r)=>[s*.712+r*sine(a),-.172+r*cos(a),z]
  const c=[0x887e70,0x666059,0x595658][j%3]
  kit.face(c,[p(h,5.269,.658),p(h,5.88,.561),p(w,5.88,.561),p(w,5.269,.658)])
  trim.face(0x504c44,[p(h,5.769,.617),p(h,6.222,.531),p(w,6.222,.531),p(w,5.769,.617)])
  trim.tube(0xb2a392,p(h,5.79,.61),p(h,6.219,.53),.007,4)
  kit.face(0x493327,[p(h,6.21,.515),p(w,6.21,.515),p(w,5.53,.444),p(h,5.53,.444)])
 }
 for(const [z,r] of [[5.32,.648],[5.43,.642],[5.729,.61],[6.177,.538],[6.227,.51]])trim.ring(0x8e836f,[s*.712,-.172,z],aft,r,.019,30,5)
 kit.axle(0x181719,[s*.712,-.172,5.73],aft,.55,.04,20)
 trim.ring(0xc77847,[s*.712,-.172,5.77],aft,.361,.011,18,5)
 trim.axle(0x624133,[s*.712,-.172,5.77],aft,.158,.051,14)
 // Gold flash runs down the crown and tapers out of sight behind the second cockpit.
 const flash=[[-3.42,.818,.555],[-2.4,1.15,.401],[-1.73,1.298,.298],[-.912,1.252,.046]]
 for(let i=1;i<flash.length;i++){
  const side=([z,y,x])=>[s*x,y,z],inside=([z,y])=>[0,y+.058,z]
  if(i===flash.length-1)kit.face(gold,[inside(flash[i-1]),side(flash[i-1]),inside(flash[i])],s>0)
  else kit.face(gold,[inside(flash[i-1]),side(flash[i-1]),side(flash[i]),inside(flash[i])],s>0)
 }
 const profile=(u,v,z0,width,h,y=.15)=>{
  const z=z0+width*(s>0?1-u:u),j=bay.findIndex(r=>r[0]>z)
  const [a,b]=[bay[j-1],bay[j]],t=(z-a[0])/(b[0]-a[0])
  const row=a.map((x,i)=>x+(b[i]-x)*t),[,y0,w0,h0,offset]=row
  const height=y+(.5-v)*h
  const x=.732+offset+w0*(1-Math.abs((height-y0)/h0)**(2/.653))**(.653/2)
  return [s*(x+.009),height,z]
 }
 lettering(letter,hMark,(u,v)=>profile(u,v,1.775,2.926,.574,.129),12,5)
 lettering(letter,[592,249,428,117],(u,v)=>profile(u,v,-3.78,1.993,.453,.049),9,5)
}
// Span station, height, leading edge, trailing edge and maximum half
// thickness. The break at the hinge separates the dihedral outer panel.
const wing=[[.877,-.446,-2.441,4.44,.256],[1.39,-.451,-1.889,4.413,.203],[2.05,-.462,-1.206,4.39,.153],[4.113,-.503,1.02,4.34,.104],[4.248,-.475,1.199,4.294,.101],[5.69,-.168,2.766,4.148,.058],[5.853,-.134,2.92,3.98,.032]]
const stab=[[.24,.411,4.946,8.632,.105],[1.19,-.011,5.971,8.888,.095],[3.551,-1.06,8.511,9.324,.044],[3.616,-1.087,8.589,9.324,.022]]
const fin=[[.39,0,3.451,8.486,.154],[1.143,0,4.676,8.487,.147],[3.38,0,6.965,8.496,.079],[3.565,0,7.145,8.481,.059],[3.627,0,7.251,8.469,.052]]
function point(rows,x,u,side,add=0){
 const i=Math.max(1,rows.findIndex(r=>r[0]+.0001>=x)),r=rows[i-1],d=rows[i],t=(x-r[0])/(d[0]-r[0])
 const [,y,z,q,h]=r.map((v,k)=>v+(d[k]-v)*t)
 const f=.052+.999*Math.sqrt(u)*(2.598-2.598*u)
 return [x,y+side*(h*f+add),z+(q-z)*u]
}
const finCoord=([x,y,z])=>[y,x,z]
function airfoil(rows,locate,flip){
 const last=rows.length-1
 for(let i=0;i<last;i++)for(const d of sides){
  const c=rows===fin&&i>=2?gold:blue
  skin(kit,1,16,(j,l)=>{
    const u=(1-cos(pi*l/16))*.5,p=point(rows,rows[i+j][0],u,d)
    return [locate(p),[p[0],p[2]],c]
  },(d<0)!==flip)
 }
 for(const u of [0,1]){
  const points=rows.map(([x])=>locate(point(rows,x,u,1)))
  trim.pipe(u?deep:(rows===wing?0xbab5a8:blue),points,u?.015:.017,6)
 }
 for(const j of [last]){
  const p=(i,s)=>locate(point(rows,rows[j][0],i/9,s))
  for(let l=0;l<9;l++)kit.face(rows===stab?metal:gold,[p(l,1),p(l+1,1),p(l+1,-1),p(l,-1)],flip)
 }
 const y=rows[last][0]
 for(const side of sides){
  const pos=(x,u,a=.004)=>locate(point(rows,x,u,side,a))
  for(const u of rows===stab?[.22]:[.165,.728]){
   trim.pipe(deep,rows.map(r=>pos(r[0],u)),.008,4)
  }
  if(rows===wing){
   for(const x of [1.87,2.84,4.12,4.28,5.33]){
    trim.pipe(deep,Array.from({length:10},(_,j)=>pos(x,j/9)),x===4.12?.014:.006,4)
   }
   for(const a of [0,1]){
    const b=a?5.853:4.248
    skin(kit,1,14,(j,l)=>{
     const x=a?(j?5.853:5.697):(j?5.69:4.249)
     return [pos(x,l*(a?.99:.031)/14,.007),[j,l],gold]
    },(side<0)!==flip)
   }
  }
  if(rows===stab){
   skin(kit,2,12,(j,l)=>{
    const x=1.19+j*.74
    return [pos(x,l*.031,.006),[j,l],metal]
   },(side<0)!==flip)
  }
 }
}
for(const s of sides){
 const p=([x,y,z])=>[x*s,y,z]
 airfoil(wing,p,s<0)
 airfoil(stab,p,s<0)
 for(const x of [2.052,2.947,3.835]){
  trim.sphere(blue,[x*s,-.594,3.38],.067,.097,.487,8)
 }
 trim.sphere(s>0?0x47bf89:0xce3e23,[s*5.85,-.127,3.133],.036,.03,.096,6)
 lettering(letter,hMark,(u,v)=>{
  const x=1.756+(s>0?1-u:u)*3.55
  const q=point(wing,x,0,-1),r=point(wing,x,1,-1)
  const z=1.799+(x-1.756)*.398+(v-.5)*.989
  return p(point(wing,x,(z-q[2])/(r[2]-q[2]),-1,.015))
 },28,6)
}
airfoil(fin,finCoord,true)
for(let i=1;i<=4;i++){
 const k=new Stock('insignia')
 for(const s of sides){
  lettering(k,[(i-1)*144+6,231,132,237],(u,v)=>{
   const y=3.213-v*.92,z=7.26+(s>0?1-u:u)*.712
   const f=point(fin,y,0,s),b=point(fin,y,1,s)
   return finCoord(point(fin,y,(z-f[2])/(b[2]-f[2]),s,.007))
  },5,5)
 }
 out.part('Code'+i,k)
}
trim.tube(metal,[0,3.52,8.16],[0,3.52,8.83],.03,8)
trim.tube(blue,[0,3.521,7.129],[0,3.521,8.454],.068,7)
trim.tube(gold,[0,3.565,7.129],[0,3.565,8.454],.064,8)
kit.beam(blue,[0,-.714,2.92],[0,-.637,4.937],.204,.31,up)
kit.beam(metal,[0,-.667,4.86],[0,.063,7.33],.119,.068,up)
trim.ring(metal,[0,.079,7.4],[1,0,0],.088,.039)
bake([kit,trim],[kit,trim,windows],{n:32,r:.46,trim:.009,slope:1.002,bias:.0017})
out.part('Airframe',kit)
out.part('Spars',trim)
out.part('Canopies',windows)
out.part('Navy',letter)
await out.save('phantom')
