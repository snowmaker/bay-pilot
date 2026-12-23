import {island} from './island.js'
import {eastBridge} from './east.js'
import {westBridge} from './west.js'
export function bayBridge(parent,assets,picture,clock){
 const a=eastBridge(parent,assets,picture,clock),b=westBridge(parent,assets,picture,clock)
 const c=island(parent,assets,picture)
 return {east:a,west:b,island:c,update(s){
  c.lights.intensity.value=s.level===2?.847:.396
  const fog=s.level===2
  // A four-second occulting characteristic. Fade the warm filament
  // behind its screen during the short eclipse.
  const exposed=Math.min(1,Math.max(0,11.4*Math.abs((s.t+1)%4-2)-4.61))
  c.beacon.intensity.value=exposed*(fog?1.18:s.level===3?.043:.52)
  a.lights.visibility.value=fog?736:5500
  a.lights.intensity.value=fog?1.26:s.level===3?.006:s.level===1?.137:s.level===4?.483:.187
  b.lights.intensity.value=s.level===3?.008:s.level===1?.174:s.level===4?.43:.267
  b.lights.visibility.value=fog?160:8200
  b.beacons.visibility.value=fog?273:4100
  b.beacons.intensity.value=fog?.911:s.level===3?.017:s.level===4?.493:.484
  a.beacons.visibility.value=fog?650:2200
  a.beacons.intensity.value=fog?.834+.396*Math.cos(s.t*1.26)**2:s.level===3?.015:s.level===4?.455:.173
 }}
}
