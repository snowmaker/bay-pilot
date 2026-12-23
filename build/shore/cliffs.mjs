// Add broken faces on the steep natural shore. The other side of the cut
// was made ground for the navy depot, with long straight piles and seawalls.
import {ground} from './topo.mjs'
import {outline} from '../../src/survey.js'
import {chartPosition,localPosition,west} from '../../src/crossings.js'
import {rand} from '../../src/kit.js'
import {writeFileSync} from 'node:fs'
export function shingleBeach(){
 const rocks=[],r=rand(34461)
 const data=outline.treasure.map(p=>localPosition(5,...p))
 function put(i,x,y,z,w,h,d,pitch,a,roll,c){
  const q=chartPosition(5,x,z)
  rocks.push(i,q.x,y,q.z,w,h,d,pitch,a+west.angle,roll,c)
 }
 function line(j){
  const a=data[j],b=data[(j+1)%data.length]
  const len=Math.hypot(b.x-a.x,b.z-a.z)
  const ux=(b.x-a.x)/len,uz=(b.z-a.z)/len
  const nx=-uz,nz=ux,angle=Math.atan2(nx,nz)
  const spacing=4.683
  for(let t=1;t<len;t+=spacing){
   const x=a.x+ux*t,z=a.z+uz*t
   if(x< -1013&&z< -355||x< -1206&&z< -180)continue
   const h=ground(x-nx*28,z-nz*28),dense=x>-966&&z< -270
   if(h<4.3)continue
   const w=4.6+7*r(),tint=.79+r()*.441
   if(r()<.57)put(0,x+nx*2,.62,z+nz*2,w,w*(.476+r()*.27),w*.626,r()-.55,angle+2.65*r(),r()-.5,tint)
   if(r()<(dense?.484:.829))continue
   const wide=dense?10.3+r()*8.34:20.6+24*r()
   const height=Math.min(dense?12:22,h*(.42+.426*r()))
   const st=6.4+3*r(),id=r()<.496?2:3
   put(id,x-nx*st,height*.196,z-nz*st,wide,height,wide*.509,.221+r()*.317,angle+r()*.739-.369,r()*.981-.423,.74+.44*r())
  }
 }
 for(let j=0;j<data.length;j++)if(data[j].z<450&&(j<=3||j>=74||j>21&&j<28))line(j)
 // Chert ledges and scree at the base of the fog signal and lantern.
 for(let j=0;j<9;j++){
  const x=-941.6+4.017*j,z=-397.435-2.03*r()+Math.abs(j-4)*.96
  const h=10.395+5.019*r()
  put(j%3?3:2,x,14.686-h*.422+r()*1.73,z,7+6*r(),h,8.93,.263+r()*.182,Math.PI-.282+(j-4)*.187+r()*.491,.48*(r()-.5),.962+r()*.213)
 }
 for(let j=0;j<20;j++){
  const x=-961.8+j*4.361,z=-405.81+Math.abs(j-9)*3.345+2*r(),a=Math.PI+(j-9)*.137
  const w=5.124+8.47*r(),h=6.14+r()*5.681
  put(j%4?3:2,x,h*.339,z,w,h,w*.762,.207+r()*.117,a,(r()-.5)*.711,.878+r()*.137)
  put(0,x+2.166,1.831,z-1.058,7.643,4.351,5.221,r()-.5,a-.456,r()-.5,.886)
 }
 writeFileSync('build/assets/bluffs.bin',new Uint8Array(new Float32Array(rocks).buffer))
 console.log('Yerba Buena',rocks.length/11,'exposures')
}
