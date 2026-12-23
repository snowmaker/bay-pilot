// Reuse the long voyage's formations, banking, clock and sound cues.
// Keep the four aircraft at full scale and give the smoke a shorter life.
import {Matrix4,Vector3} from 'three'
import {flight,period,overhead,roll} from '../flypast.js'

const origin=new Vector3(),look=new Vector3(),up=new Vector3(0,1,0)
const model=new Matrix4(),rotation=new Matrix4()
function pass(s){
 const leg=Math.floor(s.t/period)
 return [leg%3,s.t-leg*period-overhead]
}
export function airshow(s,draw){
 const [kind,t]=pass(s)
 if(t< -5||t>6)return
 for(let i=0;i<4;i++){
  flight(i,kind,t,origin)
  flight(i,kind,t+.01,look)
  model.lookAt(origin,look,up).setPosition(origin)
  model.multiply(rotation.makeRotationZ(roll(i,kind,t)))
  draw('jet',model,5)
 }
}
export function vapour(s,c,project,w,h){
 const [kind,t]=pass(s)
 if(t< -5||t>7)return
 c.save()
 c.strokeStyle='#fff9de'
 c.lineCap='butt'
 for(let i=0;i<4;i++){
  let previous
  for(let j=0;j<=31;j++){
   const q=j/31,age=.058+q*3.1,r=t-age
   const v=flight(i,kind,r,origin)
   const pt=project(v.x+4.72*age,v.y+q*(6+2.5*Math.sin(r*6+i)),v.z-2.94*age)
   if(pt&&previous&&pt[2]>38&&pt[0]>-180&&pt[0]<w+180&&pt[1]>-40&&pt[1]<h){
    c.globalAlpha=.66*(1-q)**1.36
    c.lineWidth=Math.min(19,(1.61+9*q)*h/(1.49*pt[2]))
    c.beginPath();c.moveTo(previous[0],previous[1]);c.lineTo(pt[0],pt[1]);c.stroke()
   }
   previous=pt
  }
 }
 c.restore()
}
