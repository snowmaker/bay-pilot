import {gltf} from './lib/model.mjs'
import {front} from './city/front.mjs'
import {freeway} from './city/expressway.mjs'
const gl=gltf()
front(gl)
freeway(gl)
await gl.save('cityfront',{quantizeColor:8,quantizeNormal:8})
