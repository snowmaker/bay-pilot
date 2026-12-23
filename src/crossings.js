import {eastBearing,foundations} from './east-spec.js'
import {supports,westBearing,halfWest,soffit} from './west-spec.js'
// Each job uses a local traffic axis. The bay, its lights and the landmarks
// rotate and translate together. The deck and the simulation are in metres.
export const east={x:1794.70,z:-10619.27,angle:eastBearing,width:21,footings:foundations,piers:foundations.map(p=>p.x)}
export const west={x:2930.769,z:-9067.499,angle:westBearing,piers:supports,width:21,half:halfWest,soffit}
export const berkeley={x:550,z:-3980,angle:-.55}
export const home={x:0,z:0,angle:0}
export const port={x:4910,z:-16160,angle:0}
export const axisFor=n=>n===2?east:n===5?west:n===4?port:n===3?berkeley:home
export function chartPosition(n,x,z){
 const axis=axisFor(n),c=Math.cos(axis.angle),s=Math.sin(axis.angle)
 return {x:axis.x+c*x+s*z,z:axis.z-s*x+c*z}
}
export function localPosition(n,x,z){
 const axis=axisFor(n),c=Math.cos(axis.angle),s=Math.sin(axis.angle)
 x-=axis.x;z-=axis.z
 return {x:c*x-s*z,z:s*x+c*z}
}
// The bridge centreline lies 6.7 degrees west of true north.
export const north=n=>axisFor(n).angle+6.7*Math.PI/180
export function fogDensity(t){
 // Background extinction per metre. The high preset adds advecting
 // marine layers on top. On Low, even opaque unlit objects fall below
 // 5 percent of their initial contrast about 390 m into the first bank.
 const k=Math.max(0,Math.min(1,(t-4)/32))
 const bank=k*k*(3-2*k)
 const front=.5+.5*Math.cos((t-36)*.108+.48*Math.sin((t-36)*.187))
 const wisps=.5+.5*Math.sin((t-31)*.283)
 const reach=Math.min(1,Math.max(0,(t-175)/61))
 return .00176+bank*(.00231+.00353*front+.00157*wisps)*(1-.746*reach*reach*(3-2*reach))
}
