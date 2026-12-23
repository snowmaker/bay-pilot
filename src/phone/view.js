import {PerspectiveCamera,Matrix4,Vector3} from 'three'
import {clamp,point} from '../sim.js'
import {flags} from '../fleet.js'
const D=Math.PI/180
const dir=(yaw,k,side)=>[Math.sin(yaw)*k+Math.cos(yaw)*side,Math.sin(yaw)*side-Math.cos(yaw)*k]
const work=new Vector3()
// Reserve the HUD plus breathing room for the outer edge of each lamp.
export function stationArea(w,h,top,bottom){
 const wide=w/h>1.26
 return [(top+(wide?69:72))/h,1-(bottom+(wide?117:242))/h]
}
export function lens(){
 const camera=new PerspectiveCamera(74,1,.68,16500)
 const vp=new Matrix4(),inverse=new Matrix4()
 const eye=camera.position
 return {
  eye,vp,inverse,camera,lowerInset:0,upperInset:0,
  project(x,y,z,w,h){
   work.set(x,y,z).applyMatrix4(camera.matrixWorldInverse)
   if(work.z>-.5)return null
   const d=-work.z
   work.applyMatrix4(camera.projectionMatrix)
   return [(1+work.x)*w*.5,(1-work.y)*h*.5,d]
  },
  set(s,mode,width,height,time){
   const a=width/height,portrait=clamp((1.21-a)/.69,0,1),slim=clamp((.595-a)/.15,0,1)
   const yaw=s.yaw,swell=Math.sin(time*.83)*.122+Math.sin(time*.52)*.235
   const {x,z}=s
   let fov=55+portrait*31+slim*9,offset=0,shift=0
   const mount=(f,side,y,angle,dip)=>{
    const [u,v]=dir(yaw,f,side)
    eye.set(x+u,y,z+v)
    camera.rotation.order='YXZ'
    camera.rotation.set(-dip*D,-angle,0,'YXZ')
   }
   camera.up.set(0,1,0)
   if(mode==='title'){
    const far=portrait*47+29*(1-portrait)
    eye.set(x-116-far+Math.sin(time*.087)*12,46+far*.175+swell,z+195+far)
    camera.lookAt(x-(1-portrait)*82,-4,z+32)
    fov=44+33*portrait+slim*6
    offset=.07+.16*(1-portrait)+portrait*clamp(this.upperInset-.025,0,.085)*1.35
   }else if(s.level===4){
    const cx=portrait*(.4*x+6)+(1-portrait)*x*.86
    eye.set(cx+(mode==='chase'?115:4),mode==='chase'?278+72*slim:312+86*slim,mode==='chase'?225:109)
    camera.lookAt(cx,0,0)
    fov=71+7*portrait+slim*5
    offset=-.177+.06*slim
    shift=.125*(1-portrait)
   }else if(s.level===3){
    const high=mode==='chase'
    eye.set(x+(high?0:41),high?352+37*slim:195,z+(high?78:270))
    camera.lookAt(x,high?0:25,z-(high?4:42))
    fov=76+portrait*5
    offset=high?-.046-.102*portrait:(-.168+.072*slim)*portrait
   }else if(s.level===5){
    if(mode==='chase')mount(-239+25*portrait,-91,105+swell,yaw+.35,19)
    else mount(-218,44,53+swell,yaw-.188,5)
    fov=61+22*portrait
    offset=-.206+.109*portrait
    shift=(1-portrait)*(mode==='chase'?.198:-.069)
   }else if(mode==='chase'){
    mount(-258+31*portrait-10*slim,14,105+swell,yaw-.051-portrait*.124*clamp((z-1130)/440,0,1),18+7*portrait)
    fov=59+21*portrait
    offset=.053-.134*portrait+.051*slim
   }else{
    const middle=clamp(Math.atan2(-x,Math.max(400,z+40)),-.27,.27)
    const k=portrait*.916*clamp((z-320)/820,0,1)
    mount(-54,0,33.75+swell,yaw*(1-k)+middle*k,8+portrait*5)
    camera.rotation.z=Math.sin(time*.391)*.004
    offset=.113*(1-portrait)
   }
   if(mode!=='title'&&(s.level>=3||mode==='chase'))offset-=portrait*this.lowerInset
   camera.fov=fov;camera.aspect=a
   camera.updateProjectionMatrix()
   camera.updateMatrixWorld(true)
   const proj=camera.projectionMatrix.elements
   if(mode!=='title'&&s.level===3&&this.station){
    // Project both the fixed yellow marks and the moving hull. Adjust
    // the lens, never the world positions or the ship's motion.
    let a=Infinity,b=-Infinity
    const include=(x,y,z)=>{
     work.set(x,y,z).applyMatrix4(camera.matrixWorldInverse)
     if(work.z>=-1)return
     const t=-.5*work.applyMatrix4(camera.projectionMatrix).y
     a=Math.min(t,a);b=Math.max(t,b)
    }
    for(const [x,z] of flags)include(x,.5,z)
    for(const d of [-109,109]){
     const q=point(s,d)
     include(q.x,9,q.z)
    }
    const [top,bottom]=this.station
    if(b>a&&bottom>top){
     const scale=clamp((bottom-top)/(b-a),.54,1)
     proj[0]*=scale;proj[5]*=scale
     offset=clamp(top+bottom-1-(a+b)*scale,-.82,.32)
    }
   }
   proj[8]=shift;proj[9]=offset
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   inverse.copy(camera.matrixWorld).setPosition(0,0,0).multiply(camera.projectionMatrix.clone().invert())
  }
 }
}
