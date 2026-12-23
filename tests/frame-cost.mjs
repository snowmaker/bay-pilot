import {chromium} from 'playwright'
import {url} from './browser.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const quality=process.argv[2]||'high'
try{
 const page=await browser.newPage({viewport:{width:1024,height:576}})
 page.setDefaultTimeout(240000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.addInitScript(()=>{
  let target=0,active=0,buffer=[]
  const ids=new Map()
  const getId=k=>{if(!k)return 0;if(!ids.has(k))ids.set(k,ids.size+1);return ids.get(k)}
  const gl=WebGL2RenderingContext.prototype
  for(const name of ['bindFramebuffer','useProgram','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
   const run=gl[name]
   gl[name]=function(...args){
    if(name==='bindFramebuffer'&&args[0]!==this.READ_FRAMEBUFFER)target=getId(args[1])
    else if(name==='useProgram')active=getId(args[0])
    else if(name.startsWith('draw')){
     const count=args[name.startsWith('drawArrays')?2:1]
     const instances=name.endsWith('Instanced')?args.at(-1):1
     // Three counts an instanced mesh once, with the full primitive count.
     const triangles=args[0]===this.TRIANGLES?count/3*instances:0
     buffer.push([target,active,triangles])
    }
    return run.apply(this,args)
   }
  }
  window.capturePasses=()=>{const result=buffer;buffer=[];return result}
 })
 await page.goto(url+'?manual&gl&quality='+quality)
 await page.waitForFunction(()=>window.__state!==undefined)
 for(const [n,mode] of [[1,'bridge'],[1,'chase'],[2,'bridge'],[3,'bridge'],[4,'chase'],[5,'bridge']]){
  const results=await page.evaluate(async ([n,mode])=>{
   if(__state().level!==n||__state().mode!=='playing')__level(n)
   __setCam({mode})
   // Read the default framebuffer before presentation. Avoid JPEG encoding
   // and data URL allocation when timing the end of a GPU frame.
   const gl=document.querySelector('#bay').getContext('webgl2'),px=new Uint8Array(4)
   const flush=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
   flush()
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   const start=performance.now()
   capturePasses();__advance(.16)
   const submit=performance.now()-start
   const buf=capturePasses()
   flush()
   const cost=performance.now()-start
   const depths={}
   for(const [target,program,tris] of buf){
    const g=depths[target]||={calls:0,tris:0,programs:new Set()}
    g.calls++;g.tris+=tris;g.programs.add(program)
   }
   return [n,mode,document.querySelector('#bay').width,window.__tris,submit.toFixed(1),cost.toFixed(1),Object.entries(depths).map(([id,g])=>[g.calls,g.tris,g.programs.size]),window.__calls]
  },[n,mode])
  console.log(JSON.stringify(results))
  assert.equal(results[6].reduce((sum,p)=>sum+p[1],0),results[3],mode+' all triangles accounted for')
  assert.equal(results[6].reduce((sum,p)=>sum+p[0],0),results[7],mode+' all draw calls accounted for')
  if(quality==='low')assert.equal(results[6].length,2,mode+' low submits no secondary scene pass')
  else assert.ok(results[6].length>=7,mode+' high includes water, light and atmosphere passes')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
