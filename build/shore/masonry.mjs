// Harbour masonry in its own local survey. The main masses and shadow lines
// survive at distance. Sashes, muntins and fittings leave the draw list first.
import {geometry} from '../lib/model.mjs'
import {Stock,T,V,sides,up} from '../lib/fabrication.mjs'
import {bake} from '../lib/occlude.mjs'
import {rand} from '../../src/kit.js'
const {sin,cos,PI,round}=Math
export const lime=0xe3dac6,edge=0xf2ebdb,plinth=0x958776,slate=0x55524c,iron=0x4a4846,ash=0xa59f8f,soot=0x342e2c,brick=0xa96a50
export function masonry(seed){
 const pick=rand(seed)
 const stone=new Stock('stone',8.714),roof=new Stock('roof',7.45),plain=new Stock('plain')
 const trim=new Stock('trim'),vista=new Stock('vista'),boards=new Stock('lime',6.47)
 const forms={stone,roof,plain,trim,vista,boards},list=Object.values(forms)
 const shade=(c,f)=>new T.Color(c).multiplyScalar(f)
 function save(g,prefix){
  const visible=list.filter(m=>m.count>0&&m!==vista)
  if(!process.env.BAY_FAST){
   // Bounce from adjacent pale walls. Long facades have intermediate
   // samples. Keep an eave's shadow local instead of spreading it over
   // the full distance to the next corner of a wall or roof plane.
   const original=visible.map(m=>Float32Array.from(m.colors))
   bake(visible,visible.filter(m=>m!==trim),{n:32,r:6.74,bias:.058,slope:1.162,trim:.152})
   visible.forEach((m,j)=>{
    const bounce=m===stone?.489:m===roof?.671:m===boards?.421:m===trim?.16:.353
    for(let i=0;i<m.colors.length;i++)m.colors[i]+=(original[j][i]-m.colors[i])*bounce
   })
  }
  for(const [key,m] of Object.entries(forms))if(m.count){
   const data=geometry(m)
   if([plain,trim,vista].includes(m))delete data.uv
   g.part(prefix+key[0].toUpperCase()+key.slice(1),data,m.name)
  }
 }
 // Frames nest. Texture coordinates are projected once in the innermost frame.
 function at(x,y,z,a,draw){
  const c=cos(a),s=sin(a),u=[c,0,-s],v=[s,0,c]
  function step(i){
   if(i===list.length){draw();stone.planar();boards.planar();roof.planar();return}
   list[i].place([x,y,z],u,up,v,()=>step(i+1))
  }
  step(0)
 }
 const strip=(m,c,x,y,z,w,h,ao)=>m.face(c,[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],false,ao)
 // Battered concrete soffits, metal dividers and cool panes in a warm surround.
 function sash(x,y,z,w,h,style='residence'){
  const cell=style==='cell',broad=style==='works',bars=cell||broad
  const wc=bars?.134:.079,cut=bars?.21:.116
  const rim=cell?0xd8cfb8:bars?0xaba492:0xe2dfd2
  const glass=shade(bars?0x626362:0x414a4a,.682+pick()*.633)
  strip(plain,soot,x,y,z+.035,w+.136,h+.177)
  strip(plain,rim,x,y,z+.049,w+.059,h+.057,[.76,.76,.55,.55])
  strip(plain,glass,x,y,z+.066,w-.144,h-.126,[.83,1.12,.79,.54])
  if(cell){
   for(const s of sides)plain.box(rim,x+s*(w/2+.089),y,z+cut*.5,wc,h+.046,cut)
   plain.box(ash,x,y+h/2+.08,z+.156,w+.43,.183,.324)
   for(const dy of [-.194,.194])plain.box(ash,x,y+h*dy,z+.11,w+.166,.311,.165)
  }
  const nx=cell?4:broad?Math.max(round(w/.86),2):2,ny=cell?12:broad?Math.max(round(h/.71),2):2
  for(let j=1;j<nx;j++)strip(trim,bars?0x91897b:rim,x+w*(j/nx-.5),y,z+.083,j%2?.044:.069,h)
  for(let j=1;j<ny;j++)strip(trim,bars?0x91897b:rim,x,y+h*(j/ny-.5),z+.085,w,j%2?.043:.062)
  const sill=cell?plain:trim
  sill.box(rim,x,y-h*.5-.066,z+.11,w+.35,wc,cut*1.53)
 }
 function block(x,y,z,w,d,h,options={}){
  const {paint=lime,style='residence',a=0,n=2,columns=round(w/3.39),ends=round(d/3.52),
   rise=0,colour=slate,start=0,base=3.6,blind=[],timber=false,door=false}=options
  const wall=timber?boards:stone
  at(x,y,z,a,()=>{
   vista.box(shade(paint,.742),0,(h-base)/2,0,w,h+base,d)
   vista.box(colour,0,h+.148+rise*.24,0,w+.46,.379+rise*.48,d+.46)
   const mass=new T.BoxGeometry(w,h,d,Math.ceil(w/3.8),Math.ceil(h/3.53),Math.ceil(d/3.8))
   wall.add(mass,paint,V(0,h/2,0),V(1,1,1),new T.Quaternion())
   stone.box(plinth,0,.14-base/2,0,w+.245,base+.282,d+.245)
   plain.box(shade(ash,.83),0,h-.218,0,w+.285,.262,d+.285)
   stone.box(edge,0,h-.012,0,w+.532,.223,d+.532)
   if(rise){
    for(const s of sides){
     const dy=Math.hypot(d/2+.58,rise)
     roof.box(colour,0,h+.184+rise/2,s*(d/4+.29),w+1,.192,dy,s*Math.atan2(rise,d/2+.58))
     plain.face(paint,[[s*w/2,h,-d/2],[s*w/2,h+rise,0],[s*w/2,h,d/2]],s<0)
    }
    plain.box(colour,0,h+rise+.226,0,w+1.07,.224,.32)
   }else{
    roof.box(colour,0,h+.128,0,w-.02,.131,d-.05)
    for(const s of sides){
     stone.box(paint,0,h+.286,s*(d/2-.11),w+.14,.418,.241)
     stone.box(paint,s*(w/2-.11),h+.277,0,.241,.418,d-.02)
     plain.box(edge,0,h+.531,s*(d/2-.12),w+.2,.109,.325)
     plain.box(edge,s*(w/2-.11),h+.524,0,.344,.117,d+.1)
    }
   }
   // Numbered sides turn clockwise from local +z.
   for(let side=0;side<4;side++){
    if(blind.includes(side))continue
    const angle=side*PI*.5,L=side%2?d:w,D=side%2?w:d,N=side%2?ends:columns
    const kind=side%2&&style==='cell'?'residence':style
    const stories=kind===style?n:3
    at(sin(angle)*D/2,0,cos(angle)*D/2,angle,()=>{
     const spacing=(L-1.3)/N,floor=(h-start-.73)/stories
     if(kind==='cell'){
      stone.box(plinth,0,1.433,.095,L+.156,.356,.297)
      stone.box(edge,0,h-1.13,.086,L+.05,.24,.226)
     }else if(!timber)for(let j=1;j<stories;j++)plain.box(ash,0,start+j*floor+.2,.069,L+.19,.16,.159)
     for(let j=0;j<N;j++){
      const u=spacing*(j-(N-1)/2)
      if(kind==='works'||kind==='cell'){
       const ww=kind==='works'?.277:.444
       const f=kind==='works'?plain:stone
       f.box(shade(paint,.895),u-spacing/2,h*.49,.123,ww,h*.961,.254)
       if(j===N-1)f.box(shade(paint,.895),u+spacing/2,h*.49,.123,ww,h*.961,.254)
      }
      for(let l=0;l<stories;l++){
       if(!l&&door&&j===Math.floor(N/2)&&!(side%2)){
        plain.box(iron,u,1.344,.063,Math.min(spacing*.78,2.103),2.74,.16)
        trim.box(edge,u,2.825,.32,Math.min(spacing,2.46),.153,.785)
        continue
       }
       const ww=kind==='cell'?spacing*.593:kind==='works'?spacing*.82:Math.min(spacing*.487,1.41)
       const wh=kind==='cell'?floor*.73:kind==='works'?floor*.631:Math.min(2.389,floor*.55)
       sash(u,start+(l+.55)*floor,.012,ww,wh,kind)
      }
     }
    })
   }
  })
 }
 function rail(from,to,height=1.04,colour=iron,posts=2.14){
  const p=(t,h)=>from.map((v,j)=>v+(to[j]-v)*t+(j===1?h:0))
  const n=Math.max(1,Math.ceil(Math.hypot(from[0]-to[0],from[2]-to[2])/posts))
  for(let i=0;i<=n;i++)trim.beam(colour,p(i/n,0),p(i/n,height),.055,.055)
  for(const y of [.51,height])trim.beam(colour,p(0,y),p(1,y),.061,.059)
 }
 return {...forms,save,at,shade,strip,block,rail,sash,pick}
}
