// Pilot station, 1960s fast tender. Foredeck heights include the fall
// and camber of the planking at the transfer station on the port rail.
import {gltf} from './lib/model.mjs'
import {Stock,up,aft,right,scaled,sides,slide,translate,cross,unit,turn,T,rgb,surface} from './lib/fabrication.mjs'
import {patch,tyre,hawser,lifering,doubleBitt,bollardFoul,windscreen,running,porthole} from './lib/marine.mjs'
import {coxswain} from './lib/hand.mjs'
import {bake} from './lib/occlude.mjs'
import {rand} from '../src/kit.js'
const {sqrt,sin,cos,abs,pow,min,max}=Math
const random=rand(1946)
const paint=new Stock('hull',2),k=new Stock('enamel',.939),timber=new Stock('deck',1.32)
const rubber=new Stock('rubber',.43),glass=new Stock('window'),letters=new Stock('name'),lens=new Stock('light')
const c=0xe5e3d7,white=0xf8f5de,rail=0xd5d1be,iron=0x2a302f,silver=0x89897d,wood=0x9a6842,
 sable=0x1a1d1e,oxide=0x7e4b2c,orange=0xd7501e,shell=0xd7471f,wire=0x47443a,brass=0x947755
const forward=[0,0,-1],left=[-1,0,0]
// Offsets for the broad shoulders, cutaway forefoot and round run aft.
const stations=[[-8.09,.017,2.093],[-7.9,.237,2.063],[-7.42,.724,1.983],[-6.86,1.172,1.895],
 [-6.22,1.549,1.801],[-5.45,1.88,1.708],[-4.45,2.114,1.619],[-3.08,2.211,1.538],[-1,2.264,1.471],
 [1.25,2.263,1.435],[3.65,2.184,1.443],[5.11,2.08,1.476],[6.68,1.9,1.528],[7.125,1.761,1.549],[7.37,1.574,1.564]]
function sample(z,k){
 let j=0
 while(j<stations.length-2&&stations[j+1][0]<z)j++
 const a=stations[j],b=stations[j+1],u=(z-a[0])/(b[0]-a[0]),p=stations[j-1]||a,q=stations[j+2]||b
 return a[k]+u*u*(3-2*u)*(b[k]-a[k])+u*(1-u)*(b[0]-a[0])*((1-u)*(b[k]-p[k])/(b[0]-p[0])-u*(q[k]-a[k])/(q[0]-a[0]))
}
const width=z=>sample(z,1),ydeck=(z,x=0)=>sample(z,2)+.025*(1-(x/width(z))**2)
const bow=-8.09,stern=7.37
const count=105,Z=i=>bow+i*(stern-bow)/count
// From the keel to the wale. Keep each waterline fair across frames.
const keel=z=>-.994+.713*max(0,(z-1)/6.5)**2
function loft(z,s,t){
 const front=max(0,-z/8.09),tuck=max(0,z/7.37),y=sample(z,2),d=y-keel(z)
 const shear=pow(t,1.38)
 const draft=z+(1-shear)*(1.157*front**3-.071*tuck**3)
 const a=sqrt(max(0,1-(1-t)**4.812))
 const amt=(.796+.204*t-.57*(1-t)*front**4+.108*(1-t)*tuck*tuck)*a
 return [s*(.035*(1-amt)+width(z)*amt),keel(z)+d*t,draft]
}
function rim(z,s,h=0,edge=0){
 const [x,y,d]=loft(z,s,1-h/(sample(z,2)-keel(z)))
 return [x+edge*s,y,d]
}
for(const s of sides){
 // UV follows developed plate length, Y follows the load waterline.
 patch(paint,surface(count,25,(i,j)=>{
   const z=Z(i),p=loft(z,s,j/25),grey=.915+.065*cos(z*1.6)+.033*sin(p[1]*11+z)
   return [p,[p[2]*.408,p[1]*-.408],rgb(shell,grey)]
 },s<0))
 for(const [low,high,col] of [[-.849,.012,0x602d24],[.012,.224,0x222623],[.224,.249,0xefbc79]]){
  patch(paint,surface(count,1,(i,j)=>{
    const z=Z(i),y=max(keel(z),j===1?high:low)
    const p=loft(z,s,(y-keel(z))/(sample(z,2)-keel(z)))
    p[0]+=s*.0066
    return [p,[z*.5,-y*.5],col]
  },s<0))
 }
 for(const [depth,offset,r,col] of [[0,.011,.045,c],[.073,.017,.079,sable],[.128,.022,.086,iron],[.171,.017,.036,0x141513],[.283,.006,.028,oxide],[.311,.003,.027,shell]]){
   const pts=Array.from({length:45},(_,i)=>rim(bow+(stern-bow)*i/44,s,depth,offset))
   paint.pipe(col,pts,r,9,81)
 }
 const strip=(z,s)=>[s*(width(z)-.063),sample(z,2)+.043,z]
 for(let i=2;i<99;i+=2){
  const z=Z(i)
  k.axle(iron,rim(z,s,.101,.105),scaled(right,s),.017,.01,8)
 }
 // Scuppers, oblong hawse pipes and a low toe board.
 k.pipe(c,Array.from({length:36},(_,i)=>strip(-7.91+i*15.25/35,s)),.044,8,76)
 for(const z of [-3.8,-1.066,.087,1.141,3.12,5.6]){
   const p=rim(z,s,.248,.013)
   k.ring(iron,p,scaled(right,s),.052,.012,14,6,1.666,.808)
   k.box(sable,...p,.013,.073,.164)
 }
 for(const z of [-6.784,-1.9,5.836])porthole(k,glass,rim(z,s,.507,.01),scaled(right,s),.09)
 for(const z of [-5.426,-2.668,-1.878,-1.088,.246,1.06,2.382,4.803,5.604,6.409]){
   const r=.365+random()*.018,h=sample(z,2),x=width(z)
   tyre(rubber,[s*(x+.114),h-.355-random()*.073,z],s,r,22)
   for(const v of sides){
    const p=strip(z+.193*v,s)
    const q=[s*(x+.187),h-.197,z+v*.137]
    k.ring(iron,p,aft,.034,.009,10,5)
    rubber.pipe(iron,[p,[s*(x+.1),h+.062,z+v*.181],[s*(x+.169),h-.018,z+v*.165]],.017,7,8)
    hawser(rubber,[s*(x+.169),h-.018,z+v*.165],q,.0147,6)
    rubber.ring(0x604e37,q,scaled(right,s),.021,.009,8,5)
   }
 }
 // Open transfer gate at the ladder and a separate short pulpit.
 for(const [from,to,span,h] of [[-7.94,-6.13,4,.645],[-2.55,7.06,10,.746]]){
   const head=[]
   for(let j=0;j<=span;j++){
    const z=from+(to-from)*j/span,p=strip(z,s),u=slide(p,up,h)
    head.push(u)
    k.tube(rail,p,u,.022,10)
    k.axle(iron,p,up,.043,.107,10)
    k.axle(c,u,up,.027,.059,10)
    if(j)k.tube(silver,slide(head[j-1],up,-.273),slide(u,up,-.273),.009,7)
   }
   k.pipe(c,head,.024,10,span*4)
   const br=head[from===-7.94?span:0],end=from===-7.94?1:-1
   k.pipe(c,[br,slide(br,aft,.082*end),slide(slide(br,aft,.154*end),up,-.061),slide(slide(br,aft,.21*end),up,-h)],.024,9,13)
 }
 for(const z of [-5.261,5.793]){
  const x=s*(width(z)-.307),h=ydeck(z,x)
  doubleBitt(k,x,h,z,.834)
  if(z>0||s>0)bollardFoul(k,[x,h,z],.813)
 }
}
// Flush, cambered laid teak. Grain runs fore and aft and black pitch sits
// just below the worn surface. A short nib finishes each plank at the bow.
patch(timber,surface(count,28,(i,j)=>{
 const z=Z(i),x=width(z)*(j/14-1),y=ydeck(z,x)
 return [[x,y,z],[x*.552,z*.43],rgb(wood,.967+.113*cos(j*76.67))]
},true))
for(let i=-18;i<=18;i++){
 const x=.124*i,pts=[]
 for(let j=0;j<=count;j++){
   const z=Z(j)
   if(abs(x)>width(z)-.045)continue
   pts.push([x,ydeck(z,x)-.0009,z])
   if((j+7*i)%15===0)k.axle(oxide,[x+.022,ydeck(z,x)+.0001,z],up,.006,.0026,6)
 }
 if(pts.length>=2)timber.pipe(iron,pts,.0034,4,Math.ceil(pts.length*.37))
}
for(const [s,z] of [[1,stern],[-1,bow]]){
 patch(paint,surface(16,23,(i,j)=>{
   const v=j/23,p=loft(z,1,v);p[0]*=(i/8-1)
   return [p,[p[0]*.38,-p[1]*.38],p[1]<.2?sable:shell]
 },s>0))
}
k.pipe(sable,Array.from({length:11},(_,i)=>rim(bow,1,i*.226)),.053,9,22)
k.box(iron,0,1.42,stern,3.365,.218,.157)
for(let j=0;j<=13;j++)k.cyl(silver,1.56-.24*j,1.537,stern,.013,.05,8)
k.tube(c,[-1.712,2.335,7.067],[1.712,2.335,7.067],.028,9)
for(const x of [-.874,0,.874])k.cyl(c,x,1.942,7.067,.021,.788)
k.box(rail,0,1.795,-5.39,1.472,.226,1.872)
k.box(c,0,1.903,-5.39,1.535,.058,1.974)
for(let j=0;j<15;j++)timber.box(j%2===0?wood:0xa07a50,0,1.958,-6.316+j*.13,1.47,.046,.12)
k.pipe(silver,[[-.716,1.978,-4.58],[-.769,2.058,-4.55],[-.769,2.069,-6.155],[-.716,1.978,-6.22]],.019,9,22)
doubleBitt(k,0,1.914,-7.09)
bollardFoul(k,[0,1.919,-7.09])
// Pilot house. Narrow chamfered corners, a shallow rake to the front
// glazing and a projecting brow. Use actual openings behind the glass.
const lower=[[-1.542,-1.93],[-1.271,-2.384],[1.271,-2.384],[1.542,-1.93],[1.542,4.626],[1.284,4.879],[-1.284,4.879],[-1.542,4.626]]
const upper=[[-1.531,-2.014],[-1.27,-2.468],[1.27,-2.468],[1.531,-2.014],[1.531,.807],[1.413,.932],[-1.413,.932],[-1.531,.807]]
const expand=(b,x,z)=>b.map(([u,v])=>[u+Math.sign(u)*x,v+Math.sign(v)*z])
paint.prism(c,lower,1.422,2.412)
paint.prism(iron,expand(lower,.01,.004),1.521,1.572)
paint.prism(white,expand(lower,.031,.021),2.405,2.458)
paint.prism(rail,upper,2.422,2.963)
paint.prism(iron,expand(upper,.014,.016),2.961,2.995)
function sign(p,u,v,w,h){
 const point=(x,y)=>translate(p,u,v,up,x*w,y*h,0)
 letters.face(0xffffff,[point(-.5,.5),point(-.5,-.5),point(.5,-.5),point(.5,.5)],false,undefined,[[0,0],[0,1],[1,1],[1,0]])
}
paint.box(c,0,2.54,-2.475,2.42,.824,.062)
sign([0,2.54,-2.509],left,up,2.407,.798)
for(const i of sides){
 k.tube(silver,[1.185*i,2.182,-2.519],[1.185*i,2.891,-2.519],.008,7)
 for(let j=0;j<4;j++)k.axle(iron,[1.19*i,2.182+j*.234,-2.526],aft,.013,.011,8)
}
const rake=.145,span=.913
const inclination=unit([0,0,0],[0,span,rake])
const normal=cross(left,inclination)
for(let i=-2;i<=2;i++){
 const x=i*.494
 windscreen(k,glass,[x,3.451,-2.484+rake*.5],left,inclination,normal,.425,.812,i%2===0,c)
}
for(let i=0;i<=5;i++){
 const x=(i-2.5)*.494
 paint.beam(white,[x,2.977,-2.463],[x,3.934,-2.463+rake],.087,.083,aft)
 k.beam(rail,[x,2.984,-2.525],[x,3.922,-2.525+rake],.013,.023,aft)
}
for(const s of sides){
 const outward=scaled(right,s),across=scaled(aft,-s)
 const corner=[[1.231*s,2.972,-2.48],[1.538*s,2.972,-2.001],[1.538*s,3.942,-1.942],[1.231*s,3.942,-2.33]]
 paint.face(c,corner,s<0)
 const u=unit(corner[1],corner[0]).map(v=>v*s),p=corner[0].map((x,i)=>(x+corner[2][i])*.5)
 windscreen(k,glass,p,u,up,cross(u,up),.348,.724,false,white)
 for(let j=0;j<4;j++){
  const z=-1.978+j*.718
  paint.box(c,1.481*s,3.444,z,.102,.943,.09)
  if(j<4)windscreen(k,glass,[s*1.538,3.451,z+.359],across,up,outward,.625,.808,false,c)
 }
 paint.box(c,1.49*s,3.451,.871,.122,.954,.115)
 paint.box(rail,1.548*s,2.954,-.641,.056,.065,2.863)
 k.box(rail,1.573*s,3.949,-.641,.047,.036,2.92)
 k.tube(white,[1.398*s,4.019,-2.217],[1.562*s,4.109,-1.683],.023)
 // Side doors. A handrail, two tread bars and four steel dogs.
 paint.box(c,s*1.434,2.9,.442,.252,2.01,.815)
 k.box(iron,s*1.569,2.937,.442,.026,1.903,.781)
 k.box(white,s*1.597,2.921,.448,.047,1.866,.742)
 windscreen(k,glass,[s*1.622,3.451,.448],across,up,outward,.568,.671,false,rail)
 k.tube(silver,[s*1.668,2.836,.724],[s*1.668,2.836,.542],.02,10)
 for(const j of [0,1,2]){
   k.cyl(brass,s*1.636,2.173+j*.678,.069,.026,.093,10)
   k.box(silver,s*1.653,1.646+j*.151,.437,.203,.036,.623)
 }
 for(const z of [-1.999,-.034,.896,3.476]){
  const high=z<1?3.011:2.325
  k.pipe(white,[[s*1.54,high-.594,z],[s*1.671,high-.562,z],[s*1.682,high-.081,z],[s*1.534,high,z]],.02,9,21)
 }
 for(let j=0;j<3;j++)porthole(k,glass,[s*1.54,2.005,1.71+.696*j],outward,.161)
 k.box(c,1.493*s,2.792,2.567,.046,.693,2.749)
 sign([1.52*s,2.795,2.564],across,up,2.303,.649)
 lifering(k,[1.675*s,2.184,4.042],across,up,outward,.345)
 for(let j=0;j<5;j++)k.tube(c,[s*1.49,2.404+j*.183,1.044],[s*1.49,2.404+j*.183,.832],.021,7)
}
paint.box(c,0,3.407,.858,2.919,1.096,.119)
for(let i=-1;i<=1;i++)windscreen(k,glass,[i*.82,3.411,.918],right,up,aft,.71,.703)
paint.prism(iron,expand(upper,.054,.019),3.898,3.967)
paint.prism(orange,expand(upper,.151,.144),3.965,4.112)
paint.prism(rail,expand(upper,.164,.156),4.109,4.149)
paint.prism(orange,expand(upper,.11,.11),4.149,4.182)
paint.box(0x554032,0,2.931,-1.933,2.784,.183,.669)
k.tube(wood,[.442,3.094,-1.594],[.442,3.001,-1.872],.028,12)
k.ring(wood,[.442,3.127,-1.574],aft,.266,.027,24,7)
for(let i=0;i<6;i++){
 const a=turn*i/6
 k.tube(brass,[.442,3.127,-1.574],[.442+.294*sin(a),3.127+.294*cos(a),-1.574],.017,7)
}
k.cyl(brass,-.143,3.137,-1.859,.119,.245)
k.sphere(white,[-.143,3.23,-1.857],.11,.106,.114,14)
for(let i=0;i<3;i++){
 k.axle(0x786b50,[-.461-.186*i,3.059,-1.605],aft,.078,.091)
 k.axle(c,[-.461-.186*i,3.059,-1.55],aft,.066,.013)
}
k.box(0x35342c,.424,2.841,-.679,.611,.122,.592)
k.box(0x484035,.424,3.137,-.399,.583,.593,.094)
// Stack and raked signal mast. The white light above red identifies a
// pilot boat. The searchlight is a short brass and enamel drum.
paint.box(rail,0,2.729,2.449,1.704,.538,1.651)
for(let j=0;j<13;j++)k.box(iron,0,2.499+.034*j,3.284,1.417,.018,.052,.19)
for(let i=0;i<=3;i++){
 const t=[0,.414,.544,.831,1.024],col=[orange,white,orange,iron][i]
 const p=h=>[0,2.996+h,2.597+h*.198]
 paint.tube(col,p(t[i]),p(t[i+1]),.346,24)
}
k.ring(iron,[0,4.036,2.803],up,.33,.035,26,6)
for(const s of sides){
 k.pipe(iron,[[.154*s,3.966,2.774],[.154*s,4.253,2.854],[.154*s,4.341,2.984]],.081,12,9)
 k.axle(sable,[.155*s,4.341,3.013],aft,.072,.044,14)
 k.pipe(white,[[1.301*s,4.173,-1.689],[1.301*s,4.332,-1.634],[1.301*s,4.333,.474],[1.301*s,4.18,.557]],.023,8,21)
 const col=s===1?0x46f995:0xff3915
 k.box(iron,1.414*s,4.213,-.88,.363,.074,.537)
 k.box(iron,1.264*s,4.327,-.88,.037,.211,.539)
 k.box(iron,1.412*s,4.327,-.664,.358,.218,.031)
 running(k,lens,[1.449*s,4.357,-.964],col,.073)
 k.tube(wire,[1.319*s,4.32,.335],[0,6.611,.155],.0065,6)
 k.tube(silver,[1.319*s,4.32,-1.524],[0,6.611,.155],.0065,6)
 k.tube(silver,[1.313*s,4.32,.223],[1.004*s,5.846,.047],.0054,6)
 k.tube(c,[.881*s,5.812,.067],[.134*s,5.286,-.018],.017,8)
}
k.tube(c,[0,4.131,-.157],[0,7.204,.228],.055,14)
k.tube(rail,[0,4.137,-.144],[0,5.074,-.041],.103,15)
k.tube(c,[-1.109,5.828,.044],[1.109,5.828,.044],.036,12)
for(const j of [0,1]){
 const y=6.403+.651*j,z=-.065+.095*j
 k.box(iron,0,y-.131,z+.087,.238,.048,.284)
 running(k,lens,[0,y,z],j===1?0xffe6af:0xf52614,.083)
}
k.cyl(iron,0,4.316,-1.994,.139,.241)
for(const s of sides)k.cyl(brass,s*.186,4.488,-2.043,.034,.358)
k.axle(0x726450,[0,4.586,-2.021],aft,.169,.332,24)
k.ring(brass,[0,4.586,-2.194],aft,.163,.022,26,7)
glass.axle(0xf0e1cc,[0,4.586,-2.191],aft,.151,.014,24)
k.cyl(iron,-.596,4.298,-1.391,.036,.244)
k.place([-.595,4.446,-1.313],right,forward,up,o=>{
 o.cone(silver,0,0,0,.023,.032,.265)
 o.cone(brass,0,.193,0,.031,.106,.188,18,true)
 o.ring(silver,[0,.29,0],up,.104,.008,20,6)
})
for(const s of sides){
 k.axle(iron,[s*1.034,3.935,-2.559],up,.072,.088,14)
 k.cone(iron,s*1.034,3.874,-2.559,.122,.057,.079,18)
 k.ring(silver,[s*1.034,3.834,-2.559],up,.123,.009,16,5)
 lens.sphere(0xffdd9a,[s*1.034,3.827,-2.559],.068,.071,.068,12)
 for(let j=0;j<6;j++){
  const x=sin(j*turn/6),z=cos(j*turn/6)
  k.tube(silver,[s*1.034+.08*x,3.841,-2.559+.08*z],[s*1.034+.064*x,3.758,-2.559+.064*z],.0056,6)
 }
 k.ring(iron,[s*1.034,3.757,-2.559],up,.064,.006,14,5)
}
const Skipper=await coxswain(.53)
const all={Launch:paint,Skipper,Planks:timber,Chandlery:k,Tyres:rubber,Glass:glass,Identification:letters,Lantern:lens}
const batch=[paint,timber,k,rubber,letters]
bake(batch,[paint,timber,k,rubber],{r:.84,n:42,bias:.0014,trim:.004,slope:1.107})
const order=gltf()
for(const [name,o] of Object.entries(all))order.part(name,o)
await order.save('launch')
