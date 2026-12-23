// Timber buildings. Gables face ±Z, with the ridge running along local Z.
// The sash, soffit and foundation colours are separate from the whitewash.
import {Stock,sides,right,up,aft} from '../lib/fabrication.mjs'
export const ivory=0xf4f0dc,putty=0xd3ccbb,dark=0x373c3b,glass=0x31434a
export const oxide=0xa44c35,shale=0x685d54,wood=0x78685b,brick=0x995036
// Explicit slope UVs keep successive shingle courses parallel to the eaves.
export function pitch(roof,f,x,y,z,w,d,rise,paint=oxide,trim=ivory){
 const len=Math.hypot(w/2,rise)
 for(const s of sides){
  const peak=t=>[x,y+rise,z+t*d*.5],foot=t=>[x+s*w*.5,y,z+t*d*.5]
  roof.face(paint,[peak(-1),peak(1),foot(1),foot(-1)],s<0,[.96,.96,.892,.892],[[0,0],[d/4,0],[d/4,len/3.5],[0,len/3.5]])
  f.beam(putty,foot(-1),foot(1),.155,.115,right)
  for(const t of sides)f.beam(trim,peak(t),foot(t),.193,.116,aft)
 }
 f.beam(paint,[x,y+rise+.019,z-d*.507],[x,y+rise+.019,z+d*.507],.114,.211,right)
}
export function windowPane(f,x,y,z,w=1,h=1.78,c=putty,mullion=true){
 f.box(0x4a433d,x,y,z,w+.156,h+.183,.072)
 f.box(c,x,y,z+.019,w+.159,h+.152,.12)
 f.box(glass,x,y,z+.081,w,h,.04)
 f.box(c,x,y-h*.5-.06,z+.055,w+.32,.091,.213)
 if(mullion){
  f.box(c,x,y-.035,z+.097,w+.071,.071,.049)
  f.box(putty,x,y,z+.097,.037,h+.012,.046)
 }
}
export function door(f,x,y,z,paint=dark){
 f.box(putty,x,y+1.191,z,1.291,2.502,.201)
 f.box(paint,x,y+1.155,z+.102,1.038,2.318,.055)
 f.box(glass,x,y+1.733,z+.149,.846,.922,.037)
 for(const t of sides)f.box(0x404242,x+t*.221,y+.668,z+.136,.31,.855,.014)
 f.box(0xc6ab72,x+.372,y+1.053,z+.176,.112,.113,.042)
}
export function cottage({c,f,s,r},x,y,z,w,d,h,rise,settings={}){
 const {wash=ivory,tile=oxide,trim=putty,storeys=1,entry=-1,sunk=1.37,bays=2,sideBays=3,
        front=true,back=true,sash=true,chimney=false,loft=true,stairs=false}=settings
 c.box(0x998f7c,x,y-sunk*.5,z,w+.24,sunk+.063,d+.24)
 s.box(wash,x,y+h*.5,z,w,h,d)
 for(const t of sides){
  const Z=z+t*d*.5
  s.face(wash,[[x-w/2,y+h,Z],[x+w/2,y+h,Z],[x,y+h+rise,Z]],t<0,[.8,.8,.58])
  for(const u of sides)f.box(trim,x+u*(w/2-.04),y+h*.5,Z,.196,h,.181)
  const X=x+t*w*.5
  f.box(trim,X,y+h-.145,z,.214,.291,d+.415)
  f.box(putty,X,y+.18,z,.18,.264,d+.143)
  if(t<0?front:back)f.place([x,y,Z],[t,0,0],up,[0,0,t],g=>{
   const floor=h/storeys
   for(let i=0;i<bays;i++){
    const a=w*((i+.5)/bays-.5)
    for(let j=0;j<storeys;j++){
     if(j===0&&t===entry&&i===Math.floor(bays/2))door(g,a,.016,0)
     else windowPane(g,a,floor*(j+.544),0,Math.min(1.012,w/bays*.553),Math.min(1.881,floor*.563),trim,sash)
    }
   }
   if(loft&&rise>1.765)windowPane(g,0,h+rise*.34,0,1.08,Math.min(1.14,rise*.45),trim,sash)
   if(stairs&&t===entry)for(let i=0;i<6;i++)g.box(putty,0,-.16*i-.105,.421+.292*i,2.34,.222,1.)
  })
  if(sideBays>0)f.place([X,y,z],[0,0,-t],up,[t,0,0],g=>{
   for(let i=0;i<sideBays;i++)for(let j=0;j<storeys;j++)windowPane(g,d*((i+.5)/sideBays-.5),h*(j+.55)/storeys,0,1.042,1.714,trim,sash)
  })
 }
 if(chimney){
  c.box(brick,x+.178*w,y+h+rise*.694,z+.282*d,.741,rise*.88+1.491,.891)
  f.box(wood,x+.178*w,y+h+rise*1.134+.72,z+.282*d,.884,.204,1.059)
 }
 const e=.387,slope=rise/(w*.5)
 pitch(r,f,x,y+h-e*slope,z,w+2*e,d+2*e,rise+e*slope,tile,trim)
}
// A small full-width glazed verandah on the south gable.
export function porch({c,f,r},x,y,z,w,d,h=3.645){
 c.box(0xb9afa0,x,y-.795,z-d*.5,w,1.48,d)
 f.box(ivory,x,y+.057,z-d*.5,w+.39,.27,d+.28)
 for(let j=0;j<=8;j++){
  const q=x+w*(j/8-.5)
  f.box(putty,q,y+h*.5,z-d+.12,.168,h,.168)
  f.box(putty,q,y+2.818,z-d+.12,.261,.414,.236)
  for(const s of sides){
   if(s<0&&j===0||s>0&&j===8)continue
   f.beam(putty,[q,y+h-.971,z-d+.128],[q+s*.614,y+h-.282,z-d+.128],.138,.088)
  }
 }
 for(const s of sides){
  f.box(putty,x+s*w*.295,y+1.07,z-d+.141,w*.432,.13,.192)
  for(let j=0;j<=21;j++)f.box(putty,x+s*w*(.074+.421*j/21),y+.576,z-d+.141,.046,.917,.046)
 }
 const a=x-w*.5-.37,b=x+w*.5+.37
 r.face(oxide,[[a,y+h,z-d-.479],[a,y+h+.9,z+.114],[b,y+h+.9,z+.114],[b,y+h,z-d-.479]],
  false,null,[[0,1],[0,0],[w/4,0],[w/4,1]])
 f.box(ivory,x,y+h-.11,z-d-.4,w+.744,.211,.195)
 for(let i=0;i<9;i++)c.box(0xafa89a,x,y-.136-i*.176,z-d-.217-i*.304,w*.163,.249,.444)
}
