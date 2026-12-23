import {Stock,sides,up,right,aft,pi,turn,slide,rgb} from './lib/fabrication.mjs'
// Two gravity davits carry each boat from welded rails. The keel,
// tarpaulin and painter lines share a common set of longitudinal stations.
const cream=0xeee5d0,tar=0x222329,feed=0x4d473b,rust=0x8b4530,orange=0xe35821,cloth=0xb1a68a
const grey=0x868271,teak=0x86603e,beige=0xc6c0a3
export function boats({main,works,small,fine,lines}){
 const hull=new Stock('enamel',2.168),cover=new Stock('canvas',1.35)
 for(const side of sides){
  const x=side*13.06,y=20.614,z=78.18
  const spacing=4.16
  const pile=15
  function pt(i,f,w,add=0){
   const q=i/pile,l=Math.abs(q)
   const end=1-l*l
   const beam=.103+1.537*Math.pow(Math.max(0,end),.794)
   const h=.47*l*l+.31*l**5
   const sheer=1.571+(q<0?.38:.22)*l**3
   return [x+w*beam,y+h+f*(sheer-h)+add,z+q*4.97]
  }
  const radii=[.042,.232,.43,.591,.711,.815,.899,.95,.981,1.008,1.014,1.027,1.018]
  for(let i=-pile;i<pile;i++){
   for(const s of sides){
    for(let j=0;j<12;j++){
     const a=j/12,b=(j+1)/12
     const r=s*radii[j],t=s*radii[j+1]
     const tint=j===11?tar:j>=8?orange:j===0?feed:cream
     hull.face(rgb(tint,.89+.09*(j%2)),[pt(i,a,r),pt(i,b,t),pt(i+1,b,t),pt(i+1,a,r)],s===-1,[.73,1,1,.78])
     if(j>=3&&j<11)small.rod(j>=8?0xa53915:0xc3bda8,pt(i,b,t),pt(i+1,b,t),.018)
    }
    const corner=pt(i,1,s)
    hull.rod(teak,corner,pt(i+1,1,s),.057)
    const ridge=(m,h)=>{
     const rise=.156+.43*(1-h*h)*(1-.51*Math.abs(m/pile))
     return pt(m,1,h*s,rise+.018*Math.sin(i*2.47+h*6.31))
    }
    for(let j=0;j<5;j++){
     const a=j/5,b=(j+1)/5
     cover.face(rgb(cloth,1-.031*Math.sin(i*1.475)),[ridge(i,a),ridge(i,b),ridge(i+1,b),ridge(i+1,a)],s===1,[1,.861,.873,.961])
    }
    cover.face(beige,[pt(i,1,s*1.031,-.17),ridge(i,1),ridge(i+1,1),pt(i+1,1,s*1.031,-.17)],s<0)
    if(!(i%3)){
     const points=[]
     for(let j=0;j<6;j++)points.push(slide(ridge(i,j/5),up,.031))
     fine.pipe(0x554b39,points,.017,5)
     fine.rod(0x594532,points[5],pt(i,.718,s*1.051),.02)
    }
    if(i%3===0&&i+3<=pile){
     const a=pt(i,.861,s*1.038),b=pt(i+3,.861,s*1.038),c=pt(i+1.5,.609,s*1.031)
     fine.pipe(0xded4b5,[a,c,b],.022,6,9)
    }
   }
   hull.face(feed,[pt(i,0,-.042),pt(i,0,.042),pt(i+1,0,.042),pt(i+1,0,-.042)])
   hull.beam(tar,pt(i,0,0),pt(i+1,0,0),.091,.097,right)
  }
  for(const s of sides){
   const j=pile*s
   hull.rod(cream,pt(j,0,0),pt(j,1,0),.131,.133)
   cover.face(cloth,[pt(j,.906,-1),pt(j,.906,1),pt(j,1,0,.415)],s<0)
  }
  // Welder's profile of the traveling frame, inboard rail, rotating arms,
  // tackle, falls and the pair of support cradles.
  for(const sign of sides){
   const at=(a,b,d=0)=>[x+a*side,y+b,z+sign*spacing+d*sign]
   works.box(feed,...at(-.586,-1.526),3.363,.213,.815)
   works.beam(cream,at(-2.24,-1.498),at(-1.502,4.03),.26,.298,aft,.061)
   works.beam(cream,at(-2.837,-1.498),at(-1.61,2.221),.211,.242,aft,.043)
   works.beam(cream,at(-2.807,-1.441),at(-.857,.148),.242,.227,aft,.053)
   works.beam(cream,at(-.73,-1.53),at(.47,.39),.18,.246,aft)
   const rim=[[-2.02,.4],[-1.21,2.854],[-.983,3.546],[-.317,3.913],[.18,4.153],[.101,4.556],[-.761,4.482],[-1.486,4.256],[-1.8,3.867],[-2.403,.63]]
   for(let i=0;i<rim.length;i++){
    const edge=rim[i],end=rim[(i+1)%rim.length]
    works.beam(cream,at(...edge),at(...end),.083,.38,aft)
   }
   for(const d of sides){
    const pts=rim.map(p=>at(p[0],p[1],.137*d))
    works.face(d>0?cream:beige,pts,d*sign*side<0)
   }
   for(const [a,b,r] of [[-1.917,.581,.29],[-1.411,3.904,.246],[.103,4.334,.19]]){
    works.axle(0x544d42,at(a,b),aft,r,.493,12)
    small.axle(0xc5bba6,at(a,b),aft,r*.767,.536,12)
    small.axle(feed,at(a,b),aft,r*.322,.573,10)
   }
   for(const dir of sides){
    fine.tube(tar,at(.105+dir*.156,4.288),at(.105+dir*.126,2.431),.034,6)
    fine.tube(tar,at(-1.421,4.284,dir*.052),at(.11,4.513,dir*.079),.024,6)
    fine.tube(tar,at(-1.385,4.224,dir*.062),at(-2.524,-.91,dir*.082),.024,6)
   }
   small.axle(feed,at(.106,2.394),aft,.184,.252,12)
   small.axle(brass(),at(.106,2.394),aft,.068,.287,8)
   works.tube(feed,at(.106,2.368),at(0,1.631),.058,7)
   fine.ring(cream,at(-2.332,.148,.228),aft,.272,.036,17)
   works.box(0xbbaf91,...at(-2.476,-1.123),.817,.627,1.263)
   works.axle(rust,at(-2.424,-.571),aft,.363,.869,12)
   small.axle(tar,at(-2.424,-.57),aft,.274,.966,12)
  }
 }
 return [{mesh:hull,name:'Lifeboats'},{mesh:cover,name:'Covers'}]
}
function brass(){return 0x997544}
