// The same two short helm orders are used for the Gate browser tests.
export const gateOrders=[[4.5,'ArrowLeft',1],[10.17,'Space'],[98,'ArrowRight',1],[104.9,'Space']]
export function keysFor(s,orders=gateOrders){
 const i=s.ticks
 const axis=orders.find(([t,k,d])=>d&&(k==='ArrowLeft'||k==='ArrowRight')&&i>=Math.round(t*60)&&i<Math.round((t+d)*60))
 if(axis)return axis[1]==='ArrowLeft'?-1:1
 return 0
}
export async function steer({page,key,state},orders=gateOrders,until=305,render=false){
 const play=async t=>{
  const d=t-(await state()).t
  if(d>1/120)await page.evaluate(d=>__advance(d,false),d)
 }
 for(const [t,name,d] of orders){
  if(t>=until||t<(await state()).t-.01)continue
  await play(t)
  if(d){
   await key.down(name);await play(Math.min(until,t+d));await key.up(name)
  }else await key.press(name)
 }
 await play(until)
 return page.evaluate(r=>__advance(0,r),render)
}

// The ebb calls for port wheel on the approach, then a second, stronger
// port turn near the north end of Treasure Island. Stop each swing early.
// Cross a real side span, then recover the final pair. Passing the
// finish line does not cancel a serious error near the bridge.
export const outsideOrders=[[0,'ArrowRight',10/60],[14,'Space'],[92,'ArrowLeft',1.6],
 [103,'ArrowUp'],[114,'Space'],[208,'ArrowLeft',1.8],[221,'Space']]
export const fogOrders=[[1,'ArrowLeft',1],[13,'Space'],[13.5,'ArrowUp'],[171,'ArrowLeft',2],[188,'Space']]
// Identical key durations for the headless integrator and browser. Press
// events are despatched in order even when multiple bells share a tick.
export function perform(s,orders,until,{step,helm,bell,tugOrder},sample=()=>{}){
 const times=new Map()
 for(const [t,key,d,a] of orders){
   const tick=Math.round(t*60)
   if(!times.has(tick))times.set(tick,[])
   times.get(tick).push([key,d,a])
 }
 const end=Math.round(until*60)
 while(s.ticks<end&&s.status==='playing'){
   for(const [key,d,a] of times.get(s.ticks)??[]){
    if(key==='Space')helm(s,0)
    else if(key==='ArrowUp')bell(s,1)
    else if(key==='ArrowDown')bell(s,-1)
    else if(key==='Tug')tugOrder(s,d,a)
    else if(key!=='ArrowLeft'&&key!=='ArrowRight')throw Error('Unknown simulation order '+key)
   }
   step(s,keysFor(s,orders))
   if(s.ticks%6===0||s.status!=='playing')sample(s)
 }
 return s
}

// Coast into the holding box. Use just enough ahead to stem the ebb.
// Once released make half ahead and round the shoal to port.
export const patrolOrders=[
 [45,'ArrowDown'],[45.3,'ArrowDown'],[94,'ArrowUp'],
 [138,'ArrowUp'],[138.2,'ArrowUp'],[168,'ArrowLeft',1.6],[184,'Space']
]

// Check the ship with the engine, then turn using the tugs.
// Widget tests operate the two fixed levers once the turn mark is reached.
export const approachOrders=[[64,'ArrowDown'],[108.5,'ArrowDown']]
export const basinOrders=[...approachOrders,[145,'Tug',0,1],[145,'Tug',1,-1],
 [195.4,'Tug',0,0],[195.4,'Tug',1,0],[205.9,'Tug',0,-1],[205.9,'Tug',1,-1],
 [245.8,'Tug',0,0],[245.8,'Tug',1,0]]
export async function enterBasin(ctx){
 await steer(ctx,approachOrders,145)
 // The two tugs make fast and the camera moves aft automatically.
 const approach=await ctx.state()
 if(!approach.tow||approach.cam!=='chase')throw Error('No handoff to the tug controls')
 await ctx.key.press('1')
 return ctx.page.evaluate(()=>__advance(Math.max(0,145-__state().t),true))
}
// Local fixture to isolate sideways forces after stopping in the basin.
export function stopped(ship){
 const s=Object.assign(ship(4),{z:0,x:-5,bell:0,u:0,shaft:0})
 s.course.next=5
 return s
}

// Make half ahead to meet low water. Once the stern is through, bring the
// bow round to port, then to starboard to enter the Outer Harbor.
export const craneOrders=[[8,'ArrowUp'],[87,'ArrowLeft',2],[114.35,'Space'],[238,'ArrowRight',1],[248,'Space']]
