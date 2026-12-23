import {geography,rule} from './engraving.js'
import {lettering} from './lettering.js'
import {eastTrack} from './east-spec.js'
import {banks} from './terminal.js'
import {basin} from './basin.js'
import {routes} from './navigation.js'
import {north,east,west,localPosition} from './crossings.js'
import {shore} from './chart.js'
import {flags,shoal,stakes} from './fleet.js'
import {rand} from './kit.js'
const width=1280,height=875,ink='#153a44',red='#ab3423',green='#136048',paper='#f7ebcb',water='#d3e1dc',pencil='#282f39'
const names=['','Golden Gate to City Front','East Bay channel','Fleet Week','Oakland Inner Harbor','West Span to Oakland']
const τ=Math.PI*2
export function project(r,s){
 // The long bend for Oakland fits best with north at the top of the
 // sheet. Project every feature, including the replay, in that frame.
 const turn=r===routes[5]?-north(5):0,ct=Math.cos(turn),st=Math.sin(turn)
 const rot=(u,v)=>[u*ct-v*st,v*ct+u*st]
 let x=Infinity,X=-Infinity,z=Infinity,Z=-Infinity
 function visit(p){
   const [u,v]=rot(p.x,p.z)
   x=Math.min(x,u);X=Math.max(X,u);z=Math.min(z,v);Z=Math.max(Z,v)
 }
 for(const p of r.points)visit(p)
 for(const p of r.buoys)visit(p)
 if(s?.history)for(const f of s.history)visit(f)
 if(r===routes[4]){z=Math.min(-207,z);x=Math.min(-257,x);X=Math.max(257,X)}
 if(r===routes[3]){
  x=Math.min(-1290,x);X=Math.max(360,X)
 }
 const scale=Math.min(1020/(Z-z),(r===routes[3]?561:454)/(X-x))
 const pos=(a,b)=>{
  const [u,v]=rot(a,b)
  return [640-(v-(Z+z)/2)*scale,429+(u-(X+x)/2)*scale]
 }
 return {scale,pos,turn,to:p=>pos(p.x,p.z)}
}
function cut(c){c.beginPath();c.rect(32,118,1216,621);c.clip()}
function poly(c,pts,color,size=2,fill='',dash=[]){
 if(!pts.length)return
 c.beginPath();c.moveTo(...pts[0])
 for(let j=1;j<pts.length;j++)c.lineTo(...pts[j])
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(color){c.setLineDash(dash);c.lineWidth=size;c.strokeStyle=color;c.stroke();c.setLineDash([])}
}
function ring(c,x,y,r,bg='',edge='',w=2){
 c.beginPath();c.arc(x,y,r,0,τ)
 if(bg){c.fillStyle=bg;c.fill()}
 if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
}
function text(c,str,x,y,size=25,color=ink,align='center',font='bold',family='Arial',space=0,outline=0){
 c.letterSpacing=space+'px';c.textAlign=align;c.font=font+' '+size+'px '+family+(family==='Georgia'?',serif':',sans-serif')
 if(outline){c.strokeStyle=paper;c.lineWidth=outline;c.strokeText(str,x,y)}
 c.fillStyle=color;c.fillText(str,x,y)
}
function cardinal(c,x,y,a){
 ring(c,x,y,61,'#faf0dbcc',ink,2)
 c.save();c.translate(x,y);c.rotate(a)
 for(let i=0;i<8;i++){
  const r=i%2?24:41
  poly(c,[[0,-r],[-7,0],[7,0]],ink,2,paper)
  poly(c,[[0,-r],[-7,0],[0,0]],'',1,i?ink:red)
  c.rotate(τ/8)
 }
 c.restore()
 text(c,'N',x+Math.sin(a)*50,y+7-Math.cos(a)*50,20,red)
}
function base(s,layout){
 const n=s.level,r=routes[n],{scale,pos,to}=layout
 const rng=rand(574+n),can=document.createElement('canvas')
 can.width=width;can.height=height
 const c=can.getContext('2d')
 c.lineJoin=c.lineCap='round'
 const pat=c.createLinearGradient(0,0,1160,780)
 for(const [p,col] of [[0,'#e9d7ae'],[.2,'#f7efd7'],[.7,'#f5e6c6'],[1,'#e8d6aa']])pat.addColorStop(p,col)
 c.fillStyle=pat;c.fillRect(0,0,width,height)
 c.lineWidth=2;c.strokeStyle='#7e522e88';c.strokeRect(13,13,width-26,height-26)
 c.font='bold 56px Georgia,serif'
 text(c,names[n],38,85,Math.min(56,56*796/c.measureText(names[n]).width),ink,'left','bold','Georgia',-1.5)
 text(c,'PILOT’S COURSE    /    0'+n,1237,60,23,red,'right','bold','Arial',2.8)
 text(c,'SAN FRANCISCO    •    1970',1237,91,22,ink,'right','bold','Arial',1.7)
 c.save();cut(c);c.fillStyle=water;c.fillRect(32,118,1216,621)
 function line(a,b,t,color,dash=[]){poly(c,[a,b],color,t,'',dash)}
 const banksOnPaper=[]
 for(const key of (n===4?[]:['city','marin','alcatraz','angel','treasure','alameda','oakland'])){
  const land=shore[key].map(pair=>to(localPosition(n,...pair)))
  land.push(land[0]);banksOnPaper.push(land)
  for(const i of [66,47,32,16]){
   poly(c,land,'#638d974c',i+1.85)
   poly(c,land,'#bcd6d7',i)
  }
  poly(c,land,'#384d45',2.6,'#e5cf99')
  poly(c,land,'#a9784129',10)
 }
 if(n!==4)geography(c,n,layout,banksOnPaper)
 const spacing=scale*(scale<.4?500:scale<1.3?200:50),[X,Y]=pos(0,0)
 for(let x=X%spacing;x<1260;x+=spacing)line([x,118],[x,745],1.3,'#4c6e7066')
 for(let y=Y%spacing;y<745;y+=spacing)line([32,y],[1250,y],1.3,'#4c6e7066')
 for(const sign of [1,-1])for(let i=0;i<66;i++){
   const y=sign===1?118:739,x=33+18.52*i
   line([x,y],[x,y+sign*(i%5?6:12)],1.6,ink)
 }
 layout.words=[]
 const name=(str,x,z,sz=31)=>{
   const [a,b]=pos(x,z)
   c.font='italic '+sz+'px Georgia,serif'
   const edge=c.measureText(str).width/2+13
   if(a<42-edge||a>1239+edge||b<138||b>732)return
   const cx=Math.max(33+edge,Math.min(1247-edge,a))
   const span=Math.max(0,edge-18)
   for(let u=-span;u<span;u+=21)layout.words.push([cx+u,b-sz*.3,sz*.55])
   text(c,str,cx,b,sz,'#284a48','center','italic','Georgia',.45,4.1)
 }
 if([1,2,5].includes(n)){
  const col=n===1?'#ae5337':'#405968'
  const p=n===2?eastTrack.map(to):(n===1?[-1130,1130]:[west.piers[0],west.piers.at(-1)]).map(x=>pos(x,0))
  for(const [w,t] of [[18,col],[12,'#e9e1bd']])poly(c,p,t,w)
  poly(c,p,col,2,'',[5,4])
  const posts=n===2?east.footings:(n===1?[-900,-795,-640,640,795,914]:west.piers).map(x=>({x,z:0,angle:0}))
  for(const v of posts){
   const [x,y]=to(v),w=n===2&&!v.main?9:13
   c.save();c.translate(x,y);c.rotate(layout.turn-v.angle);c.fillStyle=col;c.fillRect(-w,-5,w*2,10);c.restore()
  }
 }
 if(n===1){
  name('Marin Headlands',-1015,963,28)
  name('Fort Point',1138,572,29)
  name('Presidio',1860,-1720,34)
  name('City Front',1776,-3890,35)
  name('Alcatraz',-353,-4060,30)
  name('San Francisco Bay',-535,-1945,33)
 }
 if(n===2){
  name('Yerba Buena',-854,329,28)
  name('Treasure Island',-855,-1396,32)
  name('Oakland Roads',748,-673,26)
  name('Berkeley Flats',612,-2436,27)
 }
 if(n===3){
  name('Alcatraz',-858,-434,33)
  name('Marina',218,621,26)
  name('East Channel',-319,-1932,28)
  name('City Front',298,-2030,29)
  const [h,l]=to(shoal)
  c.save();c.translate(h,l)
  c.beginPath();c.ellipse(0,0,shoal.rz*scale,shoal.rx*scale,0,0,τ)
  c.fillStyle='#e2d7a6';c.fill();c.strokeStyle='#aa7049';c.lineWidth=2.5
  c.setLineDash([4,5]);c.stroke();c.clip();c.setLineDash([])
  for(let i=-210;i<=205;i+=15)line([i-30,50],[i+70,-50],1.42,'#9a5d3463')
  c.restore()
  text(c,'Shoal',h,l+9,29,'#843d29','center','italic','Georgia',1,4)
  for(const [a,b] of stakes)ring(c,...pos(a,b),4,red,ink,2)
 }
 if(n===4){
  const {west:w,quay:q,head:h,mouth:m}=basin
  const [north,south]=banks
  const edge=north.map(f=>f[0]).reverse()
  const water=south.map(f=>f[1])
  const footprint=[...edge,[w,m],[w,h],[q,h],[q,m],...water,[650,2598],[650,-465],[-931,-465],[-931,2640],edge[0]]
  const land=footprint.map(p=>pos(...p))
  poly(c,land,'#64898883',22,'#dfc799')
  poly(c,land,'#4a4637',3,'#dfc799')
  geography(c,n,layout,[land])
  for(let v=-120;v<125;v+=17)line(pos(q,v),pos(q+18,v+7),6,v%2?'#353325':'#d08016')
  name('Oakland',-234,480,35)
  name('Alameda',271,724,32)
  name('Estuary',-117,1009,24)
  name('Berth',215,0,25)
  const [cx,cy]=pos(-5,0),radius=111*scale
  c.beginPath();c.arc(cx,cy,radius,0,τ)
  c.setLineDash([6,6]);c.lineWidth=3;c.strokeStyle='#524432a6';c.stroke();c.setLineDash([])
  poly(c,[[cx+radius-9,cy-11],[cx+radius,cy],[cx+radius+9,cy-11]],'#524432',3)
 }
 if(n===5){
  name('West Span',740,656,27)
  name('Yerba Buena',-890,63,27)
  name('Oakland Mole',-2450,-2290,23)
  name('Outer Harbor',-2580,-1030,26)
 }
 rule(c,n,scale)
 const outer=sign=>r.points.map(p=>pos(p.x+sign*p.width*p.dx,p.z+sign*p.width*(p.style==='pivot'?1:p.dz)))
 const a=outer(1),b=outer(-1)
 poly(c,a.concat(b.slice().reverse()),'',0,'#fffee562')
 for(const edge of [a,b])poly(c,edge,'#26474ea1',2.7,'',[10,9])
 // A soft graphite stroke with a second broken edge, under the ink track.
 if(n===3){
  const corners=[0,1,3,2].map(i=>pos(...flags[i]))
  poly(c,corners,'#815d28',2.7,'#ffcf4763',[6,4])
  const [x,y]=pos(0,0)
  for(const pt of corners)ring(c,...pt,7.6,'#ffca32','#6d5526',2.7)
  text(c,'HOLD',x,y-35,20,'#81502a','center','bold','Arial',1.8,5)
 }
 const course=r.points.map(to)
 poly(c,course,'#22262d38',10)
 c.lineCap='butt';poly(c,course,pencil,6.4,'',[20,10]);c.lineCap='round'
 const placed=lettering(n,r,layout,s.history&&s.status!=='playing'?s.history:[])
 for(const {x,y,u,v} of placed.marks){
   const m=Math.hypot(x-u,y-v)
   line([x+(u-x)*8/m,y+(v-y)*8/m],[u,v],2.4,pencil)
 }
 const [sx,sy]=course[0]
 ring(c,sx,sy,11,paper,ink,4)
 text(c,'START',sx,sy+50,22,ink,'center','bold','Arial',1.1,4)
 cardinal(c,...placed.compass,north(n)+layout.turn)
 c.restore()
 c.strokeStyle=ink;c.lineWidth=2.7;c.strokeRect(32,118,1216,621)
 const out=r.outbound
 c.fillStyle=green;c.fillRect(40,764,20,20)
 text(c,'GREEN   '+(out?'RIGHT':'LEFT'),74,783,23,green,'left','bold','Arial',1)
 poly(c,[[328,761],[315,784],[341,784]],red,1,red)
 text(c,'RED   '+(out?'LEFT':'RIGHT'),355,783,23,red,'left','bold','Arial',1)
 text(c,out?'OUTBOUND':'INBOUND',1236,784,25,ink,'right','bold','Arial',2.2)
 line([633,774],[704,774],5,pencil,[17,9])
 text(c,'Planned course',718,782,26,ink,'left','italic','Georgia')
 // Rag paper grain, crease and flecks.
 for(let i=0;i<37000;i++){c.fillStyle=i%3===0?'#3c2c1a11':'#f9f0d323';c.fillRect(rng()*width,rng()*height,1+rng()*2,1+rng())}
 const fold=c.createLinearGradient(604,0,655,0)
 for(const [p,v] of [[0,'#6c542000'],[.49,'#6c4c261b'],[.52,'#ffffff4b'],[1,'#6c542000']])fold.addColorStop(p,v)
 c.fillStyle=fold;c.fillRect(604,16,51,843)
 return {can,placed}
}
function legends(c,placed){
 c.save();cut(c)
 for(const {x,y,u,v,number} of placed.marks){
  ring(c,x,y,6.1,'#fbf3dc',pencil,2.5)
  ring(c,u,v,20,paper,pencil,3)
  text(c,number,u,v+9,27,pencil)
 }
 for(const {m,x,y,label:[a,b]} of placed.lights){
  const col=m.red?red:green
  if(Math.hypot(a-x,b-y)>31)poly(c,[[x,y],[a,b]],col,1.8)
  const opposite=placed.lights.find(q=>q.m.station===m.station&&q.m!==m)
  const w=Math.min(10,Math.hypot(opposite.x-x,opposite.y-y)*.313)
  poly(c,m.red?[[x,y-w*1.3],[x-w*1.2,y+w],[x+w*1.2,y+w]]:[[x-w,y-w],[x+w,y-w],[x+w,y+w],[x-w,y+w]],paper,2.5,col)
  text(c,m.number,a,b+9,27,col,'center','bold','Arial',.2,5)
 }
 c.restore()
}
const cache=new Map()
export function pilotChart(canvas,s,mode){
 const r=routes[s.level]
 if(!r)return
 if(canvas.width!==width){canvas.width=width;canvas.height=height}
 const c=canvas.getContext('2d'),result=mode==='result',brief=mode==='brief'
 const layout=project(r,result?s:null)
 if(!result&&!cache.has(s.level))cache.set(s.level,base(s,project(r,null)))
 const sheet=result?base(s,layout):cache.get(s.level)
 c.drawImage(sheet.can,0,0)
 c.lineJoin=c.lineCap='round'
 if(brief){
  legends(c,sheet.placed)
  const turns=r.points.filter(p=>p.number&&p.name).filter((p,i,l)=>l.length<=4||p.style==='plain'||i===l.length-1||/Turn|Hold/i.test(p.name))
  const notice=turns.map(p=>p.number+'  '+p.name).join('    ·    ')
  c.font='italic 29px Georgia,serif'
  c.letterSpacing='0px'
  text(c,notice,40,836,29*Math.min(1,1195/c.measureText(notice).width),ink,'left','italic','Georgia')
  return
 }
 c.save();cut(c)
 const track=s.history.map(layout.to)
 // Leave the dashed edges of the planned route visible on a good run.
 c.lineCap='butt';poly(c,r.points.map(layout.to),pencil,10.4,'',[20,10]);c.lineCap='round'
 poly(c,track,'#fff9def2',8.2);poly(c,track,red,5.5)
 const [x,y]=layout.to(s)
 for(const a of s.dents){
  const p=s.history[Math.max(0,Math.round(a.t*10)-1)]||s
  const [u,v]=layout.to(p)
  for(const j of [1,-1])poly(c,[[u+11*j,v-11],[u-11*j,v+11]],red,6)
 }
 for(const m of s.course.remarks.slice(0,2)){
  const [u,v]=layout.to(m)
  ring(c,u,v,29,'#ca4a1430',red,4)
 }
 legends(c,sheet.placed)
 c.translate(x,y);c.rotate(s.yaw+layout.turn)
 poly(c,[[-36,-10],[17,-10],[36,0],[17,10],[-36,10]],paper,3.4,ink)
 c.fillStyle=paper;c.fillRect(-24,-7,7,14);c.restore()
 const m=s.course.remarks[0],peak=Math.round(s.course.peak)
 if(result){
  const line=m?.message||(s.status==='won'?'Fair passage   ·   '+peak+' m at widest':s.reason)
  c.font='italic 31px Georgia,serif'
  text(c,line,40,837,Math.min(31,31*780/c.measureText(line).width),red,'left','italic','Georgia')
 }
 else{
  const pt=r.points[s.course.next],offset=Math.round(s.course.offset)
  text(c,'Next   '+pt.number+'  '+pt.name,40,837,30,ink,'left','italic','Georgia')
  const heading=Math.round(pt.bearing+450-north(s.level)*180/Math.PI)%360
  text(c,'At mark   '+String(heading).padStart(3,'0')+'° T',671,837,29,ink,'center','bold','Arial')
  text(c,Math.abs(offset)<3?'On course':Math.abs(offset)+' m '+(offset<0?'port':'starboard'),1236,837,28,red,'right','bold','Arial')
 }
 if(result){
  poly(c,[[852,828],[927,828]],red,6)
  text(c,'Your track',947,836,26,red,'left','italic','Georgia')
  if(s.status==='won')for(let j=0;j<3;j++)text(c,'★',1117+45*j,838,36,j<s.stars?red:'#b9ab84')
 }
}
