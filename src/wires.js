import * as T from 'three/webgpu'
import {smoothstep,attribute,vec4,vec3,vec2,positionGeometry,modelViewMatrix,cameraProjectionMatrix,screenSize,cross,varying,min,max,abs,normalize} from 'three/tsl'
import {anchor,panel,side,road,catenary} from './gate-spec.js'
import {CLOSE} from './visibility.js'

// Analytic coverage for wires much thinner than a pixel. Extend the projected
// tube by the half-pixel of the reconstruction filter, then integrate the
// overlap of the pixel and tube. This keeps the cable's energy consistent as
// the camera moves between panels, without thickening the mesh at the tower.
export function coverage(points,dirs,data,indices,color=[.203,.032,.014],distant=false){
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('strand',new T.Float32BufferAttribute(dirs,4))
 geometry.setAttribute('section',new T.Float32BufferAttribute(data,2))
 geometry.setIndex(indices)
 const mat=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide})
 mat.forceSinglePass=true
 const param=attribute('strand','vec4'),section=attribute('section','vec2')
 const view=modelViewMatrix.mul(vec4(positionGeometry,1))
 const dir=modelViewMatrix.mul(vec4(param.xyz,0))
 const normal=normalize(cross(view.xyz,dir.xyz).xy.add(vec2(1e-6)))
 const dist=max(view.z.negate(),.1),clip=cameraProjectionMatrix.mul(view)
 const pixelScale=cameraProjectionMatrix.element(1).y.mul(screenSize.y).mul(.5).div(dist)
 const half=max(section.x.mul(pixelScale),section.y)
 const offset=half.add(.6).mul(param.w)
 mat.vertexNode=clip.add(vec4(normal.mul(offset).mul(2).div(screenSize).mul(clip.w),0,0))
 const sample=varying(vec2(half,offset))
 mat.opacityNode=min(sample.x.mul(2),sample.x.add(.5).sub(abs(sample.y))).clamp()
 if(distant){
  const fullPixel=varying(smoothstep(.237,.967,pixelScale))
  mat.opacityNode=mat.opacityNode.mul(fullPixel.oneMinus())
 }
 mat.colorNode=vec3(...color)
 const m=new T.Mesh(geometry,mat)
 m.layers.set(CLOSE)
 m.renderOrder=1
 return m
}
export function suspension(){
 const points=[],dirs=[],data=[],indices=[]
 const push=(x,y,z,dx,dy,r,minW,link)=>{
  const n=points.length/3
  for(const sign of [-1,1]){
   points.push(x,y,z);dirs.push(dx,dy,0,sign);data.push(r,minW)
  }
  if(link)indices.push(n-2,n-1,n,n,n-1,n+1)
 }
 for(const b of [-1,1]){
  const z=b*side
  for(let i=0;i<=516;i++){
   const x=-anchor+i*.5*panel
   push(x,catenary(x),z,1,catenary(x+.5)-catenary(x-.5),.464,.23,i>0)
  }
  for(let i=-64;i<=64;i++){
   if(Math.abs(i)===42)continue
   const x=i*panel*2,y=catenary(x),h=road(x)
   if(y<h)continue
   for(const sign of [-1,1])for(const top of [false,true])
    push(x+sign*.135,top?y+.13:h+.659,z+b*.395,0,1,.043,.048,top)
  }
 }
 const lines=coverage(points,dirs,data,indices)
 lines.add(spanEdges())
 return lines
}

// With a wide lens the entire truss occupies two or three rows of
// pixels. Project the chord flanges as filtered strips on each face.
// Fade them out as soon as the actual steel can resolve its own width.
export function spanEdges(){
 const points=[],dirs=[],data=[],indices=[]
 for(const bank of [-1,1])for(const [y,r,limit] of [[-.719,.878,.231],[-8.221,.502,.125]]){
  for(let i=0;i<=258;i++){
   const x=i*panel-anchor,n=points.length/3
   const slope=road(x+.5)-road(x-.5)
   for(const s of [-1,1]){
    points.push(x,road(x)+y,side*bank)
    dirs.push(1,slope,0,s);data.push(r,limit)
   }
   if(i)indices.push(n-2,n-1,n,n,n-1,n+1)
  }
 }
 const mesh=coverage(points,dirs,data,indices,[.166,.029,.013],true)
 mesh.name='Gate chords at long range'
 return mesh
}
