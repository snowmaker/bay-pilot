// Analogue type with a circular plotter, blacked brass graticule,
// castellated Bakelite knobs and removable quarter-turn fasteners.
import {gltf} from './lib/model.mjs'
import {Fitting} from './lib/turning.mjs'
import {sides,pi,turn,right,up,aft,rgb,V,slide,T} from './lib/fabrication.mjs'
import {rand} from '../src/kit.js'
import {bake} from './lib/occlude.mjs'
import {dial,frame,widths,sills,hubY,bladeY,posts} from '../src/windscreen.js'
const out=gltf(),rng=rand(2139)
const black=0x101517,jet=0x202627,lead=0x565f5e,silver=0xc3c4af,alloy=0x8d9287,aged=0x856544,gold=0xc9ac6a,
 ivory=0xdbd7be,old=0x514b3b,paint=0x687363,brass=0xd0b575,navy=0x1b2c34
const cab=()=>({cast:new Fitting('paint',.316),insulator:new Fitting('rubber',.152),edge:new Fitting('brass',.286),wood:new Fitting('varnish',.748)})
const ring=cab(),watch=cab()
function screw({cast,edge,insulator},x,y,z,r=.006,hex=false,metal=alloy){
 const a=rng()*pi
 edge.axle(rgb(metal,.84+rng()*.28),[x,y,z+r*.195],aft,r,.76*r,hex?6:11)
 if(!hex)insulator.box(black,x,y,z+.584*r,r*1.4,r*.193,r*.033,0,0,a)
}
function fastener(q,x,y,z){
 q.insulator.axle(black,[x,y,z],aft,.012,.0035,13)
 q.edge.axle(lead,[x,y,z+.0021],aft,.009,.0045,15)
 screw(q,x,y,z+.00468,.0066,false,silver)
}
{
 const {cast,edge,insulator:hard,wood}=ring
 // Cast receiver, inspection joint, beveled escutcheon and inner rubber boot.
 cast.rounded(0x535e5b,[0,-.025,-.221],.716,.632,.409,.033,2)
 hard.rounded(black,[0,-.025,-.057],.708,.624,.048,.021,2)
 cast.rounded(paint,[0,-.025,-.032],.731,.655,.062,.023,3)
 edge.rounded(alloy,[0,-.025,-.018],.713,.638,.037,.017,2)
 cast.rounded(0x557065,[0,-.025,-.009],.704,.63,.025,.016,2)
 cast.turn(0x4b584f,[[.221,.002],[.274,.002],[.276,.006],[.276,.011],[.272,.014],[.266,.015],[.266,.028],[.262,.033],[.25,.033],[.247,.018],[.221,.018]],{segments:104})
 edge.turn(aged,[[.24,.023],[.252,.027],[.251,.034],[.249,.036],[.238,.036],[.238,.033]],{segments:104})
 edge.ring(silver,[0,0,.0353],aft,.249,.0015,128,5)
 hard.turn(black,[[.219,.012],[.241,.012],[.243,.022],[.243,.04],[.24,.043],[dial,.042],[dial,.025],[.219,.023]],{segments:104})
 // A short upper hood keeps the reflection of the overhead lamps off
 // the plotter. The rounded lip catches light at almost grazing incidence.
 hard.turn(jet,[[.254,.012],[.264,.023],[.258,.069],[.254,.072],[.25,.068],[.254,.012]],{segments:42,from:-1.03,arc:2.06})
 for(const j of sides){
  for(const y of [-.276,.281])fastener(ring,j*.339,y-.022,.003)
  for(const y of [-.25,.214]){
   const pt=[j*.366,y,-.044]
   edge.axle(aged,pt,up,.013,.067,13)
   edge.axle(gold,[pt[0],y+.034,pt[2]],up,.016,.012,12)
  }
  cast.rounded(lead,[j*.232,-.318,.007],.116,.034,.023,.005,1)
  hard.box(black,j*.232,-.318,.019,.106,.024,.001)
  for(let i=0;i<4;i++)cast.box(black,j*.359,-.016+i*.031,-.218,.004,.01,.17)
  for(const angle of [1.15,1.47,1.87,2.33,2.91]){
   const x=Math.sin(angle)*.258*j,y=Math.cos(angle)*.258
   screw(ring,x,y,.033,.0046,false)
  }
 }
 // Range card behind the fine tuning and gain controls.
 hard.rounded(black,[0,-.305,.01],.256,.063,.031,.011,2)
 edge.rounded(aged,[0,-.305,.019],.237,.053,.022,.01,2)
 hard.rounded(0x121b1b,[0,-.305,.026],.227,.045,.012,.004,1)
 screw(ring,-.119,-.304,.029,.0061)
 screw(ring,.119,-.304,.029,.0061)
 for(const j of sides){
  const x=j*.31
  for(let i=0;i<4;i++){
   const y=.179-i*.126,theta=[1.21,.16,2.72,-.637][i]*j
   const r=i===2?.031:.026
   edge.axle(lead,[x,y,.008],aft,.043,.008,20)
   edge.ring(silver,[x,y,.011],aft,.041,.0018,36,5)
   hard.axle(black,[x,y,.014],aft,.038,.008,28)
   for(let k=-5;k<=5;k++){
    const a=k*.472
    cast.box(k===0?ivory:alloy,x+.035*Math.sin(a),y+.035*Math.cos(a),.0187,.0014,k===0?.005:.003,.001,0,0,-a)
   }
   hard.place([x,y,.015],right,up,aft,m=>{
    m.turn(jet,[[.005,0],[r,0],[r,.032],[r-.003,.038],[r-.006,.04],[.0001,.04]],{segments:24})
    for(let k=0;k<18;k++){
     const a=k*turn/18
     m.axle(0x2d302b,[(r-.0012)*Math.sin(a),(r-.0012)*Math.cos(a),.021],aft,.0028,.029,5,true)
    }
   })
   edge.axle(i===1?gold:old,[x,y,.056],aft,.012,.003,20)
   cast.box(ivory,x+.017*Math.sin(theta),y+.017*Math.cos(theta),.055,.0034,.013,.002,0,0,-theta)
  }
  const row=-.26
  for(const a of [0,1]){
   const u=j*(.164+a*.111)
   edge.axle(gold,[u,row,.018],aft,.02,.025,16)
   edge.ring(aged,[u,row,.034],aft,.0185,.003,15,5)
   hard.axle(black,[u,row,.039],aft,.0157,.026,16)
   edge.axle(silver,[u,row,.053],aft,.012,.004,16)
  }
  cast.rounded(lead,[j*.143,-.369,-.222],.087,.19,.286,.027,2)
 }
 edge.axle(brass,[0,-.343,-.224],right,.027,.407,12)
}
function frameAndWipers(){
 const {cast,edge,insulator:hard,wood}=watch
 const [sill,head]=sills
 cast.rounded(0x536266,[9.916,27.762,58.75],.657,.687,.574,.047,2)
 for(const j of sides){
  wood.rounded(0x9a532e,[9.916+j*.297,27.803,58.988],.063,.773,.11,.016,1)
  edge.axle(aged,[9.916+j*.278,28.181,58.835],up,.027,.28,20)
  for(const i of [0,1])edge.axle(brass,[9.916+j*.278,28.1+.177*i,58.835],up,.043,.046,20)
 }
 wood.rounded(0x7f4123,[9.94,28.069,58.752],.814,.08,.65,.021,2)
 // Varnished hard points, stepped glazing stops and the external gutter.
 for(const x of frame){
  wood.rounded(0x874529,[x,29.028,58.028],.097,1.997,.137,.011,2)
  hard.box(black,x,29.028,58.046,.129,1.931,.017)
  wood.rounded(0x98582a,[x,29.028,58.083],.111,1.94,.036,.007,2)
  wood.rounded(0xb17840,[x,29.028,58.106],.086,1.955,.033,.006,1)
  edge.box(aged,x-.04,29,58.125,.003,1.938,.003)
  for(let j=0;j<6;j++)screw(watch,x,28.149+.337*j,58.122,.0081,false,gold)
  for(const j of sides)wood.rounded(0x9a562b,[x+j*.047,29.02,58.066],.028,1.917,.026,.008,1)
 }
 for(const [y,h] of [[sill-.043,.167],[head+.042,.153]]){
  wood.rounded(0x653219,[12.359,y,58.048],7.704,h,.269,.018,2)
  wood.rounded(0xae7141,[12.359,y-.048,58.188],7.71,.037,.054,.012,2)
  edge.axle(aged,[12.359,y-.019,58.184],right,.006,7.633,10)
 }
 wood.rounded(0x583522,[12.36,30.14,59.91],7.7,.227,4.37,.03,1)
 for(const [x,w] of widths){
  for(const j of sides){
   edge.rounded(aged,[x+j*(w*.5-.046),29.883,58.122],.114,.103,.008,.004,1)
   for(const z of sides)screw(watch,x+j*(w*.5-.036)+.024*z,29.877,58.126,.008,true)
  }
 }
 for(const [x,j] of posts){
   const p=x+j*.616,y=bladeY
   cast.rounded(lead,[x,29.892,58.094],.273,.124,.224,.026)
   edge.rounded(aged,[x,29.885,58.173],.197,.089,.107,.011)
   edge.axle(silver,[x,hubY,58.013],aft,.047,.192,21)
   hard.axle(black,[x,hubY,57.908],aft,.043,.025,20)
   screw(watch,x,hubY,58.116,.022,true)
   for(const sign of sides){
    const a=[x+j*sign*.021,hubY-.014,57.897],b=[p+j*sign*.021,y+.081,57.897]
    edge.beam(sign===1?lead:alloy,a,b,.011,.019)
    edge.axle(silver,b,aft,.021,.03,11)
    edge.axle(lead,a,aft,.013,.014,11)
   }
   edge.axle(lead,[p,y+.08,57.936],aft,.024,.089,12)
   hard.rounded(jet,[p,y,58.009],.014,1.353,.033,.009,1)
   edge.box(lead,p,y,57.98,.013,1.26,.021)
   for(const sign of sides){
    edge.beam(alloy,[p,y+.074,57.941],[p,y+sign*.398,57.969],.014,.018)
    hard.box(black,p,y+sign*.59,58.014,.02,.036,.033)
   }
 }
}
frameAndWipers()
for(const [label,set] of [['Radar',ring],['Shelter',watch]]){
 const models=Object.values(set).filter(k=>k.count)
 bake(models,models,{n:38,r:.165,bias:.00039,slope:1.11,trim:.0032})
 for(const part of models)out.part(label+'_'+part.name,part)
}
await out.save('scope')
