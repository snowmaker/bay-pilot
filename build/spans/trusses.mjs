import {sides,iron,aft,up,right,steel,web,galv,bare,shadow,neutral,roadway,standard,sway,girder,between} from './steel.mjs'
import {ft,through,halfWidth,lowRun,join} from '../../src/east-spec.js'

export function warren(k,f){
 const half=252*ft,h=-10.301,top=h+84*ft
 const x=i=>-half+i*42*ft
 roadway(k,f,-through/2,through/2,()=>0,42*ft)
 const roof=i=>i===0||i===12?h:i===1||i===11?h*.5+top*.5:top
 for(const s of sides){
  const z=s*halfWidth,at=(i,h0=h)=>[x(i),h0,z]
  k.box(steel,0,h,z,half*2,1.24,1.03)
  k.box(steel,0,top,z,336*ft,1.17,1.25)
  for(let i=0;i<=12;i++){
   if(i&&i<12){
    const end=at(i,roof(i))
    girder(k,f,at(i),end,.658,.778,aft,1.72)
    f.box(iron,...end,1.823,1.718,1.374)
   }
   if(i%2===0){
    k.box(iron,...at(i),1.676,1.761,1.338)
    if(!i||i===12)continue
    if(s===1)sway(k,f,x(i),top,0,halfWidth,i===2||i===10)
   }else k.box(iron,...at(i),1.,1.615,1.374)
   if(i>=2&&i<10)k.beam(iron,at(i,top),[x(i+1),top,-z],.331,.359,up)
  }
  for(const [a,b] of [[0,2],[4,2],[4,6],[8,6],[8,10],[12,10]]){
   const p=at(a),q=at(b,top),c=between(p,q)
   girder(k,f,p,q,1.026,1.141,aft,1.46)
   k.beam(iron,c,at(b),.648,.601)
   f.box(steel,...c,1.582,1.572,1.441)
   f.axle(web,c,aft,.369,1.554,7)
  }
 }
 for(let i=0;i<3;i++)standard(f,through*((i+.5)/3-.5),0,i%2?-1:1)
}
// The deck truss has an open upper roadway and a larger pitch than its
// neighbour E4–E9. On the incline the upper deck rides on the top chord.
export function incline(k,f,special=false){
 const length=special?join*2:lowRun,L=special?length:288*ft
 const n=special?2:16,h=-11.341
 roadway(k,f,-length*.5,length*.5,()=>0,length/(n/2))
 for(const s of sides){
  const z=s*halfWidth
  k.box(iron,0,h,z,L,1.,1.022)
  k.box(iron,0,-.557,z,L,1.084,1.057)
  for(let i=0;i<=n;i++){
   const x=(i/n-.5)*L
   k.box(steel,x,h*.535,z,.489,10.87,.723)
   f.box(steel,x,h,z,1.11,1.126,1.21)
   if(i<n&&i%2===0){
    const y=i%4?-.454:h
    const p=[x,y,z],q=[x+2*L/n,h-.454-y,z]
    girder(k,f,p,q,.702,.787,aft,1.58)
   }
  }
 }
 if(!special)for(const i of sides)standard(f,length*.25*i,0,-i)
}
export function beamBay(k){
 const l=82.5*ft
 for(const y of [0,-8.153]){
  k.box(0x56504d,0,y-.428,0,l,.871,19.81)
  for(const s of sides){
   k.box(iron,0,y-1.057,s*9.824,l,1.784,.722)
   k.box(steel,0,y+.325,s*9.489,l,.776,.343)
  }
 }
}
