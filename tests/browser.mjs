import {cargoList} from '../src/manifest.js'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
export const url=process.env.BAY_URL||'http://127.0.0.1:8785/index.html'
export async function withBrowser(task,{width=1024,height=576,loads=1,params='?manual',options={},offline=false}={}){
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',...(options.args||[])]})
 const errors=[],requests=[]
 try{
 const page=await browser.newPage({viewport:{width,height},offline})
 page.setDefaultTimeout(240000)
 const folder=new URL('./assets/',url).href
 const internal=u=>u===url+params||u.startsWith(folder)||u.startsWith('data:')||u.startsWith('blob:'+new URL(url).origin+'/')
 await page.route('**/*',route=>{
  if(internal(route.request().url()))return route.continue()
  errors.push('External dependency '+route.request().url())
  return route.abort()
 })
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());else if(process.env.VERBOSE)console.log(m.text())})
 page.on('pageerror',e=>errors.push(e.message+' '+e.stack?.slice(0,300)))
 page.on('request',r=>{if(!r.url().startsWith('data:'))requests.push(r.url())})
 await page.goto(url+params)
 await page.waitForFunction(()=>!!window.__state,{},{timeout:180000})
 const state=()=>page.evaluate(()=>window.__state())
 const advance=t=>page.evaluate(t=>window.__advance(t),t)
 const level=n=>page.evaluate(n=>window.__level(n),n)
 await task({page,state,level,advance,key:page.keyboard,requests,errors})
 assert.deepEqual(errors,[])
 assert.deepEqual(requests.filter(u=>!internal(u)),[])
 assert.equal(requests.filter(u=>u===url+params).length,loads)
 for(const [,files] of cargoList)for(const f of files)
  assert.ok(requests.includes(folder+f),'Missing local asset '+f)
 }finally{
 if(errors.length)console.warn(errors.slice(0,3))
 await browser.close()
 }
}
