import assert from 'node:assert/strict'
// Sample the actual compositor image. Game state and triangle counts can
// both be correct with an invalid shader and a flat field under the hull.
export async function verifyWater(page,png){
 const picture=png||await page.screenshot({type:'png'})
 const patches=await page.evaluate(async data=>{
  const image=new Image()
  image.src='data:image/png;base64,'+data
  await image.decode()
  const w=image.width,h=image.height,canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.drawImage(image,0,0)
  function sample(x,y,dx,dy){
   const p=g.getImageData(w*x,h*y,w*dx,h*dy).data
   let r=0,b=0,m=0,v=0
   for(let i=0;i<p.length;i+=4){
    r+=p[i];b+=p[i+2];m+=p[i+1];v+=p[i+1]**2
   }
   const n=p.length/4
   return {blue:Math.round((b-r)/n),contrast:Math.round(Math.sqrt(v/n-(m/n)**2))}
  }
  // Median excess green over the side of the swell, far enough to port
  // of the ship that the white wake and the instruments stay clear.
  // Test a moving strip so a buoy or a few glints cannot trip the guard.
  function longRidge(){
   const width=Math.floor(.229*w),height=Math.floor(.33*h)
   const image=g.getImageData(Math.floor(w*.092),Math.floor(h*.404),width,height)
   const line=new Float32Array(width),k=Math.max(1,Math.round(.006*h))
   const samples=[]
   let peak=0
   for(let y=0;y<height;y++){
    for(let x=0;x<width;x++){
     const i=4*(x+y*width),p=image.data
     line[x]=p[i+1]-.5*(p[i]+p[i+2])
    }
    line.sort()
    samples.push((line[width>>1]+line[(width-1)>>1])*.5)
    if(samples.length>k)samples.shift()
    if(samples.length===k)peak=Math.max(peak,samples.reduce((a,b)=>a+b,0)/k)
   }
   return +peak.toFixed(2)
  }
  return [sample(.1,.57,.2,.22),sample(.75,.49,.17,.25),longRidge()]
 },picture.toString('base64'))
 const [port,starboard,ridge]=patches
 assert.ok(port.blue>15&&port.contrast>5&&starboard.contrast>10,
  'Missing water, wave texture or sunlight in the Gate chase view '+JSON.stringify(patches))
 assert.ok(ridge<8.2,'Continuous green ridge across the ocean, peak '+ridge)
 console.log('Sea colour, contrast and ridge',JSON.stringify(patches))
}
