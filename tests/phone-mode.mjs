import {chromium,devices} from 'playwright'
import {url,cmdArgs,out} from './phone-kit.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const browser=await chromium.launch({args:cmdArgs})
const results=[]
const makePage=async id=>{
 const errors=[]
 const page=await browser.newPage(id?devices[id]:{viewport:{width:903,height:540}})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))})
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(180000)
 const cdp=await page.context().newCDPSession(page)
 const tap=async(x,y)=>{
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:0,x,y}]})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }
 return {page,cdp,tap,errors}
}
try{
 {
  const {page,cdp,errors}=await makePage('Pixel 7')
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
  await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:90,downloadThroughput:600000,uploadThroughput:160000,connectionType:'cellular4g'})
  const start=Date.now()
  await page.goto(url+'?manual',{waitUntil:'commit'})
  await page.waitForSelector('#departure',{state:'visible',timeout:10000})
  const loader=Date.now()-start
  await page.waitForFunction(()=>!!window.__state)
  const ready=Date.now()-start
  await page.locator('[data-fn=start]').tap()
  await page.waitForFunction(()=>window.__state().mode==='playing')
  const action=Date.now()-start
  console.log('4.8 Mbit/s, 90 ms',loader,ready,action,errors)
  results.push({test:'cold network',loader,ready,action,mbps:4.8,latency:90,errors})
  assert.equal(await page.evaluate(()=>!!__state().touch),true)
  assert.deepEqual(errors,[])
  await page.close()
 }
 {
  const {page,errors}=await makePage()
  await page.goto(url+'?manual&touch=1')
  await page.waitForFunction(()=>!!window.__state)
  assert.equal(await page.evaluate(()=>matchMedia('(pointer: coarse)').matches),false)
  assert.equal(await page.evaluate(()=>__state().touch),true)
  await page.locator('[data-fn=start]').click()
  const r=await page.locator('#mark').boundingBox()
  await page.mouse.click(r.x+24,r.y+24)
  assert.equal(await page.evaluate(()=>__state().trim),0)
  results.push({test:'touch=1 on fine pointer',errors})
  assert.deepEqual(errors,[])
  await page.close()
 }
 {
  const {page,tap,errors}=await makePage('Pixel 7')
  await page.goto(url+'?manual&gl&low&touch=0')
  await page.waitForFunction(()=>!!window.__state)
  assert.equal(await page.evaluate(()=>matchMedia('(pointer: coarse)').matches),true)
  assert.equal(await page.evaluate(()=>__state().backend),'WebGL2')
  await tap(130,88)
  await page.waitForTimeout(500)
  assert.equal(new URL(page.url()).searchParams.get('touch'),'0')
  assert.equal(await page.evaluate(()=>!!__state().touch),false)
  results.push({test:'touch=0 on coarse pointer, still desktop after touch',errors})
  assert.deepEqual(errors,[])
  await page.close()
 }
 {
  const {page,tap,errors}=await makePage()
  await page.goto(url+'?manual&gl&quality=low')
  await page.waitForFunction(()=>!!window.__state)
  assert.equal(await page.evaluate(()=>matchMedia('(pointer: coarse)').matches),false)
  assert.equal(await page.evaluate(()=>__state().backend),'WebGL2')
  await tap(150,100)
  await page.waitForFunction(()=>window.__state?.().touch,{},{timeout:18000})
  assert.equal(new URL(page.url()).searchParams.get('touch'),'1')
  assert.ok(await page.locator('[data-fn=start]').isVisible())
  results.push({test:'first touch on fine pointer',errors})
  assert.deepEqual(errors,[])
  await page.close()
 }
 console.log('PASS',results)
}finally{
 mkdirSync(out,{recursive:true})
 writeFileSync(out+'/detection.json',JSON.stringify(results,null,2))
 await browser.close()
}
