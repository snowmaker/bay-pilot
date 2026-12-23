// The Seventh Street fill in the 1968 survey is one plain apron, with
// a distinct bend where the older Outer Harbor piers meet the mole.
// Follow each face so that +X in its frame always points inland.
import {west,localPosition} from './crossings.js'
const end=[2914,-11736],corner=[2463,-12610],apron=[2664,-13476],throat=[1770,-14421]
const inside=[3208,-11779],pier=[3119,-12512]
const navy=[1773,-13932],jetty=[1499,-14247]
export const quayTop=5.112
export const fronts={
 Seventh:[corner,end],Delivery:[apron,corner],Army:[throat,apron],
 Middle:[inside,pier],Outer:[navy,jetty],Rim:[end,inside]
}
export const apronPlan=[throat,apron,corner,end,inside,pier,[3070,-12633],[2967,-12732],
 [2980,-13291],[3648,-13291],[3680,-14476],[3166,-14536],[2153,-14694],[1837,-14694]]
export const height={Seventh:quayTop,Delivery:quayTop,Army:quayTop,Middle:quayTop,Outer:quayTop,Rim:quayTop}
export function waterfront(key){
 if(key==='Goods')return {at:(a,b,c)=>[a,b,c],local:(a,b)=>[a,b],angle:0,l:3000,level:quayTop}
 const [[x,z],[x1,z1]]=fronts[key]
 const l=Math.hypot(x1-x,z1-z),cs=(z1-z)/l,sn=(x1-x)/l
 const at=(u,y,v)=>[x+cs*u+sn*v,y,z-sn*u+cs*v]
 const local=(a,b)=>[(a-x)*cs-(b-z)*sn,(a-x)*sn+(b-z)*cs]
 return {at,l,angle:Math.atan2(sn,cs),local,level:height[key]}
}
export function piledShore(outline){
 // Cut only these previously stepped high-water samples, leaving the
 // lower edge of the bay under the finger piers and the old slips intact.
 const idx=(x,z)=>outline.findIndex(([u,v])=>u===x&&v===z)
 const i=idx(1760,-13944),j=idx(3112,-12512)
 if(i<0||j<=i)throw Error('Oakland survey stations')
 return [...outline.slice(0,i),navy,jetty,...outline.slice(i+2,idx(1776,-14424)),throat,apron,corner,end,inside,pier,...outline.slice(j+1)]
}
export const cargoLanding=407
export function landfall(u){
 const {angle,at}=waterfront('Delivery')
 const [x,,z]=at(-27.64+10.15*u,0,cargoLanding+24*(1-u))
 return {...localPosition(5,x,z),yaw:west.angle-angle,r:0,u:1.5*(1-u),shaft:0,docked:true}
}
