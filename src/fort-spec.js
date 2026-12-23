// The fort has a different bearing to the bridge. Orient a local survey
// with the officers' quarters at the bottom, as on the NPS ground plan.
const s=.438,c=Math.sqrt(1-s*s),scale=.119
export const fortXY=(u,v)=>[1042.3+scale*((v-265)*c-(u-500)*s),-2-scale*((u-500)*c+(v-265)*s)]
export const garrison=[
 [359,68],[762,68],[815,39],[882,47],[930,110],[889,178],[917,232],
 [777,466],[135,466],[199,352],[153,311],[160,239],[203,201],[263,223]
].map(p=>fortXY(...p))
export const promenade=[[409,156],[725,156],[801,232],[732,349],[288,349]].map(p=>fortXY(...p))
export const lantern=fortXY(411,160)
export const embrasures=[8,1,1,2,2,1,5,0,2,1,1,1,1,4]
export const fortLevel=4.34
export const tier=4.367
export const battery=fortLevel+tier*3
export const entryFace=7
export const curtain=[[1011,-80],[1053,-79],[1167,-132],[1173,93],[1028,97],[996,38],[994,-35]]
// The seawall is outside the modern gridded contour. Use the same toe
// for the pilot's chart, collision, shoreline clearance and fast-forward.
export function fortShore(poly){
 const i=poly.findIndex(([x,z])=>x===1232&&z===-208)
 const j=poly.findIndex(([x,z])=>x===1240&&z===88)
 if(i<0||j<=i)throw Error('Fort Point survey stations')
 return poly.slice(0,i+1).concat([[1171,-136],[1052,-83],[1008,-84],[990,-36],
  [989,-16],[989,47],[1026,101],[1176,97]],poly.slice(j))
}
export const bluff=[[1081,-48],[1092,-72],[1117,-86],[1145,-86],[1163,-63],[1158,-16],[1112,-17],[1091,-21]]
export const crown=16.106
// Shared irregular section for planting grass and trees on rock ledges.
// t moves along an edge and k runs from the foot to the level platform.
export function bankXYZ(i,t,k){
 const a=bluff[i],b=bluff[(i+1)%bluff.length]
 const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t
 const shelves=Math.sin(x*.62+z*.097+k*2.96)+.743*Math.cos(z*.79-x*.36-k*4.65)+.81*Math.cos(x*.41+z*.32)
 const rough=k*(1-k)*3
 const m=.906+.219*(1-k)**2-.163*k**4
 const y=fortLevel-.54+(crown-fortLevel+.54)*k+rough*shelves*.688
 return [1120+(x-1120)*(m+rough*.047*shelves),y,-45+(z+45)*(m+rough*.061*shelves)]
}
// East carriageway, in chainage order toward the fort. The last reach
// opens into the parking bay rather than carrying a centre stripe through it.
export const driveIntoFort=[
 [1248,-209,5.269],[1215,-165,4.576],[1182,-126,4.409],[1163,-114,4.408],
 [1144,-109,4.406],[1121,-100,4.403],[1106,-94.1,4.399],[1094,-87.62,4.399],
 [1082,-79,4.399],[1072,-69.54,4.399],[1063,-61.63,4.399],[1053,-56,4.399],
 [1042,-53,4.399],[1022,-51,4.399]
]
