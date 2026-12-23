// Unscored pilot transfer. The heave signal is shared by the launch,
// the crest cue and the grab test. A miss resets only the pilot's footing.
export const crestAt=6.8,period=5.85,climbTime=11.7
export const waveAt=t=>Math.cos((t-crestAt)*(2*Math.PI/period))
export function boarding(s){
 const heave=waveAt(s.t)
 const alongside=s.t>4.45
 const climbing=s.grab!==undefined
 const crest=alongside&&heave>(s.misses>=2?.05:.43)
 return {heave,alongside,climbing,crest,canGrab:crest&&!climbing&&s.splash<=s.t,climbed:climbing?s.t-s.grab:0,
   misses:s.misses,splash:Math.max(0,s.splash-s.t)}
}
export function board(s){
 if(s.level!==0||s.status!=='playing')return
 const b=boarding(s)
 if(b.climbing||b.splash>0)return
 if(b.canGrab){s.grab=s.t;s.events.push('grab')}
 else{
  s.misses++;s.splash=s.t+1.07;s.events.push('splash')
 }
}
export function boardingTick(s,dt){
 s.z-=s.u*dt
 if(s.grab!==undefined&&s.t-s.grab>=climbTime)s.status='boarded'
}
