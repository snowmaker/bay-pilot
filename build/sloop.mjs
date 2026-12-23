// A California offshore sloop of the 1963 generation. The mast, fittings
// and standing rigging share the sail-plan stations with the cloth meshes.
import {gltf} from './lib/model.mjs'
import {Stock,sides,up,turn,unit,slide,right,sum,scaled,rgb,surface,aft} from './lib/fabrication.mjs'
import {patch,frame,lifering} from './lib/marine.mjs'
import {doghouse,pulpit,sections} from './lib/boats.mjs'
import {coxswain} from './lib/hand.mjs'
import {bake} from './lib/occlude.mjs'
const out=gltf(),{sin,cos,abs,sqrt,max,min}=Math
const white=0xf6f0e0,glass=0x3d5669,rail=0x98978c,al=0xb7b8b4,rope=0xa6987b,wire=0x6c6e71,slate=0x192c38,wood=0x9c5932,red=0xcc4924,navy=0x162969
const boat=sections([[-6,.018,1.332],[-5.59,.282,1.271],[-4.83,.697,1.179],[-3.65,1.143,1.047],[-2.53,1.422,.982],[-1.113,1.596,.937],[.34,1.675,.927],[1.72,1.62,.921],[3.49,1.394,.933],[4.75,1.148,.954],[5.581,.968,.973],[5.99,.847,.979]],{keel:-.762,fore:1.48,run:-2.977})
const {at,height}=boat,foot=-1.141
const cabin=[
 [[-3.811,.537,1.037],[-3.609,.487,1.243]],[[-3.293,.746,.983],[-3.243,.701,1.299]],
 [[-1.757,1.009,.959],[-1.676,.945,1.378]],[[-.718,1.064,.921],[-.666,1.008,1.453]],
 [[.462,1.033,.89],[.483,.955,1.524]],[[1.681,.884,.901],[1.639,.817,1.48]]]
const body=new Stock('yacht',1.6),rig=new Stock('rigging',.75),coat=new Stock('crew'),big=new Stock('long'),accent=new Stock('sides')
function deck(k,far){
 boat.shell(k,{n:far?15:45,m:far?3:10,cap:0xe1dbca,coat:white,boot:0x223946,trim:0x0f537b,rub:wood,hue:0x2c4b6b,thick:.026,well:far?null:{z0:1.68,z1:4.542,y:.739,w:.706}})
 doghouse(k,cabin,white,far?white:rail,white,far?0:.021)
 k.box(slate,0,1.164,1.689,1.048,.525,.095)
 k.box(wood,0,1.481,1.035,.891,.132,1.449)
 k.box(0xc8c3a3,0,1.552,.952,.793,.067,1.183)
 if(far)k.box(wood,0,1.044,2.973,1.519,.127,2.599)
 for(const s of sides){
  k.box(0xf5eddd,s*.908,1.043,3,.291,.228,2.491)
  k.box(wood,s*.882,1.184,2.996,.35,.074,2.506)
  for(let i=1;i<cabin.length;i++){
   const a=cabin[i-1],b=cabin[i],z0=a[1][0],z1=b[1][0]
   if(i===1)continue
   function pane(t,off){
    const val=(l,j)=>a[l][j]+t*(b[l][j]-a[l][j])
    const x=val(0,1)*(1-off)+val(1,1)*off
    return [s*(x+.013),val(0,2)+off*(val(1,2)-val(0,2)),val(0,0)+(val(1,0)-val(0,0))*off]
   }
   const corners=[pane(.146,.376),pane(.146,.842),pane(.821,.842),pane(.821,.376)]
   k.face(glass,corners,s<0,[1.6,.68,.71,1.52])
   if(!far)k.pipe(rail,[...corners,corners[0]],.013,5)
  }
 }
 // Mast, offshore boom and four standing stays.
 
 k.tube(al,[0,1.331,foot],[0,15.331,foot],far?.092:.079,far?5:12)
 k.tube(rail,[0,2.953,foot+.05],[-1.162,2.883,4.116],.057,far?4:10)
 k.tube(al,[-1.283,8.536,foot],[1.283,8.536,foot],.023,5)
 if(far){
  for(let j=0;j<3;j++){
   const p=[j?j===1?.79:-.86:0,j?1.576:1.57,j?2.081+j*.45:3.872]
   k.rod([slate,0xca5225,0xe5b33f][j],slide(p,up,-.333),slide(p,up,.341),.184,.26,6)
   k.rod(0xd09e76,slide(p,up,.314),slide(p,up,.577),.117,.209,6)
  }
 }
}
deck(body,false);deck(big,true)
for(const s of sides){
 // Sheer stripe and boot-top accent carry the owner's choice of colour.
 patch(accent,surface(39,1,(i,j)=>{
  const z=boat.bow+boat.span*i/39,h=height(z)
  const p=boat.tag(z,s,h-.201+j*.096,.014)
  return [p,[p[2],-p[1]],white]
 },s<0))
 const coax=[s*.101,1.444,foot+.08]
 rig.axle(al,coax,up,.015,.422,6)
 rig.sphere(s===1?0x00864d:0xf44d27,[s*1.287,8.536,foot],.061,.049,.054,8)
 for(const z of [1.801,3.571]){
  const x=s*1.033
  rig.cyl(wood,x,1.174,z,.141,.126,14)
  rig.cone(0x505051,x,1.278,z,.108,.073,.151,16)
  rig.cyl(al,x,1.369,z,.098,.045,14)
  for(let i=0;i<4;i++)rig.ring(rope,[x,1.226+i*.02,z],up,.097-i*.004,.008,14,5)
 }
 for(const z of [-4.377,4.629]){
  const p=at(z,s,.858,.063)
  rig.tube(rail,slide(p,aft,-.109),slide(p,aft,.109),.029)
  for(const side of sides)rig.axle(rail,slide(p,aft,.052*side),up,.019,.118,6)
 }
}
pulpit(rig,boat,-5.91,5.94,10,.604)
for(const z of [-5.91,5.94])rig.tube(al,at(z,-1,.945,.614),at(z,1,.945,.614),.018,6)
rig.axle(white,[0,15.437,foot-.028],up,.038,.21)
rig.axle(rail,[0,15.766,foot-.028],up,.005,.73)
rig.rod(wood,[0,.924,5.843],[0,2.341,6.211],.021,.046,7)
rig.box(white,0,1.294,-2.774,.62,.101,.62)
rig.box(0x414943,0,1.352,-2.774,.564,.044,.566)
for(let a of [-.596,.596]){
 rig.pipe(wood,[[-2.78,-.085],[-2.68,.06],[-1.319,.163],[.489,.346],[1.436,.298]].map(([z,d])=>[a,1.312+d,z]),.023,7,21)
 for(const [z,y] of [[-2.46,1.321],[-1.36,1.387],[.54,1.547],[1.36,1.501]])rig.cyl(wood,a,y+.053,z,.027,.158,6)
}
rig.tube(rope,[0,2.855,foot],[-1.158,2.902,4.101],.007,5)
for(let j=0;j<4;j++)rig.tube(rope,[-.599+.036*j,2.839,1.384],[-.279+.04*j,1.606,1.281],.009,5)
for(const z of [.394,.67])rig.tube(rope,[-.094,1.504,foot+z],[0,2.846,foot+1.567+z],.009,5)
// Pedestal and timber-rimmed wheel, companionway, transom lifebuoy.
rig.cyl(0xe5ddcc,0,1.247,3.652,.094,1.067,14)
rig.ring(wood,[0,1.76,3.781],aft,.391,.019,34,6)
for(let i=0;i<7;i++)rig.tube(rail,[0,1.76,3.72],[.391*cos(turn*i/7),1.76+.391*sin(turn*i/7),3.781],.009,6)
rig.box(wood,.423,1.184,1.767,.064,.53,.065)
rig.box(wood,-.423,1.184,1.767,.064,.53,.065)
lifering(rig,[.412,1.422,5.917],right,up,aft,.329)
await Promise.all(['steer','sit','sit'].map(async(pose,i)=>{
 const sailor=await coxswain([.547,-.596,.389][i],.244,{pose,jacket:[0x122748,0xd34b27,0xe3bd42][i],hat:[0x2c353e,0xe3ddc9,0x843a25][i]})
 const s=i===1?1:-1
 const x=i?[0,0,s]:[-1,0,0],z=i?[-s,0,0]:[0,0,-1]
 const p=i?[s*.834,.732,i===1?2.596:3.155]:[0,.74,4.238]
 coat.place(p,x,up,z,k=>patch(k,{position:sailor.positions,normal:sailor.normals,color:sailor.colors,uv:new Array(sailor.count*2).fill(0),index:sailor.indices}))
}))
bake([body,rig],[body,rig,coat],{n:24,r:.727,bias:.002,trim:.01})
for(const [name,k] of Object.entries({Hull:body,Shrouds:rig,Crew:coat,Stripe:accent,Horizon:big}))out.part(name,k)
// Cross-cut dacron. The clew follows the boom, the head sits on the
// luff and the first third of each section carries most of the draft.
const blue=0x1a4982,tangerine=0xd55023,teal=0x236a72,amber=0xf2bc28
const mainPoint=(u,v,style)=>{
 const reef=style===2?.761:style===3?.931:1
 const edge=max(.005,1-v),leech=(.941+.059*reef)*(5.203*edge+.154*sin(v*Math.PI))
 const fullness=(.916+.32*(style%2))*sin(Math.PI*Math.pow(u,.816))*edge**.8
 const x=-u*edge*(1.143-.639*v)-fullness*(.604+.161*sin(3.17*v))-.042
 return [x,3.039+12.077*reef*v-.063*u*edge+.089*sin(Math.PI*u)*edge,foot+.078+u*leech]
}
const headPoint=(u,v,style)=>{
 const z0=-5.721+4.542*v,t=1-v,big=style===1||style===3
 const length=t*(big?6.691:4.842)
 const draft=sin(Math.PI*u**.849)*t**.831
 const x=-t*u*(big?1.567:1.239)-draft*(big?1.173:.921)
 return [x,1.527+13.676*v+u*t*(style===2?1.719:1.297)+draft*.102,z0+length*u]
}
const kite=(u,v)=>{
 const h=Math.PI*v
 const a=2*u-1,curve=Math.cos(a*1.571)
 const leech=(1-v)*3.997+2.731*sin(h)
 const z=-4.718*(1-v)+foot-.32
 return [a*leech-sin(h)*1.266,2.704+12.49*v+sin(h)*.984-1.043*curve*(1-v),z-curve*(2.061+sin(h)*3.337)*(1-v**3)+a*(1-v)*1.351]
}
const colorBand=(base,col,u,v,lo=.384,hi=.453)=>v>=lo&&v<=hi?col:base
function apparel(style,long=false){
 const boat=new Stock('dacron'),number=new Stock('cloth')
 const m=long?5:16,n=long?8:26
 const edge=style===1?red:style===2?blue:teal
 const bodyColor=style===0?0xfffcf3:style===1?0xf3e8d5:style===2?0xfff5df:0xe6e9e7
 const main=(u,v)=>mainPoint(u,v,style)
 const jib=(u,v)=>headPoint(u,v,style)
 if(style!==4){
  patch(boat,surface(m,n,(i,j)=>{
   const u=i/m,v=j/n,p=main(u,v),sel=style===1||style===2
   const col=sel?colorBand(bodyColor,edge,u,v):bodyColor
   const width=(p[2]-foot)*.171
   return [p,[.024+width,.983-.97*v],rgb(col,.729+.279*v+.089*sin(u*Math.PI))]
  }))
  if(!long){
   for(const [u,d] of [[.008,.013],[.992,.009]]){
    boat.pipe(bodyColor,Array.from({length:n},(_,i)=>main(u,i/(n-1))),d,4)
   }
   // The number follows the billow even when the sail is reefed.
   
   for(const side of sides)patch(number,surface(5,4,(i,j)=>{
    const f=i/5,t=j/4,v=.715-t*.106
    const z=.945+(side===1?1-f:f)*1.223-.615
    const u=z/max(.01,main(1,v)[2]-foot-.079)
    const p=main(u,v)
    p[0]+=side*.019
    return [p,[.008+f*.978,.025+t*.936],bodyColor]
   },side>0))
  }
 }
 if(style===3){
  const c=[blue,red,amber,white,0xff6c23,red,0xca3b30,amber]
  patch(boat,surface(m*2,n,(i,j)=>{
   const u=i/(m*2),v=j/n,p=kite(u,v)
   const col=c[min(7,Math.floor(8*(v+.037*sin(u*Math.PI))))]
   return [p,[.037+u*.929,.982-v*.962],rgb(col,.886+.115*sin(Math.PI*u))]
  }))
  const a=kite(1,0),b=kite(0,0)
  boat.pipe(white,[[0,2.738,foot],b],.033,5)
  for(const p of [a,b])boat.tube(rope,p,[Math.sign(p[0])*1.343,1.103,2.51],.009,4)
 }else if(style!==2&&style!==4){
  patch(boat,surface(m,n,(i,j)=>{
   const u=i/m,v=j/n,p=jib(u,v)
   const col=style===1?colorBand(white,blue,u,v,.258,.323):white
   return [p,[.042+.879*(u*(1-v)+.18*v),.974-v*.961],rgb(col,.81+.16*u)]
  }))
  if(!long){
   boat.tube(rope,jib(1,0),[-1.183,1.34,2.087],.009,5)

  }
 }else{
  boat.tube(white,headPoint(0,0,0),headPoint(0,1,0),.036,6)
 }
 if(style===4){
  const a=[0,3,foot],b=[-1.145,2.996,4.107]
  boat.rod(blue,a,b,.167,.34,9)
  for(let i=0;i<9;i++)boat.ring(rail,[-i*.143,3,foot+i*.657],aft,.181,.019,7,4)
 }
 out.part((long?'Haze':'Set')+style,boat)
 if(number.count)out.part('Decal'+style,number)
}

for(let i=0;i<5;i++){apparel(i);apparel(i,true)}
await out.save('sloops')
