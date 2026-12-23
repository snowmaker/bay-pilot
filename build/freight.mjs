// Pacific Lark loading plan. Single and twin-twenty cells share corner
// positions above individual hatch covers. Each bay has a matching simple
// appearance mesh for the sea reflection and distant cameras.
import {readFileSync} from 'node:fs'
import {Stock,sides,up,right,aft,rgb} from './lib/fabrication.mjs'
import {gltf} from './lib/model.mjs'
import {bake} from './lib/occlude.mjs'
import {rand} from '../src/kit.js'
const rng=rand(46103),ship=gltf()
const colors=JSON.parse(readFileSync('work/v2/box-colors.json'))
const tiers=[
 [1,2,2,2,2,2,2,1,1],
 [2,2,3,3,3,3,3,2,2],
 [2,3,3,4,4,4,3,3,2],
 [3,3,3,3,3,3,3,3,2],
 [2,2,3,3,3,2,2,2,2],
 [2,3,3,3,3,3,3,3,2],
 [2,2,3,3,3,3,4,3,3],
 [2,2,2,2,3,3,3,3,2],
 [2,2,2,2,2,2,2,2,1],
 [1,2,2,2,2,2,1,1,1]
]
const width=2.438,step=2.592,high=2.526,base=11.525
const W=2304,H=2304,trim=0x40444a,cast=0x242529,bronze=0x7b694f,steel=0xb6ab8f,boots=0x2b2e31
const sectors=['Fore','Mid','Aft'].map(name=>({name,
 flat:new Stock('freight'),body:new Stock('freight'),fast:new Stock('enamel'),ids:new Stock('serials'),guides:new Stock('enamel')}))
const occluder=new Stock(),deck=new Stock('enamel')
const cells=[]
const stains=[0,0,1,2,2,3,3,4,4,4,5,5,6,6,6,7,8,8,9,10,10,11]
const field=[[0,768],[768,384],[1152,768],[1920,192],[2112,192]]
// All faces see top-left first when looking in from the outside.
function fold(sec,row,kind,shade,point,ribs,relief,exposed,ao){
 const [x,w]=field[kind]
 const u=(t,h)=>[(x+3+t*(w-6))/W,(192*row+3+h*186)/H]
 function emit(form,l,r,v,w,a,b,f){
  const st=[u(l,v),u(l,w),u(r,w),u(r,v)]
  const pos=[point(l,v,a),point(l,w,a),point(r,w,b),point(r,v,b)]
  const tone=[ao(l,v),ao(l,w),ao(r,w),ao(r,v)]
  form.face(rgb(shade,f),pos,false,tone,st)
 }
 const simple=form=>emit(form,0,1,0,1,-relief*.49,-relief*.49,1)
 simple(sec.flat)
 if(!exposed||!ribs){simple(sec.body);return}
 const insetX=kind===2?.026:9/w,insetY=kind===2?.07:.053
 emit(sec.body,0,insetX,0,1,0,0,1)
 emit(sec.body,1-insetX,1,0,1,0,0,1)
 for(const k of [0,1-insetY])emit(sec.body,insetX,1-insetX,k,k+insetY,0,0,1)
 const pitch=(1-insetX*2)/ribs
 for(let i=0;i<ribs;i++){
  const p=insetX+i*pitch
  const a=p+pitch*.128,b=p+pitch*.257,c=p+pitch*.77,d=p+pitch*.91
  const l=pitch+p
  emit(sec.body,p,a,insetY,1-insetY,0,-relief,.902)
  emit(sec.body,a,c,insetY,1-insetY,-relief,-relief,.918)
  emit(sec.body,c,d,insetY,1-insetY,-relief,0,.99)
  emit(sec.body,d,l,insetY,1-insetY,0,0,1.01)
  // Close the pressed ends. These short sloping returns pick up the sun
  // on the ends of all the corrugations above the coaming.
  for(const edge of [0,1]){
   const g=edge?1-insetY:insetY
   sec.body.face(rgb(shade,.91),[point(p,g),point(a,g,-relief),point(c,g,-relief),point(d,g)],
    !!edge,undefined,[u(p,g),u(a,g),u(c,g),u(d,g)])
  }
 }
}
function unitBox(cell){
 const {i,j,t,x,y,z,size,row,end,number,sec,scale}=cell
 const long=size>7,w=width/2,h=high/2,l=size/2
 const paint=rgb(colors[row],scale),neutral=rgb(0xffffff,scale),running=sec.fast
 const dark=rgb(colors[row],scale*.61)
 const height=(r,k)=>tiers[r]?.[k]||0
 const above=height(i,j)-1>t
 const ao=(q,v)=>(1-.262*v**3)*(above?.91+.054*v:.99)
 let visibleEnd=false
 const top=(u,v,a=0)=>[x+width*(v-.5),y+h+a,z+size*(.5-u)]
 fold(sec,row,2,neutral,top,long?25:12,.034,!above,(u,v)=>.98-.056*Math.abs(v*2-1))
 for(const s of sides){
  const inside=height(i,j+s)>t
  const flank=(u,v,a=0)=>[x+s*(w+a),y+high*(.5-v),z+size*s*(.5-u)]
  const wall=(u,v,a=0)=>[x+width*s*(u-.5),y+high*(.5-v),z+s*(l+a)]
  const door=end===s
  const open=height(i+s,j)<=t||height(i,j+sides[0])<=t||height(i,j+sides[1])<=t
  fold(sec,row,long?0:1,neutral,flank,long?36:18,.042,!inside,ao)
  fold(sec,row,door?4:3,neutral,wall,door?0:9,.036,open,ao)
  if(!inside||open){
   running.box(paint,x+s*(w-.034),y+h-.036,z,.069,.079,size-.04)
   running.box(dark,x+s*(w-.03),y-h+.068,z,.071,.129,size-.04)
  }
  if(open){
   running.box(dark,x,y-h+.068,z+s*(l-.034),width-.062,.142,.08)
   running.box(paint,x,y+h-.041,z+s*(l-.032),width-.087,.087,.075)
  }
  for(const b of sides){
   const px=x+b*(w-.06),pz=z+s*(l-.063)
   if(open||!above||j===0||j===8){
    running.box(paint,px,y,pz,.126,high-.068,.139)
    running.box(rgb(colors[row],scale*.94),px,y+h-.057,pz,.172,.134,.198)
    running.box(trim,px,y+h+.013,pz,.058,.013,.112)
    if(!open)continue
    running.box(boots,px,y+h-.046,pz+s*.099,.064,.063,.018)
    running.box(bronze,px,y-h-.024,pz,.117,.065,.122)
   }
  }
  if(!door)continue
  const rack=sec.ids,col=number%8,tag=(number>>3)%40
  // Unique enamel serial plate on the opening door.
  const a=.548,b=.924,p=.141,q=.236
  const uv=(u,v)=>[(col+u)/8,(tag+v)/40]
  rack.face(0xfff9e9,[wall(a,p,.013),wall(a,q,.013),wall(b,q,.013),wall(b,p,.013)],false,undefined,[uv(.01,.02),uv(.01,.98),uv(.99,.98),uv(.99,.02)])
  if(!open)continue
  const hard=row===4||row===6?0x625f54:steel
  running.box(cast,x,y,z+s*(l-.009),.043,high-.196,.056)
  // Locking rods, pivot cams, retaining brackets and handles.
  for(let n=0;n<4;n++){
   const side=n>1?1:-1,px=x+[-.969,-.203,.203,.969][n],pz=z+s*(l+.035)
   running.rod(hard,[px,y-h+.06,pz],[px,y+h-.07,pz],.021,.052)
   if(open)for(const d of [-1,0,1])running.box(d===0?paint:dark,px,y+1.025*d,pz,.102,.087,.096)
   running.box(hard,px+side*(n===0||n===3?-.097:.109),y-.524,pz+s*.029,.27,.048,.051)
  }
  for(const dir of sides)for(const dy of [-.85,-.31,.31,.85]){
   const cx=x+dir*1.02
   running.box(dark,cx,y+dy,z+s*l,.206,.079,.066)
   running.box(hard,cx+dir*.067,y+dy,z+s*(l+.029),.043,.102,.054)
  }
  visibleEnd=true
 }
 occluder.box(boots,x,y,z,width-.106,high-.062,size-.079)
}
for(let i=0;i<10;i++){
 const sec=sectors[i<3?0:i<7?1:2],k=sec.guides
 const middle=-73.227+i*12.968
 const twin=i===1||i===5||i===8
 const pairColors=Array.from({length:9},()=>stains[Math.floor(rng()*stains.length)])
 for(let j=0;j<9;j++){
  const x=(j-4)*2.589,count=tiers[i][j]
  const split=twin||([3,6,7,9].includes(i)&&[1,5].includes(j))
  for(let t=0;t<count;t++)for(let q=0;q<(split?2:1);q++){
   const z=middle+(split?(q-.5)*6.137:0),y=base+high*.5+step*t
   const row=t>0&&rng()<.41?pairColors[j]:stains[Math.floor(rng()*stains.length)]
   const end=split?q*2-1:i===0?(j%3===0?-1:1):i===9?(j%4===2?-1:1):rng()>.357?1:-1
   cells.push({i,j,t,x,y,z,size:split?6.058:12.192,row,end,number:cells.length,sec,scale:(.89+.218*rng())*(t===0?.935:1.02)})
  }
 }
 const p=middle
 // Hatch coamings, deep beams, ventilated cell guides and hold-down rods.
 deck.box(0x49332c,0,11.01,p,24.83,.926,12.579)
 deck.box(0x3e3e35,0,11.375,p,25.04,.239,12.696)
 deck.box(0x7c5740,0,11.466,p,24.883,.11,12.731)
 occluder.box(0x222222,0,10.882,p,24.912,1.12,12.668)
 for(const side of sides){
  const x=side*12.162
  deck.box(0x483b31,side*12.421,11.387,p,.347,.201,12.793)
  for(const dir of sides){
   const z=p+dir*5.876,level=tiers[i][side>0?8:0],steps=Math.min(level,2)
   const tall=steps*step+.386
   k.beam(trim,[x,11.481,z],[x,11.481+tall,z],.287,.289,aft,.077)
   k.beam(trim,[x,11.481,z-dir*1.77],[x,11.481+tall*.743,z],.179,.158,right)
   k.box(0x99795c,x,11.611+tall,z,.319,.161,.353)
   k.box(0x595448,x,11.621,z,.441,.323,.413)
   for(let j=0;j<steps;j++){
    const x1=side*(11.818+.192*j)
    const z1=p+dir*(3.282-j*.978)
    const y1=base+(1+j)*step-.07
    k.rod(steel,[x1,11.547,z1],[x1,y1,z],.035,.059)
    k.rod(steel,[x1,11.547,z],[x1,y1,z1],.034,.059)
    k.tube(0x696358,[x1,11.826,z1+dir*.25],[x1,12.139,z1+dir*.56],.073,5)
   }
   for(let j=-4;j<=4;j++){
    const h=tiers[i][j+4]
    k.box(boots,j*2.589,11.59,p+dir*6.214,2.472,.114,.13)
    for(const b of sides){
     const x=j*2.589+b*1.163
     k.box(steel,x,11.616,p+dir*6.127,.102,.249,.103)
     if((dir===1&&i===9||dir===-1&&i===0||h>3)&&h>1)
      k.rod(0x9d8b6e,[x,11.586,p+dir*6.277],[j*2.589-b*.987,16.59,p+dir*6.19],.031,.051)
    }
   }
  }
  for(let j=0;j<4;j++){
   const z=p+(j-1.5)*3.04
   k.box(0x44443a,side*12.514,11.066,z,.168,.434,.284)
   k.cyl(0xb6974c,side*12.516,11.339,z,.075,.187,5)
  }
 }
}
console.log(cells.length,'containers loaded,',cells.filter(c=>c.size<7).length,'twenties')
for(const c of cells)unitBox(c)
// Calculate an occupancy field with simplified cells. This also bakes
// the narrow bands of shade between boxes onto the far-distance mesh.
const shade=sectors.flatMap(s=>[s.flat,s.body,s.fast,s.ids,s.guides])
bake([...shade,deck],[occluder],{n:24,r:3.65,slope:1.67,trim:.024})
for(const {name,flat,body,fast,ids,guides} of sectors){
 console.log(name,[flat,body,fast,ids,guides].map(o=>Math.round(o.indices.length/3000)+'k'))
 ship.part(name+'Light',flat)
 ship.part(name+'Cases',body)
 ship.part(name+'Locks',fast)
 ship.part(name+'Serial',ids)
 ship.part(name+'Guides',guides)
}
ship.part('Coaming',deck)
await ship.save('load')
