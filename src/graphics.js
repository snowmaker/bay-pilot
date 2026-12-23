// Control the cost of the 3D view only. CSS text and the physical helm hit
// tests stay in screen space. Compare several windows before stepping up.
const modes=['auto','high','low']
export const labels={auto:'Automatic',high:'High',low:'Low'}
export function quality(initial='auto'){
 let mode=modes.includes(initial)?initial:'auto'
 let level=0,count=0,slow=0,quick=0,goodWindows=0,submittedAt
 function restart(){count=slow=quick=goodWindows=0;submittedAt=undefined}
 return {
  get mode(){return mode},
  get reflections(){return mode==='high'||mode==='auto'&&level<2},
  next(){mode=modes[(modes.indexOf(mode)+1)%3];level=0;restart();return mode},
  ratio(w,h,dpr){
   const pixels=mode==='high'?3.8e6:mode==='low'?850000:[2.55e6,1.66e6,1.2e6,830000][level]
   const scale=mode==='low'?.82:mode==='high'?1:[1,.87,.81,.73][level]
   return Math.min(1.5,Math.min(dpr,1.5)*scale,Math.sqrt(pixels/Math.max(1,w*h)))
  },
  restart,
  // A WebGL fence can hold off several draws while the browser keeps
  // delivering display ticks. Measure between the frames we do submit.
  submission(now){
   const previous=submittedAt
   if(!Number.isFinite(now)||previous!==undefined&&now<=previous)return false
   submittedAt=now
   return previous!==undefined&&this.frame((now-previous)*.001)
  },
  frame(seconds){
   if(mode!=='auto'||seconds<.001)return false
   if(seconds>.0218)slow++
   if(seconds<.0184)quick++
   if(++count<60)return false
   const overloaded=slow>19,stable=quick>=55
   count=slow=quick=0
   if(overloaded&&level<3){
    level++;goodWindows=0;return true
   }
   goodWindows=stable&&level?goodWindows+1:0
   if(goodWindows>=7){
    level--;goodWindows=0;return true
   }
   return false
  }
 }
}

// A fallback driver can accept work much faster than it displays it.
// Cap queued WebGL frames so a slow presenter cannot hide the result
// of a helm input behind a long queue. The simulator keeps stepping.
export function pacing(renderer){
 if(!renderer.backend.isWebGLBackend)return {ready:()=>true,submitted:()=>{}}
 const gl=renderer.getContext(),pending=[]
 function prune(){
  while(pending.length&&gl.clientWaitSync(pending[0],0,0)!==gl.TIMEOUT_EXPIRED){
   gl.deleteSync(pending.shift())
  }
 }
 return {
  ready(){
   prune()
   return pending.length<2
  },
  submitted(){
   const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
   if(sync)pending.push(sync)
   if(pending.length>2)gl.deleteSync(pending.shift())
   gl.flush()
  }
 }
}
