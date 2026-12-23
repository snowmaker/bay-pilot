// Same tow stations for the real boats and their historical wake samples.
// A tug under way lies on the hip with her own bow pointing forward. As
// the check takes hold she works round the fairlead, then bears against
// the shell (push) or goes astern on the line (pull).
const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
export function towPosition(s,i,out={}){
 const load=s.tugs[i].power,station=i?-74:74,side=i?-1:1,t=s.t||0
 const running=smooth((Math.abs(s.u)-.182)/1.473)
 const yaw=1.57079633+side*.019*Math.sin(t*.947+i)+s.r*3.84
 const turn=yaw+(.049+.013*Math.sin(i+t*.53)-yaw)*running
 const sn=Math.sin(turn),cs=Math.cos(turn),push=Math.max(0,-load),pull=Math.max(0,load)
 // Measured from the outer rope mat to the flared plate at the waterline.
 // The bow flares out 1.2 m between the mat and the chock.
 const abeam=(i?15.045:13.687)+13.31*sn+Math.abs(cs)*1.388+(i?.91:2.06)*running
 const x=abeam+(1-push)*1.856+pull*9.17+(4.21+.57*Math.sin(.614*t+i))*running
 const f=station-10.674*cs
 const sy=Math.sin(s.yaw),cy=Math.cos(s.yaw)
 out.x=s.x+x*cy+f*sy;out.z=s.z+x*sy-f*cy
 out.power=load;out.rawX=x;out.arm=f;out.angle=turn-s.yaw;out.follow=running
 out.aftX=sn*cy-cs*sy;out.aftZ=cs*cy+sn*sy
 return out
}
