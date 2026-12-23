import {noGrove,islandLanes} from './depot-spec.js'
// Yerba Buena Island. These stations use the W6–W5 frame. The cable
// pin is 25.53 m before Match Line B on HAER CA-32 sheet 4. The survey
// fit puts both ends of the tunnel on the same straight tangent.
import {eastRoad,eastPortal} from './east-spec.js'
import {YBA,westRoad,ft} from './west-spec.js'
export const link=-993.80722117564
export const mouth=link+540*ft,match=mouth+321.75*ft
export const cut=link-(800+10/12)*ft
export const lightStation=[-917.58,-372.415]
export const focal=95*ft,plinth=focal-6.206
export const keeper=[-939.7,36.325,-303.12],signal=[-925.84,17.16,-389.75]
export const street=x=>{
 if(x>YBA)return westRoad(x)
 if(x>link)return 201*ft+(x-link)*(westRoad(YBA)-201*ft)/(YBA-link)
 return eastRoad(eastPortal+link-x)
}
export const clearWidth=79*ft,archRise=21*ft
export function vault(z){
 const r=(clearWidth**2*.25+archRise**2)/(2*archRise)
 return 2.91+archRise+Math.sqrt(Math.max(r*r-z*z,0))-r
}
export function shadeTrees(x,z){
 if(noGrove(x,z))return true
 for(const [,line] of islandLanes){
  for(let i=1;i<line.length;i++){
   const [a,b]=line[i-1],u=line[i][0]-a,v=line[i][1]-b
   const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
   if((a+u*t-x)**2+(b+v*t-z)**2<64)return true
  }
 }
 if(x<-890&&x>-970&&z< -282&&z> -402)return true
 if(x< -1300||x> -654||z>180||z< -418)return false
 const a=Math.abs(z)
 if(x>match-269&&x<match-99)return a<22&&(x>mouth-17||x<link+14)
 if(a<22)return true
 return Math.hypot(x-lightStation[0],z-lightStation[1])<43
}
