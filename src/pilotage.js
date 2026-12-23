// Coordinate frame at the boarding gate. Standing in the launch, +X is
// the pilot's left (towards the stern), and +Z is towards the shell.
import {V} from './kit.js'
import {turn} from './contact.js'
import {waveAt} from './boarding.js'
export const ladderZ=-6,ladderX=15.5,deck=10.4,highest=27,pitch=.326
export const bottom=deck-.162-highest*pitch
export const span=.223,wall=.081,sole=.1004
export const height=n=>bottom+pitch*n
export const mix=(a,b,u)=>a+(b-a)*u
export const clamp=x=>x<0?0:x>1?1:x
export function ease(t,a=0,b=1){
 const v=clamp((t-a)/(b-a))
 return v*v*(3-2*v)
}
export function passage(v){return V(ladderX-v.z,v.y,ladderZ+v.x)}
export function across(v){return V(v.z-ladderZ,v.y,ladderX-v.x)}
export const lampAt=[-1.29,10.114,-.986]
// The sides lie against the windward plating. The bottom can snake around
// on the wash. Taking the strain draws the ropes in under the ship's side.
export function hang(n,t,load=0,where=8){
 const a=clamp((highest-n)/highest)
 const u=1-.59*load
 const tension=load*Math.exp(-((n-where)*(n-where))*.095)
 const x=u*(.048*Math.sin(1.62*t+a*3.27)+.057*Math.sin(.738*t-a*1.99))*a
 const billow=1+Math.sin(1.73*t+4.77*a)+.37*Math.sin(.81*t+a)
 const z=-wall-a*(.013+.009*billow)*u-.031*tension*Math.min(1,a*8)
 return V(x,height(n),z)
}
export function guide(n,t,load,where){
 const i=Math.floor(n)
 return hang(i,t,load,where).lerp(hang(i+1,t,load,where),n-i)
}
// The deck beneath a boot is evaluated in the moving vessel's frame.
// This also determines which wooden step is within reach at transfer.
export function launchFrame(t,c=0){
 const sea=waveAt(t)
 const alongside=ease(t,.17,5.09),away=ease(c,3.77,10)
 const trim=1-.554*alongside*(1-away),wake=Math.sin(t*1.39)
 const rx=trim*(.051*Math.sin(t*1.68)+.035*sea)
 const ry=.14*(1-alongside)-.147*away
 const rz=trim*(.07*Math.sin(t*1.84)-.017*wake)
 const q=turn(rx,ry,rz)
 const pos=V(18.097+7.7*(1-alongside)+away*3.47+.051*Math.cos(t*2.4),
    .184+sea*.747+.081*wake,
    -1.55+10.8*(1-alongside)+away*7.77+.067*Math.sin(t*1.306))
 const toRungs=turn(0,Math.PI/2).multiply(q).multiply(turn(0,-Math.PI/2))
 const onDeck=(x,y,z)=>across(V(x,y,z).applyQuaternion(q).add(pos))
 const shoe=k=>onDeck(-1.818-.084*k,1.625-.011*k+sole,-4.45+k*.141)
 const soles=[shoe(1),shoe(-1)]
 return {pos,q,rx,rz,sea,soles,rotate:toRungs,
  // centre of the two heels, projected to the deck.
  feet:soles[0].clone().lerp(soles[1],.5).sub(V(0,sole,0))}
}
export function transferStep(grab){
 const y=launchFrame(grab+.519).feet.y
 return Math.max(1,Math.round((y+.063-bottom)/pitch))
}
// Newel position on the inboard turn at the head of the ladder. The
// hand line is made fast to the Bitt just above the deck.
export function newel(k,y){
 const u=ease(y,deck-.219,deck+.83)
 return V(k*(span+.115*u),y,-wall+.026*u)
}
