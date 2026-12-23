import {rand} from './kit.js'

// The survey's shore samples include loose clasts, low aprons of debris,
// bedrock at the tide line, and outcrops higher on the hills. Rotate each
// exposed bed inland to sit in the slope. +Z is the local seaward normal.
export function shoreStones(raw,ground){
 const data=raw.slice()
 for(let i=0;i<raw.length;i+=11){
  const [kind,x,y,z,w,h,d,pitch,az,roll]=raw.subarray(i,i+11)
  const island=z< -4000
  const band=.5+.5*Math.sin(x*.117+z*.086)
  function setBack(distance){
   data[i+1]=x-distance*Math.sin(az)
   data[i+3]=z-distance*Math.cos(az)
  }
  if(kind===1){
   // The original scan is a group of steep fissures. Use its broad
   // ledges above water and let the rest project into the beach.
   data[i+2]=-.38+.94*band
   data[i+5]=Math.min((island?.14:.19)*w,h*(.42+.21*band))
   data[i+7]=pitch*.34-.123
   data[i+9]=roll*.45
   setBack(1.27+4.15*band)
  }else if(kind===0&&y===1){
   // On these single loose blocks the yaw is random, not the local
   // shore normal. Leave the sampled horizontal position alone.
   // A receding swell can uncover the base. Seat the smallest pieces
   // in the surveyed bed and away from the trough of the wave.
   data[i+2]=Math.min(.053+band*.195,ground(1,x,z)+.104*h)
   data[i+5]=Math.min(w*(island?.39:.49),h*(.53+.27*band))
   data[i+7]=pitch*.4
   data[i+9]=roll*.41
  }else if(kind>=2&&Math.abs(y-h*.32+2)<.001){
   data[i+2]=y-h*(island?.189:.096)+(.5-band)*2.1
   data[i+7]=-pitch*.36-.152-band*.195
   data[i+9]=roll*.66-.057
   if(kind===2){
    // The narrow ribs on the third scan have their long axis upright.
    // Fold them into the slope and vary their strike along the shore.
    data[i+5]=Math.min(h*(.477+.245*band),w*.405)
    data[i+2]=data[i+5]*.12-1.1
    data[i+7]=-.306-.26*band
    data[i+9]=roll*.68-.41
   }else if(island){
    data[i+2]+=1.2
    data[i+7]+=.095
   }
   setBack(w*(island?-.016:.043))
  }else{
   // Lime Point already has fitted benches at the mouth of the tunnel.
   if(x> -854&&x< -749&&z>75&&z<255)continue
   data[i+2]=y-w*.104
   data[i+5]=Math.min(h,.576*w)
   data[i+7]=-.437-band*.305
   data[i+9]=roll*.724
   setBack(w*.043)
  }
 }
 return data
}

// Follow small gullies on the outer shoulder of the Gate. Height samples
// keep the base of each shrub embedded even when viewed along the slope.
export function ridgeBrush(ground){
 const pos=[],data=[],r=rand(27067)
 for(const [x,z,dx,dz,span] of [[-534,1609,-188,-56,23],[-551,1713,-119,-68,14],
   [-593,1749,-148,15,21],[-577,1509,-105,46,38],[-606,1326,-126,105,23],
   [-750,311,-127,100,23],[-812,247,-208,-28,15],[-757,236,-157,-8,19],
   [-796,165,-119,62,12],[-742,277,-109,31,12],[-616,1939,-227,132,59]]){
  for(let i=0;i<25;i++){
   const t=r(),c=x+t*dx+(r()-.5)*span*2,a=z+t*dz+Math.sin(12*t)*span+(r()-.5)*span
   for(let j=0;j<12;j++){
    const u=c+(r()-.5)*21,v=a+(r()-.5)*18
    const y=ground(1,u,v)
    const grade=Math.hypot(ground(1,u+4,v)-ground(1,u-4,v),ground(1,u,v+4)-ground(1,u,v-4))
    if(y<15||grade>10.2)continue
    const h=1.836+r()*3.247
    pos.push(u,y-h*(.371+.0087*grade),v)
    data.push(h*(1.268+.717*r()),h,Math.floor(4*r()),.841+.687*r())
   }
  }
 }
 return {pos,data,herb:true}
}
