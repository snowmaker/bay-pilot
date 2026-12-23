// Local dimensions of the A-frame, metres. Its rails lie along Z.
// The front of the pier, the boom and the ship's port side all face -X.
export const crown=51.25, head=-7.9, gauge=17.36, pivotX=-10.198, pivotY=27.316
export const reach=34.72, truss=2.824, halfWidth=3.64
export const sailing=33.04*Math.PI/180,parked=75*Math.PI/180
export function tip(a,x=reach,y=0,z=0){
 const sn=Math.sin(a),cs=Math.cos(a)
 return [pivotX-x*cs+y*sn,pivotY+y*cs+x*sn,z]
}
export const poses={Shipping:sailing,Working:0,Raised:parked}
