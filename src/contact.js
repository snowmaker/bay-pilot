// Analytic two-link solver. Work in the actor's own metric frame to keep
// sub-centimetre hand contacts accurate several kilometres from the Gate.
// The bind pose uses translations only and the skin matrices
// are managed by the glTF loader, including per-mesh quantization.
import * as T from 'three/webgpu'
import {V} from './kit.js'
const Id=()=>new T.Quaternion()
const euler=new T.Euler(),m=new T.Matrix4()
export const turn=(x=0,y=0,z=0)=>Id().setFromEuler(euler.set(x,y,z,'YXZ'))
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const align=(a,b)=>Id().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())
const relative=(parent,q)=>parent.clone().invert().multiply(q)
export const hands=[['l',1],['r',-1]]
const fingers=['Index','Middle','Ring','Pinky']
export function body(rig){
 const rotations={},position={},original={}
 for(const [name,bone] of Object.entries(rig)){
  position[name]=V();rotations[name]=Id();original[name]=bone.position.clone()
 }
 const world=(key,q)=>{
  const b=rig[key],parent=b.parent?.name
  if(parent&&position[parent]){
   b.quaternion.copy(relative(rotations[parent],q))
   position[key].copy(b.position).applyQuaternion(rotations[parent]).add(position[parent])
  }else{
   b.quaternion.copy(q)
   position[key].copy(b.position)
  }
  rotations[key].copy(q)
 }
 function local(key,q){
  const parent=rotations[rig[key].parent.name]
  world(key,parent.clone().multiply(q))
 }
 // Return an unrotated joint location after a parent moved.
 function base(key){
  const b=rig[key],par=b.parent.name
  return original[key].clone().applyQuaternion(rotations[par]).add(position[par])
 }
 function begin(p,yaw,spine,chest,neck,look,gaze=turn()){
  rig.Pelvis.position.copy(p)
  world('Pelvis',yaw)
  local('Loin',spine);local('Spine',chest);local('Chest',neck);local('Neck',look[0]);local('Head',look[1])
  local('Eye_l',gaze);local('Eye_r',gaze)
 }
 const lower=(s,arm)=>arm?['Shoulder_'+s,'Elbow_'+s,'Wrist_'+s,'Sleeve_'+s]:['Hip_'+s,'Knee_'+s,'Ankle_'+s,'Kneecap_'+s]
 function bend(s,isArm,goal,pole,endRot){
  const [root,mid,end,cloth]=lower(s,isArm)
  const a=base(root),d=goal.clone().sub(a)
  const one=original[mid],two=original[end],x=one.length(),y=two.length()
  const reach=d.length(),distance=clamp(reach,Math.abs(x-y)+.001,x+y-.00014)
  d.normalize()
  const cosine=(distance*distance+x*x-y*y)/(2*distance)
  const arm=pole.addScaledVector(d,-pole.dot(d)).normalize().multiplyScalar(Math.sqrt(Math.max(0,x*x-cosine*cosine))).addScaledVector(d,cosine)
  const fore=d.multiplyScalar(distance).sub(arm)
  const q=align(one,arm),r=align(two,fore)
  world(root,q)
  world(mid,r)
  // Half angle joints keep the outside of the cloth from collapsing into
  // a point. The hand and the shoe use the specified contact orientation.
  world(cloth,q.clone().slerp(r,.5))
  if(isArm)world('Gusset_'+s,rotations['Clavicle_'+s].clone().slerp(q,.51))
  world(end,endRot)
  return Math.max(0,reach-x-y)
 }
 function foot(s,goal,endRot,pole,pleat=0){
  const miss=bend(s,false,goal,pole,endRot)
  local('Toe_'+s,turn())
  const key='Skirt_'+s
  const A=position['Hip_'+s],B=position['Knee_'+s]
  const rise=clamp(1+(B.y-A.y)/.421,0,1.07)
  const gather=rise*pleat
  const lateral=(B.x-A.x)*gather
  // The skirt drapes outside the thigh even before the knee rises.
  // Once bent, roll the hem diagonally out of the way of the boot.
  const drape=(B.x-A.x)*pleat*.365*Math.max(0,1-rise)
  rig[key].position.copy(original[key]).add(V(lateral*.458+drape,.147*gather,.068*gather))
  local(key,turn(-.68*gather,0,lateral*1.96))
  return miss
 }
 function hand(s,goal,endRot,pole,grip=.4){
  const miss=bend(s,true,goal,pole,endRot),sign=s==='l'?1:-1
  for(let i=0;i<4;i++){
   const k=fingers[i],spread=i===0?-.037:(i-1)*.043
   const close=grip*(.961+.03*i)
   local(k+'1_'+s,turn(-.184+.811*close,sign*spread*(1-grip)))
   local(k+'2_'+s,turn(.962*close))
   local(k+'3_'+s,turn(.527*close))
  }
  local('Thumb1_'+s,turn(.225+.438*grip,-.095*sign*grip,sign*(.23+.252*grip)))
  local('Thumb2_'+s,turn(.01,.763*sign*grip))
  local('Thumb3_'+s,turn(.073,.481*sign*grip))
  return miss
 }
 function expression(closure,mouth=0){
  local('Jaw',turn(mouth*.069))
  for(const [s] of hands){
   local('Lid_'+s,turn(closure*.435))
   local('Lower_'+s,turn(-closure*.125))
  }
 }
 function palm(s){
  const side=s==='l'?1:-1
  local('Thumb1_'+s,turn(-.448,-.199*side,-.128*side))
  local('Thumb2_'+s,turn(-.029,.033*side))
  local('Thumb3_'+s,turn(-.011,.068*side))
 }
 return {begin,palm,expression,local,world,hand,foot,position,rotations,base,original}
}

// Unequal intervals, fast shut and slow reopen. No state to drift on replay.
export function blink(t){
 const k=Math.round((t-2.29)/4.35)
 const d=t-(2.29+k*4.35+.71*Math.sin(k*1.377)+.421*Math.sin(k*1.939))
 const u=clamp(1-Math.abs(d)/(d<0?.093:.155),0,1)
 return u*u*(3-2*u)
}
