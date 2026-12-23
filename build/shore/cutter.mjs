import {sides,up} from '../lib/fabrication.mjs'
import {sections,doghouse,pulpit} from '../lib/boats.mjs'
import {orient} from './quarters.mjs'
import {ivory,glass,putty,dark} from './carpentry.mjs'
const red=0xb83826,iron=0x504a43,deck=0x827668,amber=0xd79e38
export function launch(o,x,z,a,l,b,large=false){
 const {k,f}=o,h=large?2.71:1.13
 orient(o,x,0,z,a-Math.PI*.5,()=>{
  const hull=sections([[-.5,.005,1.39],[-.44,.238,1.273],[-.362,.373,1.098],[-.2,.49,1.001],
   [.087,.5,1],[.284,.476,.983],[.426,.421,.981],[.476,.347,1.03],[.5,.229,1.061]].map(([p,w,y])=>[p*l,w*b,h*y]),
   {keel:large?-3.275:-1.275,fore:l*.081,run:-l*.072})
  hull.shell(k,{n:large?24:13,m:4,cap:deck,coat:large?0x343837:ivory,boot:0x673125,trim:0x9b7754,
   rub:dark,hue:putty,thick:large?.096:.057})
  pulpit(f,hull,-l*.433,l*.478,large?18:8,large?.932:.621,{step:.947,r:large?.038:.027,w:large?.024:.019})
  const point=(p,w,y)=>[p*l,w*b,h+y*b]
  doghouse(k,[[.022,.261,.32],[.066,.325,.32],[.328,.327,.32],[.351,.224,.32]]
   .map(([p,w,y])=>[point(p,w,-.04),point(p,w,y)]),ivory,putty,deck,.057)
  const top=large?.623:.59
  const shape=(p,w,h)=>({p,w,h})
  const rows=[shape(.007,.227,top),shape(.036,.318,top),shape(.172,.307,top),shape(.196,.213,top)]
  doghouse(k,rows.map(({p,w,h})=>[point(p,w*.969,.321),point(p,w,h)]),glass,ivory,ivory,.076)
  k.box(ivory,0,h+b*.357,.099*l,b*.637,b*.14,l*.16)
  k.box(putty,0,h+b*top,l*.101,b*.691,.138,l*.202)
  for(const s of sides){
   for(const a of [-.146,.016,.146])f.box(putty,a*b,h+b*(top-.09),l*.006,.052,b*.184,.074)
   for(const t of [.051,.092,.133,.168])f.box(putty,s*.316*b,h+b*(top-.09),t*l,.102,b*.227,.079)
   for(let j=0;j<(large?6:3);j++){
    const q=.083+.231*j/(large?5:2)
    f.box(glass,s*.326*b,h+b*.216,q*l,.085,.099*b,.073*b)
    f.box(putty,s*.342*b,h+b*.164,q*l,.113,.047,.089*b)
   }
   // Wide red band and its narrow blue companion follow the rake.
   for(const [z0,z1,col] of [[-.32,-.268,red],[-.26,-.245,0x284965]]){
    const line=(z,y)=>hull.tag(z*l,s,h*y,.052)
    k.face(col,[line(z0,.05),line(z1,.05),line(z1+.037,.962),line(z0+.037,.992)],s>0)
   }
   for(let i=0;i<5;i++){
    const a=hull.at((i*.151-.313)*l,s,1.014,-.041)
    f.cyl(iron,a[0],a[1]-.359,a[2],large?.219:.113,large?1.03:.681,6)
   }
  }
  f.cyl(putty,0,h+b*.796,.127*l,large?.105:.056,b*.552,6)
  f.box(dark,0,h+b*.913,.127*l,b*.381,.117,.115)
  if(!large)return
  k.cyl(amber,0,h+2.934,.263*l,1.243,6.133,12)
  k.cyl(dark,0,h+6.241,.263*l,1.254,.877,12)
  k.cyl(putty,0,h+6.812,-l*.134,.277,13.617,8)
  k.beam(amber,[0,h+.919,-l*.135],[0,h+7.736,-l*.374],.582,.398,[1,0,0],.082)
  f.box(putty,0,h+11.367,-l*.134,4.77,.149,.226)
  for(const t of sides){
   f.tube(iron,[0,h+13.318,-l*.134],[t*.164,h+7.711,-l*.374],.05,5)
   f.tube(iron,[t*3.266,h+.017,l*.026],[0,h+12.673,-l*.134],.027,5)
   f.tube(iron,[t*.17,h+7.711,-l*.374],[t*.17,h+4.83,-l*.374],.04,5)
   for(let j=0;j<5;j++){
    const z=-(.366-.047*j)*l,c=j%3?red:0x234c42
    k.cyl(c,2.086*t,h+.765,z,.783,1.468,8)
    f.cone(c,2.086*t,h+1.913,z,.563,.154,.93,7)
   }
   for(const z of [-.413,.351]){
    const q=hull.at(l*z,t,.936)
    if(t===1)f.tube(0xb7ab84,q,[9.957,4.132,l*z*1.052],.05,5)
   }
  }
  f.cyl(iron,0,h+4.819,-l*.374,.283,.57,8)
 })
}
