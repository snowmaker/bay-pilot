import {handShadow} from './dial-light.js'
import {posts} from './helm-layout.js'
import {scope} from './scope.js'
import {north} from './crossings.js'
import * as T from 'three/webgpu'
import {mesh,Kit,panel,group,rgb,paint,rand} from './kit.js'
import {nightGlow} from './finish.js'
import {output,vec4} from 'three/tsl'
import {DEG} from './sim.js'

const faces=[]
const oxblood='#862617',spruce='#123b30',ink='#171511'

function face(tex,brightness=1){
 const mat=new T.MeshBasicNodeMaterial({map:tex,color:rgb(0xffffff,brightness)})
 faces.push({mat,brightness})
 return mat
}
function dialArt(fn,light=true){
 const rng=rand(51)
 return paint(768,768,(c,w,h)=>{
  c.translate(w/2,h/2)
  const radial=c.createRadialGradient(-91,-166,28,0,0,390)
  for(const [t,v] of (light?[[0,'#fff2cb'],[.79,'#ebcd94'],[1,'#886134']]:[[0,'#514029'],[.9,'#1b1916'],[1,'#080903']]))radial.addColorStop(t,v)
  c.fillStyle=radial;c.fillRect(-384,-384,768,768)
  for(let i=0;i<28000;i++){
   c.fillStyle=i%2?'#ffefcd1c':'#12070113';c.fillRect(rng()*768-384,rng()*768-384,rng()*3,1+rng()*3)
  }
  c.textAlign='center';c.textBaseline='middle'
  function arc(r,colour,width=3,a=-180,b=180){
   c.strokeStyle=colour;c.lineWidth=width;c.beginPath();c.arc(0,0,r,(a-90)*DEG,(b-90)*DEG);c.stroke()
  }
  function angle(d,f){c.save();c.rotate(d*DEG);f();c.restore()}
  function text(s,x,y,size,col=ink,font='Arial',width){
   c.fillStyle=col;c.font='bold '+size+'px '+font;c.fillText(s,x,y,width||730)
  }
  fn(c,arc,angle,text)
  // Recessed ivory enamel and the shadow of a rolled bezel.
  const rim=c.createRadialGradient(0,9,271,0,9,387)
  rim.addColorStop(0,'#300e0200')
  rim.addColorStop(.64,'#20110b11')
  rim.addColorStop(.81,'#15090537')
  rim.addColorStop(1,'#0d0602cc')
  c.fillStyle=rim;c.fillRect(-384,-384,768,768)
  for(let i=0;i<946;i++)angle(rng()*360,()=>{
   const dist=358+rng()*21
   c.fillStyle=i%3?'#34231873':'#ebaa685d'
   c.fillRect(-1,dist,1.7+rng()*3,1.2+rng()*4.7)
  })
 })
}
function telegraphDial(){
 return dialArt((c,arc,angle,text)=>{
  arc(362,ink,5);arc(353,ink,2)
  for(let i=-4;i<=4;i++){
   const d=i*30,col=i<0?oxblood:i>0?spruce:ink
   arc(334,col,19,d-14,d+14)
   angle(d,()=>{
    c.save();c.rotate(-15*DEG)
    c.fillStyle='#775636';c.fillRect(-2.1,-349,4.2,188);c.restore()
    c.save()
    if(Math.abs(i)>1){
     c.translate(0,-246);c.rotate(-Math.sign(i)*Math.PI/2)
     text(['','','SLOW','HALF','FULL'][Math.abs(i)],0,0,49,col,'Arial',138)
    }else if(!i)text('STOP',0,-260,54,ink,'Arial',124)
    else{
     text('VERY',0,-279,43,col,'Arial',117);text('SLOW',0,-232,43,col,'Arial',112)
    }
    c.restore()
   })
  }
  arc(156,ink,5);arc(143,ink,2);arc(75,ink,4)
  angle(23,()=>text('REVERSE',0,278,37,oxblood,'Arial',166))
  angle(-23,()=>text('AHEAD',0,278,38,spruce,'Arial',156))
  text('ENGINE',0,191,31,ink,'Georgia',144)
  text('SPEED',0,230,31,ink,'Georgia',144)
  text('S. F.',0,313,20,'#755333','Georgia')
  for(let i=0;i<60;i++)angle(i*6,()=>{
   c.fillStyle='#725630';c.fillRect(-1.7,-142,3.4,i%5?11:24)
  })
 })
}
function rudderDial(){
 return dialArt((c,arc,angle,text)=>{
  arc(354,ink,4)
  arc(307,oxblood,27,-76,0);arc(307,spruce,27,0,76)
  for(let i=-35;i<=35;i++){
   angle(i*2.12,()=>{
    c.fillStyle=i<0?oxblood:spruce;c.fillRect(i%5?-2:-5,-337,i%5?4:10,i%5?24:61)
    if(!(i%10)){
     const d=Math.abs(i)
     text(String(d),0,-230,56,i?ink:oxblood,'Arial',71)
    }
   })
  }
  for(const side of [-1,1]){
    angle(side*74.2,()=>text('35',0,-177,39,side<0?oxblood:spruce,'Arial',49))
  }
  text('P',-265,38,68,oxblood,'Georgia');text('S',265,38,68,spruce,'Georgia')
  text('RUDDER',0,128,61,ink,'Arial')
  text('A N G L E',0,187,33,'#573e29','Arial')
  arc(268,'#97733d',3,128,232)
 })
}
function compassDial(){
 return dialArt((c,arc,angle,text)=>{
  const gold='#ffde93',bone='#ffeabe'
  arc(362,bone,3);arc(226,'#b88a47',3);arc(124,'#b88a47')
  for(let i=0;i<360;i+=2)angle(i,()=>{
   c.fillStyle=bone;c.fillRect(-2,-357,i%10?3:6,i%10?16:37)
  })
  for(let i=0;i<360;i+=30){
   angle(i,()=>{
    if(!(i%90))text(['N','E','S','W'][i/90],0,-267,80,i===0?'#ff6641':bone,'Georgia')
    else if(i%90!==10&&i%90!==80)text(String(i),0,-282,48,gold,'Arial',98)
   })
  }
  for(let i=0;i<16;i++)angle(i*22.5,()=>{
   const h=i%2?105:i%4?169:222
   for(let s of [-1,1]){
    c.fillStyle=s===1?i===0?'#e24523':bone:'#98713e'
    c.beginPath();c.moveTo(0,-h);c.lineTo(0,0);c.lineTo(s*(i%2?19:29),-36);c.fill()
   }
  })
 },false)
}
// Place the artwork inside the machined lip. The clock glass reflects
// the sky faintly. Cap the reflection to keep the readings legible.
const lens=new T.MeshStandardNodeMaterial({color:0xc0d3e5,metalness:.95,roughness:.12,transparent:true,opacity:.107,depthWrite:false})
lens.outputNode=vec4(output.rgb.min(1.008),output.a)
function casing(root,r,art,z){
 const dial=mesh(root,new T.CircleGeometry(r,84),face(art),0,0,.0015)
 const glass=mesh(root,new T.SphereGeometry(r*1.009,48,12,0,Math.PI*2,0,Math.PI/2),lens,0,0,z)
 glass.scale.y=.056;glass.rotation.x=Math.PI/2
 glass.renderOrder=4
 return dial
}
export function instruments(root,pivots,assets,mats){
 const {engine:g,rudder:rg,compass:cg}=pivots
 const shadeEngine=handShadow(casing(g,posts.engine.r,telegraphDial(),.013),true)
 const engine={lever:group(g),object:g}
 const r=posts.rudder.r
 const shadeRudder=handShadow(casing(rg,r,rudderDial(),.023),false)
 const needle=group(rg),cmd=group(rg),k=new Kit(),p=new Kit()
 panel(k,0x171413,[[-.01,-.042,.012],[.01,-.042,.012],[.005,.139,.012],[0,.171,.012],[-.005,.139,.012]])
 k.finish(needle,new T.MeshBasicMaterial({vertexColors:true}))
 panel(p,0x451608,[[-.022,.178,.015],[0,.137,.015],[.022,.178,.015]])
 panel(p,0xff4e21,[[-.018,.177,.0157],[0,.144,.0157],[.018,.177,.0157]])
 panel(p,0xffdf99,[[-.004,.176,.016],[0,.154,.016],[.004,.176,.016]])
 p.finish(cmd,new T.MeshBasicMaterial({vertexColors:true}))
 const helm={g:rg,needle,cmd,r}
 const dial=casing(cg,posts.compass.r,compassDial(),.012)
 const marker=new Kit()
 panel(marker,0xfd4018,[[-.014,.244,.011],[0,.19,.011],[.014,.244,.011]])
 marker.finish(cg,new T.MeshBasicMaterial({vertexColors:true}))
 const radar=scope(root,assets,mats)
 return {engine,dial,helm,update(s,t){
   nightGlow.value=s.level===2?.44:s.level===4?.8:1
   // Under the bright Fleet Week sky, keep the letterpress visible through the glass.
   lens.opacity=s.level===3?.034:.092
   for(const {mat,brightness} of faces){
    mat.color.set(s.level===2?0xffa557:s.level===3?0xf2f7ff:0xfff4e6)
      .multiplyScalar((s.level===2?.46:s.level===4?.61:s.level===3?1.02:.772)*brightness)
   }
   cg.visible=s.level!==2;radar.update(s,t)
   engine.lever.rotation.z=-s.bell*30*DEG
   dial.rotation.z=Math.PI/2+s.yaw-north(s.level)
   helm.needle.rotation.z=-s.rudder*2.12*DEG;helm.cmd.rotation.z=-s.wheel*2.12*DEG
   shadeEngine(engine.lever.rotation.z)
   shadeRudder(helm.needle.rotation.z)
 }}
}
