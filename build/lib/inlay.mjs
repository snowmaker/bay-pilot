import {T,V} from './model.mjs'
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
const cache=new Map()
export function inlay(f,c,x,y,z,w,h,text,type='DejaVuSerif-Bold',tracking=.028){
 const key=[text,type,tracking].join('|')
 if(!cache.has(key)){
  const path='/usr/share/fonts/truetype/dejavu/'+type+'.ttf'
  const python=process.env.PYTHON||(existsSync('work/v2/py/bin/python')?'work/v2/py/bin/python':'python3')
  const commands=JSON.parse(execFileSync(python,['build/lib/inlay.py',path,text,String(tracking)],{encoding:'utf-8'}))
  const curves=new T.ShapePath()
  for(const [op,...args] of commands)curves[op](...args)
  const shape=new T.ShapeGeometry(curves.toShapes(),5)
  shape.center()
  shape.computeBoundingBox()
  const d=shape.boundingBox.getSize(V())
  shape.scale(1/d.x,1/d.y,1)
  cache.set(key,shape)
 }
 f.add(cache.get(key),c,V(x,y,z),V(w,h,1),new T.Quaternion())
}
