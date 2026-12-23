// Short conventional tractor with a square bonnet, round lights, air
// stacks, split windshield and a tandem skeletal trailer. Units in metres.
import {Stock,sides} from './fabrication.mjs'
import {bake} from './occlude.mjs'
const tar=0x1f2026,frame=0x463c38,cream=0xe1d6c4,red=0x95513d,steel=0x938d87,hub=0x64574d,glass=0x1e2d39
export function drayage(gl){
 const k=new Stock('trim'),body=new Stock('trim')
 function wheel(g,z,s,r=.51){
  g.tube(tar,[s*.71,r,z],[s*1.19,r,z],r,9)
  g.tube(hub,[s*1.18,r,z],[s*1.24,r,z],.271,8)
 }
 k.box(frame,0,1.064,0,2.43,.296,12.17)
 k.box(frame,0,.883,1.26,.934,.236,9.32)
 k.box(tar,0,.618,5.79,2.392,1.017,.11)
 for(const s of sides){
  for(const z of [3.68,4.886])wheel(k,z,s)
  k.box(red,s*1.118,1.121,0,.242,.284,12.217)
  k.box(steel,s*.751,.534,-3.55,.148,1.06,.148)
  k.box(tar,s*.751,.056,-3.55,.503,.112,.334)
  k.box(0xb52a1a,s*.92,1.074,6.19,.318,.13,.08)
 }
 // The front of each cab points along -Z.
 body.box(frame,0,.823,-7.11,1.591,.647,5.704)
 body.box(red,0,1.45,-8.112,2.236,1.338,1.996)
 body.box(cream,0,2.314,-8.195,2.316,.808,1.858)
 body.box(glass,0,2.391,-8.238,2.357,.606,1.739)
 body.box(cream,0,2.389,-9.139,.094,.722,.12)
 body.box(red,0,2.789,-8.135,2.411,.214,2.266)
 body.box(red,0,1.476,-9.541,1.42,.91,1.204)
 body.box(steel,0,1.368,-10.217,1.372,.978,.167)
 body.box(tar,0,1.382,-10.319,1.2,.757,.064)
 for(let i=0;i<5;i++)body.box(steel,0,1.112+i*.127,-10.37,1.179,.047,.047)
 body.box(steel,0,.691,-10.332,2.45,.369,.313)
 for(const s of sides){
  for(const z of [-4.776,-5.982,-9.429])wheel(body,z,s)
  body.box(red,s*.981,1.255,-9.562,.591,.454,1.324)
  body.box(cream,s*1.132,2.302,-8.981,.138,.871,.122)
  body.box(cream,s*1.132,2.311,-7.426,.138,.866,.235)
  body.tube(cream,[s*.93,1.31,-10.253],[s*.93,1.31,-10.337],.144,9)
  body.tube(steel,[s*.942,.746,-7.97],[s*.942,.746,-6.69],.293,9)
  body.cyl(steel,s*.885,2.116,-6.95,.081,2.88,7)
  body.cyl(iron,s*.885,3.39,-6.95,.093,.437,7)
  body.box(steel,s*1.38,2.365,-8.801,.112,.541,.28)
  body.rod(iron,[s*1.38,2.243,-8.801],[s*1.05,1.871,-8.643],.035)
 }
 bake([k,body],[k,body],{n:23,r:1.62})
 for(const [name,m] of [['Chassis',k],['Tractor',body]])gl.part(name,{position:m.positions,index:m.indices,normal:m.normals,color:m.colors},'trim')
}
const iron=0x434449
