import {CatmullRomCurve3,Vector3} from 'three/webgpu'
import {SFA,westRoad} from './west-spec.js'
import {chartPosition} from './crossings.js'
// The 1968 stub west of Broadway leads south behind the clock and into the
// ramps at Rincon. Span positions use the same datum as the western cables.
const landing=chartPosition(5,SFA,0)
const rincon=[landing.x,landing.z,westRoad(SFA)]
export const viaducts=[
 {name:'Central',gap:7.15,width:15.36,control:[
  [3170,-6443,9.634],[3077,-6464,12.237],[3004,-6511,17.187],[2982,-6611,19.629],[2995,-6691,21.16],
  [3050,-6760,21.462],[3300,-6894,21.67],[3572,-7041,22.446],[3805,-7184,22.646],
  [3910,-7248,22.764],[4013,-7264,24.41],[4118,-7224,25.89],[4199,-7138,27.616],
  [4291,-7037,30.88],[4380,-6990,33.61],[4503,-6992,39.35],[4591,-7049,44.94],
  [4675,-7144,46.68],[4767,-7166,47.18],[4853,-7115,47.55],[4922,-7038,46.29]
 ]},
 {name:'Bridge',gap:9.283,width:19.917,control:[
  rincon,[4645.46,-7213.937,55.171],[4759,-7091,50.76],[4894,-6949,45.88],
  [5034,-6797,40.13],[5160,-6659,34.66],[5223,-6502,31.043],[5227,-6220,26.58],
  [5194,-5878,22.63],[5207,-5731,23.16],[5454,-5503,24.348],[5650,-5391,24.651],[6092,-5143,24.526]
 ]},
 {name:'Broadway',gap:0,width:7.49,control:[
  [3106,-6795,14.478],[3032,-6731,14.089],[3017,-6669,13.083],[3053,-6586,10.551],[3150,-6565,5.364]
 ]},
 {name:'Market',gap:0,width:7.49,control:[
  [3427,-6634,4.436],[3453,-6734,9.902],[3470,-6888,16.77],[3515,-6979,20.687],[3570,-7035,22.31]
 ]},
 {name:'Fremont',gap:0,width:8.35,control:[
  [4503,-6991,32.41],[4623,-6858,34.99],[4630,-6789,29.621],[4565,-6744,24.91],[4477,-6742,19.31],
  [4381,-6794,15.32],[4280,-6849,12.42],[4124,-6827,6.114],[4078,-6784,4.809]
 ]}
]
for(const f of viaducts){
 f.curve=new CatmullRomCurve3(f.control.map(([x,z,y])=>new Vector3(x,y,z)))
 f.length=f.curve.getLength()
 const len=Math.ceil(f.length/12)
 f.stations=f.curve.getSpacedPoints(len)
}
// Footprint test in a lot's own axes so no foundation, wall or penthouse
// crosses the two-level road. The bridges continue beyond the visible city.
export function underFreeway(x,z,a,w,d){
 if(x<2840||z>-4840)return false
 const c=Math.cos(a),s=Math.sin(a)
 for(const {stations,width} of viaducts){
  const l=width*.5+3.2
  for(const p of stations){
   const u=x-p.x,v=z-p.z
   if(Math.abs(u)>138||Math.abs(v)>138)continue
   if(Math.abs(c*u-s*v)<w*.5+l&&Math.abs(s*u+c*v)<d*.5+l)return true
  }
 }
 return false
}
