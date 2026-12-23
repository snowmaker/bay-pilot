import {limit} from './passage.js'
import {clamp,DEG,KNOT} from '../sim.js'

const tau=Math.PI*2
const brass=['#593113','#c6883b','#ffeca4','#f4c870','#9f602c','#4a280e']
const oak=['#1e0d07','#82381b','#dd8840','#ad5426','#6e2f14','#3c160b']
function gradient(c,x,y,u,v,colors){
 const g=c.createLinearGradient(x,y,u,v)
 colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a))
 return g
}
function line(c,a,b,x,y,paint,w){
 c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=paint;c.lineWidth=w;c.stroke()
}
function circle(c,x,y,r,color,border,width){
 c.beginPath();c.arc(x,y,r,0,tau)
 if(color){c.fillStyle=color;c.fill()}
 if(border){c.lineWidth=width;c.strokeStyle=border;c.stroke()}
}
function ring(c,r,w,color){
 c.beginPath();c.arc(0,0,r,0,tau)
 c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function finish(c,r,w,colors){
 const g=c.createRadialGradient(0,0,r-w*.5,0,0,r+w*.5)
 colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a))
 ring(c,r,w,g)
}
function carriage(c,r,theta){
 c.save();c.rotate(theta)
 for(let j=0;j<10;j++){
  c.rotate(tau/10)
  // Turned teak spokes and polished hand grips.
  const paint=gradient(c,-10,0,10,0,oak)
  c.beginPath();c.moveTo(-6,0)
  for(const a of [-1,1]){
   if(a>0){c.quadraticCurveTo(0,-r-34,9,-r-26)}
   if(a<0){
    c.bezierCurveTo(-17,-r*.4,-1,-r*.43,-7,-r*.68)
    c.lineTo(-10,-r*.73);c.lineTo(-9,-r*.77)
    c.lineTo(-6,-r-13);c.lineTo(-9,-r-22);c.lineTo(-9,-r-26)
   }else{
    c.lineTo(9,-r-22);c.lineTo(6,-r-13)
    c.lineTo(9,-r*.77);c.lineTo(10,-r*.73);c.lineTo(7,-r*.68)
    c.bezierCurveTo(1,-r*.43,17,-r*.4,6,0)
   }
  }
  c.closePath();c.strokeStyle='#341609';c.lineWidth=1.25;c.stroke();c.fillStyle=paint;c.fill()
  c.fillStyle=gradient(c,-11,0,11,0,brass)
  for(const [y,w,h] of [[-r*.8,18,5],[-r*.57,16,3],[-r-16,16,5],[-r-27,18,3]]){
   c.fillRect(-w*.5,y,w,h)
  }
 }
 finish(c,r,28,['#1a0c08','#5e2a12','#9e441b','#eb9650','#a54718','#52210e','#281408'])
 for(const d of [-11,11])finish(c,r+d,4,brass)
 ring(c,r-4,1,'#fed88d91')
 ring(c,r+3,1.4,'#3a17088f')
 for(let j=0;j<10;j++){
  c.rotate(tau/10)
  c.fillStyle=gradient(c,-9,0,9,0,brass)
  c.fillRect(-9,-r-13,18,26)
  circle(c,0,-r,4,'#533319','#f8d993',1.5)
  circle(c,-.7,-r-.7,2.6,'#d3ac65')
  line(c,-1.8,-r,1.8,-r-1,'#72451e',1)
 }
 c.restore()
}

// A thumb can begin on either side of the rim. Use the same scale to draw
// the dial and to read it, including its foreshortening in wide screens.
export function helm(root){
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d')
 const mark=root.querySelector('#mark'),grip=root.querySelector('#grip')
 let w,h,r,sy,theta=0,dpr=1,cache=''
 // Make a six-degree correction take at least a thumb-width on phones.
 // Keep the ends for large corrections without adding a fine-tune mode.
 const spread=2.1,arc=Math.atan(spread)
 const xOf=course=>w*.5+Math.atan(spread*clamp(course/limit,-1,1))/arc*w*.413
 const yOf=x=>h*.29+sy*(r-Math.sqrt(Math.max(0,r*r-(x-w*.5)**2)))
 const bearing=x=>Math.tan(clamp((x-w*.5)/(w*.413),-1,1)*arc)*limit/spread
 function resize(){
  w=root.clientWidth;h=root.clientHeight
  if(!w||!h)return
  r=w*.443;sy=h*.74/r
  dpr=Math.min(2,devicePixelRatio)
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  c.setTransform(dpr,0,0,dpr,0,0);cache=''
 }
 function draw(p,t,held){
  if(!w||!h)return
  const own=p.course,lamp=p.aim,live=p.s.yaw/DEG
  const locked=p.trim===0
  const pending=Math.asin((xOf(own)-w*.5)/r)
  theta+=clamp(t*16,0,1)*(pending-theta)
  if(Math.abs(pending-theta)<.002)theta=pending
  const key=[own,lamp,Math.round(live*4),theta.toFixed(3),held,(p.s.u/KNOT).toFixed(1)].join('/')
  if(cache===key)return
  cache=key
  c.clearRect(0,0,w,h)
  const a=xOf(lamp),b=xOf(own),y=yOf(b)
  grip.style.left=b+'px';grip.style.top=y+'px'
  mark.style.left=a+'px';mark.style.top=yOf(a)+'px'
  mark.classList.toggle('on',locked)
  root.setAttribute('aria-valuenow',String(own))
  root.setAttribute('aria-valuetext',locked?'On the mark':Math.abs(p.trim)+' degrees '+(p.trim>0?'right':'left')+' of the mark')
  c.save();c.translate(w*.5,h*.29+r*sy);c.scale(1,sy)
  c.save();c.translate(0,7);ring(c,r,36,'#03121eaf');c.restore()
  carriage(c,r,theta)
  c.restore()
  // The brass dial shows the moving ship as a separate, narrow white tick.
  c.save()
  for(let i=-28;i<=28;i+=2){
   const x=xOf(i),u=yOf(x)
   const d=i===0?11:i%10===0?8:4
   c.save();c.translate(x,u);c.rotate(Math.atan((x-w*.5)*sy/Math.sqrt(r*r-(x-w*.5)**2)))
   line(c,0,16,0,16+d,'#000a',3.5)
   line(c,0,16,0,16+d,i===0?'#ffdb91':'#ecdebada',i===0?2.5:1.5)
   c.restore()
  }
  const bow=xOf(live)
  c.translate(bow,yOf(bow)+27)
  c.beginPath();c.moveTo(0,-5);c.lineTo(-5,5);c.lineTo(0,3);c.lineTo(5,5);c.closePath()
  c.strokeStyle='#071722';c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.fill()
  c.restore()
  if(!locked&&Math.abs(b-a)>46){
   const sign=b>a?-1:1
   const n=Math.floor((Math.abs(b-a)-32)/11)
   for(let j=0;j<n;j++){
    const x=b+sign*(24+j*11)
    const q=yOf(x)
    circle(c,x,q,2.35,'#ffe8a0','#472308',1.2)
   }
  }
  const rr=held?19:16.75
  circle(c,b,y+3,rr+2.6,'#050f14ad')
  circle(c,b,y,rr+2.2,'#132d35',locked?'#8affdf':'#fffbde',2.8)
  circle(c,b,y,rr-1,gradient(c,b-10,y-14,b+9,y+15,brass),'#180f0a',1)
  circle(c,b,y,rr-5,'#123243','#7a4d1e',1.5)
  c.save();c.translate(b,y)
  c.strokeStyle=locked?'#94ffdc':'#fff4d0';c.lineWidth=2.4;c.lineCap='round'
  if(locked){
   c.beginPath();c.moveTo(-5,0);c.lineTo(-1,4);c.lineTo(6,-4);c.stroke()
  }else{
   for(const x of [-4,0,4])line(c,x,-4,x,4,'#ffeaad',1.7)
  }
  c.restore()
 }
 return {resize,draw,bearing,xOf,yOf}
}
