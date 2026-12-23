import {texture,vec3,vec4,normalize,cameraViewMatrix} from 'three/tsl'

// Separate planar samples are important this far from the sea origin.
// Interpolating coordinates before the lookup multiplies the spatial rate
// of change of the normal by kilometres and smears entire rock faces.
export function strata(assets,n,x,y,z,weights,strength){
 const {x:u,y:v,z:w}=weights
 const side=texture(assets.chert,x),top=texture(assets.chert,y),front=texture(assets.chert,z)
 const relief=st=>texture(assets['chert-relief'],st).xy.sub(.5)
 const a=relief(x).mul(u),b=relief(y).mul(v),c=relief(z).mul(w)
 const offset=vec3(c.x.add(b.x),a.y.add(c.y).negate(),a.x.add(b.y))
 const normal=normalize(n.add(offset.mul(strength)))
 return {
  tint:side.mul(u).add(top.mul(v)).add(front.mul(w)),
  light:normalize(cameraViewMatrix.mul(vec4(normal,0)).xyz)
 }
}
