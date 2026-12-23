import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readModel,skinRange} from './model-load.mjs'
import {climbing} from '../src/climb.js'
import {height,guide,deck,span,bottom,highest,pitch} from '../src/pilotage.js'
import {climbTime,crestAt,period,boarding} from '../src/boarding.js'
import {V} from '../src/kit.js'

const state=(grab,c)=>({t:grab+c,grab,misses:2,splash:0})
test('rising, falling and repeat transfers plant both wrists and both boots without a joint jump',async()=>{
 const man=await readModel('pilot'),pose=climbing(man)
 const starts=new Set()
 for(const swell of [0,1,3,6,8])for(const delta of [-1.4,-.79,0,.88,1.4]){
  const grab=crestAt+swell*period+delta
  assert.ok(boarding({...state(grab,0),grab:undefined}).canGrab)
  let prior={},initial,final
  for(let time=0;time<=Math.round(climbTime*60);time++){
   const c=time/60,{report,move,frame}=pose(state(grab,c))
   starts.add(frame.start)
   initial??=move.position.Pelvis.clone()
   final=move.position.Pelvis
   for(const {s,arm,foot} of report){
    assert.ok(arm.miss<.00025&&foot.miss<.00025,'unreachable at '+grab+' + '+c)
    for(const part of ['Ankle','Wrist','Knee','Elbow']){
     const key=part+'_'+s,p=move.position[key]
     if(prior[key])assert.ok(prior[key].distanceTo(p)<.137,key+' jumps at '+grab+' + '+c)
     prior[key]=p.clone()
    }
   }
   const {t,p,top,start,load,where}=frame
   if(p<1.5||p>top-5)continue
   const arms=report.filter(o=>o.arm.lift<.00001&&o.arm.tick===0)
   const feet=report.filter(o=>o.foot.lift<.00001&&o.foot.tick===0)
   assert.ok(arms.length&&feet.length)
   for(const {s,k,arm} of arms){
     const r=guide(start+arm.index+4.5,t,load,where).add(V(k*(span+.056),-.012,-.065))
     assert.ok(r.distanceTo(move.position['Wrist_'+s])<.00025)
   }
   for(const {s,foot} of feet){
    assert.ok(Math.abs(move.position['Ankle_'+s].y-height(start+foot.index)-.1004)<.00025)
   }
  }
  assert.ok(initial.z<-.56&&final.z>.48&&final.y>deck+.78)
 }
 assert.ok(starts.size>=3)
})
test('the load-bearing sole sits on the actual tread and a boot clears the last step',async()=>{
 const man=await readModel('pilot'),pose=climbing(man)
 for(const c of [1.5,3.42,5.2,7.7,8.32]){
  const {frame,report}=pose(state(crestAt,c))
  man.figure.updateMatrixWorld(true)
  const {k,foot}=report.find(r=>r.foot.tick===0)
  const {min,count}=skinRange(man.parts.Sole,p=>p.x*k>0&&p.z>-.153&&p.z<-.08)
  assert.ok(count>12&&Math.abs(min.y-height(frame.start+foot.index))<.0027)
 }
 const {move}=pose(state(crestAt,climbTime))
 assert.ok([move.position.Ankle_l,move.position.Ankle_r].every(v=>v.z>0&&v.y>deck))
})

import {PerspectiveCamera,Group,Ray,DoubleSide,Raycaster} from 'three/webgpu'
import {direct} from '../src/cameras.js'
import {boardView} from '../src/transfer.js'
import {passage,ladderX,across} from '../src/pilotage.js'
test('near-plane corners of the boarding camera clear the hull through an ultrawide climb',async()=>{
 const pose=climbing(await readModel('pilot'))
 for(const ratio of [4/3,16/9,21/9,32/9]){
  const cam=new PerspectiveCamera(58,ratio,.22,20500)
  const world={ship:{root:new Group()},launch:{}}
  for(let j=-120;j<=Math.round(climbTime*30);j++){
    const s={level:0,...state(crestAt,j/30)}
    if(j<0)delete s.grab
    const {frame,move}=pose(s)
    world.launch.pose=()=>boardView(frame,passage(move.position.Pelvis))
    direct({s,mode:'playing'},cam,world,s)
    for(const x of [-1,1])for(const y of [-1,1]){
     const p=V(x,y,-1).unproject(cam)
     assert.ok(p.x>ladderX+.012,'hull clip at '+ratio+' '+s.t+' '+p.x)
    }
    const face=passage(move.position.Head).project(cam)
    assert.ok(Math.abs(face.x)<1&&Math.abs(face.y)<1,'face outside frame at '+ratio+' '+s.t)
  }
  direct({s:{level:1},mode:'playing',preset:{pos:[0,2,5],look:[0,2,0]}},cam,world,{})
  assert.equal(cam.near,.22)
 }
})

test('the pose buffer follows the moving ship across seeks in one render frame',async()=>{
 const {Group,Texture,Matrix4}=await import('three/webgpu')
 const {seaman}=await import('../src/crewman.js')
 const {figure:scene}=await readModel('pilot')
 const tex=new Texture(),ship=new Group(),gate=new Group()
 ship.add(gate)
 const person=seaman(gate,{pilot:{scene},melton:tex,ribbed:tex,hide:tex,weathered:tex,iris:tex,pores:tex},false)
 const pose=climbing(person)
 gate.rotation.y=-Math.PI/2
 for(const t of [0,5.5,8,11.3,.1]){
   ship.position.set(226,0,1430-t*15)
   pose(state(6.63,t))
   person.sync()
   for(const part of Object.values(person.parts)){
    const {bones,boneInverses,boneMatrices}=part.skeleton
    const i=bones.findIndex(b=>b.name==='Pelvis')
    const recorded=new Matrix4().fromArray(boneMatrices,i*16)
    recorded.multiply(boneInverses[i].clone().invert())
    assert.ok(V().setFromMatrixPosition(recorded).distanceTo(bones[i].getWorldPosition(V()))<.0002)
   }
 }
})

test('fingertips, cuffs, toes and wool clear the treads at the two crossings of each stride',async()=>{
 // Correct IK targets alone can still put the front of a shoe through the step.
 // Sample the actual skin at transfer, first pull, planted toe and spreaders.
 const man=await readModel('pilot'),pose=climbing(man)
 // Include the moments at which the leading boot passes the last tread.
 // The launch's vertical position affects the number of steps.
 const phases=[
  [-1.39,[.282,.728,4.933,6.237,10.452,10.463,10.479]],
  [-1.05,[10.407,10.424,10.437]],
  [0,[.28,.461,.55,.677,.73,.88,1.25,1.29,2.8,4.933,6.237,8.17,10.451,10.474,10.489]],
  [.34,[10.491,10.509,10.526]],
  [1.39,[.278,.729,1.333,6.24,10.532,10.542,10.554,10.563]]
 ]
 for(const [delta,samples] of phases){
  for(const elapsed of samples){
   const {frame:f}=pose(state(crestAt+delta,elapsed))
   man.figure.updateMatrixWorld(true)
   const steps=Array.from({length:highest+1},(_,i)=>guide(i,f.t,f.load,f.where))
   for(const name of ['Hide','Coat','Jean','Sole']){
    const margin=name==='Coat'||name==='Jean'?.004:.0015
    const {count}=skinRange(man.parts[name],p=>{
     if(p.z<-.25)return false
     const i=Math.round((p.y-bottom+.016)/pitch),step=steps[i]
     if(!step)return false
     const dy=step.y-p.y
     return dy>margin&&dy<.032-margin&&Math.abs(p.z-step.z)<.06-margin
       &&Math.abs(p.x-step.x)<(i%8===4?.909:.277)-margin
    })
    assert.equal(count,0,name+' crossed wood at '+delta+' s from crest, '+elapsed+' s after grab')
   }
  }
 }
})

test('the lens keeps the pilot’s gaze in view between pulls on the lower ladder',async()=>{
 const pose=climbing(await readModel('pilot'))
 let seen=0,longest=0,blocked=0
 for(let i=0;i<220;i++){
  const {frame,move}=pose(state(crestAt,i/40))
  const p=move.position,cam=across(boardView(frame,passage(p.Pelvis))[0])
  const ray=new Ray(cam,p.Eye_r.clone().sub(cam).normalize())
  const behind=V(0,0,1).applyQuaternion(move.rotations.Head).dot(ray.direction)>.14
  const hidden=(a,b,r)=>ray.distanceSqToSegment(p[a+'_r'],p[b+'_r'])<r*r
  if(behind||hidden('Shoulder','Elbow',.082)||hidden('Elbow','Wrist',.071)||hidden('Wrist','Middle1',.048)){
   longest=Math.max(longest,++blocked)
  }else{seen++;blocked=0}
 }
 assert.ok(seen>=126&&longest<=22,'visible in '+seen+' samples, obscured up to '+longest/40+' s')
})

test('the short temple hair sits against both cheeks without gaps or floating tips',async()=>{
 const {Mesh,BufferGeometry,Float32BufferAttribute,MeshBasicMaterial}=await import('three/webgpu')
 const {parts}=await readModel('pilot'),ray=new Raycaster()
 // Sample the exported skin in the head's rest frame. Deform only once
 // since the scalp and upper cheek are attached to the same joint.
 function surface(part){
  const geometry=new BufferGeometry()
  const positions=[],point=V()
  for(let i=0;i<part.geometry.attributes.position.count;i++){
   part.getVertexPosition(i,point).applyMatrix4(part.matrixWorld)
   positions.push(point.x,point.y,point.z)
  }
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3))
  geometry.setIndex(part.geometry.index)
  return new Mesh(geometry,new MeshBasicMaterial({side:DoubleSide}))
 }
 const face=surface(parts.Face),hair=surface(parts.Tufts)
 for(const side of [-1,1])for(const y of [1.65,1.657,1.665,1.672])for(const z of [.069,.073,.077]){
  ray.set(V(side*.128,y,z),V(-side,0,0))
  const skin=ray.intersectObject(face)[0],root=ray.intersectObject(hair)[0]
  const depth=skin?.distance-root?.distance
  assert.ok(depth>.00025&&depth<.008,'bad hairline at '+[side,y,z]+' with thickness '+depth)
 }
})

test('the coat covers the upper thigh as the trailing foot leaves the launch',async()=>{
 const man=await readModel('pilot'),pose=climbing(man),probe=new Raycaster()
 const {Coat,Jean}=man.parts
 Coat.material.side=Jean.material.side=DoubleSide
 for(const c of [.52,.76,1.03,3.31]){
  const {move}=pose(state(crestAt,c)),p=move.position
  man.figure.updateMatrixWorld(true)
  Coat.computeBoundingSphere();Jean.computeBoundingSphere()
  const offset=V(-.9,.025,-.05)
  const thigh=p.Hip_r.clone().lerp(p.Knee_r,.34)
  probe.set(thigh.add(offset),offset.negate().normalize())
  const wool=probe.intersectObject(Coat)[0],leg=probe.intersectObject(Jean)[0]
  assert.ok(wool&&leg&&leg.distance-wool.distance>.013,'hem collision at '+c)
 }
})

test('the ankle bends below the trouser cuff without driving the boot shaft through the shin',async()=>{
 // Reconstruct this volume from the compressed mesh. The trouser leg is
 // elliptical in the shin frame, independent of toe and sole orientation.
 const man=await readModel('pilot'),pose=climbing(man)
 const vertex=V(),boot=man.parts.Hide,wool=man.parts.Jean
 const at=(m,i)=>m.getVertexPosition(i,vertex).applyMatrix4(m.matrixWorld)
 function rings(mesh,s,yMin,yMax){
  const indices=[]
  for(let i=0;i<mesh.geometry.attributes.position.count;i++){
   const p=at(mesh,i)
   if(p.x*s>0&&p.y>yMin&&p.y<yMax)indices.push(i)
  }
  assert.ok(indices.length>100)
  return indices
 }
 const legs=['l','r'].map((side,i)=>({
  side,sign:1-2*i,
  shaft:rings(boot,1-2*i,.169,.241),
  cloth:rings(wool,1-2*i,.148,.269)
 }))
 for(const grab of [crestAt-1.39,6.8,crestAt+1.39]){
  for(const c of [0,.287,.4,.69,.782,1.13,1.64,3.7,4.186,5.27,6.684,8.82,9.62,10.57,11.146]){
   const {move}=pose(state(grab,c))
   man.figure.updateMatrixWorld(true)
   for(const {side,sign,shaft,cloth} of legs){
    const inv=move.rotations['Knee_'+side].clone().invert(),ankle=move.position['Ankle_'+side]
    const point=(mesh,i)=>at(mesh,i).sub(ankle).applyQuaternion(inv)
    const radius=p=>Math.hypot(p.x+sign*.021*p.y,.85*(p.z-.015-(p.y-.03)*.071))
    let minimum=Infinity,maximum=0
    for(const i of cloth){
     const p=point(wool,i)
     if(p.y>.046&&p.y<.147)minimum=Math.min(minimum,radius(p))
    }
    for(const i of shaft){
     const p=point(boot,i)
     maximum=Math.max(maximum,radius(p))
    }
    assert.ok(maximum>.04&&minimum<.1&&minimum>maximum+.003,'boot clearance '+side+' at '+grab+' + '+c+' = '+(minimum-maximum))
   }
  }
 }
})
