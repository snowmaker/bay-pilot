// West San Francisco, in the Gate survey frame. Street centres and footprints
// read from the 1968 USGS sheet. +u follows a facade and +v faces the road.
export function onPlot({x,z,a},u,v){
 const c=Math.cos(a),s=Math.sin(a)
 return [x+u*s-v*c,z+u*c+v*s]
}
export function insidePlot(p,x,z,pad=0){
 const c=Math.cos(p.a),s=Math.sin(p.a),dx=x-p.x,dz=z-p.z
 return Math.abs(dx*s+dz*c)<p.w/2+pad && Math.abs(dz*s-dx*c)<p.d/2+pad
}
const plots=[]
function line(x,z,a,rows){
 const site={x,z,a}
 for(const [u,v,w,d,h,type,angle=0] of rows){
  const [xx,zz]=onPlot(site,u,v)
  plots.push({x:xx,z:zz,a:a+angle,w,d,h,type})
 }
}
const right=Math.PI/2
// Quartermaster stores, the mine wharf and Fort Point life-saving station.
line(1335,-493,-.964,[
 [0,0,21,9,4,'store'],[-37,0,22,11,4,'store'],[-73,0,26,9,5,'store'],
 [-127,1,43,14,6,'store'],[-123,-30,52,19,6,'shop'],[-182,-20,42,16,6,'shop'],
 [-234,-4,50,19,7,'shop']
])
line(1651,-775,-.714,[
 [0,0,25,17,8,'keeper'],[31,-7,22,14,6,'house'],[-36,4,13,24,5,'lifeboat'],[-58,0,16,24,5,'lifeboat']
])
// West Field hangars on Marine Drive. The runway markings in the photographs
// face 06 and 24. The modern restored tidal marsh was still filled in 1970.
line(1727,-651,-1.409,[
 [0,0,54,36,8,'hangar'],[-76,15,55,37,8,'hangar'],[65,7,49,28,7,'hangar'],
 [121,-5,41,17,5,'store']
])
line(1840,-847,-.42,[
 [0,0,18,10,5,'cottage'],[-31,0,18,10,5,'cottage'],[-65,0,17,10,5,'cottage'],
 [31,0,18,10,5,'cottage'],[63,0,17,10,5,'cottage'],
 [63,31,20,11,5,'cottage'],[31,31,20,11,5,'cottage'],[0,31,20,11,5,'cottage'],
 [-39,35,45,15,8,'quarters']
])
line(1990,-898,-.285,[
 [0,0,49,19,7,'offices'],[73,0,32,18,7,'offices'],[-67,0,37,21,6,'store']
])
line(2008,-1072,-.017,[
 [0,0,70,15,6,'shop'],[-88,0,53,16,6,'store'],[-170,0,29,14,6,'store'],
 [-310,-36,23,24,10,'tower'],[-365,-30,44,31,9,'hangar'],[-451,-24,39,23,6,'store'],
 [-647,-18,28,17,7,'shop'],[-689,-18,32,15,6,'store'],[-743,13,49,30,9,'hangar'],
 [-818,0,29,21,6,'store']
])
// East Field. Long gabled billets facing the bay and the paired motor pools.
line(1926,-2407,.042,[
 [0,0,61,21,9,'shop'],[77,0,65,21,9,'shop'],[155,0,62,21,8,'shop'],[234,0,62,21,8,'shop'],
 [313,0,57,22,8,'shop'],[370,0,24,19,6,'store'],
 [59,-37,54,21,7,'hangar'],[143,-58,80,31,8,'hangar'],[244,-58,79,31,7,'hangar'],
 [0,69,36,18,6,'house'],[62,69,36,18,6,'house']
])
for(let j=0;j<3;j++)line(1862-36*j,-2242,.039,[
 [0,0,43,21,7,'quarters'],[61,0,43,21,7,'quarters'],[122,0,43,21,7,'quarters'],
 [183,0,43,21,7,'quarters'],[244,0,36,18,5,'house']
])
line(1831,-2364,.08,[[0,0,70,22,7,'shop'],[-55,0,20,17,5,'store'],[0,45,53,13,6,'barracks']])
// Main Post parade ground. The parallel rows follow the ridge, unlike the
// air station. Keep the slope by terracing individual foundations.
const parade={x:2362,z:-1662,a:-.929}
line(parade.x,parade.z,parade.a,[
 [-151,-92,68,26,10,'red'],[-70,-92,65,24,10,'red'],[13,-92,66,26,10,'red'],[94,-92,64,26,10,'red'],
 [155,-94,32,24,8,'offices'],[-205,-11,78,22,11,'offices',right],[203,-18,71,21,8,'offices',right],
 [-148,82,45,22,8,'barracks'],[-86,82,47,22,8,'barracks'],[-21,82,45,22,8,'barracks'],
 [44,82,44,22,8,'barracks'],[108,82,42,22,8,'barracks'],[171,82,40,19,8,'barracks']
])
// Letterman hospital, prior to removal of the wooden pavilion wards.
line(2359,-2056,-.551,[
 [0,0,208,24,11,'offices'],[-128,0,108,26,10,'offices',right],[130,0,109,27,11,'offices',right],
 [0,-132,127,30,8,'offices']
])
for(const d of [-1,1])for(let j=-2;j<=2;j++)line(2359,-2056,-.551,[[j*40,d*61,73,18,8,'ward',right]])
line(2548,-2210,-.495,[[0,0,90,41,31,'hospital'],[0,-39,124,22,9,'offices']])
// Fort Scott, above the bluff. Keep the Mission-style wings separate.
line(2173,-521,-.06,[[-123,0,52,18,8,'red'],[-57,0,49,21,8,'red'],[18,0,51,18,8,'red'],
 [93,0,61,18,8,'red'],[160,0,54,20,8,'red'],[14,-95,47,14,6,'offices'],[112,-102,55,15,6,'offices']])
export const presidioPlots=plots
export const airstrip={x:1921,z:-1431,a:.053,w:790,d:30.5}
export const palaceSite={x:2180,z:-2409}
export const highDrive=[
 // National cemetery viaduct, high bents, low viaduct, Marina exit.
 [1432.56,0,53.826],[1480,-4,53.5],[1541,-30,53.4],[1617,-110,54.1],
 [1725,-178,55],[1806,-269,53],[1885,-393,50],[1953,-529,47.3],[2015,-699,42.8],
 [2087,-891,37.2],[2155,-1100,31.44],[2181,-1269,27.5],[2168,-1416,24.35],
 [2128,-1585,20.4],[2070,-1837,16.2],[2046,-1960,14.1],[2043,-2074,13.2],
 [2040,-2243,12.84],[2015,-2352,11.83],[1954,-2447,8.8],[1947,-2602,4.44],[1944,-2750,3.78]
]
export function clearPost(x,z){
 if(x<1170||x>2780||z< -2820||z>220)return false
 if(x<2090&&x>1720&&z< -995&&z> -2480||x>1560&&x<1990&&z< -641&&z> -1021)return true
 if(Math.hypot(x-palaceSite.x,z-palaceSite.z+82)<164)return true
 for(let i=1;i<highDrive.length;i++){
  const [u,v]=highDrive[i-1],[r,t]=highDrive[i]
  if(z>v+24||z<t-24)continue
  const h=Math.max(0,Math.min(1,((x-u)*(r-u)+(z-v)*(t-v))/((r-u)**2+(t-v)**2)))
  if((x-u-h*(r-u))**2+(z-v-h*(t-v))**2<450)return true
 }
 if(Math.abs(x-parade.x)<265&&Math.abs(z-parade.z)<285){
  if(insidePlot({...parade,w:436,d:257},x,z))return true
 }
 return plots.some(p=>insidePlot(p,x,z,7))
}
