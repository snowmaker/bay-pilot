import * as T from 'three/webgpu'
import {ensignPrint} from './shipyard.js'
import {coverage} from './wires.js'
// Ribs, stays and fine halyards are often narrower than a pixel even
// with the spectator fleet close aboard. One draw covers all the boats.
export function stays(parent,count){
 const mast=[0,15.331,-1.141]
 const chords=[[mast,[0,1.224,-5.761],.008],[mast,[0,1.01,5.839],.008]]
 for(const d of [1,-1]){
  const tip=[d*1.268,8.536,-1.141]
  chords.push([mast,tip,.008],[tip,[d*1.43,.982,-1.141],.007],
    [tip,[d*1.457,.962,.254],.006],[[0,8.536,-1.141],[d*1.317,1.019,-2.092],.006],
    [[d*.081,15.263,-1.11],[d*.416,1.557,.691],.007])
 }
 const lengths=chords.length*count,position=new Float32Array(lengths*12),strand=new Float32Array(lengths*16)
 const indices=[],section=[]
 for(let i=0;i<lengths;i++){
  const a=i*4
  indices.push(a,a+1,a+2,a+2,a+1,a+3)
  const r=chords[i%chords.length][2]
  for(let j=0;j<4;j++)section.push(r,.011)
 }
 const m=coverage(position,strand,section,indices,[.115,.12,.123])
 parent.add(m)
 m.frustumCulled=false
 const {position:p,strand:v}=m.geometry.attributes
 p.setUsage(T.DynamicDrawUsage);v.setUsage(T.DynamicDrawUsage)
 const a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3()
 let j=0
 return {add(matrix){
   for(const [x,y] of chords){
    a.fromArray(x).applyMatrix4(matrix)
    b.fromArray(y).applyMatrix4(matrix)
    d.subVectors(b,a).normalize()
    for(const k of [a,b])for(const sign of [-1,1]){
     p.setXYZ(j,k.x,k.y,k.z);v.setXYZW(j++,d.x,d.y,d.z,sign)
    }
   }
 },sync(){
   p.needsUpdate=v.needsUpdate=true
   m.geometry.setDrawRange(0,j*1.5)
   m.visible=j>0
   j=0
 }}
}
export function colours(){
 const fabric=new T.MeshStandardMaterial({side:T.DoubleSide,map:ensignPrint(),roughness:.872,flatShading:true})
 const geometry=new T.PlaneGeometry(1,1,19,7)
 const {position:p,uv:st}=geometry.attributes
 p.setUsage(T.DynamicDrawUsage)
 const update=t=>{
  for(let i=0;i<p.count;i++){
   const u=st.getX(i),v=st.getY(i),h=(v-1)*.468
   const a=u*7.116-t*6.219+v*.43
   p.setXYZ(i,u*(.304+.115*Math.sin(a)+.047*Math.sin(a*1.781)),h-u*.074,u*.796+h*.26)
  }
  p.needsUpdate=true
 }
 update(0)
 return {update,fabric,geometry,matrixWorld:new T.Matrix4().makeTranslation(0,2.294,6.202)}
}
