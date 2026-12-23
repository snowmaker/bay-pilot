import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {presets} from '../src/cameras.js'
import {readModel} from './model-load.mjs'
import {driveIntoFort,garrison,promenade,lantern,curtain,fortLevel,tier,battery,embrasures,bankXYZ,bluff} from '../src/fort-spec.js'
import {edgeDistance,shore} from '../src/chart.js'

const point=(p,q,t)=>p.map((x,j)=>x+(q[j]-x)*t)
function stations(loop,n,check){
 for(let i=0;i<loop.length;i++){
  const a=loop[i],b=loop[(i+1)%loop.length]
  for(let k=0;k<n;k++)check(point(a,b,k/n),i)
 }
}
const {parts}=await readModel('golden-gate')
const ray=new T.Raycaster(),v=(...xyz)=>new T.Vector3(...xyz)
test('the chart and grounding outline enclose the whole Fort Point apron',()=>{
 stations(curtain,32,([x,z])=>assert.ok(edgeDistance(shore.city,x,z)>1.16,'seawall at '+x+' / '+z))
 stations(garrison,20,([x,z])=>assert.ok(edgeDistance(curtain,x,z)>4,'bastion behind the wall'))
 for(let i=0;i<bluff.length;i++){
  for(let j=0;j<=10;j++){
   const a=bankXYZ(i,1,j/10),b=bankXYZ((i+1)%bluff.length,0,j/10)
   assert.ok(v(...a).distanceTo(v(...b))<1e-8)
  }
 }
 for(const [x,z] of [[975,34],[935,-45],[1031,134],[1061,-119]])assert.ok(edgeDistance(shore.city,x,z)<-10)
})
test('all 90 gun openings have recessed interiors with masonry piers either side',()=>{
 const wall=parts.Fort
 let n=0
 for(const [i,count] of embrasures.entries()){
  const a=garrison[i],b=garrison[(i+1)%garrison.length]
  const dir=v(a[1]-b[1],0,b[0]-a[0]).normalize()
  const span=Math.hypot(b[0]-a[0],b[1]-a[1])
  for(let j=0;j<count;j++)for(let k=0;k<3;k++){
   const depth=u=>{
    const [x,z]=point(a,b,(j+.5)/count+u/span)
    ray.set(v(x,fortLevel+tier*k+1.99,z).addScaledVector(dir,-1.5),dir)
    return ray.intersectObject(wall,false)[0]?.distance-1.5
   }
   const cut=depth(0)
   assert.ok(cut>.56&&cut<.65,'missing recess '+i+'/'+j+'/'+k+' depth '+cut)
   for(const s of [-1,1])assert.ok(Math.abs(depth(s*.9))<.011,'missing pier '+i+'/'+j)
   n++
  }
 }
 assert.equal(n,90)
})
test('a clear parade and an unlit lantern fit beneath the original 320 ft arch',()=>{
 const snap=presets.find(p=>p.name==='casemate')
 const [x,y,z]=snap.pos
 assert.ok(y>fortLevel+1.65&&edgeDistance(promenade,x,z)>5.5)
 const rail=parts.Approach
 rail.material.side=T.DoubleSide
 let closest=100,points=0
 // A sparse sample misses the outside ribs above the southeast
 // corner. Sample each side at under 40 cm and require a full storey
 // of air even there. The lamp has a separate clearance check below.
 stations(garrison,216,([x,z])=>{
  if(Math.abs(z)>13.69)return
  ray.set(v(x,battery+3.1,z),v(0,1,0))
  const hit=ray.intersectObject(rail,false)[0]
  if(hit){points++;closest=Math.min(closest,hit.distance)}
 })
 assert.ok(points>=50,'not enough brace and rib intersections')
 assert.ok(closest>tier,'arch comes within one tier of the parapet at '+closest+' m')
 const [u,w]=lantern
 ray.set(v(u,43,w),v(0,-1,0))
 const top=ray.intersectObject(parts.Lighthouse,false)[0]?.point.y
 assert.ok(top>battery+13&&top<battery+16)
 ray.set(v(u,top,w),v(0,1,0))
 assert.ok(!ray.intersectObject(rail,false).some(o=>o.distance<8))
})
test('each barrel vault has a visible ceiling when viewed from inside',()=>{
 for(const [i,p] of promenade.entries()){
  const next=promenade[(i+1)%promenade.length],n=[7,2,3,10,5][i]
  const forward=v(next[1]-p[1],0,p[0]-next[0]).normalize()
  for(let j=0;j<n;j++){
   const [x,z]=point(p,next,(j+.54)/n)
   const eye=v(x,battery-tier+1.65,z).addScaledVector(forward,1.19)
   ray.set(eye,v(0,1,0))
   const hit=ray.intersectObject(parts.Archways,false)[0]
   assert.ok(hit&&hit.distance>2&&hit.distance<2.33,'Open vault '+i+'/'+j)
  }
 }
})
test('the approach drive clears the bluff, quay edge and masonry along its full length',()=>{
 const toe=bluff.map((_,i)=>bankXYZ(i,0,.028).filter((_,j)=>j!==1))
 for(let i=1;i<driveIntoFort.length;i++)for(let j=0;j<=12;j++){
  const [x,z]=point(driveIntoFort[i-1],driveIntoFort[i],j/12)
  assert.ok(edgeDistance(toe,x,z)<-5.9,'cliff at '+i)
  assert.ok(edgeDistance(garrison,x,z)<-5.7,'wall at '+i)
  assert.ok(edgeDistance(shore.city,x,z)>4.2,'water at '+i)
 }
})
test('no coarse mainland tile covers the stone slope on the north face of the seawall',async()=>{
 const {parts:t}=await readModel('bay')
 const camera=new T.PerspectiveCamera(24,16/9,.22,20500)
 camera.position.set(914,10,184)
 camera.lookAt(1026,16,16)
 camera.updateMatrixWorld()
 const stone=[parts.Riprap,parts.FortBank,parts.Pylons,parts.Masonry]
 for(const prefix of ['Bay','Horizon']){
  const tiles=Object.values(t).filter(m=>m.name.startsWith(prefix))
  let hits=0
  for(const y of [311,317,324])for(let x=239;x<449;x+=9){
   ray.setFromCamera({x:x/416-1,y:1-y/234},camera)
   const face=ray.intersectObjects(stone,false)[0]
   if(!face||face.point.y<.28)continue
   const land=ray.intersectObjects(tiles,false)[0]
   assert.ok(!land||land.distance>face.distance-.092,prefix+' terrain through the revetment at '+x+', '+y)
   hits++
  }
  assert.ok(hits>35)
 }
})
