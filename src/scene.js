import {westOakland} from './mole.js'
import {atmospherePass} from './film.js'
import {fixedShadows} from './sun-bounds.js'
import {sunlight,timberAndSteel} from './sun.js'
import {marks} from './buoys.js'
import {rangeControl,UP,mainOnly} from './visibility.js'
import {regatta} from './regatta.js'
import {bayBridge} from './baybridge.js'
import {axisFor,fogDensity} from './crossings.js'
import {lampExtinction,seaFog} from './lamps.js'
import {makeTugs,mooringLines} from './tugs.js'
import {oakland,portOrigin} from './oakland.js'
import {transfer} from './transfer.js'
import {vessel} from './vessel.js'
import {activeStation} from './navy.js'
import {makeLandmarks} from './landmarks.js'
import {marineLayer} from './weather.js'
import {buildGate} from './gate.js'
import {buildCoast} from './coast.js'
import {fog,positionWorld,cameraPosition,exp,mix,vec3,uniform,length,clamp,normalize,dot,pow,vec4,float} from 'three/tsl'
import {seaEnergy} from './waves.js'
import {makeOcean} from './ocean.js'
import * as T from 'three/webgpu'
import {Kit,group,rand,V} from './kit.js'
import {gatePiers} from './sim.js'
export function createScene(assets,renderer,picture){
 const scene=new T.Scene()
 renderer.setClearColor(0,0)
 const light=sunlight(scene,renderer,assets,picture),sun=light.sun
 const density=uniform(.000105),ocean=makeOcean(scene,assets,light)
 const ray=positionWorld.sub(cameraPosition),distance=length(ray)
 const fogTone=mix(vec3(.31,.302,.39),vec3(.63,.305,.162),pow(dot(normalize(ray),ocean.sun).max(0),6))
 const depth=distance.mul(density).mul(mix(float(.34).add(exp(positionWorld.y.max(0).mul(-.012)).mul(.64)),1,ocean.mist))
 scene.fogNode=fog(mix(mix(fogTone,vec3(.283,.47,.655),ocean.day),ocean.fogColor,ocean.night),float(1).sub(exp(depth.negate())))
 const ambient=new T.HemisphereLight(0xfff3eb,0xa3c3ef,1.42)
 sun.layers.enable(UP);ambient.layers.enable(UP)
 scene.add(ambient)
 const bay=group(scene)
 const coast=buildCoast(bay,assets,picture,ocean),city=makeLandmarks(bay,ocean,assets,picture)
 const gate=buildGate(bay,ocean.clock,assets,picture),bridge=bayBridge(bay,assets,picture,ocean.clock)
 const fogBank=marineLayer(bay,ocean),strait=marineLayer(scene,ocean,'strait')
 const ship=vessel(scene,assets,picture),launch=transfer(ship.root,ocean,assets)
 const fairway=marks(scene,assets,picture),lines=mooringLines(scene),tow=group(scene),tugs=makeTugs(tow,ship.root,assets,picture)
 const visibility=rangeControl(bay,coast,city,gate,bridge,activeStation(bay,assets,picture))
 mainOnly(ship.wing.root)
 timberAndSteel(city)
 const casters=fixedShadows(bay)
 let lastLevel,port,mole,race

 function setLight(level){
   const night=level===0||level===2
   const basin=level===4
   const finale=level===5
   if((basin||finale)&&!port){port=oakland(bay,assets,picture);timberAndSteel(port)}
   if(port)port.visible=basin||finale
   if((basin||finale||level===2)&&!mole){mole=westOakland(bay,assets,picture);timberAndSteel(mole)}
   if(mole)mole.visible=basin||finale||level===2
   const axis=axisFor(level)
   bay.rotation.y=-axis.angle
   bay.position.set(-axis.x,0,-axis.z).applyEuler(bay.rotation)
   strait.layer.visible=level===2
   fogBank.layer.visible=level!==2
   lampExtinction.value=level===3?.0041:0
   gate.root.visible=level!==2
   bridge.west.root.visible=level!==2
   bridge.east.root.visible=level!==0
   tow.visible=basin
   const day=level===3
   gate.lamps.intensity.value=day?.065:night?1:.37
   const mist=level===2
   if(day&&!race)race=regatta(scene,assets,picture)
   if(race)race.root.visible=day
   ocean.air.light(level,axis)
   sun.color.set(night?0x8caaff:basin?0xff9a56:day?0xfff1df:0xffb26f)
   sun.intensity=mist?.234:night?.56:basin?2.25:day?3.54:3.05
   ambient.color.set(night?0x739cec:basin?0xd3dcf9:day?0xfff9ed:0xd9e6ff)
   ambient.groundColor.set(night?0x224070:0x88a1bd)
   ambient.intensity=level===0?.712:night?.38:basin?.62:day?.97:1.035
   ocean.night.value=basin?.49:finale?.174:+night;ocean.day.value=+day
   ocean.gate.value=level===1?1:0
   ocean.mist.value=mist?1:0;seaFog.value=+mist
   ocean.swellSize.value=seaEnergy(level)
   density.value=mist?.0041:night?.00048:day?.000158:finale?.000177:.000105
   ocean.fogColor.value.set(...(mist?[.0172,.0366,.0634]:[.042,.073,.11]))
   ocean.mistFall.value=density.value
   fogBank.weight.value=night?.45:day?.22:.52
 }
 const expose=atmospherePass(renderer,assets,picture,ocean)
 return {scene,ship,ocean,launch,tugs,buoy:fairway.buoy,render:camera=>expose(scene,camera),forView(s,camera,t){
   const fine=picture.reflections&&picture.mode!=='low'
   strait.layer.visible=!fine&&s.level===2
   fogBank.layer.visible=!fine&&s.level!==2
   light.aim(s,camera,ocean.sun.value,casters)
   visibility(camera,s.level,density.value)
   fairway.lod(camera,s,t)
   if(race?.root.visible)race.lod(camera,s,t)
   if(port?.visible)port.lod(camera)
   if(mole&&(s.level===2||s.level===4||s.level===5))mole.lod(camera,s.level)
   if(s.level===4)tugs.lod(camera)
   if(s.level===0)launch.forView(camera)
   ship.aft.visible=!camera.userData.helm
   ship.lod(camera)
   ship.wing.update(s,t,camera)
   ocean.update(s,camera,t,ship.root)
 },update(s,t){
   const newLevel=lastLevel!==s.level
   if(newLevel){setLight(s.level);lastLevel=s.level}
   if(s.level===2){
    const air=fogDensity(s.t)
    density.value=air;ocean.mistFall.value=air
    lampExtinction.value=air*.875
    strait.weight.value=.18+air*50
   }
   if(s.level===3)race.update(s,t)
   ocean.clock.value=t
   bridge.update(s)
   fairway(s,t);lines(s);ship.update(s,t);launch.update(s,s.t)
   if(s.level===4)tugs.update(s,t)
   if(newLevel){timberAndSteel(ship.root);timberAndSteel(ship.wing.root,false)}
 }}
}
