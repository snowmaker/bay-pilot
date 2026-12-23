// Regenerate the small V2.2 sailing kit offline from the V2 models.
// Never needed on the phone or by the normal release build.
import {readModel} from '../tests/model-load.mjs'
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {MeshoptSimplifier} from 'meshoptimizer'
import {Vector3,Matrix4,Matrix3} from 'three'
import {sailing,pivotX,pivotY} from '../src/portainer.js'
const out='src/phone/data/'
mkdirSync(out,{recursive:true})
const skyWidths={dawn:2560,day:1536,dusk:1536}
const photos=[...Object.entries(skyWidths).map(([n,x])=>['sky-'+n,x,89]),
 ['wind',512,88],['shell',2048,90],['weatherdeck',256,84],['quarters',1024,87],
 ['freight',1536,90],['house-flag',256,85],['scrub',256,84],['quayside',768,86]]
if(!process.argv.includes('--meshes'))for(const [name,width,q] of photos){
 execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-threads','1','-i','work/v2/packed/'+name+'.png',
 '-vf','scale='+width+':-2:flags=lanczos,format=yuv420p','-filter_threads','1','-c:v','libwebp','-quality',String(q),
 '-compression_level','5','-frames:v','1','-y',out+name+'.webp'])
}
await MeshoptSimplifier.ready
const entries=[],all=[]
const vec=new Vector3()
const jig=new Matrix4().makeTranslation(pivotX,pivotY,0).multiply(new Matrix4().makeRotationZ(-sailing))
 .multiply(new Matrix4().makeTranslation(-pivotX,-pivotY,0))
function value(v){return Math.min(255,Math.max(0,Math.round(255*v)))}
let parts
async function use(model){parts=(await readModel(model)).parts}
function assemble(name,map,list){
 const points=[],indices=[],min=[Infinity,Infinity,Infinity],max=min.map(n=>-n)
 for(let [k,count,base] of list.map(item=>typeof item==='string'?[item]:item)){
  const m=parts[k]
  if(!m)throw Error(k)
  const transform=m.matrixWorld.clone()
  if(base)transform.premultiply(base)
  const normal=new Matrix3().getNormalMatrix(transform)
  const {position:v,normal:n,uv,color:c}=m.geometry.attributes
  const pos=new Float32Array(v.count*3)
  for(let i=0;i<v.count;i++)vec.fromBufferAttribute(v,i).applyMatrix4(transform).toArray(pos,i*3)
  let index=Uint32Array.from(m.geometry.index.array)
  if(count&&index.length>count*3){
   ;[index]=MeshoptSimplifier.simplify(index,pos,3,count*3,.0021,['Permissive','RegularizeLight'])
  }
  const ids=new Map()
  for(const i of index){
   if(!ids.has(i)){
    ids.set(i,points.length)
    const p=[pos[3*i],pos[3*i+1],pos[3*i+2]]
    for(let j=0;j<3;j++){min[j]=Math.min(min[j],p[j]);max[j]=Math.max(max[j],p[j])}
    const d=vec.fromBufferAttribute(n,i).applyNormalMatrix(normal)
    points.push([...p,d.x,d.y,d.z,...(c?[c.getX(i),c.getY(i),c.getZ(i)]:[1,1,1]),uv?.getX(i)||0,uv?.getY(i)||0])
   }
   indices.push(ids.get(i))
  }
 }
 if(points.length>65534)throw Error('split '+name)
 const scale=max.map((v,k)=>(v-min[k]||1)/65535)
 const n=points.length
 // Attribute-major delta coding preserves millimetre precision on the ship.
 const bin=Buffer.alloc(n*(map?16:12)+indices.length*2)
 let ptr=0
 for(let k=0;k<3;k++){
  let prev=0
  for(const p of points){
   const v=Math.round((p[k]-min[k])/scale[k])
   bin.writeUInt16LE((v-prev)&65535,ptr);ptr+=2
   prev=v
  }
 }
 for(let k=3;k<9;k++)for(const p of points)bin[ptr++]=value(k<6?p[k]*.5+.5:Math.sqrt(p[k]))
 if(map)for(let k=9;k<11;k++)for(const p of points){
  bin.writeUInt16LE(Math.round(p[k]*16384)&65535,ptr);ptr+=2
 }
 let prev=0
 for(let i of indices){bin.writeUInt16LE((i-prev)&65535,ptr);prev=i;ptr+=2}
 entries.push({name,map,n,min,scale,length:indices.length})
 all.push(bin)
 console.log(name,n,indices.length/3,Math.round(gzipSync(bin).length/1024)+' KB')
}
await use('pacific-lark')
assemble('hull','shell',[['Hull',3340]])
assemble('deck','weatherdeck',[['Deck',1480]])
assemble('rail',null,[['Bulwarks',3000]])
await use('accommodation')
assemble('house','quarters',['Accommodation'])
assemble('funnel','house-flag',['Stack'])
assemble('houseParts',null,['Frame','Glazing',['Lifeboats',620],['Covers',300]])
await use('load')
assemble('cargo','freight',['ForeLight','MidLight','AftLight'])
assemble('hatches',null,['Coaming'])
await use('golden-gate')
assemble('tower',null,['Tower',['Foot',530]])
assemble('fort',null,['Masonry','Fort','Pylons',['Fender',720,new Matrix4().makeTranslation(640.08,0,0)]])
await use('east')
assemble('arm',null,['Arm'])
assemble('bent',null,['Bent','BentStone'])
await use('west')
assemble('west',null,['High','Caisson','CaissonStone'])
await use('portainer')
assemble('gantry',null,['Portals','ShippingLines',['Jib',0,jig],['JibTrim',0,jig],'HighCar','HighTruck','HighFalls','HighGlazing'])
await use('wharf')
assemble('paving','quayside',['Slip0','Paving'])
assemble('yards',null,['Slip1'])
assemble('stack','freight',['Slip2'])
await use('phantom')
assemble('jet',null,[['Airframe',810],['Spars',480],['Canopies',70]])
await use('tugs')
assemble('tug',null,[['Sheer',1200],['Outfit',1600],'Stripe','Windows'])
await use('skyline')
assemble('city',null,['MontgomeryVista',['MarketVista',4700]])
await use('beacons')
assemble('red',null,['Starboard','StarboardBoot'])
assemble('green',null,['Port','PortBoot'])
// Downsample the very same shoreline survey used by the full game.
const relief=readFileSync('web/assets/heights.bin')
const ox=110,oz=145,step=4,nx=191,nz=286
const dem=Buffer.alloc(nx*nz)
for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)dem[j*nx+i]=relief[(oz+j*step)*901+ox+i*step]
const meta=Buffer.from(JSON.stringify({entries,dem:{x:ox*16-6208,z:oz*16-17856,step:step*16,nx,nz}}))
const size=Buffer.alloc(4);size.writeUInt32LE(meta.length)
const pack=gzipSync(Buffer.concat([size,meta,...all,dem]),{level:9})
console.log('Phone mesh pack',pack.length)
writeFileSync(out+'harbor.gz',pack)
