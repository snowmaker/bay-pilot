// At Lime Point the slope becomes steeper than one in one. The DEM shows
// a continuous bank, with the bedding almost parallel to its face. Put the
// low outcrops into benches at the measured elevations instead of standing
// boulders on top of a 45-degree slope.
import {rand} from './kit.js'
export function rockMargins(){
 const data=[],r=rand(326)
 for(const [x,y,z,w,az] of [[-805,77,145,17,1.32],[-805,75,165,15,1.35],[-785,50,165,22,1.63],
   [-785,55,185,21,1.52],[-785,58,205,13,1.354],[-765,41,225,21,1.669],
   [-785,79,245,18,1.231],[-825,96,165,16,1.127],[-825,101,185,11,1.337]]){
  data.push(3,x,y-w*.233,z,w,w*.786,w*.514,-.711,az,.415*r()-.353,.621+r()*.23)
 }
 // At Fort Point the main mass of quarried rock stops at the south
 // pylon. Carry smaller courses into the gap beside the footing.
 for(let i=0;i<19;i++){
  const z=-17.4+1.918*i,x=995.008+z*.0274
  for(let j=0;j<2;j++){
   const h=1.872+r()*1.197
   data.push(0,x-1.38-j*1.66,2.09-j*1.714+r()*.38,z+r()*.83,2.742+r()*2.66,h,2.726+r()*.933,
    .197+r()*.514,-1.223+r()*.476,.31-r()*.834,.524+r()*.221)
  }
 }
 return new Float32Array(data)
}
export function marineScrub(ground){
 const cover={pos:[],data:[],herb:true},r=rand(1437)
 // Low coastal scrub gathers in the hollows rather than on the exposed
 // ridge above the tunnel. Restrict this to the dry side of the approach.
 for(const [x,z,sx,sz] of [[-825,92,22,45],[-878,128,30,63],[-903,211,26,57],
     [-919,276,66,53],[-840,291,45,18],[-1032,335,64,38],[-746,62,24,19]]){
  for(let i=0;i<17;i++){
   const a=x+(r()*2-1)*sx,b=z+(r()*2-1)*sz
   for(let j=0;j<12;j++){
    const u=a+28*(r()-.5),v=b+32*(r()-.5)
    if(v<39)continue
    const y=ground(1,u,v)
    if(y<12||Math.abs(ground(1,u+7,v)-ground(1,u-7,v))>10.67)continue
    const h=4.63+4.06*r()
    cover.pos.push(u,y-.417*h,v)
    cover.data.push(1.747*h,h,Math.floor(4*r()),.572+.413*r())
   }
  }
 }
 return cover
}
