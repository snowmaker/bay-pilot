import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
const js=(await build({entryPoints:['src/sound.js'],bundle:true,format:'iife',globalName:'sounds',write:false})).outputFiles[0].text
const browser=await chromium.launch()
try{
 const page=await browser.newPage()
 await page.addScriptTag({content:js})
 const a=await page.evaluate(async()=>{
  const hz=44100,ctx=new OfflineAudioContext(2,hz*13,hz),m=sounds.buildMixer(ctx)
  const s={level:1,t:0,shaft:1.45,u:1.45,wheel:0,r:0,x:0,z:770,yaw:0}
  m.setLevel(1);m.running(s,'bridge')
  const pause=ctx.suspend(3),power=ctx.suspend(10)
  const done=ctx.startRendering()
  await pause
  m.cue('bell',s)
  s.t=36;s.u=8.91;s.shaft=8.91
  m.running(s,'chase')
  m.cue('groan',s,2.2);m.cue('wheel',s,1.1)
  m.cue('crash',s,5)
  await ctx.resume()
  await power
  m.setLevel(0)
  await ctx.resume()
  const wave=await done,pcm=wave.getChannelData(0),right=wave.getChannelData(1)
  function rms(start,length){
   let sum=0,peak=0
   for(let i=start*hz;i<(start+length)*hz;i++){
    peak=Math.max(peak,Math.abs(pcm[i]),Math.abs(right[i]));sum+=pcm[i]**2+right[i]**2
   }
   return {lvl:Math.sqrt(sum*.5/(hz*length)),peak}
  }
  return [rms(1,2),rms(6,2),rms(0,10),rms(11,2)]
 })
 console.log('Mixer levels in dBFS, idle, full, impacts and muted')
 console.log(a.map(v=>[(20*Math.log10(v.lvl)).toFixed(1),(20*Math.log10(v.peak)).toFixed(1)]))
 assert.ok(a[1].lvl>a[0].lvl*1.4&&a[0].lvl>.003)
 assert.ok(a[2].peak<.97&&a[3].peak<.0001)
}finally{await browser.close()}
