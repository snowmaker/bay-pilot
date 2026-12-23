import {viaducts} from '../../src/freeway-spec.js'
import {sides,rgb} from '../lib/model.mjs'
import {rand} from '../../src/kit.js'
import {ground} from './stone.mjs'
import {makeTeam,addTeam} from './front.mjs'
const rng=rand(61011),paint=[0x6a3425,0x856045,0xd8d1b5,0xc5b09a,0x586767,0x563938,0xc1b49f,0xc98a46,0x773c28,0xb0ad9f]
const parapet=0xbfb3a2,seam=0x917d69,asphalt=0x676467,underside=0x49433f,girder=0x4e4e4b,limestone=0xb0a594
export function freeway(gl){
 const o=makeTeam(),{mass,k,trim,vista}=o
 for(const {name,width,gap,stations} of viaducts){
  const half=width*.5
  const road=stations.map(({x,y,z},i)=>{
   const p=stations[Math.max(i-1,0)],b=stations[Math.min(i+1,stations.length-1)]
   const a=Math.atan2(b.x-p.x,b.z-p.z),s=Math.sin(a),c=Math.cos(a)
   return {x,y,z,a,at:(u,h,v=0)=>[x+u*c+v*s,y+h,z-u*s+c*v],ground:ground(x,z)}
  })
  const graded=name==='Bridge'
  for(let i=1;i<road.length;i++){
   const p=road[i-1],q=road[i]
   function strip(g,col,u,h,t,hh,s=1){
    // Positive lateral edge followed by the next along-station gives an up
    // normal on the wearing course in these (starboard,downstream) axes.
    g.face(col,[p.at(u,h),q.at(u,h),q.at(t,hh),p.at(t,hh)],s<0)
   }
   for(const y of gap?[0,-gap]:[0]){
    if(y&&name==='Central'&&q.y+y<q.ground+.23)continue
    const top=y===0,thick=graded?1.962:1.379
    strip(k,top?asphalt:underside,-half,y,half,y)
    strip(k,underside,half,y-thick,-half,y-thick)
    strip(vista,asphalt,-half,y+.074,half,y+.074)
    for(const s of sides){
     const w=s*half
     strip(k,top?parapet:seam,w,y+.906,w,y-thick,s)
     strip(vista,seam,w,y+.868,w,y-thick,s)
     strip(trim,0xdfd8c6,w,y+.961,w-s*.488,y+.961,-s)
     strip(trim,0x6c5845,w-s*.488,y+.961,w-s*.488,y,-s)
     strip(trim,girder,w+s*.164,y-.52,w+s*.164,y-.82,s)
     strip(trim,top?0xdfd7b9:0x948677,w-s*1.146,y+.046,w-s*1.309,y+.046,-s)
     if(top)strip(trim,0xc7b89b,s*3.325,y+.046,s*3.485,y+.046,s)
    }
    if(i%2===1)trim.box(top?0xcebf9e:0x8e7b60,...p.at(.02,y+.084,3.35),.192,.097,3.379,0,p.a)
    if(rng()<.146&&(top||rng()<.562)&&p.y+y-p.ground>2){
     // A few slab-sided station wagons and saloons establish road scale.
     const lane=(rng()>.5?-1:1)*(gap?2.27+3.09*Math.round(rng()):1.41)
     const color=paint[Math.floor(rng()*paint.length)],wagon=rng()>.75
     const park=(c,x,v,z,w,h,d)=>trim.box(c,...p.at(lane+x,y+v,z),w,h,d,0,p.a)
     park(color,0,.618,0,2.073,.863,5.173)
     park(0x353635,0,1.261,wagon?-.35:0,1.82,.621,wagon?3.546:2.635)
     park(rgb(color,1.296),0,1.568,wagon?-.352:.021,1.769,.146,wagon?3.39:2.237)
     park(0x343136,0,.117,0,1.957,.285,4.128)
     for(const t of sides)park(0xaba293,0,.488,t*2.609,2.131,.19,.153)
    }
   }
   if(i%3===0&&p.y-p.ground>4.48){
    const u=gap?half+1.459:0,h=p.y
    const legs=gap?sides:[1]
    for(const s of legs){
     const outer=gap?1.331:2.31
     mass.box(limestone,...p.at(s*u,-h*.5-.129),outer,h+1.096,2.469,0,p.a)
     if(i%2===0)vista.box(seam,...p.at(s*u,-h*.5),outer+.421,h,2.672,0,p.a)
     const foot=Math.min(9.14,h-2.65)
     mass.box(0xb3a596,...p.at(s*u,foot*.5-h),outer+.692,foot,2.641,0,p.a)
    }
    for(const y of gap?[0,-gap]:[0]){
     if(name==='Central'&&p.y+y<1)continue
     mass.box(seam,...p.at(0,y-1.842),width+(gap?3.891:-1.241),1.906,2.366,0,p.a)
     trim.box(0xd1c8ae,...p.at(0,y-1.091),width+(gap?4.233:-1.204),.571,2.84,0,p.a)
    }
   }
   if(i%6===1&&gap){
    const s=i%12===1?1:-1
    trim.rod(iron,p.at(s*(half-.185),.45),p.at(s*(half-.185),8.562),.133)
    trim.rod(iron,p.at(s*(half-.185),8.562),p.at(s*(half-2.417),9.297),.097)
    trim.box(0x928878,...p.at(s*(half-2.615),9.237),1.041,.254,.582,0,p.a)
   }
  }
 }
 addTeam(gl,'Freeway',o,false)
}
const iron=0x685e50
