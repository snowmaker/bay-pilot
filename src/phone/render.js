import {airshow} from './flyby.js'
import {Matrix4} from 'three'
import {solidVS,solidFS,skyVS,skyFS} from './optics.js'
import {lens} from './view.js'
import {bounds,culler} from './culling.js'
import {extra} from './models.js'
import {pairs} from './passage.js'
import {axisFor} from '../crossings.js'
import {deckX,deckY,scale,cargoZ} from '../tide.js'
import {halfEast} from '../east-spec.js'
import {half} from '../gate-spec.js'
import {halfWest} from '../west-spec.js'
import {clamp} from '../sim.js'

const PI=Math.PI
const matrix=(x=0,y=0,z=0,a=0,k=1)=>{
 const m=new Matrix4().makeRotationY(-a)
 if(k!==1)m.scale({x:k,y:k,z:k})
 return m.setPosition(x,y,z)
}
const identity=matrix()
const survey=Array.from({length:6},(_,i)=>{
 const r=axisFor(i)
 return matrix(0,0,0,r.angle).multiply(matrix(-r.x,0,-r.z))
})
const golden=[-half,half].map(x=>matrix(x))
const boats=[-74,74]
const gantries=cargoZ.map(z=>matrix(deckX,deckY,z,0,scale))
const hot={
 1:[.291,.083,0,.000133,.0,'sky-dawn',[.36,.346,.383]],
 2:[-.422,.294,0,.0029,1,'sky-dusk',[.018,.038,.072]],
 3:[.381,.754,1,.00016,.0,'sky-day',[.33,.472,.605]],
 4:[-.239,.108,0,.0003,.27,'sky-dusk',[.278,.214,.182]],
 5:[-.48,.085,0,.00019,.07,'sky-dawn',[.42,.296,.269]]
}
const table=Array.from({length:6},(_,i)=>pairs(i))

export function coastalView(gl,geometry,images){
 const view=lens(),maps={},meshes={},statistics={calls:0,triangles:0}
 const buf=new Float32Array(16),trail=new Float32Array(27)
 function shader(stage,source){
  const sh=gl.createShader(stage)
  gl.shaderSource(sh,source)
  gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  return sh
 }
 function program(vertex,pixel,names){
  const prog=gl.createProgram()
  for(const sh of [shader(gl.VERTEX_SHADER,vertex),shader(gl.FRAGMENT_SHADER,pixel)]){
   gl.attachShader(prog,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(prog)
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
  const u={}
  for(const name of ('eye sun air light boat body '+names).split(' '))u[name]=gl.getUniformLocation(prog,name)
  return {prog,u}
 }
 const steel=program(solidVS,solidFS,'vp model flip tex material')
 const bay=program(skyVS,skyFS,'inverseVP solar mirrored echo dome wind wake')
 const tex=gl.TEXTURE_2D
 function texture(photo){
  const map=gl.createTexture()
  gl.bindTexture(tex,map)
  gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo)
  gl.generateMipmap(tex)
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(tex,gl.TEXTURE_WRAP_S,gl.REPEAT)
  gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  return map
 }
 function bind(name,slot=0){
  gl.activeTexture(gl.TEXTURE0+slot)
  if(!maps[name]){
   maps[name]=texture(images[name])
   if(name==='wind'||name==='scrub')gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.REPEAT)
  }
  gl.bindTexture(tex,maps[name])
 }
 bind('wind')
 const cull=culler(),mirror=new Matrix4().makeScale(1,-1,1),clip=new Matrix4()
 function buffers(mesh,name){
  const {v,i,map}=mesh
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  const vb=gl.createBuffer(),ib=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,vb)
  gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW)
  for(const [slot,count,offset] of [[0,3,0],[1,3,12],[2,3,24],[3,2,36]]){
   gl.enableVertexAttribArray(slot)
   gl.vertexAttribPointer(slot,count,gl.FLOAT,false,44,offset)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW)
  gl.bindVertexArray(null)
  return {vao,map,groups:bounds(mesh,name)}
 }
 let target,wref=0,href=0,echo,depth
 function reflector(w,h){
  if(!target){
   target=gl.createFramebuffer()
   echo=gl.createTexture()
   depth=gl.createRenderbuffer()
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,target)
  if(wref!==w||href!==h){
   gl.activeTexture(gl.TEXTURE2);gl.bindTexture(tex,echo)
   gl.texImage2D(tex,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
   gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
   gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
   gl.texParameteri(tex,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
   gl.texParameteri(tex,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tex,echo,0)
   gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
   wref=w;href=h
  }
  gl.viewport(0,0,w,h)
  gl.clearColor(0,0,0,0)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 }
 function mat(location,m){
  buf.set(m.elements)
  gl.uniformMatrix4fv(location,false,buf)
 }
 function draw(name,model=identity,matId){
  if(!meshes[name])meshes[name]=buffers(geometry[name]||extra[name](),name)
  const {vao,groups,map}=meshes[name]
  let bound=false
  cull(clip,model,groups,(start,count)=>{
   if(!bound){
    if(map)bind(map)
    gl.uniform1f(steel.u.material,matId??(map?1:0))
    mat(steel.u.model,model)
    gl.bindVertexArray(vao)
    bound=true
   }
   gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,start*2)
   statistics.triangles+=count/3
   statistics.calls++
  })
 }
 function render(ship,mode,time,w,h,reflections=true){
  statistics.calls=statistics.triangles=0
  const title=mode==='title'
  const s=title?{...ship,level:1,x:-86,z:578-16*Math.sin(time*.076),yaw:.008,u:6.45,history:[]}:ship
  const {level,x,z,yaw}=s
  const aerial=mode==='chase'||level>=3
  const [angle,alt,day,haze,night,dome,air]=hot[level]
  const density=level===2?haze*(.9+.36*Math.sin(s.t*.148)):haze
  const sun=[Math.sin(angle)*Math.cos(alt),Math.sin(alt),-Math.cos(angle)*Math.cos(alt)]
  const c=Math.cos(yaw),sn=Math.sin(yaw)
  const local=matrix(x,.17*Math.sin(.86*time),z,yaw)
  view.set(s,mode,w,h,time)
  function use({prog,u}){
   gl.useProgram(prog)
   gl.uniform3f(u.eye,view.eye.x,view.eye.y,view.eye.z)
   gl.uniform3f(u.sun,...sun)
   gl.uniform3f(u.air,...air)
   gl.uniform4f(u.light,day,density,night,time)
   gl.uniform4f(u.boat,x,z,yaw,s.u)
   gl.uniform4f(u.body,c,sn,Math.min(1,Math.abs(s.r)*55+Math.abs(s.v)),level)
  }
  function scene(reflect){
   clip.copy(view.vp)
   if(reflect)clip.multiply(mirror)
   use(steel)
   gl.enable(gl.DEPTH_TEST)
   gl.uniform1f(steel.u.flip,reflect?-1:1)
   gl.uniform1i(steel.u.tex,0)
   mat(steel.u.vp,view.vp)
   bind('wind')
   if(level!==4&&!reflect){
    draw('land',survey[level],2)
    draw('city',survey[level],3)
   }
   if(level===1){
    for(const post of golden)draw('tower',post,4)
    draw('gate',identity,4)
    if(!reflect){draw('approach',identity,4);draw('fort')}
   }else if(level===2){
    for(const sign of [-1,1]){
     draw('bent',matrix(sign*halfEast))
     draw('arm',matrix(0,0,0,sign>0?0:PI))
    }
    draw('eastRoad')
   }else if(level===3){
    draw('sailboats')
    if(!reflect)airshow(s,draw)
    if(!reflect)draw('gate',survey[level],4)
   }else if(level===4){
    bind('quayside');draw('harbor',identity,9)
    draw('paving',identity,8);draw('yards');draw('stack')
    if(!reflect)for(const z of [-98,0,98])draw('gantry',matrix(-187,3,z,PI))
   }else if(level===5){
    for(const sign of [-1,1])draw('west',matrix(sign*halfWest))
    draw('westRoad')
   }
   for(const b of table[level]){
    const dist=Math.hypot(b.x-view.eye.x,b.z-view.eye.z)
    if(dist>1650||b.z>view.eye.z+70)continue
    const size=clamp(dist*.0048,1,3)
    draw(b.red?'red':'green',matrix(b.x,.25*Math.sin(time+b.x),b.z,0,size),6)
   }
   if(level===4&&!reflect){
    for(const arm of boats)draw('tug',local.clone().multiply(matrix(29,0,arm,-PI/2)),7)
   }
   if(aerial||title||!reflect){
    draw('hull',local)
    if(!reflect){
     draw('deck',local)
     draw('rail',local,5)
     draw('detail',local,5)
     draw('hatches',local)
    }
    if(aerial||title){
     draw('house',local)
     draw('funnel',local)
     if(!reflect)draw('houseParts',local,5)
    }
    if(level===5){
     for(const anchor of gantries)draw('gantry',local.clone().multiply(anchor),5)
    }else draw('cargo',local)
   }
  }
  if(reflections){
   const scale=Math.min(.48,390/Math.max(w,h))
   reflector(Math.round(w*scale),Math.round(h*scale))
   scene(true)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  }
  gl.viewport(0,0,w,h)
  gl.clearColor(.03,.04,.07,1)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  // Draw the full-screen sea and sky at far depth after the ship. The GPU
  // can reject expensive water pixels hidden by the deck before shading.
  scene(false)
  gl.depthFunc(gl.LEQUAL)
  gl.bindVertexArray(null)
  use(bay)
  mat(bay.u.inverseVP,view.inverse)
  bind(dome)
  bind('wind',1)
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(tex,echo||maps.wind)
  gl.uniform1i(bay.u.dome,0);gl.uniform1i(bay.u.wind,1);gl.uniform1i(bay.u.echo,2)
  gl.uniform1f(bay.u.mirrored,reflections?1:0)
  gl.uniform1f(bay.u.solar,angle)
  for(let j=0;j<9;j++){
   const n=s.history.length-1-j*36
   const p=s.history[Math.max(0,n)]||s
   const d=86+Math.max(0,-n)*.3*s.u
   trail[j*3]=p.x-d*Math.sin(p.yaw)
   trail[j*3+1]=p.z+d*Math.cos(p.yaw)
   trail[j*3+2]=j/8
  }
  gl.uniform3fv(bay.u.wake,trail)
  gl.drawArrays(gl.TRIANGLES,0,3)
  statistics.calls++;statistics.triangles++
  gl.depthFunc(gl.LESS)
  return statistics
 }
 return {render,view,statistics}
}
