// Seaward edge of the Embarcadero, in Golden Gate survey coordinates.
// Centres and bearings traced on the 1968 SF North sheet, with lengths
// checked against the port's historic district inventory. Some removed
// structures appear in photographs, so this set uses the revised sheet.
export const parapet=[
 [4544,-7552],[4426,-7548],[4276,-7513],[4147,-7472],[3918,-7322],
 [3624,-7131],[3350,-6984],[3053,-6831],[2738,-6661],[2598,-6589],
 [2377,-6444],[2222,-6293],[2082,-6092],[1981,-5885],[1891,-5655],
 [1848,-5468],[1832,-5376]]
export const deckLevel=3.946
export const ferryBearing=.466
export const frame=(x,z,a)=>{
 const sn=Math.sin(a),cs=Math.cos(a)
 return (stage,out)=>[x+cs*stage-sn*out,z-sn*stage-cs*out]
}
// From south to north. Ship's side is positive out. Deck depth includes the
// overlap with the bulkhead. Broad concrete aprons are shared by 15/17
// and by 27/29. Shorter numbered cuts are open rather than roofed over.
export const cityPiers=[
 [28,4451,-7532,4440,-7757,56,2],
 [26,4339,-7520,4292,-7761,61,1],
 [24,4243,-7489,4163,-7695,46,1],
 [22,4141,-7441,4055,-7681,39,2],
 [20,4064,-7394,3984,-7631,34,0],
 [18,3994,-7339,3874,-7570,44,1],
 [16,3897,-7287,3787,-7513,39,2],
 [14,3824,-7217,3733,-7465,33,0],
 [12,3774,-7188,3715,-7345,21,0],
 [1,3408,-6983,3276,-7200,42,1],
 [3,3309,-6921,3196,-7147,43,2],
 [5,3237,-6880,3119,-7081,32,0],
 [7,3149,-6829,3003,-7090,41,1],
 [9,3036,-6769,2897,-7014,48,2],
 [15,2937,-6711,2791,-6952,56,1],
 [17,2839,-6657,2693,-6895,53,1],
 [19,2732,-6616,2620,-6858,44,2],
 [23,2638,-6556,2516,-6809,43,1],
 [29,2401,-6413,2213,-6594,49,2],
 [31,2249,-6291,2048,-6489,46,1],
 [33,2202,-6207,1997,-6363,46,1],
 [35,2136,-6129,1829,-6176,61,2],
 [37,2052,-6027,1746,-5971,44,2],
 [39,1979,-5872,1685,-5780,36,2],
 [41,1914,-5729,1624,-5584,43,1]
].map(([number,x,z,u,v,width,type])=>{
 const a=Math.atan2(x-u,z-v),length=Math.hypot(x-u,z-v),at=frame(x,z,a)
 const plan=[at(width/2,-35),at(width/2,length),at(-width/2,length),at(-width/2,-35)]
 return {number,x,z,u,v,width,type,length,a,at,plan}
})
export const linked15=[[2961,-6693],[2815,-6964],[2667,-6886],[2823,-6624]]
export const terminal27=[[2623,-6528],[2590,-6578],[2189,-6682],[2152,-6638],[2214,-6555],[2382,-6381]]
export const head27=[2396,-6569,-1.82043]
export const ferryBoard=frame(3555,-7116,ferryBearing)
export const landing=[ferryBoard(115,-64),ferryBoard(115,57),ferryBoard(-115,57),ferryBoard(-115,-64)]
export const ferrySlips=[-87,-57,-16,16,57,87].map((u,i)=>{
 const w=i===2||i===3?8.53:5.4,L=(i===1||i===4)?172:127
 return {u,w,L,plan:[ferryBoard(u+w/2,50),ferryBoard(u+w/2,L),ferryBoard(u-w/2,L),ferryBoard(u-w/2,50)]}
})
export const floorPlans=[...cityPiers.map(p=>p.plan),linked15,terminal27,landing,...ferrySlips.map(p=>p.plan)]
// Cover the last modern vertices on each side of a period slip. Preserve
// the old 45 landing and its east-facing stem beyond North Point.
export const tideCut=[...parapet,[1531,-5357],[1413,-5715],[1834,-6833],[2946,-7639],[4503,-7892]]
export function backing(w){
 return parapet.map(([x,z],j)=>{
  const [a,b]=parapet[Math.max(j-1,0)],[c,d]=parapet[Math.min(j+1,parapet.length-1)]
  const t=w/Math.hypot(c-a,d-b)
  return [x+(d-b)*t,z-(c-a)*t]
 })
}
export const quayStrip=parapet.concat(backing(73).reverse())
