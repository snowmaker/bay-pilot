import {dockOutline} from './rock-spec.js'
import {fortShore} from './fort-spec.js'
import {cityShore} from './pierline.js'
import {navalShore} from './navy-spec.js'
import {outline} from './survey.js'
import {piledShore} from './seventh.js'
export const shore={...outline,alcatraz:dockOutline(outline.alcatraz),city:fortShore(cityShore(outline.city)),treasure:navalShore(outline.treasure),oakland:piledShore(outline.oakland)}
// Winding crossings in a horizontal strip establish inside/outside.
// A second, metric grid holds only edges which can come within 320 m.
// Hazard lookahead is 238 m and the hull test is less than 135 m.
const indices=new WeakMap(),spacing=320
function index(poly){
 const rows=new Map(),cells=new Map()
 let left=Infinity,right=-Infinity,bottom=-Infinity,top=Infinity
 function add(collection,key,edge){
  let arr=collection.get(key)
  if(!arr)collection.set(key,arr=[])
  arr.push(edge)
 }
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [ax,az]=poly[j],[bx,bz]=poly[i],ex=bx-ax,ez=bz-az
  if(!ex&&!ez)continue
  const edge={ax,az,bz,ex,ez,inv:1/(ex*ex+ez*ez)}
  left=Math.min(left,ax);right=Math.max(right,ax);bottom=Math.max(bottom,az);top=Math.min(top,az)
  const z1=Math.floor(Math.min(az,bz)/spacing),z2=Math.floor(Math.max(az,bz)/spacing)
  const x1=Math.floor(Math.min(ax,bx)/spacing),x2=Math.floor(Math.max(ax,bx)/spacing)
  for(let y=z1;y<=z2;y++)add(rows,y,edge)
  for(let y=z1-1;y<=z2+1;y++)for(let x=x1-1;x<=x2+1;x++)add(cells,y*1024+x,edge)
 }
 const info={rows,cells,left,right,bottom,top}
 indices.set(poly,info)
 return info
}
export function edgeDistance(poly,x,z){
 const {rows,cells,left,right,bottom,top}=indices.get(poly)||index(poly)
 if(x<left-spacing||x>right+spacing||z>bottom+spacing||z<top-spacing)return -spacing
 const row=Math.floor(z/spacing),line=rows.get(row),edges=cells.get(row*1024+Math.floor(x/spacing))
 let inside=false,d=spacing*spacing
 if(line&&x>=left&&x<=right)for(const e of line){
  if((e.az>z)!==(e.bz>z)&&x<e.ax+e.ex*(z-e.az)/e.ez)inside=!inside
 }
 if(edges)for(const e of edges){
  const px=x-e.ax,pz=z-e.az,u=Math.max(0,Math.min(1,(px*e.ex+pz*e.ez)*e.inv))
  const dx=px-e.ex*u,dz=pz-e.ez*u
  d=Math.min(d,dx*dx+dz*dz)
 }
 return Math.sqrt(d)*(inside?1:-1)
}
