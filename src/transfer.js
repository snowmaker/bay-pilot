import * as T from 'three/webgpu'
import {group,V} from './kit.js'
import {ladder} from './ladder.js'
import {BOARDING} from './visibility.js'
import {pilotBoat} from './launch.js'
import {climbing} from './climb.js'
import {seaman} from './crewman.js'
import {ladderX,ladderZ,passage,lampAt,height,ease,mix} from './pilotage.js'
import {bowSpray} from './breaker.js'
// The actor and ladder use one oriented frame. No reparenting and no
// animation restart when moving from a rolling deck to the ropes.
export function transfer(parent,ocean,assets){
 const root=group(parent),gate=group(root,ladderX,0,ladderZ)
 gate.rotation.y=-Math.PI*.5
 const rig=ladder(gate,assets)
 const man=seaman(gate,assets,false),action=climbing(man)
 const boat=pilotBoat(root,assets),wash=bowSpray(boat.root,assets.wind)
 // A bright tungsten work light laid over the bulwark. Its single local
 // cone holds the cast shadow of the pilot, ropes and treads on the hull.
 const lamp=new T.SpotLight(0xffc48a,50.741,15,.762,.916,1.881)
 lamp.position.fromArray(lampAt)
 lamp.position.y-=.144
 lamp.target.position.set(-.605,5.739,-.672)
 lamp.castShadow=true
 // The beam is bounded by the gate and fixed to the vessel. Both the
 // eye and its water reflection see the same occlusion of this light.
 lamp.shadow.autoUpdate=false
 lamp.shadow.mapSize.set(1024,1024)
 lamp.shadow.bias=-.000066
 lamp.shadow.normalBias=.0096
 lamp.shadow.radius=1.76
 lamp.shadow.camera.layers.set(BOARDING)
 gate.traverse(m=>{if(m.isMesh&&m.name!=='Head')m.layers.enable(BOARDING)})
 lamp.shadow.camera.near=.16
 gate.add(lamp,lamp.target)
 const fill=new T.PointLight(0xc9d6ff,16.15,14,1.886)
 fill.position.set(-2.468,6.409,-2.665)
 gate.add(fill)
 const decklight=new T.PointLight(0xffbf82,22.34,7.52,1.993)
 decklight.position.set(.703,12.488,-.492)
 gate.add(decklight)
 const glow=new T.PointLight(0xffb258,4.754,7,1.8)
 glow.position.set(-1.016,3.721,-2.935)
 const bounce=new T.PointLight(0xffdfa7,6.68,9.7,1.711)
 bounce.position.set(-.558,4.882,-6.512)
 boat.root.add(glow,bounce)
 const reflected=new T.PointLight(0x96bdff,3.633,9.4,1.875)
 reflected.position.set(.45,4.36,-4.636)
 boat.root.add(reflected)
 const person=V(),launch=boat.root
 let clock
 function update(s,t){
  root.visible=s.level===0
  if(!root.visible){ocean.launch.value.w=0;return}
  const {frame,move}=action(s)
  man.sync()
  clock=frame
  const {boat:location,b}=frame
  lamp.shadow.needsUpdate=true
  launch.position.copy(location.pos)
  launch.quaternion.copy(location.q)
  const origin=launch.getWorldPosition(V())
  ocean.launch.value.set(origin.x,origin.z,origin.y,1)
  const basis=launch.matrixWorld.elements
  ocean.launchAttitude.value.set(basis[1],basis[9],basis[0],basis[2])
  boat.glow.intensity.value=.64+.018*Math.sin(t*3.72)
  person.copy(passage(move.position.Pelvis))
  wash(t,b)
 }
 return {root,update,forView:camera=>rig(clock,camera),pose:()=>boardView(clock,person)}
}

export function boardView({t,p,c,top,start},person){
  const push=ease(t,1.56,5.69),grab=ease(c,.047,1.677)
  const swing=ease(c,4.496,8.347),land=ease(p-top,-3.53,.886)
  const rolling=.093*Math.sin(t*1.59)
  const approach=V(28.8,3.62+rolling,-24.42+.74*t)
  const watch=V(15.644,person.y+.347+rolling*.42,-8.431)
  const pos=approach.lerp(watch,push)
  const focus=V(19.718+2.13*(1-push),4.598,2.94).lerp(V(16.113,person.y+.309,-5.977),push)
  const rise=height(start+Math.max(0,Math.min(p,top)))+.55
  const level=mix(rise,person.y,ease(p-top,-.3,.68))
  // Track beside him at shoulder height while the launch falls away.
  // Swing low past the spreader, rising above the lamp at the last pull.
  pos.lerp(V(15.713+2.281*swing+.31*land,level+.746-1.773*swing+2.12*land,-8.92+.204*swing+.532*land),grab)
  focus.lerp(V(16.019-.58*land,level+.248-.103*swing+.01*land,-5.986),grab)
  return [pos,focus,46-9*push+6.2*grab+2.432*swing-3.379*land]
}
