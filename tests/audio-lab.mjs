// Render the game's actual synthesizers into a stereo buffer without a sound card.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
const js=(await build({entryPoints:['src/sound.js'],bundle:true,format:'iife',globalName:'sounds',write:false})).outputFiles[0].text
const browser=await chromium.launch()
let data
try{
 const page=await browser.newPage()
 await page.addScriptTag({content:js})
 data=await page.evaluate(async()=>{
  const hz=44100,length=22
  const ctx=new OfflineAudioContext(2,hz*length,hz)
  const mix=sounds.buildMixer(ctx)
  const notes=[['bell',.2],['wheel',2.55],['gull',3.23],['port',5.6],['starboard',8.9],['release',12.1],['groan',13.4],['scrape',15.8],['splash',17.2],['jet',18.65]]
  const s={level:2,t:60,shaft:4.03,u:3.56,x:0,z:115,yaw:0,wheel:0,r:.005,events:[]}
  mix.setLevel(1)
  for(const [name,t] of notes)mix.cue(name,s,t)
  const wave=await ctx.startRendering()
  const l=wave.getChannelData(0),r=wave.getChannelData(1)
  const stats=[]
  for(let j=0;j<notes.length;j++){
   const [name,t]=notes[j],end=notes[j+1]?.[1]||length
   let energyL=0,energyR=0,peak=0,size=0
   for(let i=Math.round(t*hz);i<Math.round(end*hz);i++){
    energyL+=l[i]*l[i];energyR+=r[i]*r[i]
    peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));size++
   }
   stats.push({name,L:Math.sqrt(energyL/size),R:Math.sqrt(energyR/size),peak})
  }
  const pcm=new Int16Array(l.length*2)
  for(let i=0;i<l.length;i++){pcm[i*2]=Math.round(l[i]*32767);pcm[i*2+1]=Math.round(r[i]*32767)}
  const bytes=new Uint8Array(pcm.buffer)
  let base=''
  for(let i=0;i<bytes.length;i+=24576)base+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
  return {base,stats,hz}
 })
}finally{await browser.close()}
const wav=Buffer.from(data.base,'base64')
const header=Buffer.alloc(44)
header.write('RIFF',0);header.writeUInt32LE(wav.length+36,4);header.write('WAVEfmt ',8)
header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(2,22)
header.writeUInt32LE(data.hz,24);header.writeUInt32LE(data.hz*4,28);header.writeUInt16LE(4,32);header.writeUInt16LE(16,34)
header.write('data',36);header.writeUInt32LE(wav.length,40)
mkdirSync('work',{recursive:true})
writeFileSync('work/cues.wav',Buffer.concat([header,wav]))
const db=n=>(20*Math.log10(n)).toFixed(1)
for(const {name,L,R,peak} of data.stats)console.log(name,'L/R',db(L),db(R),'peak',db(peak),'dBFS')
for(const {name,L,R,peak} of data.stats){
 assert.ok(Number.isFinite(peak)&&peak>.002&&peak<.96,name+' peaked at '+peak)
 if(name==='port')assert.ok(L>1.48*R)
 if(name==='starboard')assert.ok(R>1.48*L)
}
