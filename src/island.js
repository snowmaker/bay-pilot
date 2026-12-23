import {Kit} from './kit.js'
import {west} from './crossings.js'
import {cut,link,mouth,match,street,lightStation,focal,plinth,keeper,signal} from './island-spec.js'
import {steelworks,seating} from './span.js'
import {Lamps} from './lamps.js'
// A separate root, visible on both runs. At distance the viaduct still
// has a space between levels. Real pillars and the abutments are mirrored.
function outline(root){
 const k=new Kit()
 for(const [a,b,n] of [[cut,link,14],[mouth,match,6]]){
  for(let j=0;j<n;j++){
   const x=a+(b-a)*j/n,u=a+(b-a)*(j+1)/n,h=street(x),y=street(u)
   for(const v of [-1,-9.153])k.box(0x716c64,(x+u)/2,(y+h)/2+v,0,u-x,2.383,21.01,0,0,Math.atan2(y-h,u-x))
   for(const s of [-1,1])k.box(0x827b6e,x,h*.5,10.045*s,1.966,h,1.792)
  }
 }
 for(const [x,y,z,w,d,h] of [[...keeper,18,11,6],[...signal,15,9,4]]){
  k.box(0xdcd6c9,x,y+h*.5-.612,z,w,h+1.288,d)
  k.box(0xa1482b,x,y+h,z,w+1.023,1.648,d+1)
 }
 const [x,z]=lightStation
 k.cyl(0xe2dcc4,x,plinth+2.877,z,1.92,7.131,8)
 k.cyl(0x643f32,x,focal+1,z,1.517,1.03,8)
 return k.finish(root)
}
export function island(parent,assets,picture){
 const {root,batch,lod,parts}=steelworks(parent,west,assets,picture,'island')
 const lantern=new Lamps(),light=new Lamps()
 const [x,z]=lightStation
 light.lamp(x,focal,z,0xfff7df,3.81,.838)
 for(const part of ['Stone','Siding','Roof','Detail','Metal'])
  batch('Signal'+part,[seating()],part==='Detail'?713:part==='Metal'?1490:3730,part!=='Detail')
 batch('TunnelStone',[seating()])
 batch('TunnelTrim',[seating()],446,false)
 for(const part of ['Stone','Siding','Roof','Detail','Metal'])
  batch('Depot'+part,[seating()],part==='Detail'?1432:part==='Metal'?1671:3481,part!=='Detail')
 for(const s of [-1,1]){
  for(const [x,d] of [[link,-1],[mouth,1]])for(const m of [17.28,48.77]){
   const q=x+d*m
   lantern.lamp(q,street(q)+9.201,6.54*s,0xffe3ac,2.03,.52)
  }
  for(let i=0;i<23;i++){
   const x=link+(mouth-link)*(i+.5)/23
   for(const h of [4.472,-4.213])lantern.lamp(x,street(x)+h,s*10.066,0xffedcc,1.21,2.14)
  }
 }
 const select=lod(outline(root),5130)
 return {root,lod:select,beacon:light.finish(root,6431,.524,true),lights:lantern.finish(root,1240,.103,false)}
}
