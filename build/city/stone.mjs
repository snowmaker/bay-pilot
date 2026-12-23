// Exteriors from one survey. The lower 4 m can sit in the slope. Only the
// roof, frontage and side walls need surfaces. The separate reflection mesh
// uses the same dimensions and never includes lamps, cornices or small roofs.
import {readFileSync} from 'node:fs'
import {Stock,T,rgb,sides} from '../lib/fabrication.mjs'
import {rand} from '../../src/kit.js'
import {chinatownAngle} from '../../src/city-spec.js'
const relief=readFileSync('build/assets/heights.bin')
export function ground(x,z){
 const a=(x+6208)/16,b=(z+17856)/16
 const i=Math.floor(a),j=Math.floor(b),k=i+j*901,fx=a-i,fz=b-j
 const value=q=>relief[q]*relief[q]/144-4
 return (1-fz)*((1-fx)*value(k)+fx*value(k+1))+fz*((1-fx)*value(k+901)+fx*value(k+902))
}
export const rnd=rand(19700405)
export const pick=a=>a[Math.floor(rnd()*a.length)]
export function layer(){return {w:new Stock('sash'),s:new Stock('masonry'),t:new Stock('iron'),v:new Stock('distant')}}
export function local(m,x,y,z,a=chinatownAngle){
 const c=Math.cos(a),s=Math.sin(a)
 const map=(u,l,d)=>[x+c*u+s*d,y+l,z+c*d-s*u]
 const box=(k,col,u,l,d,w,h,b,r=0)=>k.box(col,...map(u,l,d),w,h,b,0,a+r)
 const solid=(...args)=>box(m.s,...args),fine=(...args)=>box(m.t,...args)
 const vista=(col,u,l,d,w,h,b,r=0)=>box(m.v,rgb(col,.642),u,l,d,w,h,b,r)
 const rod=(col,p,q,r,d=2*r,segments=0)=>m.t.rod(col,map(...p),map(...q),r,d,segments)
 const frame=(col,p,q,r,d=2*r)=>m.s.rod(col,map(...p),map(...q),r,d)
 // Split elevations only on whole window bays. A quarter of one texel of
 // inset at each far corner protects the boundary between atlas regions.
 function face(col,tile,p,q,lo,hi,n,rows,ambience=.53,tilt=0){
  n=Math.max(1,n);rows=Math.max(1,rows)
  const u0=rnd()*(16-Math.min(16,n)),v0=rnd()*(16-Math.min(16,rows))
  const tint=rnd()*.138+.836
  const uv=(i,j)=>[(16*(tile%4)+i)/64,(16*Math.floor(tile/4)+j)/64]
  for(let i=0;i<n;i+=16)for(let j=0;j<rows;j+=16){
   const w=Math.min(n-i,16),h=Math.min(rows-j,16)
   const A=u=>p[0]+u*(q[0]-p[0]),B=u=>p[1]+u*(q[1]-p[1])
   const pt=(u,v)=>map(A(u/n)*(1-tilt*v/rows),lo+(hi-lo)*v/rows,B(u/n)*(1-tilt*v/rows))
   const top=(j+h)/rows,bottom=j/rows
   const f1=tint*(ambience+(1-ambience)*bottom),f2=tint*(ambience+(1-ambience)*top)
   const ua=Math.floor(u0)+.023,va=Math.floor(v0)+.023,ub=ua+w-.046,vb=va+h-.046
   m.w.face(col,[pt(i,j),pt(i+w,j),pt(i+w,j+h),pt(i,j+h)],false,[f1,f1,f2,f2],
    [uv(ua,vb),uv(ub,vb),uv(ub,va),uv(ua,va)])
  }
 }
 function roof(col,u,h,b,w,d,kit=m.s){
  kit.face(col,[map(u-w/2,h,b+d/2),map(u+w/2,h,b+d/2),map(u+w/2,h,b-d/2),map(u-w/2,h,b-d/2)])
 }
 function wall(col,tile,u,b,lo,hi,w,d,pitch=3.22,storey=3.75,shade=.53,roofShade=.628){
  const rows=Math.round((hi-lo)/storey)
  for(const s of sides){
   face(col,tile,[u-s*w/2,b+s*d/2],[u+s*w/2,b+s*d/2],lo,hi,Math.round(w/pitch),rows,shade)
   face(col,tile,[u+s*w/2,b+s*d/2],[u+s*w/2,b-s*d/2],lo,hi,Math.round(d/pitch),rows,shade)
  }
  roof(rgb(col,roofShade),u,hi,b,w,d)
 }
 return {map,box,solid,fine,vista,rod,frame,face,roof,wall,mesh:m}
}
export function stepped(o,col,tile,w,d,h,style){
 const {wall,solid,fine,vista,frame,rod}=o
 const chalk=rgb(col,1.137),stone=rgb(col,.72),trim=rgb(col,.468)
 const deco=style==='deco',abbey=style==='gothic',hotel=style==='hotel'
 const tiers=deco||abbey?[[.57,1,1],[.69,.931,.844],[.852,.676,.65],[.954,.531,.534],[1,.432,.417]]:
  hotel?[[.26,1,1],[.832,.814,.66],[.934,.684,.48],[1,.382,.329]]:
  [[.743,1,1],[.956,.901,.93],[1,.567,.62]]
 let y=-3
 for(const [f,a,b] of tiers){
  const X=w*a,Z=d*b,Y=f*h
  wall(col,tile,0,0,y,Y,X,Z,hotel?2.877:3.059,3.621,y<0?.437:.801)
  vista(col,0,(Y+y)/2,0,X,Y-y,Z)
  solid(chalk,0,Y-.379,0,X+1.2,.788,Z+1.2)
  fine(trim,0,Y-1.036,0,X+1.17,.593,Z+.91)
  if((deco||abbey)&&f<1){
   for(const s of sides){
    for(let i=-2;i<=2;i++){
     const t=abbey?.189:.181
     fine(chalk,s*X*.502,(Y+y)*.5,i*t*Z,1.12,Y-y,1.093)
     fine(chalk,i*t*X,(Y+y)*.5,s*Z*.502,1.32,Y-y,1.078)
    }
   }
  }
  if(deco||abbey||hotel){
   for(const s of sides)for(const t of sides){
    const x=s*(X*.5-.887),z=t*(Z*.5-.8953),p=f*h
    solid(chalk,x,(p+y)*.5,z,2.4,p-y+1.34,2.48)
    if(f>.79)fine(stone,x,p+.995,z,1.478,3.81,1.48)
   }
  }
  y=Y
 }
 if(abbey||deco){
  solid(stone,0,h+1.656,0,w*.18,3.37,d*.18)
  for(const i of [-1,0,1])rod(0x615545,[3*i,h+1,0],[3*i,h+7.43+(i+1)*1.678,0],.215)
 }else if(hotel)solid(col,0,h+2,0,8.63,4.08,7.75)
}
export function office(o,col,tile,w,d,h,style){
 const {wall,solid,fine,vista,rod,frame}=o
 const top=style==='box'?h-4.4:h-2.5
 const ribs=style==='ribs',brace=style==='braces',ledge=style==='balconies'
 const glass=style==='glass'||brace
 const lip=rgb(col,ribs?.756:.948),tone=rgb(col,glass?.49:.69)
 const lo=brace?12.3:6.7
 solid(tone,0,lo/2-2,0,w*.855,lo+5,d*.847)
 wall(col,tile,0,0,lo,top,w,d,ribs?3.996:3.523,brace?4.32:4.13,.579)
 solid(lip,0,(top+h)/2,0,w+.3,h-top+.068,d+.3)
 solid(rgb(col,.39),0,h+.057,0,w-1,.136,d-1)
 solid(tone,0,h+1.458,0,w*.48,3.265,d*.63)
 vista(col,0,h*.5-2,0,w,h+4,d)
 if(brace){
  solid(0xaa9b87,0,lo*.5-2,0,w+27,lo+4,d+38)
  solid(0xe0d5bc,0,lo-.427,0,w+32,.913,d+43)
 }
 for(const r of sides)for(const a of [0,1]){
  const span=a?d:w,face=a?w:d
  const pos=(u,v,l)=>a?[r*(face/2+l),v,u]:[u,v,r*(face/2+l)]
  const bar=(k,u,y,j,X,Y,Z,colour)=>k(colour,...pos(u,y,j),a?Z:X,Y,a?X:Z)
  const n=brace?2:ribs?Math.round(span/2.637):Math.round(span/6.72)
  if(brace){
   const c=0x50443c
   for(let i=0;i<=n;i++)bar(solid,(i/n-.5)*span,(lo+top)*.5,.647,1.551,top-lo,1.682,c)
   for(let j=0;j<5;j++){
    const y=lo+(top-lo)*j/5,z=y+(top-lo)/5
    bar(solid,0,y,.697,span+1.76,1.242,1.644,c)
    for(let i=0;i<n;i++)for(const sign of sides){
     const x=(i/n-.5)*span,b=x+span/n
     frame(c,pos(x,sign<0?y:z,.968),pos(b,sign<0?z:y,.968),.598)
    }
   }
  }else if(ledge){
   for(let j=0;j<16;j++)bar(fine,0,lo+(top-lo)*j/16,.586,span+1.48,.556,1.724,col)
   for(let i=0;i<=n;i++)bar(solid,(i/n-.5)*span,h*.5,.427,.746,h,.886,lip)
  }else for(let i=0;i<=n;i++)bar(fine,(i/n-.5)*span,h*.5,.122,ribs?.34:.63,h,ribs?.699:.561,lip)
 }
}
