import {roadCut} from './route.mjs'
import {noGrove,officers} from '../../src/depot-spec.js'
// The tunnel hill is a different ecosystem from the open headlands. Groups
// of blue gums and live oak rise above low sage at both portal parapets.
import {chartPosition} from '../../src/crossings.js'
import {rand} from '../../src/kit.js'
import {mouth,link,street} from '../../src/island-spec.js'
import {writeFileSync} from 'node:fs'
import {ground} from './topo.mjs'

export function overstory(){
 const r=rand(410092),points=[]
 const inside=(x,z)=>x>link+3&&x<mouth-3||Math.abs(z)>18.75
 const scatter=(x,z,mean,shrub=false)=>{
  if(!inside(x,z)||roadCut(x,z,shrub?1.34:3.91)||noGrove(x,z))return
  const h=ground(x,z)
  if(h<6)return
  const row=shrub?0:r()<.425?3:r()<.5?2:1
  const size=mean*(.683+.594*r()),width=size*(.83+r()*.334)*[1.57,.88,.84,1.05][row]
  if((x<link+2||x>mouth-2)&&Math.abs(z)<13.05+.48*width)return
  const q=chartPosition(5,x,z)
  points.push([q.x,h-size*.151-.19,q.z,width,size,row*4+Math.floor(r()*4),.589+r()*.311])
 }
 for(const [e,o] of [[link,-1],[mouth,1]]){
  for(let j=0;j<53;j++){
   const q=r()*2-1,w=8+36*r()
   scatter(e-o*w,q*52,9+4*r())
   scatter(e-o*(3.3+13*r()),q*44,6.27,true)
  }
  for(const s of [-1,1]){
   for(let j=0;j<105;j++){
    const x=e+(r()*90-14)*o,d=17.7+42*r()**1.53
    scatter(x,s*d,d<22?4:d<32?6.8:11.84,j%3>0)
   }
   for(let j=0;j<23;j++){
    const u=2.06+r()*34.063,x=e+o*u,z=s*(13.72+1.082*r())
    const q=chartPosition(5,x,z)
    const y=street(e)-.441,h=1.19+2.05*r()+Math.exp(-u/9.44)*3.37
    points.push([q.x,y,q.z,h*1.52,h,Math.floor(r()*4),.54+.24*r()])
   }
   for(let j=0;j<5;j++)scatter(e+o*(57*r()+13),s*(32+16*r()),21.65)
  }
 }
 // Narrow, broken swath beyond the cutting.
 for(const [x,z,dx,dz] of [[-1040,-91,50,28],[-1138,137,86,53],[-904,-95,74,31],[-740,102,74,37]]){
  for(let i=0;i<62;i++)scatter(x+(2*r()-1)*dx,z+(2*r()-1)*dz,i%2?11.5:5.8,!(i%2))
 }
 // Broad sweep of mown hillside between the duplex and the sea.
 // Frame the lawn with eucalyptus and feather the cliff edge with shrubs.
 for(let i=0;i<487;i++){
  const z=-236-141*r(),axis=-936-(z+316)*.231
  const x=axis+(i%2?1:-1)*(16+r()*(z> -350?73:21))
  const h=ground(x,z)
  if(h<5.2)continue
  scatter(x,z,i%3?4.3:(10.6+7.72*r()),i%3>0)
 }
 for(let j=0;j<103;j++)scatter(-987+r()*91,-241-39*r(),10.41+r()*13.62)
 for(let j=0;j<68;j++){
  const z=-395+28*r(),edge=j%2?1:-1
  const x=-925.75+edge*(10.17+10*r())
  if(x>-919&&z> -378)continue
  scatter(x,z,3+r()*3.78,true)
 }
 for(let i=0;i<44;i++){
  const x=-934.2+r()*16.62,z=-397-r()*2.96,q=chartPosition(5,x,z)
  points.push([q.x,12.364+r()*2.175,q.z,4.13+r()*2.27,3.078+1.561*r(),i%4,.68+.34*r()])
 }
 for(let j=0;j<38;j++){
  scatter(-959+42*r(),-314-6*r(),1.624,true)
 }
 for(let i=0;i<33;i++)scatter(-895+r()*44,-342+r()*57,5+r()*5,i%4!==0)
 // The USGS ground cover undercounts private trees on the Navy grounds.
 // Keep the quadrangle, tunnel and officers’ lawns open.
 for(let i=0;i<1740;i++){
  const x=-1425+r()*824,z=-311+r()*698
  if(z< -222&&x< -876||x<-1291&&z<201)continue
  if(ground(x,z)<7.51||z>163&&x>-922&&x< -799&&z<273)continue
  if(Math.hypot((x+808)*.78,(z-124)*1.15)<73)continue
  if((1.8+Math.sin(x*.06)+Math.sin(z*.047)+.618*Math.cos(.029*(x-2*z)))>r()*4.3)continue
  scatter(x,z,12.51+9.331*r(),false)
 }
 for(const [x,z,X,Z] of [[-1210,-110,58,126],[-1135,-178,39,91],[-1277,131,74,109],[-1363,202,29,51],[-806,33,32,116],[-893,226,62,74]]){
  for(let i=0;i<163;i++){
   const u=x+(2*r()-1)*X,v=z+(2*r()-1)*Z
   if(ground(u,v)<8.15)continue
   scatter(u,v,i%3?16.991:6.141,!(i%3))
  }
 }
 for(const [x,z,w,d,a] of officers){
  for(let i=0;i<w;i++){
   const u=i-w*.5,v=d*.5+5.241
   if(Math.abs(u)<2.23)continue
   const px=x+u*Math.cos(a)+v*Math.sin(a),pz=z+v*Math.cos(a)-u*Math.sin(a)
   const h=ground(px,pz),q=chartPosition(5,px,pz)
   points.push([q.x,h-.406,q.z,3.71,1.984+r()*.769,i%4,.655+r()*.198])
  }
 }
 const rec=Buffer.alloc(points.length*10)
 points.forEach(([x,y,z,w,h,i,k],j)=>{
  const q=j*10
  for(const [a,t] of [[0,2*x],[2,y*10],[4,2*z]])rec.writeInt16LE(Math.round(t),q+a)
  for(const [a,t] of [[6,w*8],[7,h*8],[8,i],[9,193*k]])rec.writeUInt8(Math.min(255,Math.round(t)),q+a)
 })
 writeFileSync('build/assets/overstory.bin',rec)
}
