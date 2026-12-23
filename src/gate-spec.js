// Original 1937 suspended spans. Measured in metres from the midchannel datum.
// The truss centre lines coincide with the two 90 ft cable planes.
export const foot=.3048,side=45*foot,panel=25*foot,half=2100*foot,anchor=half+1125*foot
export function road(x){
 const a=Math.abs(x)
 return a<anchor ? 75.92-.00000986*a*a:75.92-.00000986*anchor*anchor-(a-anchor)*.028
}
export function catenary(x){
 const a=Math.abs(x)
 // A parabolic funicular for a deck with a nearly uniform distributed load.
 // Each side span meets its anchorage just above the road.
 if(a<=half)return (276+470*(a/half)**2)*foot
 const u=(a-half)/(anchor-half)
 return 746*foot-191.34*u+36.1*u*u
}
