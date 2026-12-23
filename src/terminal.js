// Plan of the working waterline, metres from the centre of the turn.
// Follow each frontage with water to its left in X (its local -X side).
export const quayFaces=[
 [[-150,209],[-150,-157]],[[129,-157],[129,209]],[[-150,-157],[129,-157]],
 [[-155,340],[-150,209]],[[-105,554],[-155,340]],[[-197,1140],[-105,554]],
 [[-239,1400],[-197,1140]],[[-786,2600],[-239,1400]],
 [[129,209],[161,362]],[[161,362],[168,870]],[[168,870],[130,1060]],
 [[130,1060],[80,1140]],[[80,1140],[-14,1470]],[[-14,1470],[-475,2552]]
]
export function quayFrame(id){
 const [[x,z],[x1,z1]]=quayFaces[id],a=x1-x,b=z1-z,l=Math.hypot(a,b),angle=Math.atan2(a,b)
 const at=(u,y,v)=>[x+(b*u+a*v)/l,y,z+(-a*u+b*v)/l]
 return {at,l,angle,berth:id===1,inner:id<3,outer:id===7||id===13}
}
export const yardLamp=(inner,i)=>inner?i%3===1:i%4===1
// For the approach both banks are monotonic in z. Signed distance along
// the normal to the current leg gives one common collision surface over
// the join. Keep the two ordered outlines for drawing the chart too.
export const banks=[quayFaces.slice(3,8),quayFaces.slice(8)]
export const edges=banks.map((legs,i)=>legs.map(([[x,z],[u,v]])=>{
 const w=(u-x)/(v-z),nx=(1-2*i)/Math.hypot(1,w)
 return {x,z,w,nx,nz:-w*nx,limit:Math.max(z,v)}
}))
