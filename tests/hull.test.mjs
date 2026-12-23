import {test} from 'node:test'
import assert from 'node:assert/strict'
import {skin,frame,sideLength,mould,section} from '../src/lines.js'
import {L,B} from '../src/sim.js'
test('Lark maintains her physical dimensions and fair waterlines',()=>{
 assert.equal(frame(sideLength)[0]-frame(0)[0],L)
 assert.equal(2*section(0)[1],B)
 for(const height of [-9.45,-9,-7.5,-3,0,3,6,8,10.4]){
  let last=-Infinity
  for(let k=0;k<=500;k++){
   const f=frame(sideLength*k/500)
   const [x,y,z]=skin(f,height)
   assert.ok(z>=last-1e-8&&x>=0&&x<=B/2,JSON.stringify([x,y,z,last]))
   if(k===0||k===500)assert.equal(x,0)
   assert.equal(y,height)
   last=z
  }
 }
})
test('the boarding station clears the shell and the bow flares above the load line',()=>{
 for(let y=1;y<11;y+=.5)assert.equal(mould(-6,y,1)[0],15.5)
 assert.ok(mould(-100,9,1)[0]>mould(-100,0,1)[0]*1.75)
 assert.ok(mould(96,7,-1)[0]<mould(96,0,-1)[0]-4)
 assert.ok(frame(0)[5]<frame(0)[3])
 assert.ok(section(-109)[3]>section(0)[3]+2)
})
