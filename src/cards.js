import {printTrack} from './postcard.js'
import {courseRating,routes} from './navigation.js'
import {voyages} from './voyages.js'
import {formatTime,content} from './hud.js'

const rose='<svg class="rose" viewBox="-24 -24 48 48" fill="none" stroke="currentColor" stroke-width=".95" aria-hidden="true"><circle r="16"/><circle r="18"/><path d="M-12-12L0-4 12-12 4 0 12 12 0 4-12 12-4 0Z"/><path d="M0-24L4-4 24 0 4 4 0 24-4 4-24 0-4-4Z" fill="#152734"/><path d="M0-24V0H-24L-4-4ZM0 24V0H24L4 4Z" fill="currentColor"/><circle r="2" fill="currentColor"/></svg>'
const star='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 1 3.1 7.3 7.9.8-5.95 5.3L18.8 22 12 18l-6.8 4 1.75-7.6L1 9.1l7.9-.8Z"/></svg>'
const stars=n=>'<span class="stars" aria-label="'+n+(n===1?' star':' stars')+'">'+star.repeat(n)+'<span>'+star.repeat(3-n)+'</span></span>'
const button=(act,text,style='')=>'<button data-action="'+act+'" class="'+style+'">'+text+'</button>'
const arrow='<span aria-hidden="true">⟶</span>'
const primary=(act,text)=>button(act,text+arrow,'primary')
const label=(s)=>'<div class="eyebrow">'+s+'</div>'
const limit=([t,c],n)=>'<div class="grade">'+stars(n)+'<b>'+formatTime(t)+'</b><span>'+c+' corrections</span></div>'
const ordinal=n=>String(n).padStart(2,'0')
const jobs=['','On the City Front','Out of the fog','Station held','Alongside','The cranes are home']
const witty=['','“Fine work. Next time we’ll try it with a helmsman.”','“You can stop holding your breath.”','“All that power to go nowhere.”','“Might let you park my Buick.”','“I could still see daylight. Just.”']
function menu(book){
 return '<section class="panel titlePanel">'+
   '<div class="mast">'+rose+label('San Francisco Bay &nbsp; · &nbsp; 1970')+'</div>'+
   '<h1>Bay<br>Pilot</h1>'+
   '<div class="openingActions">'+primary('start',book.stars[5]?'Sail again':book.unlocked>1?'Continue voyage':'Take the helm')+button('book','Logbook','link')+'</div></section>'
}
function brief(v,n){
 return '<section class="orders"><div class="directive">'+label('Sailing orders &nbsp; / &nbsp; '+ordinal(n)+' &nbsp; / &nbsp; 05')+
  '<h2>'+v.title+'</h2><div class="conditions"><span>'+v.place+'</span><span>'+v.time+' &nbsp; · &nbsp; '+v.weather+'</span></div>'+
  '<p>'+v.job+'</p><div class="standards">Stay in the channel · Meet each turn</div><div class="limits">'+limit(v.limits[0],3)+limit(v.limits[1],2)+'</div>'+
  '<div class="fine">Finish for one star. Scrapes cost a star.<br>An H hint limits this run to two stars.</div>'+
  '<div class="buttons">'+primary('begin','Take the wheel')+button('book','Logbook','link')+'</div></div><div class="briefcase"><canvas id="briefchart"></canvas></div></section>'
}
function bookCard(book){
 const rows=voyages.slice(1).map((v,j)=>{
  const n=j+1,available=n<=book.unlocked
  const fastest=book.best[n]?'<time class="personal" title="Fastest passage" aria-label="Fastest passage '+formatTime(book.best[n])+'">'+formatTime(book.best[n])+'</time>':''
  return '<button class="voyage" data-action="voyage" data-level="'+n+'" '+(available?'':'disabled')+'><small>'+ordinal(n)+'</small><span>'+v.title+'</span>'+(available?fastest+stars(book.stars[n]):'<i>Locked</i>')+'</button>'
 }).join('')
 return '<section class="panel">'+label('S.S. Pacific Lark')+'<h2>Logbook</h2><div class="book">'+rows+'</div><div class="buttons">'+button('intro','Replay the ladder','link')+button('home','← Title','link')+'</div></section>'
}
function pauseCard(s,book){
 if(!s.level)return '<section class="panel">'+label('Paused &nbsp; · &nbsp; Pilot station')+'<h2>The ladder</h2><p>Press Space as the launch rises to meet the ladder.</p><div class="buttons">'+primary('resume','Resume')+button('bypass','Skip boarding','link')+'</div></section>'
 const tugs=s.tow?'<h3>Tug control</h3><p><b>T</b>Switch ship and tug controls</p><p><b>1 / 2</b>Bow or stern tug</p><p><b>← / →</b>Push or pull</p><p><b>↑ / ↓</b>Power ±10% · Shift ±25%</p><p><b>Space</b>Stop both tugs</p><p><b>Enter / L</b>Let go alongside</p><h3>Ship control &amp; shortcuts</h3>':''
 return '<section class="panel">'+label('Paused &nbsp; · &nbsp; '+voyages[s.level].title)+'<h2>Pilot’s orders</h2>'+
 '<div class="keymap'+(tugs?' towMap':'')+'">'+tugs+
 '<p><b>← &nbsp; →</b>Turn the wheel</p><p><b>Space</b>Return to midships</p><p><b>↑ &nbsp; ↓</b>Change engine speed</p><p><b>C</b>Bridge or chase view</p><p><b>Tab</b>Show the chart</p><p><b>Shift</b>Pass time at 4× in open water</p><p><b>H</b>Ask the pilot · two stars at most</p><p><b>R</b>Retry this voyage</p><p class="volume"><b>M</b><button data-action="audio"><span class="enabled">Sound on</span><span class="disabled">Sound off</span></button></p><p><b>G</b><button data-action="graphics" id="picture"></button></p></div>'+
 '<div class="buttons">'+primary('resume','Resume')+button('book','Logbook','link')+'</div></section>'
}
function lastFarewell(){
 return "<p class='farewell'>She's alongside. Now somebody has to unload her.</p>"+
  '<a id="sister" href="'+CRANE_GAME_URL+'" class="primary">Play: Cargo Ship Crane Operator →</a><div id="sisterNote" class="fine" hidden>The crane game link is coming soon.</div>'+
  '<div class="buttons">'+button('retry','Retry','link')+button('book','Logbook','link')+'</div>'
}
function result(s){
 const line=s.offCourse&&!s.sideSpan?'“Keep the marks either side of her next time.”':s.offCourse?'“Next time, take the main span.”':!s.corrections&&s.level===1?'“Never touched the wheel. Just like a real pilot.”':s.scrapes?'“I’ll put the paint on your tab.”':s.corrections>10?'“A little less knitting next time.”':witty[s.level]
 return '<section class="panel">'+label('Voyage &nbsp; '+ordinal(s.level)+' &nbsp; / &nbsp; 05')+
  '<h2>'+jobs[s.level]+'</h2><div class="earned">'+stars(s.stars)+'</div>'+
  '<div class="figures">'+formatTime(s.t)+' &nbsp; · &nbsp; '+s.corrections+(s.corrections===1?' correction':' corrections')+' &nbsp; · &nbsp; $'+s.repairs.toLocaleString('en-US')+' repairs</div>'+
  (s.level===5?'<div class="fine">Minimum clearance &nbsp; · &nbsp; '+(s.minClearance/.0254).toFixed(1)+' inches</div>':'')+
  (s.sideSpan?'<div class="fine">Side span · one-star limit</div>':s.offCourse?'<div class="fine">Outside the channel · one-star limit</div>':courseRating(s)<3?'<div class="fine">Off course · '+Math.round(s.course.peak)+' m at widest · '+Math.round(s.course.maxAngle)+'° off heading</div>':s.hinted?'<div class="fine">Pilot’s hint used · two-star limit</div>':'')+'<p class="quote">'+line+'</p>'+
  (s.level===5?lastFarewell():'<div class="buttons">'+primary('next','Next voyage')+button('retry','Retry','link')+button('book','Logbook','link')+'</div>')+'</section>'+
  trackPrint()
}
function trackPrint(){
 return '<button id="postcard" data-action="print" aria-label="Save a PNG of your track"><canvas id="postprint"></canvas><span><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 2V14M5 9L10 14L15 9M2 14V18H18V14"/></svg>Save postcard</span></button>'
}
function replay(s){
 const beam=s.impact?.crane?' &nbsp; · &nbsp; Crane '+s.impact.crane:''
 return '<div class="replayNote">'+label('Slow motion &nbsp; / &nbsp; '+s.reason+beam)+button('retry','<kbd>R</kbd> Retry now','link')+'</div>'
}
function crash(s){
 const missed=s.status==='missed',n=s.level
 const issue=s.course?.remarks[0],buoy=issue?.message.match(/buoy (\d+)/)
 const side=buoy&&routes[n].buoys.find(p=>p.number===Number(buoy[1]))?.side>0?'starboard':'port'
 const course=buoy?'Keep buoy '+buoy[1]+' to '+side+'. ':issue&&issue.weight>1?issue.message+'. ':''
 const why=missed?(
   n===3&&!s.releasedAt?(s.z>0?'Keep slow ahead to the yellow flags. At three knots through the water, very slow ahead will hold her there.':'Take her to Stop about 160 metres from the box. Wait for clearance between the yellow flags.'):
   n===1&&!s.course?.settled?'Follow the pilot’s helm cues. Ease her back to midships when she starts to turn.':
   course+(n===2?'Round the island to port. Aim between the last two marks.':'Follow the pencil line through the last pair of buoys.')
  ):s.impact?.crane?'Crane '+s.impact.crane+' caught a girder. '+(s.reason==='Low girder'?'The deck falls away toward the island. Aim under the green light.':s.reason==='Too early'?'Ease off. Let the tide fall before you take her under.':'Give her more engine sooner. The last crane has to fit too.'):
  s.reason==='Aground'?'Start the turn earlier. The red track shows where you left the channel.':
  n===2&&s.reason==='Bridge pier'?'Keep the two big echoes either side of the bow line. Start with a little port wheel.':
  'Try a little earlier. Give her room to answer.'
 return '<section class="panel">'+label('Voyage &nbsp; '+ordinal(s.level))+'<h2>'+s.reason+'</h2><p>'+why+'</p><div class="buttons">'+primary('retry','Try again')+button('book','Logbook','link')+'</div></section>'+(s.course?trackPrint():'')
}
let lastRun
export function cards(game){
 const {mode,book,s}=game
 const layer=document.getElementById('card')
 if(lastRun===s&&layer.dataset.mode===mode)return
 lastRun=s
 layer.dataset.mode=mode;layer.dataset.level=s.level
 const html=mode==='aboard'?'<div class="handover"><small>Captain</small><span>Pilot’s aboard. She’s yours.</span></div>':mode==='title'?menu(book):mode==='brief'?brief(voyages[s.level],s.level):mode==='logbook'?bookCard(book):
   mode==='pause'?pauseCard(s,book):mode==='result'?result(s):mode==='replay'?replay(s):mode==='crash'?crash(s):''
 content('card',html)
 if(mode==='brief')printTrack(document.getElementById('briefchart'),s,'brief')
 if(mode==='result'||mode==='crash'&&s.course)printTrack(document.getElementById('postprint'),s)
 return true
}
