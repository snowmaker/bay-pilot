import {test} from 'node:test'
import assert from 'node:assert/strict'
import {DataUtils,Vector3,Euler} from 'three/webgpu'
import {frame,skin,sideLength} from '../src/lines.js'
import {ship,STEP,step} from '../src/sim.js'
import {profileMap} from '../src/waterline.js'
import {wakeTrace} from '../src/traces.js'

const m=profileMap().image
const raw=Float32Array.from(m.data,v=>DataUtils.fromHalfFloat(v))
// Bilinear half-float sampling at the same texel centres as the water.
function contact(x,y,z){
 const d=Math.abs(z)-Math.abs(x)
 const X=Math.max(0,Math.min(m.width-1,(d+16)*4)),Y=Math.max(0,Math.min(m.height-1,(y+2.5)*4))
 let halfBeam=0,normal=0
 for(const i of [0,1])for(const j of [0,1]){
  const a=Math.floor(X)+i,b=Math.floor(Y)+j
  const f=(1-Math.abs(a-X))*(1-Math.abs(b-Y))
  if(f<1e-9)continue
  const pos=(b*m.width+a)*4+(z<0?0:2)
  halfBeam+=raw[pos]*f;normal+=raw[pos+1]*f
 }
 return (Math.abs(x)-halfBeam+Math.max(d-110,0))*normal
}

test('the foam follows the actual stem, flared shoulder and counter as the ship pitches and heels',()=>{
 assert.ok(raw.every(Number.isFinite))
 const pose=new Euler(.0026,0,-.012,'YXZ')
 const c=Math.cos(pose.x),s=Math.sin(pose.x),a=Math.cos(pose.z),b=Math.sin(pose.z)
 for(let i=0;i<=2048;i++){
  const section=frame(i*sideLength/2048)
  for(const h of [-2.5,-1.3,-.91,-.125,0,.295,.64,1.11,1.77,3.163,4]){
   const p=new Vector3(...skin(section,h,i%2?-1:1)).applyEuler(pose)
   const y=p.y*c+p.z*s
   const gap=contact(p.x*a+y*b,y*a-p.x*b,p.z*c-p.y*s)
   assert.ok(Math.abs(gap)<.06,'gap '+gap+' m near frame '+i+' at height '+h)
  }
 }
})
test('waterline lookup has no seam across the midbody and no strip of foam extending beyond the ship',()=>{
 for(let x=-19;x<=19;x+=.25)for(let y=-2.45;y<3.99;y+=.32){
  assert.ok(Math.abs(contact(x,y,-.001)-contact(x,y,.001))<.01)
  assert.ok(contact(x,y,156)>40&&contact(x,y,-310)>180)
 }
 assert.ok(contact(15.5,0,0)<.01)
})

function sample(w,x,z){
 const {image}=w.map,n=image.width
 const i=n/2+Math.floor((x-w.origin.value.x)/2),j=n/2+Math.floor((z-w.origin.value.y)/2)
 assert.ok(i>=0&&i<n&&j>=0&&j<n)
 const k=(j*n+i)*4
 return image.data[k]*.632+image.data[k+1]*.628
}
test('the screw race and shoulder waves meet, spread and subside without leaving dark channels',()=>{
 const s=ship(1),w=wakeTrace()
 s.x=s.z=s.yaw=0
 w.update(s)
 for(let x=-14;x<=14;x++)for(let z=105;z<141;z+=3)
  assert.ok(sample(w,x,z)>60,'dry strip at '+x+','+z)
 assert.ok(sample(w,0,104)>sample(w,0,212)*2)
 // Follow the widening strip over one full eddy rather than requiring
 // a particular amplitude at a single point of the rolling shoulder.
 for(const x of [-27,27]){
  let spreading=0
  for(let j=0;j<20;j++)spreading+=sample(w,x,190+j*2)-sample(w,x,100+j*2)
  assert.ok(spreading/20>48)
 }
 assert.equal(sample(w,72,179),0)
 s.docked=true;w.update(s)
 assert.equal(w.map.image.data.some(v=>v>0),false)
})
test('replaying a turn restores the identical wake after the water patch has moved',()=>{
 const s=ship(1),w=wakeTrace()
 s.wheel=-20
 for(let i=0;i<Math.round(12/STEP);i++)step(s)
 w.update(s)
 const previous={...s},image=w.map.image.data.slice(),origin=w.origin.value.clone()
 for(let i=0;i<Math.round(10/STEP);i++)step(s)
 w.update(s)
 assert.ok(origin.distanceTo(w.origin.value)>90)
 w.update(previous)
 assert.ok(origin.equals(w.origin.value))
 assert.ok(image.every((x,i)=>x===w.map.image.data[i]))
})
