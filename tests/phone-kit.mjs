import assert from 'node:assert/strict'
import {chromium,webkit,devices} from 'playwright'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export const phones={
 'pixel7-portrait':['Pixel 7','chromium',[26,0,18,0]],
 'iphone15-portrait':['iPhone 15','webkit',[59,0,34,0]],
 'pixel7-landscape':['Pixel 7 landscape','chromium',[0,28,15,28]],
 'iphone15-landscape':['iPhone 15 landscape','webkit',[0,59,21,59]],
 'iphonese-portrait':['iPhone SE (3rd gen)','webkit',[20,0,0,0]]
}
export const url=process.env.BAY_URL||'http://127.0.0.1:8785/index.html'
export const out=process.env.PHONE_OUT||'work/mobile/checks'
export const cmdArgs=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
export const webkitPath=process.env.BAY_WEBKIT||(existsSync('work/mobile/sdk/launch.sh')?resolve('work/mobile/sdk/launch.sh'):undefined)

export async function session(id,{params='?manual',overrides={},init,verbose=false}={},task){
 const [preset,engine,insets]=phones[id]
 const dest=out+'/'+id
 mkdirSync(dest,{recursive:true})
 const chromiumDevice=engine==='chromium'
 const b=await (chromiumDevice?chromium:webkit).launch(chromiumDevice?{args:cmdArgs}:{executablePath:webkitPath})
 const rec={id,engine,version:b.version(),preset,issues:[],warnings:[],screens:[],requests:[],started:new Date().toISOString(),boxChecks:0,hitChecks:0,minSide:999,pass:false}
 let page
 try{
  const opts={...devices[preset],...overrides}
  const ctx=await b.newContext(opts)
  page=await ctx.newPage()
  const cdp=chromiumDevice&&await ctx.newCDPSession(page)
  page.on('pageerror',e=>rec.issues.push(e.stack?.slice(0,400)||e.message))
  page.on('console',m=>{
   if(m.type()==='error')rec.issues.push(m.text().slice(0,350))
   else if(m.type()==='warning')rec.warnings.push(m.text().slice(0,240))
   if(verbose&&m.type()!=='debug')console.log(m.type(),m.text().slice(0,300))
  })
  page.on('request',r=>{
   if(!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))rec.requests.push(r.url())
  })
  page.on('requestfailed',r=>rec.issues.push(r.url().slice(0,180)+' '+r.failure().errorText))
  page.setDefaultTimeout(45000)
  await page.addInitScript(()=>{
   window.fingers=[]
   for(const name of ['keydown','touchstart','touchend','pointerdown','pointermove','pointerup','pointercancel']){
    document.addEventListener(name,e=>{
     window.fingers.push({name,type:e.pointerType||e.type,trusted:e.isTrusted,x:e.clientX,y:e.clientY,t:performance.now()})
    },{capture:true,passive:true})
   }
  })
  if(init)await init(page)
  const started=Date.now()
  await page.goto(url+params,{timeout:90000})
  await page.waitForFunction(()=>!!window.__state||!!document.querySelector('#departure button'))
  if(!await page.evaluate(()=>!!window.__state))throw Error(await page.locator('body').innerText())
  const state=()=>page.evaluate(()=>window.__state())
  const advance=(dt=0,show=true)=>page.evaluate(([dt,show])=>window.__advance(dt,show),[dt,show])
  rec.loadMs=Date.now()-started
  rec.viewport=page.viewportSize()
  rec.start=await state()
  rec.info=await page.evaluate(()=>({dpr:devicePixelRatio,coarse:matchMedia('(pointer: coarse)').matches,view:[visualViewport.width,visualViewport.height],gl:!!document.querySelector('#sea')?.getContext('webgl2')}))
  const shot=async(label,{jpeg=true,scale='css'}={})=>{
   const path=dest+'/'+label+(jpeg?'.jpg':'.png')
   await page.screenshot({path,type:jpeg?'jpeg':'png',quality:jpeg?93:undefined,scale})
   rec.screens.push(label)
  }
  const center=async sel=>{
   const r=await page.locator(sel).boundingBox({timeout:2500})
   assert.ok(r,'Missing control '+sel)
   return {x:r.x+r.width/2,y:r.y+r.height/2}
  }
  const tap=async sel=>{
   const {x,y}=typeof sel==='string'?await center(sel):sel
   await page.touchscreen.tap(Math.round(x),Math.round(y))
   // Blink dispatches the compatibility click at the end of a tap.
   // Wait for a browser paint, never a simulated key or script click.
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
  }
  const finger=async(type,...positions)=>{
   assert.ok(cdp,'Continuous native drag requires the Chromium transport')
   await cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:positions.map(({x,y},id)=>({x:Math.round(x),y:Math.round(y),id,radiusX:6,radiusY:6,force:.6}))})
  }
  async function check(label,strict=true){
   const report=await page.evaluate(()=>{
    const box=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]}
    const safe=box(document.getElementById('safe')),problems=[]
    const smallest=el=>Math.min(...box(el).slice(2))
    const visible=el=>el.getClientRects().length>0&&smallest(el)>0&&getComputedStyle(el).visibility!=='hidden'
    const controls=[...document.querySelectorAll('#watch button:not(:disabled),#watch [role="slider"]')].filter(visible)
    let minSide=999
    for(const e of controls){
     const id=e.getAttribute('aria-label')||e.innerText||e.id
     const [x,y,w,h]=box(e)
     if(smallest(e)<47.99)problems.push(['small',id,w,h])
     minSide=Math.min(minSide,w,h)
     if(x<safe[0]-.5||y<safe[1]-.5||x+w>safe[0]+safe[2]+.5||y+h>safe[1]+safe[3]+.5)problems.push(['unsafe',id,x,y,w,h])
     const hit=document.elementFromPoint(x+w*.5,y+h*.5)
     if(!e.contains(hit))problems.push(['blocked',id,hit?.tagName,hit?.id])
    }
    const els=[...document.querySelectorAll('h1,h2,#watch p,#watch #message,#tip,#mile,#place,#watch button,.date,.entry,#coach,#waypoint,#chartBox,#speedometer,#tugNeedle,#wheel,#mark')].filter(visible)
    for(const e of els){
     const id=e.id||e.innerText||e.className
     if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&e.id!=='wheel')problems.push(['clipped',id,e.scrollWidth,e.clientWidth])
     const [x,y,w,h]=box(e)
     if(e.id==='mark'){
      const wheel=document.getElementById('wheel')
      if(w<48||h<48)problems.push(['small',id,w,h])
      for(const u of [x+1,x+w-1])for(const v of [y+1,y+h-1]){
       if(!wheel.contains(document.elementFromPoint(u,v)))problems.push(['unreachable',id,u,v])
      }
     }
     if(x<safe[0]-.5||y<safe[1]-.5||x+w>safe[0]+safe[2]+.5||y+h>safe[1]+safe[3]+.5)problems.push(['outside',id,x,y,w,h])
    }
    const coach=document.getElementById('coach'),top=document.querySelector('.top')
    if(visible(coach)&&coach.getBoundingClientRect().top<top.getBoundingClientRect().bottom)problems.push(['overlap','coach'])
    return {problems,safe,minSide,count:controls.length,text:document.body.innerText}
   })
   rec.minSide=Math.min(rec.minSide,report.minSide)
   rec.boxChecks++
   rec.hitChecks+=report.count
   assert.doesNotMatch(report.text,/\b(?:Space|WASD|press|arrows?|keypress|Escape|Esc|Enter|return key|keyboard|Shift|Tab|A\/D|W\/S|telegraph|click)\b|[↑↓←→]/i,'Keyboard hint on touch '+label)
   assert.ok(report.count>0,label+' has no visible controls')
   if(report.problems.length){
    console.log(id,label,JSON.stringify(report.problems).slice(0,900))
    if(strict)rec.issues.push([label,report.problems])
   }
   return report
  }
  console.log(id,engine,JSON.stringify(rec.viewport),rec.loadMs+' ms',new Date().toISOString())
  await task({page,ctx,cdp,preset,id,rec,shot,check,center,tap,finger,state,advance,insets})
  rec.end=await state()
  rec.fingers=(rec.fingers||[]).concat(await page.evaluate(()=>window.fingers))
  assert.ok(rec.fingers.every(e=>e.trusted&&e.name!=='keydown'&&e.type!=='mouse'),'Every gameplay input must be trusted touch')
  assert.ok(rec.fingers.some(e=>e.name==='touchstart'),'Must have real touch input')
  assert.deepEqual(rec.requests.filter(u=>!u.startsWith(url)),[])
  assert.deepEqual(rec.issues,[])
  rec.pass=true
  console.log('PASS',id,rec.screens.length,'captures, '+rec.hitChecks+' hit checks, minimum '+rec.minSide+' px')
 }catch(err){
  rec.issues.push(err.message.slice(0,1100))
  console.error('FAILED',id,JSON.stringify(rec.issues.slice(0,4)).slice(0,1200))
  await page?.screenshot({path:dest+'/failed.jpg',type:'jpeg',scale:'css',timeout:6500}).catch(()=>{})
  throw err
 }finally{
  rec.finished=new Date().toISOString()
  writeFileSync(dest+'/receipt.json',JSON.stringify(rec,null,2))
  await b.close()
 }
}
