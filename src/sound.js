import {halfEast} from './east-spec.js'
// Generated at the first gesture. No downloaded recordings, worklets or samples.
import {showTime,period,overhead} from './flypast.js'
const bound=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const rad=Math.PI*2
export function bearing(s,x,z=0){
 const c=Math.cos(s.yaw),n=Math.sin(s.yaw)
 const dx=x-s.x+60*n-9*c,dz=z-s.z-60*c-9*n
 const d=Math.hypot(dx,dz)
 return {pan:bound((dx*c+dz*n)/Math.max(35,d)*1.26,-.94,.94),gain:.87/(1+(d/399)**1.3)}
}
function wave(ctx,real,imag){
 return ctx.createPeriodicWave(Float32Array.from(real),Float32Array.from(imag))
}
export function buildMixer(ctx){
 const at=()=>ctx.currentTime
 let seed=38479
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function gain(target=0){
  const value=ctx.createGain()
  value.gain.value=target
  return value
 }
 const master=gain(),bus=gain(.73),limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-16
 limiter.knee.value=14
 limiter.ratio.value=4.8
 limiter.attack.value=.005
 limiter.release.value=.27
 bus.connect(limiter);limiter.connect(master);master.connect(ctx.destination)
 function ease(param,value,lag=.08){param.setTargetAtTime(value,at(),lag)}
 function setLevel(n){ease(master.gain,n,.036)}
 const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*3.8),ctx.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=rand()*2-1
 function filter(type,hz,Q=.65){
  const f=ctx.createBiquadFilter()
  f.type=type;f.frequency.value=hz;f.Q.value=Q
  return f
 }
 function noise(){
  const o=ctx.createBufferSource()
  o.buffer=buffer;o.loop=true
  return o
 }
 function oscillator(hz,shape='sine'){
  const v=ctx.createOscillator()
  if(typeof shape==='string')v.type=shape
  else v.setPeriodicWave(shape)
  v.frequency.value=hz
  return v
 }
 function channel(pan=0){
  const p=ctx.createStereoPanner()
  p.pan.value=pan;p.connect(bus)
  return p
 }
 // Each firing has a low thud followed by a short, bright tappet. Vary the
 // phase of the harmonics to avoid a pure pitch on small laptop speakers.
 const sine=[0],cosine=[0]
 for(let i=1;i<=40;i++){
  const a=(.36*Math.exp(-((i-5)**2)/21)+.19*Math.exp(-((i-11)**2)/31)+.095*Math.exp(-((i-19)**2)/85)+.039/i)
  const phase=rand()*2.4
  sine.push(a*Math.sin(phase));cosine.push(a*Math.cos(phase))
 }
 const cadence=wave(ctx,cosine,sine)
 const motor=oscillator(8,cadence),bass=oscillator(51),turbine=oscillator(154,'triangle')
 const machinery=gain(),screw=gain(),steel=gain()
 const engine=channel(-.09),intake=filter('lowpass',285,.83)
 motor.connect(intake);intake.connect(machinery);machinery.connect(engine)
 bass.connect(screw);screw.connect(engine);turbine.connect(steel);steel.connect(channel(.18))
 for(const node of [motor,bass,turbine])node.start()
 function loop(hz,Q,pan,hiss=false){
  const source=noise(),f=filter(hiss?'highpass':'bandpass',hz,Q),amp=gain()
  source.connect(f);f.connect(amp);amp.connect(channel(pan));source.start(0,rand()*3.3)
  return {f,amp:amp.gain,source}
 }
 const wash=[loop(1050,.78,-.84),loop(1650,.76,.84)],wind=loop(410,.88,.16),shaft=loop(92,1.2,-.12)
 function running(s,cam,slow){
  const power=bound(Math.abs(s.shaft)/8.9),speed=bound(Math.abs(s.u)/8.9)
  const rate=(slow?.52:1),cabin=s.level===2&&cam==='bridge'
  const seaGain=(cabin?.49:1)*(s.level===0?1.93:1)
  const pulse=(3.85+10.4*power)*rate
  ease(motor.frequency,pulse,.26)
  ease(bass.frequency,(42.8+26.5*power)*rate,.37)
  ease(turbine.frequency,(142+126*power)*rate,.37)
  ease(machinery.gain,.036+.138*power,.33)
  ease(screw.gain,.018+.054*power,.42)
  ease(steel.gain,.002+.013*power,.54)
  ease(intake.frequency,178+224*power,.31)
  ease(shaft.amp,.043+.225*power,.38)
  ease(shaft.f.frequency,51+69*power,.3)
  for(let i=0;i<2;i++){
   const k=.54+.27*Math.cos(s.t*1.45+1.81*i)+.19*Math.sin(s.t*2.16+.28*i)
   ease(wash[i].amp,seaGain*(.005+.052*speed)*(.61+.97*k),.18)
   ease(wash[i].f.frequency,(637+1240*k)*rate,.35)
  }
  ease(wind.amp,(.041+.018*Math.sin(s.t*.27)+.06*speed)*seaGain,.47)
  ease(wind.f.frequency,287+43*Math.sin(s.t*.72)+177*speed,.93)
 }
 // One envelope per partial. Buffer sources are stopped explicitly and
 // one-shot nodes then fall out of scope, leaving only the ambient loops.
 function tone(target,t,hz,length,vol,end=hz,shape='sine',attack=.008,body=.0){
  const v=oscillator(hz,shape),amp=gain()
  const ttl=Math.max(.04,length)
  amp.gain.setValueAtTime(0,t)
  amp.gain.linearRampToValueAtTime(vol,t+attack)
  if(body)amp.gain.linearRampToValueAtTime(vol*.89,t+body)
  amp.gain.exponentialRampToValueAtTime(.00001,t+ttl)
  v.frequency.setValueAtTime(hz,t);v.frequency.exponentialRampToValueAtTime(end,t+ttl)
  v.connect(amp);amp.connect(target);v.start(t);v.stop(t+ttl+.03)
  return v
 }
 function burst(target,t,hz,end,Q,length,vol,attack=.012,hold=0){
  const v=noise(),amp=gain(),f=filter('bandpass',hz,Q)
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(vol,t+attack)
  if(hold)amp.gain.linearRampToValueAtTime(.89*vol,t+hold)
  amp.gain.exponentialRampToValueAtTime(.00001,t+length)
  f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(end,t+length)
  v.connect(f);f.connect(amp);amp.connect(target);v.start(t,rand()*3.01);v.stop(t+length+.02)
 }
 function chime(t,volume){
  const out=channel(.42)
  // Inharmonic paired modes, the slight split makes the metal beat as it decays.
  for(const [hz,loud,duration] of [[518,.037,1.61],[776,.13,3.14],[780,.054,2.65],[1132,.065,1.96],[1627,.039,1.64],[2443,.016,.72],[3622,.015,.43]]){
   tone(out,t,hz,duration,loud*volume,hz-1.1)
  }
  burst(out,t,3540,790,.91,.133,.114*volume,.003)
  tone(out,t,183,.19,.125*volume,95,'triangle')
 }
 function hoot(t,s,side){
  const {gain,pan}=bearing(s,side*halfEast)
  const hz=side>0?157.1:123.4,duration=side>0?1.46:2.26
  for(const echo of [false,true]){
   const out=channel(echo?-pan*.62:pan)
   const start=t+(echo?.71:0),vol=gain*(echo?.14:.77)
   for(const [factor,loud] of [[1,.27],[1.013,.097],[1.993,.13],[3.007,.061],[3.99,.029],[5.014,.013]]){
    const freq=factor*hz
    const v=tone(out,start,freq*.97,duration+1.94,loud*vol,freq*.968,'sine',.115,duration)
    v.frequency.cancelScheduledValues(start+.002)
    v.frequency.linearRampToValueAtTime(freq,start+.19)
    v.frequency.linearRampToValueAtTime(freq*1.004,start+duration-.09)
    v.frequency.exponentialRampToValueAtTime(freq*.927,start+duration+.51)
   }
   burst(out,start,424,291,1.49,duration+1.21,.087*vol,.11,duration)
  }
 }
 function whistle(t){
  const out=channel(.42+rand()*.37),base=347+rand()*34
  for(const start of [t,t+.42])for(const [f,v] of [[1,.09],[1.36,.045],[2.012,.031],[3.01,.025]]){
    const a=tone(out,start,base*f*.961,.48,v,base*f*.94,'sine',.048,.194)
    a.frequency.cancelScheduledValues(start+.003)
    a.frequency.linearRampToValueAtTime(base*f,start+.066)
    a.frequency.linearRampToValueAtTime(base*f*1.008,start+.23)
    a.frequency.linearRampToValueAtTime(base*f*.91,start+.355)
  }
 }
 function seabird(t){
  const out=channel(-.81+rand()*1.56),base=703+rand()*193
  for(let i=0;i<3;i++){
   const start=t+i*.499,ratio=1-.088*i,amp=.034/(1+i*.67)
   for(let m=1;m<=4;m++){
    const v=tone(out,start,base*m*ratio*.885,.567,amp/m**1.61,base*m*.77,'sine',.043,.19)
    v.frequency.cancelScheduledValues(start+.001)
    for(let j=0;j<18;j++){
     const u=j/17
     const hz=base*m*ratio*(1.025-.43*u+.51*Math.sin(Math.PI*u)+Math.sin(38*u)*.027)
     v.frequency.linearRampToValueAtTime(hz,start+.42*u)
    }
   }
   burst(out,start,2880,1817,3,.62,.029,.061)
   out.pan.linearRampToValueAtTime(.49,start+.42)
  }
 }
 function crunch(t,hard){
  const out=channel(-.3+rand()*.61)
  burst(out,t,741,130,.72,1.72,hard?.94:.65,.004,.11)
  burst(out,t+.067,3164,1790,1.6,1.18,.27,.018)
  for(let i=0;i<(hard?15:8);i++){
   const u=rand(),start=t+u*u*.66
   tone(out,start,53+rand()*192,.52+rand()*.59,.114,36+rand()*32,'triangle')
   burst(out,start,814+rand()*4157,1350,1.1,.22+rand()*.28,.138)
  }
  for(let i of [1,1.61,2.56])tone(out,t+.09,263*i,1.33,.058/i,140*i,'triangle',.063,.237)
  if(hard)tone(out,t,66,2.47,.38,27,'sine',.01,.26)
 }
 function creak(t){
  const out=channel((rand()-.5)*.34)
  const base=309+rand()*87
  for(let k=0;k<6;k++){
   const off=.031*k+rand()*.008
   const hz=base+Math.sin(.81*k)*36
   burst(out,t+off,hz,hz*.82,8,.113,.28)
   tone(out,t+off,hz,.064,.023+rand()*.022,hz*.87,'triangle')
  }
  burst(out,t,1323,516,1.22,.34,.098)
 }
 function strain(t){
  const out=channel(rand()*.73-.41)
  for(let j=0;j<3;j++){
   const hz=98+rand()*6+j*87
   tone(out,t+j*.26,hz,1.95,.047/(1+j*.23),hz*.68,'triangle',.19,.42)
   burst(out,t+.39*j,hz*1.6,hz*.74,12,2.05,.33,.21,.32)
  }
 }
 function jet(t,s){
  const out=channel(-.86),head=Math.floor(s.t/period)%3===1
  out.pan.setValueAtTime(head?.21:-.88,t)
  out.pan.linearRampToValueAtTime(head?-.14:.94,t+2.58)
  burst(out,t,596,116,.66,3.21,.72,1.12,1.36)
  burst(out,t,2450,690,1.5,2.89,.19,1.05,1.3)
  for(let n=0;n<3;n++){
   const hz=276+rand()*197
   const f=tone(out,t,hz,3.29,.029,hz*.54,'triangle',1.01,1.32)
   f.frequency.setValueAtTime(hz,t+1.04)
   f.frequency.exponentialRampToValueAtTime(hz*.51,t+1.73)
  }
  tone(out,t,110,3.26,.136,58,'sine',1.04,1.46)
 }
 function cue(name,s,delay=0){
   const t=at()+delay+.002
   switch(name){
    case 'bell':chime(t,1);break
    case 'port':case 'starboard':hoot(t,s,name==='port'?-1:1);break
    case 'release':whistle(t);break
    case 'gull':seabird(t);break
    case 'jet':jet(t,s);break
    case 'groan':strain(t);break
    case 'wheel':creak(t);break
    case 'scrape':case 'crash':crunch(t,name==='crash');break
    case 'clear':tone(channel(-.5),t,407,.43,.034,410);break
    case 'grab':{
      const side=channel(.38)
      tone(side,t,117,.35,.21,47,'triangle')
      burst(side,t,991,270,2,.51,.15)
      creak(t+.126);break
    }
    case 'splash':{
      const side=channel(rand()-.5)
      burst(side,t,400,201,1.1,.83,.48,.067,.21)
      burst(side,t+.04,1871,702,.78,1.51,.186,.18,.32)
      burst(side,t+.21,3617,1320,1,1.37,.06,.051,.31)
      break
    }
    case 'hint':burst(channel(-.21),t,1612,704,.82,.26,.114,.01);break
    case 'won':{
     const port=channel(-.55)
     for(let i=0;i<3;i++)tone(port,t+.13,110*(1+i*.506),2.96,.067/(1+.44*i),110*(1+i*.502),'sine',.17,1.12)
     break
    }
   }
 }
 return {cue,running,setLevel}
}

// Choose only an installed voice explicitly marked as local by the browser.
// The text stays on screen even when there is no usable voice or audio device.
function installedVoice(){
 try{
  const list=window.speechSynthesis?.getVoices()?.filter(v=>v.localService&&/^en(-|_|$)/i.test(v.lang))||[]
  return list.find(v=>/\b(daniel|alex|tom|george|aaron|fred|david|james|oliver)\b/i.test(v.name))
      ||list.find(v=>/^en[-_]US/i.test(v.lang))||list[0]
 }catch{return null}
}
export function soundscape(book){
 let context,mixer,lastShip,previous=0,creak=-2,wheel=0,groan=-9,ladder=0
 let deviceFailed=false,spoken=false,volume=-1
 const counts={}
 const state=()=>({status:context?.state||(deviceFailed?'unavailable':'idle'),enabled:book.volume,cues:{...counts}})
 function unlock(){
  if(!book.volume||deviceFailed)return
  try{
   if(!context){
    context=new AudioContext({latencyHint:'interactive'})
    mixer=buildMixer(context)
   }
   if(context.state!=='running')context.resume().catch(()=>{})
  }catch{deviceFailed=true}
 }
 function say(text){
  if(!book.volume||!text)return
  try{
   const voice=installedVoice()
   if(!voice)return
   const radio=new SpeechSynthesisUtterance(text)
   radio.lang=voice.lang;radio.voice=voice
   radio.pitch=.82;radio.rate=.94;radio.volume=.85
   if(spoken)window.speechSynthesis.cancel()
   spoken=true;window.speechSynthesis.speak(radio)
  }catch{}
 }
 function silence(){
  if(spoken){
   window.speechSynthesis?.cancel()
   spoken=false
  }
  volume=0;mixer?.setLevel(0)
 }
 function play(name,s,delay=0){
  mixer.cue(name,s,delay)
  counts[name]=(counts[name]||0)+1
 }
 function update(game){
  const {s,cam,mode}=game
  if(!mixer)return
  const t=s.t
  if(lastShip!==s){
    lastShip=s;previous=0;creak=-2;wheel=0;groan=-9;ladder=0
  }
  const use=mode==='playing'||mode==='arrival'||mode==='replay'
  const level=!book.volume||document.hidden||!use?0:(mode==='replay'?.78:mode==='arrival'?.69:1)
  if(level!==volume){
   volume=level
   if(!level)silence()
   else mixer.setLevel(level)
  }
  if(level){
   mixer.running(s,cam,mode==='replay')
   let bells=0
   for(const e of s.events){
    play(e,s,e==='bell'?.081*bells++:0)
   }
   const crossed=(initial,period)=>t>=initial&&Math.floor((t-initial)/period)>Math.floor((previous-initial)/period)
   if(mode==='playing'){
    if(Math.abs(s.wheel-wheel)>.018&&t-creak>.248){
     creak=t;play('wheel',s)
    }
    if(Math.abs(s.r)>.0071&&t-groan>6.4){play('groan',s);groan=t}
    if(!s.level){
     if(crossed(2.1,5.85)&&!s.grab)play('splash',s)
     if(s.grab&&s.t-s.grab>.8+ladder*1.24){play('wheel',s);ladder++}
    }else if(s.level===2){
     // Offset the horns in time. Direction and range come from the two
     // physical pier locations, projected onto the listener's beam.
     if(crossed(3.1,12.2))play('port',s)
     if(crossed(9.2,12.2))play('starboard',s)
    }else{
     if(crossed(6.3,27.9)&&s.level!==3)play('gull',s)
     if(s.level===3&&showTime(s)&&crossed(overhead-1.32,period))play('jet',s)
    }
   }
  }
  previous=t;wheel=s.wheel
 }
 return {state,unlock,update,say,silence}
}
