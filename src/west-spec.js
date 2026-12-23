// Western Bay Bridge. Local +X follows the upper deck toward Rincon Hill.
// The origin is the middle of the W6–W5 suspension. HAER CA-32, sheets 4,
// 5, 7–12. Engineering stations, cable seats and floor levels are in metres.
export const ft=.3048,lane=33*ft,halfWest=1155*ft,pitch=30*ft
export const soffit=66.8,depth=10.824
export const westBearing=-.824296163
export const [YBA,W6,W5,W4,W3,W2,W1,SFA]=[-2315,-1155,1155,2400,3645,5955,7126,7989].map(v=>v*ft)
export const inner=[W5,W3],outer=[W6,W2]
export const supports=[YBA,W6,W5,W4,W3,W2,W1,SFA]
export const hinges=[W4-85*ft,W4+85*ft]
export const mainCentres=[0,4800*ft]
export const crown=soffit+depth
// The centre of the navigation opening and the inspection plane agree to
// the millimetre. Grades outside it blend into the surveyed bearing levels.
const stations=[
 [YBA,(182.22+30.86)*ft,.0125],[W6,234.51*ft,.017],
 [-126,crown,0],[126,crown,0],[W5,257.561*ft,.00465],
 [hinges[0],(226.7+30.86)*ft,0],[hinges[1],(226.7+30.86)*ft,0],
 [W3,257.561*ft,-.00465],[mainCentres[1],crown,-.01045],[W2,235.65*ft,-.017],
 [W1,(188.15+30.86)*ft,-.0297],[SFA,(159.93+30.86)*ft,-.0327]]
export function westRoad(x){
 for(let i=1;i<stations.length;i++){
  const [b,v,n]=stations[i]
  if(x>b)continue
  const [a,u,m]=stations[i-1],d=b-a,t=Math.max(0,(x-a)/d)
  return u+(v-u)*t*t*(3-2*t)+d*t*(1-t)*(m*(1-t)-n*t)
 }
 return stations.at(-1)[1]
}
export function westRide(x){
 return {x,y:westRoad(x),z:0,angle:0,grade:westRoad(x+.5)-westRoad(x-.5)}
}
export const tall=498.163*ft,short=453.512*ft,high=tall+1.37,low=short+1.37
// Each cable is a loaded parabola between unequal saddle levels. The deck
// load comes off at W1, then the strands descend under the approach truss.
export const runs=[
 [YBA,W6,westRoad(YBA)-.747,low,14.787,38],
 [W6,W5,low,high,65.516,77],
 [W5,hinges[0],high,281.761*ft-2.51,16.38,38],
 [hinges[1],W3,281.761*ft-2.51,high,16.38,38],
 [W3,W2,high,low,65.516,77],
 [W2,W1,low,westRoad(W1)-.72,14.621,38],
 [W1,SFA,westRoad(W1)-.72,38*ft,.686,0]
]
export function curve([a,b,low,high,sag],x){
 const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return low+(high-low)*t-4*sag*t*(1-t)
}
export const floors=[],hangers=[]
// The Warren web changes direction every 30 ft. The lower wind bracing
// points to the nearest pier, with crossed laterals in the centre panel.
for(const run of runs){
 const [a,b,y,h,sag,n]=run
 const len=n||28,w=(b-a)/len
 for(let j=0;j<len;j++){
  const l=a+w*j,r=a+w*(j+1),x=(l+r)/2
  const sign=j*2+1-len
  floors.push({l,r,x,y:(westRoad(l)+westRoad(r))*.5,slope:(westRoad(r)-westRoad(l))/pitch,sx:w/pitch,
   rise:j%2===0,wind:Math.sign(sign),approach:!n})
  if(!j||!n)continue
  const h=curve(run,l),z=westRoad(l)
  if(h>z+.21)hangers.push({x:l,deck:z,h})
 }
}
export const foundations=supports.map(x=>{
 const block=x===W4,abut=x===YBA||x===SFA
 return {x,r:block?16.8:abut?14:x===W2?8.02:12.02,
  halfX:block?31.68:abut?20:x===W2?8.02:12.02,
  halfZ:block?18.82:abut?14:x===W2?18.52:28.43}
})
export const westMarks=foundations.flatMap(({x,halfX,halfZ,r})=>{
 const contacts=[]
 for(const a of halfX===r?[0]:[-1,0,1])for(const b of halfZ===r?[0]:[-1,0,1])
  contacts.push({x:x+(halfX-r)*a,z:b*(halfZ-r),r})
 return contacts
})
// Interpolate the chord which is actually drawn, rather than the parabolic
// design grade. Near the abutments the difference can use up an inch.
export function lowerFlange(x){
 let lo=0,hi=floors.length-1
 while(lo<hi){
  const m=(lo+hi)>>1
  if(x<=floors[m].r)hi=m
  else lo=m+1
 }
 const bay=floors[lo]
 return bay.y+bay.slope*(Math.max(bay.l,Math.min(x,bay.r))-bay.x)/bay.sx-depth
}
