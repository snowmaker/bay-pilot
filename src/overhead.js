import * as T from 'three/webgpu'
import {positionLocal,vec4,uniform,texture} from 'three/tsl'
import {apexX,topY,cargoZ} from './tide.js'
import {clamp} from './sim.js'
import {V,mesh} from './kit.js'
const $=id=>document.getElementById(id)
const mark=t=>t===null?'—':Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
const set=(id,text)=>{const el=$(id);if(el.textContent!==text)el.textContent=text}
export function topCamera(camera,ship,index){
 const pos=ship.root.localToWorld(V(apexX+4.69,topY-3.837,cargoZ[index]+.63))
 camera.position.copy(pos)
 camera.up.set(Math.sin(-ship.root.rotation.y),0,-Math.cos(-ship.root.rotation.y))
 camera.lookAt(pos.x,pos.y+1,pos.z)
 camera.updateMatrixWorld(true)
}
function viewfinder(world,camera){
 const {scene,ocean,ship}=world
 const capture=new T.PerspectiveCamera(108,1.6,.058,20100)
 capture.layers.set(5)
 const film=new T.RenderTarget(480,300,{type:T.HalfFloatType,depthBuffer:true})
 const pos=uniform(new T.Vector4())
 const material=new T.MeshBasicNodeMaterial({fog:false,depthTest:false,depthWrite:false,transparent:true})
 material.vertexNode=vec4(positionLocal.xy.mul(pos.zw).add(pos.xy),0,1)
 material.colorNode=texture(film.texture).rgb
 const frame=mesh(scene,new T.PlaneGeometry(2,2),material)
 frame.frustumCulled=false;frame.renderOrder=900;frame.layers.set(2)
 camera.layers.enable(2)
 let previous=''
 return {frame,render(renderer,i){
   frame.visible=false
   const key=innerWidth+' '+innerHeight
   if(previous!==key){
    const box=$('skyPort').getBoundingClientRect()
    pos.value.set((2*box.left+box.width)/innerWidth-1,1-(2*box.top+box.height)/innerHeight,box.width/innerWidth,box.height/innerHeight)
    previous=key
   }
   topCamera(capture,ship,i)
   ocean.sea.visible=false
   renderer.setRenderTarget(film)
   renderer.render(scene,capture)
   renderer.setRenderTarget(null)
   ocean.sea.visible=true
   frame.visible=true
 }}
}
export function overhead(renderer,world,camera){
 let inset
 return (game,c)=>{
  const s=game.s,active=s.level===5&&game.mode==='playing'&&!game.preset&&(s.cleared<4||s.z> -152)
  const panel=$('tidePanel')
  panel.hidden=!active
  if(inset)inset.frame.visible=false
  if(!active)return
  const done=c.cleared===4,close=s.z<=455&&!done
  const cm=Math.round(c.gap*100),overdue=s.t>c.to
  $('skyPort').hidden=!close
  $('forecast').hidden=close||done
  $('levelTime').hidden=done
  set('levelTime','Low water   '+mark(c.from)+' – '+mark(c.to))
  set('forecast',overdue?'Tide rising':(c.start===null?'Out of range':'ETA   '+mark(c.start)+' – '+mark(c.end)))
  set('skyNo','Crane '+c.index+' / 4   ·   '+(c.under?'Passing':Math.max(0,Math.round(c.top.z-15.5))+' m'))
  const inches=x=>(Math.abs(x)/.0254).toFixed(1)+' in'
  set('above',done?'All clear':c.gap<0?(s.t<c.slack?'Fall needed':'Too high by'):'Headroom')
  set('gap',done?inches(c.min)+' min':Math.abs(cm)>35?Math.abs(cm)+' cm':inches(c.gap))
  panel.classList.toggle('short',!done&&cm<0)
  panel.classList.toggle('onTime',!c.early&&!c.late)
  if(close){
   if(!inset)inset=viewfinder(world,camera)
   inset.render(renderer,c.index-1)
  }
 }
}
