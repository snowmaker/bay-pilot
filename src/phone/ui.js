import skin from './phone.css'
import {icon,stars} from './icons.js'
import {watches,speeds} from './passage.js'
import {helm} from './wheel.js'
import {lesson,summary} from './coach.js'
import {notices,logchart} from './marks.js'
import {stationArea} from './view.js'
import {clamp,KNOT} from '../sim.js'

const $=id=>document.getElementById(id)
const circle=(fn,name,label)=>'<button class="round" data-fn="'+fn+'" aria-label="'+label+'">'+icon(name)+'</button>'
const bar=(fn,title,symbol,paint='')=>'<button data-fn="'+fn+'" class="bar '+paint+'">'+(symbol?icon(symbol):'')+'<span>'+title+'</span></button>'
const lettering=(el,text)=>{if(el.textContent!==text)el.textContent=text}
const inscribe=(id,text)=>lettering($(id),text)
const tools='<nav class="tools">'+circle('volume','on','Sound')+circle('full','full','Full screen')+'</nav>'
const rose='<div class="rose"><i></i>'+icon('helm')+'<i></i></div>'
const trip=n=>String(n).padStart(2,'0')
const headlines=['','Under the Gate','Through the fog','Right on station','Safely alongside','Under the wire']

export function panel(g){
 $('desktopSkin').remove()
 for(const id of ['hud','loading','bay'])$(id).remove()
 const sheet=document.createElement('style')
 sheet.textContent=skin
 document.head.append(sheet)
 const app=document.createElement('main')
 app.id='watch'
 app.innerHTML=[
 '<canvas id="sea" aria-label="The view from Pacific Lark"></canvas><canvas id="beacons" aria-hidden="true"></canvas>',
 '<div id="tint"></div><div id="safe">',
 '<section id="titlePanel">'+tools,
 '<header><div class="date">San Francisco &nbsp;·&nbsp; 1970</div>',
 '<h1>Bay Pilot</h1>'+rose+'</header>',
 '<div class="startActions"><p>Steer 218 metres of steel<br>under the Golden Gate.</p>',
 bar('start','Take the wheel','helm','primary'),bar('book','Logbook','log','quiet')+'</div></section>',
 '<section id="livePanel">',
 '<div class="top"><div id="waypoint"><div><b id="place"></b><span id="mile"></span></div>',
 '<div class="track"><i id="progress"></i></div></div><nav>',
 circle('camera','camera','Change view')+circle('pause','pause','Pause')+'</nav></div>',
 '<div id="glass"><div id="coach" aria-live="polite"><strong id="message"></strong><span id="tip"></span></div>',
 '<div id="instrument"><div id="wheel" role="slider" aria-label="Ship’s wheel" aria-valuemin="-28" aria-valuemax="28">',
 '<canvas></canvas><i id="grip" aria-hidden="true"></i><i id="mark" aria-hidden="true"></i>',
 '<div id="knots"><b id="speed"></b> kn</div></div>',
 '<div id="engine"><div id="speedline"><span>Engine</span><strong id="speedometer"></strong></div>',
 '<div id="detents">'+speeds.map((v,i)=>'<button type="button" data-order="'+i+'"><i></i>'+v+'</button>').join('')+'</div></div>',
 '<div id="towing"><div id="gauge"><i id="tugNeedle"></i></div><button id="pull" class="primary">'+icon('anchor')+'<span id="towAction">Hold to turn</span></button></div>',
 '</div></div></section>',
 '<section id="pausePanel">'+tools+'<div class="modal"><div class="paperHead"><div class="date" id="pauseDate"></div><h2 id="pauseTitle"></h2><p id="goal"></p></div>',
 '<div class="column">'+bar('resume','Resume','play','primary')+bar('retry','Start over','retry')+bar('book','Logbook','log')+'</div></div></section>',
 '<section id="bookPanel"><div class="library">',
 '<div class="indexHead">'+circle('back','back','Back')+'<h2>Logbook</h2><div id="total"></div></div>',
 '<div id="entries">'+watches.slice(1).map(({title,place},i)=>'<button data-fn="choose" data-id="'+(i+1)+'"><span class="number">'+trip(i+1)+'</span><span class="entry">'+title+'<small>'+place+'</small></span><div class="earned"></div></button>').join('')+'</div>',
 '<p id="note">Short watches on touch. Board by ladder and sail the full voyages on desktop.</p></div></section>',
 '<section id="resultPanel"><div class="modal"><div class="paperHead"><div class="date" id="resultDate"></div>',
 '<h2 id="verdict"></h2><div id="score"></div><p id="remark"></p>',
 '<figure id="chartBox"><canvas id="slip"></canvas><figcaption><span>Course</span><span>Your track</span></figcaption></figure></div>',
 '<div class="column">'+bar('next','','next','primary')+bar('retry','Sail again','retry')+bar('book','Logbook','log')+'</div></div></section>',
 '</div>'
 ].join('')
 document.body.append(app)
 const rim=helm($('wheel'))
 const beacons=notices($('beacons'))
 const detents=[...$('detents').children]
 const safe=$('safe')
 const buttons=fn=>[...app.querySelectorAll('button[data-fn="'+fn+'"]')]
 const fullButtons=buttons('full'),audioButtons=buttons('volume')
 function settings(){
  for(const b of audioButtons){
   b.innerHTML=icon(g.book.volume?'on':'off')
   b.setAttribute('aria-label',g.book.volume?'Mute sound':'Enable sound')
   b.setAttribute('aria-pressed',String(g.book.volume))
  }
  for(const b of fullButtons){
   b.hidden=!(document.fullscreenEnabled&&document.documentElement.requestFullscreen)
   b.innerHTML=icon(document.fullscreenElement?'exit':'full')
   b.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')
  }
 }
 function resize(w,h){
  if(w){
   app.style.width=w+'px'
   app.style.height=h+'px'
   app.dataset.wide=w/h>1.26?'yes':'no'
   app.style.setProperty('--height',h+'px')
   app.style.setProperty('--width',w+'px')
   beacons.size(w,h)
   g.inset=clamp((h-safe.offsetTop-safe.clientHeight)/h,0,.15)
   g.upper=safe.offsetTop/h
   // Keep the four corners of the station box above the engine even
   // when the browser toolbar and the bottom inset are present together.
   g.station=stationArea(w,h,safe.offsetTop,g.inset*h)
  }
  if(g.mode==='playing'&&g.p.route)rim.resize()
  if(g.mode==='result'&&g.p.route)logchart($('slip'),g.p)
 }
 function update(){
  const {mode,p}=g
  const {level,s}=p
  app.dataset.mode=mode
  app.dataset.control=p.route?'wheel':level===4?'towing':'engine'
  const watch=watches[level]
  if(mode==='book'){
   const earned=g.book.stars.slice(1)
   const total=earned.reduce((sum,n)=>sum+n,0)
   $('total').textContent=total+' / 15'
   $('total').setAttribute('aria-label',total+' of 15 stars')
   app.querySelectorAll('.earned').forEach((el,i)=>{el.innerHTML=stars(earned[i],17)})
  }else if(mode==='paused'){
   inscribe('pauseDate','Watch '+trip(level)+'   ·   Paused')
   inscribe('pauseTitle',watch.title)
   inscribe('goal',watch.goal)
  }else if(mode==='result'){
   const win=s.status==='won'
   inscribe('resultDate','Watch '+trip(level)+'   ·   '+Math.round(p.age)+' seconds')
   inscribe('verdict',win?headlines[level]:s.reason?.replace(/\.$/,'')||'Try another run')
   $('score').innerHTML=win?stars(s.stars,36):''
   inscribe('remark',summary(p))
   $('chartBox').hidden=!p.route
   const next=buttons('next')[0]
   next.querySelector('span').textContent=!win?'Try again':level===5?'Back to port':watches[level+1].title
   next.querySelector('svg').outerHTML=icon(!win?'retry':level===5?'anchor':'next')
   buttons('retry')[1].hidden=!win
  }
  settings()
  resize()
 }
 function play(dt){
  const {p,quick,gripping}=g,{s}=p
  const tip=lesson(p,gripping,quick,g.latched)
  inscribe('place',tip.goal);inscribe('mile',tip.meter)
  $('progress').style.transform='scaleX('+clamp(p.progress,0,1).toFixed(4)+')'
  inscribe('message',tip.message)
  inscribe('tip',tip.hint)
  $('coach').classList.toggle('ready',!!tip.ready)
  if(p.route){
   inscribe('speed',quick?'2×  ·  '+(s.u/KNOT).toFixed(1):(s.u/KNOT).toFixed(1))
   rim.draw(p,dt,gripping)
  }else if(p.level===4){
   inscribe('towAction',tip.tug)
   $('tugNeedle').style.left=(tip.needle*100)+'%'
   $('pull').classList.toggle('hold',p.pressed)
   $('pull').classList.toggle('release',tip.ready&&!tip.coast)
   $('pull').disabled=tip.coast
  }else{
   inscribe('speedometer',(quick?'2×   ·   ':'')+(s.u/KNOT).toFixed(1)+' kn')
   detents.forEach((b,i)=>{
    b.classList.toggle('wanted',tip.order===i&&s.bell!==i)
    b.classList.toggle('current',s.bell===i)
    const active=String(s.bell===i)
    if(b.getAttribute('aria-pressed')!==active)b.setAttribute('aria-pressed',active)
   })
  }
 }
 function draw(dt,view){
  if(g.mode==='playing'||g.mode==='arrival'){
   beacons.draw(g.p,view,g.time,safe)
   play(dt)
  }
 }
 return {app,sea:$('sea'),settings,rim,resize,draw,update}
}
