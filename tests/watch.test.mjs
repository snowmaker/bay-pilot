import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readModel,skinRange} from './model-load.mjs'
import {onWatch} from '../src/crew.js'
import {V} from '../src/kit.js'
import {hands} from '../src/contact.js'

test('the compressed crewman has a complete skin with finger and eye joints',async()=>{
 const {parts,rig}=await readModel('pilot')
 for(const [side] of hands){
  for(const joint of ['Thumb1','Index3','Pinky3','Eye','Clavicle','Knee','Toe','Skirt'])
   assert.ok(rig[joint+'_'+side]?.isBone,joint)
 }
 let total=0
 for(const [name,mesh] of Object.entries(parts)){
  const {skinWeight,skinIndex,position}=mesh.geometry.attributes
  total+=mesh.geometry.index.count/3
  assert.equal(position.count,skinWeight.count,name)
  assert.equal(position.count,skinIndex.count,name)
  const max=mesh.skeleton.bones.length
  for(let j=0;j<position.count;j++){
    let weight=0
    for(let n=0;n<4;n++){
     weight+=skinWeight.getComponent(j,n)
     assert.ok(skinIndex.getComponent(j,n)<max)
    }
    assert.ok(Math.abs(weight-1)<.005,name+' invalid weighting at '+j)
  }
 }
 assert.ok(total>125000)
})

test('gloves remain on the rail and both boots stay on deck during a spoken hint',async()=>{
 const man=await readModel('pilot'),pose=onWatch(man)
 for(let i=0;i<=72;i++){
  const t=i*.15,move=pose({t,hintTime:2},t)
  for(const [side,sign] of hands){
   const w=move.position['Wrist_'+side]
   assert.ok(w.distanceTo(V(.236*sign,.9488,.499))<.0001,'wrist lift on '+side+' at '+t)
   assert.ok(Math.abs(move.position['Ankle_'+side].y-.099)<.0001)
  }
  if(i%9)continue
  man.figure.updateMatrixWorld(true)
  for(const [,sign] of hands){
   const palm=skinRange(man.parts.Hide,p=>p.x*sign>0&&p.z>.48&&p.z<.665&&p.y>.62)
   assert.ok(palm.count>400&&Math.abs(palm.min.y-.909)<.003)
   const sole=skinRange(man.parts.Sole,p=>p.x*sign>0)
   assert.ok(Math.abs(sole.min.y)<.0022)
  }
 }
})

test('a hint turns his head and moves his jaw, blinks close without time dependence',async()=>{
 const man=await readModel('pilot'),pose=onWatch(man)
 const speak=pose({t:2.29,hintTime:1},2.29)
 assert.ok(man.rig.Lid_l.rotation.x>.39&&man.rig.Lower_l.rotation.x<-.1)
 assert.ok(man.rig.Jaw.rotation.x>.001&&speak.rotations.Head.y<-.32)
 const first=speak.rotations.Lid_l.clone()
 pose({t:7,hintTime:1},7)
 assert.ok(Math.abs(man.rig.Lid_l.rotation.x)<.001&&man.rig.Jaw.rotation.x===0)
 pose({t:2.29,hintTime:1},2.29)
 assert.ok(speak.rotations.Lid_l.equals(first))
})
