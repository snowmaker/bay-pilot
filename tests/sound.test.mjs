import test from 'node:test'
import assert from 'node:assert/strict'
import {bearing} from '../src/sound.js'
import {ship} from '../src/sim.js'
test('bridge horns change side with heading and grow stronger on approach',()=>{
 const s=ship(2);s.x=0;s.yaw=0
 const distant=bearing(s,-210)
 assert.ok(distant.pan<0)
 s.z=150
 const l=bearing(s,-210),r=bearing(s,210)
 assert.ok(l.pan<-.7&&r.pan>.7&&l.gain>distant.gain*3)
 s.yaw=Math.PI
 assert.ok(bearing(s,-210).pan>.7&&bearing(s,210).pan<-.7)
})
