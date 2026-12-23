// West and East Field, Main Post and the old high and low viaducts.
// Bake in the same reference system as the Fort Point approach and the DEM.
import {gltf,geometry} from './lib/model.mjs'
import {Stock,T,V,sides,up,right,aft,rgb} from './lib/fabrication.mjs'
import {bake} from './lib/occlude.mjs'
import {topography} from './lib/heights.mjs'
import {presidioPlots as plots,highDrive,airstrip,palaceSite,onPlot} from '../src/post-spec.js'
import {rand} from '../src/kit.js'
import {mkdirSync,writeFileSync} from 'node:fs'
const g=gltf(),ground=await topography(910,-2900,3120,340),rnd=rand(196804)
const {cos,sin,PI,min,max,abs,hypot}=Math,tau=PI*2
const cream=0xe0d7bd,stone=0xcbbea9,terra=0xbd6241,oak=0x605141,porcelain=0xf8eedb,slate=0x5a5850,
 grey=0x888376,dusk=0x353a3c,glass=0x39444a,rail=0x72695b,iron=0x4a4540,rust=0x954c34,grass=0xc8bb83
const sample=a=>a[Math.floor(a.length*rnd())]
const survey=[]
function zone(){
 const wall=new Stock('lime',9),roof=new Stock('roof',7.3),base=new Stock('stone',12.3)
 const plain=new Stock('plain'),trim=new Stock('trim'),vista=new Stock('vista')
 const forms={wall,roof,base,plain,trim,vista}
 function at(x,y,z,a,build){
  const u=[sin(a),0,cos(a)],v=[-cos(a),0,sin(a)]
  const move=Object.values(forms)
  // Project the cladding in the frame of each wall before rotating it.
  const step=i=>{
   if(i===move.length){build();for(const m of move)m.planar();return}
   move[i].place([x,y,z],u,up,v,()=>step(i+1))
  }
  step(0)
 }
 function save(label){
  const meshes=Object.values(forms).filter(v=>v.count&&v!==vista)
  const shadow=meshes.filter(v=>v!==trim)
  if(!process.env.BAY_FAST)bake(meshes,shadow,{n:28,r:8.06,slope:1.227,bias:.055,trim:.094})
  for(const [id,m] of Object.entries(forms))if(m.count){
   const data=geometry(m)
   if(m===trim||m===plain||m===vista)delete data.uv
   g.part(label+id[0].toUpperCase()+id.slice(1),data,m.name)
  }
 }
 return {wall,roof,base,trim,plain,vista,at,save}
}
const field=zone(),post=zone(),station=zone()
function depot(area,p,id){
 const {wall,roof,base,trim,plain,vista,at}=area
 const {x,z,a,w,d,h,type}=p,r=w/2,t=d/2
 const heights=[]
 for(let i=0;i<=10;i++)for(let j=0;j<=4;j++)heights.push(ground(...onPlot(p,w*(i/10-.5),d*(j/4-.5))))
 const y=max(...heights)+.245,b=y-min(...heights)+1.025
 survey.push({id,x,z,type,y,base:y-b})
 const chapel=type==='offices'||type==='red',block=type==='hospital',hangar=type==='hangar',
   keeper=type==='keeper',boathouse=type==='lifeboat',billet=type==='quarters',balcony=keeper||billet||type==='barracks'
 const chalk=type==='red'?0xbc6747:rgb(sample([0xeedfc3,0xffefd3,0xe5dfcd,0xe6d4b8]),.91+rnd()*.13)
 const tiles=billet?0x607360:type==='store'?sample([slate,terra]):hangar?0x767269:rgb(terra,.78+rnd()*.48)
 const pitch=block?0:hangar?min(3.7,d*.14):min(4.46,d*.21)
 const count=block?8:h>7.1?2:1
 at(x,y,z,a,()=>{
  // Floors remain level. Step the rusticated base down toward each corner.
  base.box(grey,0,-b/2,0,w+.47,b+.06,d+.48)
  base.box(stone,0,.052,0,w+.79,.662,d+.74)
  if(b>3.24)for(const s of sides){
   const n=Math.max(3,Math.ceil(w/7))
   for(let i=0;i<n;i++){
    const u=(i+.5)/n*w-r
    const near=y-ground(...onPlot(p,u,s*t))
    if(near<1.74)continue
    base.box(0xb2a48b,u,-near*.5,s*(t+.27),w/n*.974,near+.05,.75)
    if(near>3.21)plain.box(0x554e44,u,-1.572,s*(t+.66),1.16,1.32,.09)
   }
  }
  wall.box(chalk,0,h*.5,0,w,h,d)
  const eave=block?.55:.782
  if(block){
   base.box(0x948d7e,0,h+.11,0,w+.56,.36,d+.66)
   plain.box(0xb6aca0,13,h+2,0,w*.41,4,d*.422)
   plain.box(grey,-17,h+1.65,-1.36,12.6,3.3,7.35)
  }else{
   const ridge=hangar||boathouse||keeper
   const W=ridge?t:r,D=ridge?r:t,S=W+eave,run=D+eave
   const height=h+pitch
   const rise=ridge?min(w*.137,4.03):pitch
   const angle=Math.atan2(rise,run)
   const point=(u,v,y)=>ridge?[v,y,u]:[u,y,v]
   for(const s of sides){
    const pts=[point(s*W,-D,h-.15),point(s*W,D,h-.15),point(s*W,0,h+rise)]
    wall.face(chalk,pts,ridge?s===-1:s===1)
    const pos=point(0,s*run*.5,h+rise*.5)
    roof.box(tiles,...pos,ridge?hypot(run,rise):2*S,.277,ridge?2*S:hypot(run,rise),ridge?0:s*angle,0,ridge?-s*angle:0)
    plain.box(rail,...point(0,s*run,h-.069),ridge?.224:2*S,.41,ridge?2*S:.224)
   }
   plain.box(tiles,0,h+rise+.136,0,ridge?.406:2*S,.425,ridge?2*S:.406)
   if(hangar){
    const cap=rise+h+.417
    roof.box(tiles,0,cap+.475,0,3.18,.32,d+1.35)
    plain.box(dusk,0,cap-.226,0,2.52,1.25,d)
    for(const s of sides)for(let j=-t;j<t;j+=3.15)trim.box(cream,s*1.28,cap-.19,j,.112,1.34,.12)
   }
   if(!hangar&&!boathouse&&rnd()>.19){
    const q=r*(rnd()-.55)
    plain.box(0xa66953,q,height+.744,.57,.97,1.93,1.056)
    trim.box(0x665146,q,height+1.629,.57,1.32,.348,1.29)
   }
  }
  if(keeper||type==='tower'){
   const H=h+pitch+(keeper?.96:1.867),u=keeper?0:4.83
   wall.box(porcelain,u,H-1.4,0,5,4.2,5)
   plain.box(glass,u,H+1.16,0,5.068,1.65,5.092)
   if(keeper){
    plain.box(cream,u,H+1.96,0,6.6,.184,6.6)
    roof.place([u,H+2.78,0],[Math.SQRT1_2,0,Math.SQRT1_2],up,[-Math.SQRT1_2,0,Math.SQRT1_2],
     stock=>stock.cone(terra,0,0,0,4.75,.32,1.652,4))
    for(let j=0;j<6;j++)plain.box(stone,1.95,.272-j*.193,11.91+j*.388,3.56,.29,.524)
    plain.box(cream,0,.184,10.112,w+.56,.412,3.31)
    for(const s of sides){
     trim.beam(porcelain,[1.95+s*1.58,1.41,11.51],[1.95+s*1.58,.253,14.062],.121,.101)
     for(let j=0;j<=5;j++)trim.box(cream,1.95+s*1.58,.881-j*.192,11.74+j*.423,.125,1.058,.12)
    }
    for(let j=0;j<70;j++)trim.box(cream,j*.356-r+.238,3.939,t+2.129,.085,1.014,.08)
   }else roof.box(terra,u,H+2.11,0,6.29,.58,6.3)
   for(const s of sides)for(const z of [-2.4,0,2.4])trim.box(cream,u+z,H+1.16,s*2.41,.154,1.69,.165)
   trim.cyl(rail,u,H+4.51,0,.089,5,6)
  }
  if(chapel)for(const end of sides){
   const x=end*(r-4.88),z=t+.26
   wall.box(chalk,x,h*.55,z,9.5,h*1.13,1.29)
   for(let i=-3;i<=3;i++){
    const top=h+.93+1.82*Math.cos(i*.693)
    plain.box(cream,x+i*1.345,(top+h)/2,z+.47,1.39,top-h+.17,.37)
    trim.box(terra,x+i*1.345,top,z+.48,1.43,.256,.49)
   }
   plain.box(dusk,x,h+.557,z+.71,1.36,1.126,.135)
  }
  // Vertical folding hangar doors, high glazed lights and keeper's balcony.
  for(const s of sides){
   if((hangar||boathouse)&&s===1){
    const bays=boathouse?2:Math.max(3,Math.round((w-4)/6.22)),b=(w-3.186)/bays
    const door=h-.78
    for(let j=0;j<bays;j++){
     const u=(j+.5)*b-r+1.593
     const open=(j===bays-2&&id%3===0)
     plain.box(open?0x28292a:(j%2?0xa2967d:0xa69884),u,door/2,t+.067,b-.091,door,.173)
     if(!open){
      plain.box(glass,u,door*.826,t+.176,b-.31,1.08,.122)
      for(const k of [-1,0,1])trim.box(cream,u+k*b*.248,door*.827,t+.271,.101,1.13,.09)
      for(const k of sides)trim.box(stone,u+k*(b-.177)*.5,door/2,t+.24,.128,door,.156)
     }
    }
    plain.box(iron,0,door+.1,t+.322,w-.34,.431,.665)
   }else{
    for(let row=0;row<count;row++){
     const y=(row+.508)*h/count
     const n=Math.max(2,Math.round(w/(block?3.31:4.24)))
     const paneH=block?1.97:min(1.94,.551*h/count)
     if(block)plain.box(0xa19a8a,0,y-1.473,s*(t+.164),w,.536,.567)
     for(let j=0;j<n;j++){
      const x=(j+.5)*w/n-r
      const entry=!row&&j===Math.floor(n*.5)&&!block
      const width=block?2.31:entry?2.15:1.449
      const hh=entry?3.05:paneH,Y=entry?1.535:y,Z=s*(t+.096)
      const dark=entry?0x58493d:sample([0x34434a,0x524e45,0x26323e,0x5d6464])
      plain.face(dark,[[x-width/2,Y-hh/2,Z],[x+width/2,Y-hh/2,Z],[x+width/2,Y+hh/2,Z],[x-width/2,Y+hh/2,Z]],s<0)
      if(s>0&&!block){
       const bar=(c,cy,b,h)=>{
        const z=Z+.116
        trim.face(c,[[x-b,cy-h,z],[x+b,cy-h,z],[x+b,cy+h,z],[x-b,cy+h,z]])
       }
       bar(0xb8b6a3,Y-hh/2,width/2+.16,.069)
       bar(0xc7bfad,Y+.18,width/2,.055)
       if(billet||keeper)bar(stone,Y,.061,hh*.5)
      }
     }
    }
   }
   for(let j=1;j<=Math.floor(d/4.06);j++){
    const q=(j/(1+Math.floor(d/4.06))-.5)*d
    const X=s*(r+.083),Y=h*.513,H=min(2.48,h*.391)*.5
    plain.face(glass,[[X,Y-H,q-.755],[X,Y-H,q+.755],[X,Y+H,q+.755],[X,Y+H,q-.755]],s===1)
   }
  }
  if(balcony){
   const y=keeper?3.41:h*.511
   plain.box(0xe4d9be,0,y,t+.97,w+1.62,.373,2.43)
   for(let x=-r;x<=r+.1;x+=w/Math.ceil(w/3.79))plain.box(cream,x,y*.91,t+1.963,.25,y*1.91,.231)
   for(const k of [.46,1.04])trim.box(0x665644,0,y+k,t+2.11,w,.101,.115)
   roof.box(tiles,0,h-.448,t+.999,w+1,.3,2.92,.131)
  }
  vista.box(chalk,0,(h-b)*.5,0,w,h+b,d)
  vista.box(tiles,0,h+pitch*.35,0,w+.71,max(.87,pitch*.729),d+1)
 })
}
for(const [i,p] of plots.entries())depot(i<14?station:i<65?field:post,p,i)

// Paved 06/24 and scraped infield as photographed during the Sixth Army
// years. Carry the fill past the historic east threshold to cover the lagoon.
const pavement=new Stock('paving',37),earth=new Stock('sod',55)
function groundWork(){
 const {base,plain,trim}=field
 const {a,x,z,w,d}=airstrip
 const top=4.925,asphalt=0x716c64,white=0xe0d6bd
 // Angle the shoulder of the embankment into the surveyed beach.
 const offsets=[-87,-78,-62,-54,-34,-18,18,35,57,72,93,116]
 const lawn=(i,j)=>{
  const u=i*22-440,v=offsets[j],[x,z]=onPlot(airstrip,u,v)
  const fade=min(1,max(0,(abs(v)-60)/(v<0?26:50))+max(0,(abs(u)-400)/38))
  const y=top-.139-.00289*abs(v)+.076*cos(i*.718+j*.54)
  return [x,y+(ground(x,z)-.347-y)*fade,z]
 }
 for(let i=0;i<40;i++)for(let j=0;j<offsets.length-1;j++){
  const a=lawn(i,j),b=lawn(i+1,j),c=lawn(i+1,j+1),d=lawn(i,j+1)
  const v=rgb(0x627783,.834+.126*rnd()+.071*cos(j*3.74))
  earth.face(v,[a,d,c]);earth.face(v,[c,b,a])
 }
 const stripe=(x,z,w,d,c=white,dy=.077)=>plain.box(c,x,dy,z,w,.038,d)
 field.at(x,top,z,a,()=>{
  base.box(asphalt,0,-.297,0,w,.662,d)
  for(let i=-14;i<=14;i++)stripe(i*22,0,11,.474)
  for(const s of sides){
   stripe(0,s*(d/2-.77),w-.385,.51)
   for(let j=0;j<10;j++)stripe(s*(w*.5-16.7),2.61*(j-4.5),26,1.576)
   for(let j=-7;j<=7;j++)if(j){
    trim.cyl(0xf1e4c2,j*50,.262,s*(d/2+1.898),.296,.462,6)
   }
   // Stencilled numerals are readable from the high stern camera.
   const nums=s===1?['abcdef','acdefg']:['abdeg','bcfg']
   for(const [i,strokes] of nums.entries()){
    const q=s*(w*.5-44.5),z=-s*(i-.5)*6.12
    for(const k of strokes){
     const [l,t,h]=({a:[-6,0,1],b:[-3,2],c:[3,2],d:[6,0,1],e:[3,-2],f:[-3,-2],g:[0,0,1]})[k]
     stripe(q+s*l,z-s*t,h?1.056:6,h?4.85:.852)
    }
   }
  }
  // A parallel apron and swept turnouts at each end, with long tar seams.
  for(const u of [-334,326])for(const k of sides){
   const x=u+k*14
   base.box(0x847b70,x,-.323,-29.168,30,.61,28.96)
  }
  base.box(0x8e8474,0,-.39,-54.6,w-.7,.693,31)
  for(let j=-17;j<=17;j++)stripe(19.16*j,-55,12,.27,0xc7aa60,-.013)
  for(let j=-7;j<=7;j++)stripe(48.33*j,-54.9,.197,30.9,0x595651,-.019)
  // The orange-and-white sleeve hangs to the east in the prevailing breeze.
  trim.cyl(0xcbc1a5,303,4.1,49,.148,8.33,7)
  for(let j=0;j<6;j++)trim.tube(j%2?porcelain:0xc6481c,[-j*.684+303,8.09-.249*j,49],
    [302.316-j*.684,7.841-.249*j,49],.529-.058*j,9)
 })
 // Fine verges and the long roads behind the rows of billets.
 for(const [a,b,width] of [[[1767,-2396],[1812,-2010],4.8],[[1893,-2423],[1917,-1962],8.2],
   [[2027,-2438],[2056,-1923],9.2],[[1995,-1923],[1998,-1110],5.7],
   [[2045,-1645],[2082,-1262],7.52],[[1946,-1176],[1941,-827],8.02],
   [[1941,-827],[1760,-721],7.95],[[1760,-721],[1523,-606],7.25],[[1523,-606],[1301,-442],5.6],
   [[2251,-1772],[2494,-1601],8.62],[[2288,-1902],[2499,-1754],6.6],
   [[2058,-730],[2270,-251],5.76]])path(a,b,width,rgb(0x9a9287,.87+rnd()*.23))
}
function path(a,b,w,c){
 const dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz),n=Math.ceil(length/11)
 function point(i,s){
  const u=a[0]+dx*i/n+s*dz*w*.5/length,v=a[1]+dz*i/n-s*dx*w*.5/length
  return [u,ground(u,v)+.234,v]
 }
 for(let i=0;i<n;i++){
  const a=point(i,-1),b=point(i+1,-1),c1=point(i+1,1),d=point(i,1)
  pavement.face(c,[a,b,c1]);pavement.face(c,[c1,d,a])
 }
}
groundWork()
function wharves(){
 const {base,plain,trim,vista}=station
 for(const [x,z,X,Z,w] of [[1335,-538,1245,-610,5.9],[1245,-610,1274,-646,9.75],
   [1648,-842,1556,-940,7.65],[1691,-876,1604,-965,5.34],[1556,-940,1603,-965,11.1]]){
  const L=hypot(X-x,Z-z),a=Math.atan2(X-x,Z-z)
  station.at((x+X)/2,2.945,(z+Z)/2,a,()=>{
   base.box(0x817463,0,-.47,0,L+.67,.981,w)
   vista.box(oak,0,-.722,0,L,1.51,w)
   for(const k of sides){
    plain.box(0xb5a791,0,.166,k*(w*.5-.19),L,.344,.34)
    const n=Math.floor(L/6.14)
    for(let j=0;j<=n;j++){
     const u=-L*.5+j*L/n
     plain.cyl(oak,u,-2.67,w*.5*k,.32,6.942,7)
     trim.cyl(stone,u,.737,w*.5*k,.35,.176,7)
     if(j<n)trim.beam(0x635440,[u,-.887,w*.49*k],[u+L/n,-3.329,w*.49*k],.28,.27)
    }
   }
  })
 }
}
wharves()
const drive=zone()
function doyle(){
 // Dark undersides, red riveted high trusses over the barracks, then
 // continuous plate girders on short, paired concrete bents.
 const {base,trim,plain,vista}=drive
 const curve=new T.CatmullRomCurve3(highDrive.map(([x,z,y])=>V(x,y,z)))
 curve.arcLengthDivisions=1024
 const spans=Math.ceil(curve.getLength()/38),n=4*spans
 const spine=Array.from({length:n+1},(_,i)=>{
  const p=curve.getPointAt(i/n),r=curve.getTangentAt(i/n).cross(V(0,1,0)).normalize()
  const fill=ground(p.x,p.z)
  p.y=max(p.y,fill+.42)
  return {p,r,fill}
 })
 // Smooth the approach over the high ridge in the surveyed terrain.
 for(let j=1;j<=n;j++)spine[j].p.y=max(spine[j].p.y,spine[j-1].p.y-1.032)
 for(let j=n-1;j>=0;j--)spine[j].p.y=max(spine[j].p.y,spine[j+1].p.y-1.032)
 const at=(j,w=0,y=0)=>{
  const {p,r}=spine[j]
  return [p.x+r.x*w,p.y+y,p.z+r.z*w]
 }
 for(let i=0;i<n;i++){
  const {p,fill}=spine[i],width=10.24,high=p.z> -1690,elevated=p.y>fill+1.64
  const bottom=high?4.49:2.4
  pavement.face(0x6f6a62,[at(i,-width),at(i,width),at(i+1,width),at(i+1,-width)])
  if(elevated){
   plain.beam(0x4e3d33,at(i,0,-.85),at(i+1,0,-.85),20.48,1.34,up)
   vista.beam(0x805444,at(i,0,-1.07),at(i+1,0,-1.07),20.48,2.045,up)
  }
  for(const s of sides){
   const b=s*9.89
   base.beam(stone,at(i,b,.164),at(i+1,b,.164),.52,.741,up)
   if(i%2===1)for(const k of [1,2])trim.beam(0xc3bba7,at(i,s*k*3.167,.044),at(i+1,s*k*3.167,.044),.142,.038,up)
   trim.beam(0x948b75,at(i,b,.912),at(i+1,b,.912),.113,.136,up)
   const a=at(i,b,.747)
   trim.box(cream,...a,.16,.663,.182)
   if(elevated){
    const q=s*8.71
    plain.beam(0x853e31,at(i,q,-1.28),at(i+1,q,-1.28),.695,.866,up)
    if(high){
     plain.beam(rust,at(i,q,-bottom),at(i+1,q,-bottom),.729,.56,up)
     plain.beam(0x873b2d,at(i,q,-bottom),at(i,q,-1.17),.48,.479)
     const mid=at(i,q,-1.22).map((v,j)=>(v+at(i+1,q,-1.22)[j])*.5)
     for(const k of [i,i+1])plain.beam(0x994535,at(k,q,-bottom),mid,.393,.392,up)
    }else base.beam(0x6d6155,at(i,q,-1.903),at(i+1,q,-1.903),1.22,1.182,up)
   }
   if(i%6===(s===1?0:3)){
    const q=at(i,b,3.493),r=at(i,b-s*2.3,7.76)
    trim.cyl(0x787467,...q,.128,7,6)
    trim.beam(rail,at(i,b,6.927),r,.146,.12)
    trim.box(0xb8b097,...r,.846,.381,.462)
   }
   if(rnd()<.21){
    const lane=s*(1.56+Math.floor(rnd()*3)*3.167)
    const body=sample([0x782a1e,0x4d5d50,0xb5a084,0x535a65,0xf1e3c5])
    const yaw=Math.atan2(spine[i].r.z,-spine[i].r.x)
    trim.box(body,...at(i,lane,.73),1.931,.764,5.17,0,yaw)
    trim.box(glass,...at(i,lane,1.267),1.65,.559,2.747,0,yaw)
    trim.box(cream,...at(i,lane,1.59),1.673,.128,2.711,0,yaw)
   }
  }
  if(i%4===0&&elevated){
   base.beam(0xb6a993,at(i,-10,-bottom-.553),at(i,10,-bottom-.553),2.37,1.57,up)
   for(const s of sides){
    const start=at(i,s*7.18,-bottom),h=ground(start[0],start[2])-1.227
    if(start[1]<h+.05)continue
    const q=[start[0],h,start[2]]
    base.beam(0xbfb8a8,start,q,2.31,2.38)
    vista.beam(0x847c73,at(i,s*7.18,-1.22),q,2.68,2.67)
    base.box(0x7b7167,...q,4.51,5.447,4.648)
   }
  }
 }
}
doyle()

const expo=zone()
function rotunda(){
 // Eight massive pairs of shafts and the raised entablature of the rebuilt
 // 1915 rotunda. The spring of the dome is visible over Doyle Drive.
 const {base,wall,plain,roof,trim,vista}=expo
 const {x,z}=palaceSite
 const floor=3.357,ochre=0xdaaf82,sand=0xe1c091,red=0xc38b64,brass=0xab7856
 const spin=(r,h,a)=>[x+r*sin(a),floor+h,z+r*cos(a)]
 const pillar=(x,z,y,h,r)=>{
  plain.cyl(red,x,y+h/2,z,r,h,10)
  for(const [q,w,d,c] of [[.033,1.32,.06,ochre],[.922,1.22,.071,brass],[.972,1.47,.054,sand]]){
   plain.cyl(c,x,y+q*h,z,w*r,h*d,10)
  }
 }
 for(let i=0;i<8;i++){
  const a=i*PI/4
  const p=spin(21.17,0,a)
  base.box(ochre,p[0],floor+10.42,p[2],7.067,23.41,6.24,0,a)
  base.box(brass,p[0],floor+2.354,p[2],9.43,5.93,10.51,0,a)
  for(const s of sides){
   const [u,y,v]=spin(24.02,4.87,a+s*.0816)
   pillar(u,v,y,22.11,1.356)
   trim.box(sand,u,y+22.46,v,4.042,1.104,4.26,0,a)
  }
  const [u,v,w]=spin(21.72,30.4,a)
  base.box(ochre,u,v,w,9.24,10.54,7.2,0,a)
  const ang=a+PI/8,b=spin(19.93,0,ang)
  expo.at(...b,PI/2+ang,()=>{
   const r=6.078
   for(let i=0;i<12;i++){
    const a0=i*PI/12,a1=(i+1)*PI/12
    const x0=r*cos(a0),x1=r*cos(a1),y0=18.15+r*sin(a0),y1=18.15+r*sin(a1)
    for(const s of sides)base.face(ochre,[[x1,y1,s*2.59],[x0,y0,s*2.59],[x0,28,s*2.59],[x1,28,s*2.59]],s<0)
    plain.face(red,[[x0,y0,-2.59],[x1,y1,-2.59],[x1,y1,2.59],[x0,y0,2.59]])
    plain.beam(sand,[x0,y0,2.751],[x1,y1,2.751],.46,.471)
   }
   for(const [h,l,w,d,c] of [[27,1.293,17.77,8.98,sand],[32.44,9.71,17.93,5.716,ochre],
    [37.525,.724,18.75,6.47,brass],[38.144,.704,19.58,7.782,sand],
    [28.32,.784,19.39,7.785,brass]])base.box(c,0,h,0,w,l,d)
   for(const s of sides){
    plain.box(brass,s*6.12,32.74,3.18,.724,7.5,.521)
    plain.box(sand,s*6.12,36.559,3.68,1.657,.752,.847)
   }
   for(let j=-3;j<=3;j++)trim.box(rgb(sand,.838+.201*rnd()),j*1.273,33,3.04,.958,4.38+rnd(),.624)
  })
  vista.box(ochre,p[0],floor+15.444,p[2],8.83,31.05,8.733,0,a)
 }
 plain.cyl(brass,x,floor+38.98,z,21.29,1.57,40)
 base.cyl(sand,x,floor+39.854,z,20.762,1.163,40)
 const thick=new T.SphereGeometry(1,48,14,0,tau,0,PI/2)
 const q=new T.Quaternion()
 base.add(thick,rgb(sand,1.134),V(x,floor+40.076,z),V(20.385,9.302,20.385),q)
 vista.cyl(ochre,x,floor+33.3,z,23.04,13,12)
 vista.add(thick,sand,V(x,floor+40.076,z),V(20.385,9.302,20.385),q)
 // Curved exhibition hall, stepped colonnades and end pavilions.
 const pos=(r,a,h)=>[x+r*sin(a),floor+h,z-98+r*cos(a)]
 for(let i=-14;i<14;i++){
  const a=(i+.5)*.069,o=pos(158,a,0)
  base.box(0xa67f61,o[0],floor+4.39,o[2],12.78,16.84,33.6,0,a)
  roof.box(0x8d8171,o[0],floor+13.133,o[2],12.83,1.304,35.4,0,a)
  wall.box(0xd5ad83,o[0],floor+13.07,o[2],11.88,3.29,12.3,0,a)
  vista.box(0xad8963,o[0],floor+5.55,o[2],12.766,15.51,32.8,0,a)
  // A continuous strip of clerestory glazing around the exhibition hall.
  expo.at(...o,PI/2+a,()=>{
   plain.box(0x67584b,0,10.81,-16.93,11.63,2.369,.415)
   plain.box(ochre,0,9.517,-17.04,11.8,.469,.445)
   for(let j=-2;j<=2;j++)trim.box(0xab8c65,j*2.308,10.81,-17.173,.253,2.477,.351)
   if(i!==-14&&i!==13)return
   const s=i===13?1:-1
   for(const [h,w,d,c] of [[.547,1.34,34,brass],[10.98,.553,34.3,ochre],[12.326,.802,35.08,sand]]){
    base.box(c,6.55*s,h,0,.984,w,d)
   }
   for(let j=-3;j<=3;j++){
    const r=Math.abs(j),u=j*4.42
    base.box(0xd9b086,6.49*s,5.886,u+1.994,.93,10.84,.865)
    plain.box(r<2?0x5e5547:0x786454,6.51*s,r<2?5:6.643,u,.414,r<2?8.563:5.14,3.37)
    trim.box(sand,6.917*s,9.612,u,.704,.605,3.84)
    for(const v of sides)trim.box(brass,6.82*s,6.8,u+v*.651,.127,4.837,.11)
   }
  })
  if(abs(a)<.232)continue
  for(const r of [109,117]){
   const [u,y,v]=pos(r,a,0)
   pillar(u,v,y,11.84,.747)
   plain.beam(sand,pos(r,a-.035,12.54),pos(r,a+.035,12.54),1.485,1.891,up)
  }
  if(abs(i)%5===3||abs(a)>.89){
   const [u,y,v]=pos(113,a,0)
   base.box(ochre,u,y+5.73,v,6.314,17.045,11.25,0,a)
   plain.box(sand,u,y+14.602,v,7.81,1.71,12.43,0,a)
  }
 }
}
rotunda()

// Concrete pans and paths turn with the building line. Lay corner vertices
// on the decoded elevation mesh so the apron follows the yard into a slope.
const pool=new Stock('lagoon',26)
function dress(){
 const randCar=rand(1950),cars=[0x425052,0xb59163,0x758178,0xdacba9,0x675650,0x304253,0x566941,0x814536]
 const hard=(a,b,c,d,col=0xb0a491,h=.173)=>{
  const surface=([x,z])=>[x,ground(x,z)+h,z]
  pavement.face(col,[a,d,c].map(surface))
  pavement.face(col,[c,b,a].map(surface))
 }
 const parked=(zone,x,z,y,a)=>{
  const w=1.864,r=randCar,mat=sample(cars)
  const van=r()<.19
  const v=zone.trim
  v.box(iron,x,y+.287,z,w-.277,.421,4.023,0,a)
  v.box(mat,x,y+.68,z,w,.73,4.986,0,a)
  v.box(van?0x6c6953:glass,x+.11*sin(a),y+1.322,z+.11*cos(a),w-.224,van?1.42:.614,van?4.349:2.996,0,a)
  v.box(van?stone:r()<.42?mat:cream,x+.11*sin(a),y+(van?2.04:1.621),z+.11*cos(a),w-.213,.114,van?4.482:2.951,0,a)
 }
 for(const [id,p] of plots.entries()){
  if(p.type==='ward')continue
  const end=p.type==='hangar'?36:p.type==='keeper'?15:p.type==='lifeboat'?6:8.18
  const half=p.w*.5
  const at=(u,v)=>onPlot(p,u,v)
  const lo=p.d*.5-3,hi=p.d*.5+end,n=Math.ceil(p.w/9)
  for(let k=0;k<n;k++){
   const u=p.w*k/n-half-1,U=p.w*(k+1)/n-half+1
   for(let l=0;l<4;l++){
    const v=lo+(hi-lo)*l/4,V=lo+(hi-lo)*(l+1)/4
    hard(at(u,v),at(U,v),at(U,V),at(u,V),l?0x938a7f:0x897a68,.23)
   }
  }
  if(p.type==='lifeboat'||p.type==='keeper'||id>85||p.w<26)continue
  for(let k=0;k<n;k++){
   if(randCar()>.67)continue
   const [x,z]=at(p.w*(k+.46)/n-half,hi-3.51)
   if(abs(ground(x,z)-survey[id].y)>.83)continue
   parked(id<15?station:id<65?field:post,x,z,ground(x,z)+.264,p.a-PI/2)
  }
 }
 const keep=plots[7]
 for(const [u,v,U,V,w] of [[-63,24,61,24,2.68],[1.916,13,1.916,24,2.516],[31,8,31,24,2.14],[61,24,65,-19,3.88]]){
  const n=Math.ceil(hypot(U-u,V-v)/5)
  const point=(i,s)=>onPlot(keep,u+(U-u)*i/n+(V===v?0:s*w*.5),v+(V-v)*i/n+(V===v?s*w*.5:0))
  for(let j=0;j<n;j++){
   const t=V>v?-1:1
   hard(point(j,-t),point(j+1,-t),point(j+1,t),point(j,t),0xc9b593,.412)
  }
 }
 // Rollers and skid rails run down from the open doors to water level.
 for(const j of [9,10]){
  const p=plots[j]
  const pts=[0,7.42,27.6,56,88,115]
  const pos=(i,w=0)=>{
   const [x,z]=onPlot(p,w,p.d/2+pts[i])
   return [x,[3.527,3.55,3.411,3.396,1.81,-1.6][i],z]
  }
  for(let i=0;i<pts.length-1;i++){
   station.base.beam(0x9d9280,pos(i),pos(i+1),10.28,.742,up)
   for(const s of sides){
    const rail=i=>{let a=pos(i,2.86*s);a[1]+=.442;return a}
    station.plain.beam(0x645750,rail(i),rail(i+1),.344,.255,up)
   }
  }
 }
 // Palms flanking the station and the old signal yard.
 for(const [u,v,t] of [[16,11,11.5],[20,11,14.8],[24,10,10.3],[-17,11,12.8],[-23,9,11.47]]){
  const [x,z]=onPlot(keep,u,v),y=ground(x,z)
  station.plain.cyl(0x675541,x,y+t*.5,z,.348,t,8)
  for(let j=0;j<18;j++){
   const a=j*2.4,l=2.43+1.239*rnd(),lift=j/18
   const at=(r,h,w=0)=>[x+sin(a)*r+l*w*cos(a),y+t+h,z+cos(a)*r-l*w*sin(a)]
   const c=rgb(j>5?0x43613a:0x756645,.67+rnd()*.56)
   const center=at(l*.57,1.23*lift+.36),q=at(l,3.53*lift-1.94),o=at(0,0)
   for(const s of sides){
    const p=at(l*.56,1.13*lift+.24,s*.17)
    for(const flip of [false,true]){
     station.plain.face(c,[o,center,p],flip)
     station.plain.face(c,[center,q,p],flip)
    }
   }
  }
 }
 for(let j=0;j<14;j++){
  const x=1585+j*23.65,z=-627-j*5.1,y=ground(x,z)
  station.trim.cyl(oak,x,y+4.64,z,.153,9.426,6)
  station.trim.box(iron,x,y+8.7,z,.219,.201,2.399)
  if(j){
   const vx=x-23.65,vz=z+5.1
   const link=[(x+vx)/2,(ground(vx,vz)+y)*.5+8.198,(z+vz)/2]
   for(const [u,v] of [[vx,vz],[x,z]])station.trim.beam(iron,link,[u,ground(u,v)+8.764,v],.064,.064)
  }
 }
 // Ring walk and screening pool in front of the curved exhibition hall.
 const {x,z}=palaceSite
 const poolZ=z-80,water=3.065
 const walk=(i,r,y)=>{
  const a=i*tau/72,f=.884+.057*sin(a*5)+.038*cos(a*3)
  return [x+(117*f+r)*sin(a),y,poolZ+(49*f+r)*cos(a)]
 }
 for(let i=0;i<72;i++){
  const xy=(j,s)=>{const [u,h,v]=walk(j,0,water);return [x+(u-x)*s,h,poolZ+(v-poolZ)*s]}
  const depth=(u,j)=>1.1-u**3*(.61+.119*sin(j*1.547)+.062*sin(j*.967))
  const dc=0x516052
  pool.face(dc,[[x,water,poolZ],xy(i,.661),xy(i+1,.661)],false,[1.11,depth(.661,i),depth(.661,i+1)])
  for(const [j,k] of [[.661,.83],[.83,.95],[.95,1]]){
   pool.face(dc,[xy(i,j),xy(i,k),xy(i+1,k),xy(i+1,j)],false,[depth(j,i),depth(k,i),depth(k,i+1),depth(j,i+1)])
  }
  for(const [j,k,c,y] of [[0,2,0xa38a69,water+.23],[2,6,0xb7ad97,water+.265],[6,19,0x807f51,water+.17]]){
   const outer=j===6?water-.71:y
   expo.base.face(c,[walk(i,j,y),walk(i,k,outer),walk(i+1,k,outer),walk(i+1,j,y)])
  }
 }
 expo.base.cyl(0xc1ac8f,x,2.31,z,31.24,2.046,48)
 expo.base.cyl(0xd5c0a3,x,3.394,z,28,.264,48)
}
dress()
g.part('Lagoon',pool)
for(const [key,kit] of Object.entries({Field:field,Main:post,Marine:station,Doyle:drive,Palace:expo}))kit.save(key)
g.part('Taxiways',pavement)
g.part('Strip',earth)
mkdirSync('work/v2/post66',{recursive:true})
writeFileSync('work/v2/post66/survey.json',JSON.stringify(survey))
await g.save('presidio',{quantizeColor:8})
