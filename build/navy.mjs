import {wing,yards} from './navy/billets.mjs'
import {piers} from './navy/training.mjs'
import {land,landing} from './navy/landing.mjs'
import {gltf} from './lib/model.mjs'
import {architecture} from './shore/bundle.mjs'
import {crescent} from './navy/crescent.mjs'
import {halls} from './navy/halls.mjs'
const gl=gltf()
architecture(gl,'Terminal',crescent,4.42,.825)
architecture(gl,'Exhibition',halls,5.06,.674)
architecture(gl,'Parade',land,4.124,0)
architecture(gl,'Court',landing,1.47)
architecture(gl,'Training',piers,1.481,.72)
architecture(gl,'Streets',yards,2.32,.328)
for(const id of ['Billet','Family','Office','Shop'])architecture(gl,id,o=>wing(o,id),1.94,.437)
await gl.save('navy',{quantizeColor:8,quantizeNormal:8})
