import {gltf} from './lib/model.mjs'
import {bake} from './lib/occlude.mjs'
import {stock} from './gantries/detail.mjs'
import {trucks,frame,capRails} from './gantries/framework.mjs'
import {runway,pendants} from './gantries/travel.mjs'
import {shed,carriage} from './gantries/machinery.mjs'
import {cribbing} from './gantries/cribbing.mjs'
import {poses} from '../src/portainer.js'
const gl=gltf()
const list={},part=(tag,material='trim')=>list[tag]=stock(material)
const tower=part('Portals','paint'),legs=part('Platework','paint'),detail=part('Access')
const wheels=part('RunningGear'),pins=part('Saddles')
const signs=part('Siding','labels'),number=part('Plate','labels')
frame(tower,legs,detail,signs,pins)
trucks(tower,wheels,signs)
runway(tower,legs,detail)
shed(tower,legs,detail,null,signs,number)
const boom=part('Jib','paint'),fine=part('JibTrim','paint'),beads=part('JibSheaves')
runway(boom,fine,beads,true)
for(const [name,angle] of Object.entries(poses)){
 pendants(part(name+'Lines'),name,angle)
}
const stowed=part('Lock','paint'),trucks0=part('Shoe'),warning=part('Stops','labels')
cribbing(stowed,trucks0,warning)
const cap=part('CapRails')
capRails(cap)
const fixed=[cap,tower,legs,detail,wheels,pins,signs,number]
const soften=group=>bake(group,group,{n:27,r:2.474,bias:.0072,trim:.024,slope:1.22})
soften(fixed)
soften([boom,fine,beads]);soften([stowed,trucks0,warning])
for(const name of ['High','Low']){
 const parts=[part(name+'Car','paint'),part(name+'Truck'),part(name+'Tackle'),part(name+'Glazing','glass'),part(name+'Stripe','labels'),part(name+'Falls')]
 carriage(...parts,name==='Low')
 soften(parts)
}
for(const [name,k] of Object.entries(list)){
 if(k.name==='trim'||k.name==='glass')gl.part(name,{position:k.positions,index:k.indices,normal:k.normals,color:k.colors},k.name)
 else gl.part(name,k)
 console.log(name,k.indices.length/3)
}
await gl.save('portainer')
