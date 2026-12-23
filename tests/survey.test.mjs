import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shore,edgeDistance} from '../src/chart.js'
import {north,chartPosition} from '../src/crossings.js'
import {routes,onLine} from '../src/navigation.js'
import {ship,snapshot,DEG} from '../src/sim.js'

test('bridge, chart and course use the same geographic north',()=>{
 for(let n=1;n<=5;n++){
  const s=ship(n),hdg=north(n)
  const p=chartPosition(n,0,0),q=chartPosition(n,Math.sin(hdg-Math.PI/2),-Math.cos(hdg-Math.PI/2))
  const a=-Math.atan2(q.z-p.z,p.x-q.x)/DEG
  assert.ok(Math.abs(a-6.7)<.00001)
  s.yaw=hdg-Math.PI/2
  assert.ok(Math.abs(snapshot(s).heading)<.00001)
 }
})
test('the boarding approach and both edges of the fairway stay clear of Point Diablo',()=>{
 for(let d=0;d<routes[1].length;d+=15){
  const {x,z,angle,width}=onLine(1,d)
  for(const b of [-1,0,1]){
   const X=x+b*width*Math.cos(angle),Z=z+b*width*Math.sin(angle)
   const near=Math.max(...Object.values(shore).map(p=>edgeDistance(p,X,Z)))
   assert.ok(near<-51,'unsafe fairway at '+d+' metres, margin '+(-near))
  }
 }
})
test('the shoreline lookup preserves the winding sign and the collision margin',()=>{
 function reference(poly,x,z){
  let inside=false,d=320
  for(let j=poly.length-1,i=0;i<poly.length;j=i++){
   const [a,b]=poly[j],[u,v]=poly[i],dx=u-a,dz=v-b
   if((v>z)!==(b>z)&&x<a+dx*(z-b)/dz)inside=!inside
   const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   d=Math.min(d,Math.hypot(x-a-t*dx,z-b-t*dz))
  }
  return inside?d:-d
 }
 for(const poly of Object.values(shore)){
  for(let j=0;j<poly.length;j+=29){
   const [x,z]=poly[j]
   for(const l of [15.27,-22.3,135.1,315.6,543,-728.4]){
    const a=x+l,b=z-l*.41
    assert.ok(Math.abs(reference(poly,a,b)-edgeDistance(poly,a,b))<1e-4)
   }
  }
 }
})
