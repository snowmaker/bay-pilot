import {vapour} from './flyby.js'
import {clamp,point} from '../sim.js'
import {pairs} from './passage.js'
import {flags} from '../fleet.js'

const lines=[[],pairs(1),pairs(2)]
const ink='#071f2e',brass='#ffd88a'
function pen(c,width,color,alpha=1){
 c.lineWidth=width;c.strokeStyle=color;c.globalAlpha=alpha
}
function path(c,arr){
 c.beginPath()
 for(const [x,y] of arr)c.lineTo(x,y)
 c.stroke()
}
function dot(c,x,y,r,paint){
 c.fillStyle=paint;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function box(c,x,y,w,h,r,paint){
 c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
 c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fillStyle=paint;c.fill()
}
function fit(canvas,w,h){
 const scale=Math.min(2,devicePixelRatio)
 canvas.width=Math.round(scale*w);canvas.height=Math.round(scale*h)
 const c=canvas.getContext('2d')
 c.setTransform(scale,0,0,scale,0,0)
 c.lineJoin=c.lineCap='round'
 return c
}
export function notices(canvas){
 let c,w,h,margin
 function size(width,height){
  w=width;h=height
  c=fit(canvas,w,h)
  margin=w>1.26*h?12:7
 }
 function draw(p,view,now,safe){
  c.clearRect(0,0,w,h)
  const {level,s,phase}=p,night=level===2
  const project=(x,y,z)=>view.project(x,y,z,w,h)
  if(p.route){
   const top=safe.offsetTop+70,left=safe.offsetLeft+margin,right=left+safe.clientWidth-2*margin
   for(const b of lines[level]){
    const dist=Math.hypot(b.x-view.eye.x,b.z-view.eye.z)
    if(dist>1300||b.z>s.z+20)continue
    const k=clamp(dist*.0048,1,3)
    const pos=project(b.x,4.15*k,b.z)
    if(!pos)continue
    const [actualX,actualY]=pos
    const first=b.station===1
    const near=phase===0?first:phase===1?b.station===2:b.station===4
    // Show an off-screen bearing with a chevron, never a fictitious
    // lamp in the channel. Keep it off the notch in either orientation.
    const edge=actualX<left+5||actualX>right-5
    if(edge&&(!near||s.z<b.z||dist>1130))continue
    if(!edge&&actualY>h*.77)continue
    const x=clamp(actualX,left+5,right-5),y=edge?clamp(actualY,top+42,h*.56):actualY
    const shade=b.red?'#ff593f':'#58f6a6'
    if(night&&!edge){
     const rad=14+5*Math.sin(now*3+b.number)
     const glow=c.createRadialGradient(x,y,0,x,y,rad)
     glow.addColorStop(0,shade);glow.addColorStop(.18,shade+'89');glow.addColorStop(1,shade+'00')
     dot(c,x,y,rad,glow)
    }
    const strength=clamp((1300-dist)/300,0,1)
    c.globalAlpha=strength
    if(edge){
     const dir=actualX<0||actualX<left+5?1:-1
     const points=[[x+dir*6,y-6],[x,y],[x+dir*6,y+6]]
     pen(c,5,ink);path(c,points);pen(c,2.7,shade);path(c,points)
    }else{
     dot(c,x,y,4.6,ink);dot(c,x,y,3.2,shade);dot(c,x,y,1.3,'#fdf8cd')
    }
    c.globalAlpha=1
    if(dist>1130||y<top+12||s.z<b.z)continue
    const caption=first?(b.red?'Red':'Green')+' '+(b.side<0?'left':'right'):String(b.number)
    if(!near)continue
    const lw=first?47:14
    const u=clamp(x+b.side*(first?31:11),left+lw,right-lw)
    const wide=w>h*1.26
    const lift=first&&!night?clamp(h*(wide?.186:.145),61,123):edge||h<460?33:50
    const v=Math.max(top+13,y-lift)
    c.save()
    pen(c,2.55,ink,.62);path(c,[[u,v+6],[x,y-4]])
    pen(c,1,shade,.92);path(c,[[u,v+6],[x,y-4]])
    box(c,u-lw,v-12,lw*2,24,9,'#071c2bec')
    c.lineWidth=1.15;c.stroke()
    c.font=first?'bold 12px Arial, sans-serif':'bold 14px Arial, sans-serif'
    c.textAlign='center';c.textBaseline='middle'
    if(first)dot(c,u-lw+11,v,3.75,shade)
    c.fillStyle=first?'#fff6de':b.red?'#ffad98':'#89ffcd'
    c.fillText(caption,u+(first?4:0),v+.6)
    c.restore()
   }
  }else if(level===3){
   vapour(s,c,project,w,h)
   const q=[0,1,3,2,0].map(j=>project(flags[j][0],.5,flags[j][1]))
   if(q.every(Boolean)){
    const color=p.hold.valid?'#7cffca':'#ffcd42'
    // The boundary itself is shaded on the water. It must pass under the deck.
    for(const [x,y] of q.slice(0,4)){
     dot(c,x,y,5,ink);dot(c,x,y,3.5,color)
    }
   }
  }else if(level===4){
   const a=project(129,3,-101),b=project(129,3,101)
   if(a&&b){
    c.save();c.setLineDash([5,7]);pen(c,4,phase<2?'#fff1baa8':'#89ffd6')
    path(c,[a,b]);c.restore()
   }
   for(const j of [-74,74]){
    const u=point(s,j,29),pt=project(u.x,7,u.z)
    if(!pt)continue
    const [x,y]=pt
    const rr=17+(p.pressed?1.2:0)*Math.cos(now*5)
    for(const theta of [0,Math.PI]){
     const color=p.pressed?'#92ffdb':brass
     for(const [weight,tint] of [[3.5,ink],[1.65,color]]){
      pen(c,weight,tint)
      c.beginPath();c.arc(x,y,rr,theta-.78,theta+.78);c.stroke()
     }
    }
   }
  }else if(level===5&&s.cleared<4){
   const f=p.forecast,v=project(f.top.x,66,f.top.z)
   if(v){
    const [x,y]=v
    pen(c,2,(f.early||f.late)?'#ff9b62':'#fffac9')
    c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.stroke()
   }
  }
 }
 return {draw,size}
}

export function logchart(canvas,p){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(w<1||h<1)return
 const c=fit(canvas,w,h)
 const steps=[p.start,...p.route],points=p.trace
 const range=steps.concat(points).map(q=>q.x)
 const min=Math.min(...range)-130,max=Math.max(...range)+130
 const scale=(w-46)/(p.start.z-p.route.at(-1).z)
 const z=q=>21+(p.start.z-q.z)*scale
 const x=q=>11+(h-22)*(q.x-min)/(max-min)
 const plot=q=>[z(q),x(q)]
 c.fillStyle='#6899a944';c.fillRect(0,0,w,h)
 pen(c,.8,'#4262704a')
 for(let i=8;i<w;i+=24)path(c,[[i,0],[i,h]])
 for(let i=5;i<h;i+=24)path(c,[[0,i],[w,i]])
 c.save();pen(c,1.8,'#254252');c.setLineDash([5,3]);path(c,steps.map(plot));c.restore()
 for(const q of steps){
  dot(c,z(q),x(q),4,'#1a4456');dot(c,z(q),x(q),2,'#efddae')
 }
 const gx=z(p.route[1])
 for(const u of [-1,1]){
  const y=x(p.route[1])+u*Math.min(25,h*.28)
  pen(c,4,'#7a4e33')
  path(c,[[gx,y],[gx,u<0?0:h]])
  c.fillStyle='#864429';c.fillRect(gx-5,y-3,10,6)
 }
 pen(c,2.65,'#b12f22');path(c,points.map(plot))
 const last=points.at(-1)
 dot(c,z(last),x(last),4.6,'#8c2817');dot(c,z(last),x(last),2.5,'#f9dd9b')
}
