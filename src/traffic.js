// The six narrow lanes have no centre barrier. The little cars are most
// visible against the sky when seen from the far side of the road.
import {road,anchor} from './gate-spec.js'
import * as T from 'three/webgpu'
import {attribute,positionLocal,vec3,fract} from 'three/tsl'
import {Kit,rand,panel,rgb} from './kit.js'

const cream=0xe4dbbd,glass=0x2a363a,rim=0xa19c8f
const paints=[0x254851,cream,0x802525,0x566042,0xa17242,0x2a2c30,0x476276,0x707168,0xd5aa4c,0x923329,0xefe5c9]
const sides=[-1,1],y=.071,lane=3.18,edge=1406
export function laneLines(k){
 const line=(x,z,w,d,c)=>panel(k,c,[[x,y,z],[x,y,z+d],[x+w,y,z+d],[x+w,y,z]])
 for(const s of sides){
  for(let x=-edge;x<edge;x+=17){
   line(x,s*.15-.078,17,.156,0xc99541)
   line(x,s*9.74-.07,17,.14,0xb6b199)
  }
  for(const n of [1,2])for(let x=-edge;x<edge;x+=13)
    line(x,s*n*lane-.072,3.74,.144,0xbbb39c)
 }
 for(let i=0;i<k.positions.length;i+=3)k.positions[i+1]+=road(k.positions[i])
}

export function vehicle(k,lod,rng,s,z,kind,nearRoad=false){
 const col=paints[Math.floor(rng()*paints.length)]
 const bus=kind===2,van=kind===1
 const half=bus?5.11:van?3.72:2.32+rng()*.47
 const width=bus||van?2.42:1.97
 const chassis=bus||van?.625:.401,top=bus?3.37:van?3.16:1.47
 // At range each car still moves in the correct lane with its own livery.
 lod?.box(col,0,y+top*.534,z,half*2,top*.79,width)
 const box=(c,x,h,w,l,d=width)=>k.box(c,s*x,y+h,z,w,l,d)
 const flat=(c,x,h,w,d=width)=>panel(k,c,[[x-w/2,y+h,z-d/2],[x-w/2,y+h,z+d/2],[x+w/2,y+h,z+d/2],[x+w/2,y+h,z-d/2]])
 flat(0x251f22,-.39,.021,2*half+.26,width+.3)
 for(const end of sides)box(0x1c1b1c,end*half*.646,chassis*.55,chassis*2,chassis*1.11,width-.061)
 if(bus){
  box(cream,0,1.18,half*2,1.39)
  box(0x7b3326,0,1.68,half*2+.025,.28,width+.04)
  box(glass,0,2.42,half*2,1.21,width-.07)
  for(let j=-4;j<=4;j++)box(cream,j*1.04,2.43,.146,1.23)
  box(cream,0,3.14,half*2,.46)
 }else if(van){
  box(0xb8ae96,-1.03,1.84,2*half-2.02,2.6)
  box(col,half-1,1.03,2,1.16)
  box(glass,half-1,1.97,1.94,.8,width-.2)
  box(col,half-1,2.46,2.02,.19,width-.06)
  box(0x3a3632,-half*.4,.494,1.71,.865,width-.05)
  box(0x454039,half-1.04,.474,.836,.859,width-.05)
  box(0x6b685f,-half-.01,1.821,.046,2.527,width-.076)
  for(const a of sides){
   k.box(cream,s*(-half-.035),y+1.833,z+a*.587,.048,2.363,1.134)
   k.box(0x68645d,s*(-half-.071),y+1.815,z+a*.217,.05,2.204,.052)
   for(const h of [1.05,2.68])k.box(rim,s*(-half-.068),y+h,z+a*1.061,.083,.102,.273)
   k.box(0x363d45,s*(half-.915),y+1.997,z+a*(width/2-.067),1.53,.51,.107)
  }
 }else{
  box(col,0,.662,2*half,.641)
  // Sloping windshield, broad hood and the occasional white vinyl roof.
  const back=-1.52-rng()*.4,front=1.06,t=.92,b=width*.46
  box(col,0,1.216,.077,.52,width*.927)
  for(const a of sides){
   panel(k,glass,[[back,y+t,z+a*b],[front,y+t,z+a*b],[.55,y+top,z+a*b*.91],[back+.46,y+top,z+a*b*.91]],a<0)
  }
  for(const [x,X] of [[back,back+.46],[front,.55]])
   panel(k,glass,[[x,y+t,z+b],[x,y+t,z-b],[X,y+top,z-b*.91],[X,y+top,z+b*.91]],x<0)
  box(rng()>.54?cream:col,(back+1.01)*.5,top,.09-back,.13,width*.88)
 }
 if(nearRoad){
  const r=chassis*.971,offset=width*.48
  for(const end of sides){
   const x=end*half*.646
   for(const u of sides){
    const z1=z+u*offset
    k.rod(0x181617,[x,y+r,z1-u*.235],[x,y+r,z1+u*.109],r,r*2,10)
    k.rod(0x92908c,[x,y+r,z1+u*.111],[x,y+r,z1+u*.169],r*.55,r*1.1,8)
   }
   box(0xd7bd65,end*(half+.067),chassis+.246,.047,.135,.329)
  }
  if(!bus&&!van){
   for(const u of sides){
    k.box(0xaaa69b,0,y+.811,z+u*width*.503,half*1.87,.051,.061)
    k.box(0x92928b,s*.459,y+1.141,z+u*width*.542,.209,.122,.199)
    k.box(0xafaba5,s*-.587,y+.919,z+u*width*.499,.266,.064,.069)
   }
   box(0x363435,half+.024,.732,.049,.283,1.12)
   for(let i=0;i<3;i++)box(0xb2b0a6,half+.054,.632+i*.093,.047,.031,1.085)
  }
 }
 for(const a of sides){
  box(rim,a*half,chassis+.09,.12,.15)
  const h=chassis+.374
  for(const b of sides)k.box(a>0?rgb(0xffda92,4.24):rgb(0xf92d11,2.4),a*s*(half+.03),y+h,z+b*width*.37,.08,.152,.373)
 }
}
export function roadTraffic(root,clock){
 const k=new Kit(),lod=new Kit(),data=[],low=[],rng=rand(430192)
 for(const s of sides)for(let n=0;n<3;n++){
  const count=(s===1?17:12)+3*n,speed=(24.6-n*3.12+rng()*.56)*s
  const step=2*edge/count,offset=rng()
  for(let j=0;j<count;j++){
   const x=(j+offset+(rng()-.5)*.69)*step
   vehicle(k,lod,rng,s,s*lane*(n+.5),n===2&&j===2?2:n>0&&rng()<.174?1:0)
   while(data.length<k.positions.length*2/3)data.push(x,speed)
   while(low.length<lod.positions.length*2/3)low.push(x,speed)
  }
 }
 const mat=new T.MeshLambertNodeMaterial({vertexColors:true})
 const run=attribute('laneRun','vec2')
 const x=fract(run.x.add(clock.mul(run.y)).div(2*edge)).mul(2*edge).sub(edge)
 const ax=x.abs(),height=ax.min(anchor).mul(ax.min(anchor)).mul(-.00000986).add(75.92).sub(ax.sub(anchor).max(0).mul(.028))
 mat.positionNode=positionLocal.add(vec3(x,height,0))
 const full=k.finish(root,mat),simple=lod.finish(root,mat)
 for(const [m,run] of [[full,data],[simple,low]]){
  m.geometry.setAttribute('laneRun',new T.Float32BufferAttribute(run,2))
  m.layers.set(1)
  m.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,79,0),edge+9)
 }
 return eye=>{
  const close=Math.abs(eye.z)<535&&Math.abs(eye.x)<1980
  full.visible=close;simple.visible=!close
 }
}

// The upper deck runs into San Francisco, the lower one takes the
// outbound lanes. Cars stay in the same lane through the change of
// bearing at E9 and follow the vertical curve at the suspension spans.
export function crossingCars(root,config){
 const {start,end,sign,roadway,step}=config,run=end-start
 const models=[],cars=[],rng=rand(sign>0?3688:5460)
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 const maxRange=2180
 const near=new T.Group(),space=new T.Group()
 root.add(near,space)
 const plate=new T.Matrix4()
 const kitParent=new T.Group()
 for(let i=0;i<10;i++){
  const full=new Kit(),mid=new Kit()
  vehicle(full,mid,rng,1,0,i===9?2:i>=7?1:0,true)
  const body=full.finish(kitParent,mat).geometry
  const block=mid.finish(kitParent,mat).geometry
  models.push({body,block,count:0})
 }
 for(const s of sides)for(let lane=0;lane<5;lane++){
  const d=(lane-2)*3.45*s
  const speed=s*(24.22-lane*1.63+rng()*.66)
  const n=Math.round(run/(step*(s===sign?1:1.16))*(1.24-.076*lane))
  const sep=run/n,offset=rng()
  for(let j=0;j<n;j++){
   const model=models[j===2&&lane===4?9:Math.floor(rng()*(lane>1?9:7))]
   cars.push({s,d,speed,model,station:(j+offset+(rng()-.5)*.75)*sep,h:s===sign?0:-8.1534})
   model.count++
  }
 }
 for(const obj of models){
  const add=(scene,g)=>{
   const m=new T.InstancedMesh(g,mat,obj.count)
   m.layers.set(1);m.frustumCulled=false;m.castShadow=false
   m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(m)
   return m
  }
  obj.near=add(near,obj.body);obj.far=add(space,obj.block)
 }
 const radius=maxRange+Math.abs(end-start)*.54
 return (eye,time,density,low)=>{
  const range=low?1180:maxRange
  near.visible=space.visible=Math.abs(eye.z)<range+260&&Math.abs(eye.x-(start+end)/2)<radius
  if(!near.visible)return
  for(const obj of models)obj.near.count=obj.far.count=0
  for(const car of cars){
   const {s,d,speed,model,station,h}=car
   const t=start+((station+speed*time)%run+run)%run
   if(Math.abs(eye.x-t)>range+60)continue
   const {x,y,z,angle,grade}=roadway(t)
   const r2=(eye.x-x)**2+(eye.z-z)**2
   if(r2>range*range||r2*density*density>22)continue
   const mesh=r2<(low?137:364)**2?model.near:model.far
   const c=Math.cos(angle),u=Math.sin(angle)
   plate.set(s*c,0,s*u,x+d*u, s*grade,1,0,y+h, -s*u,0,s*c,z+d*c, 0,0,0,1)
   mesh.setMatrixAt(mesh.count++,plate)
  }
  for(const obj of models)for(const mesh of [obj.near,obj.far]){
   mesh.visible=mesh.count>0
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
  }
 }
}
