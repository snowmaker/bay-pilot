import {build} from 'esbuild'
import {readFileSync,writeFileSync,renameSync,mkdirSync,copyFileSync,statSync,readdirSync,existsSync} from 'node:fs'
import path from 'node:path'
import {cargoList} from './src/manifest.js'
const read=p=>readFileSync(p,'utf8')
const dir=process.env.BAY_OUT||'web'
const output=await build({
 entryPoints:['src/main.js'],bundle:true,write:false,minify:true,target:'es2022',format:'iife',
 legalComments:'none',charset:'utf8',define:{'import.meta.url':'document.baseURI'}
})
const js=output.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')
// The small watch and its cargo arrive first. Neither entry executes or
// allocates a graphics context on a device running the other one.
const mobile=await build({
 entryPoints:['src/phone/main.js'],bundle:true,write:false,minify:true,target:'es2022',format:'iife',
 legalComments:'none',charset:'utf8',loader:{'.gz':'binary','.webp':'dataurl','.css':'text'}
})
const phone=mobile.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')
const html=read('src/page.html').replace('/*CSS*/',()=>read('src/style.css')).replace('/*BUNDLE*/',()=>js)
 .replace('/*PHONE*/',()=>phone)
 .replace('<!--THREE-->',()=>'<!--\n'+read('node_modules/three/LICENSE')+'\n'+read('src/NOTICE.txt')+'\n-->')
// The release zip stores one copy of the compressed, baked models in web.
// A full art checkout uses the staging directory written by the generators.
const art=process.env.BAY_ASSETS||(existsSync('build/assets')?'build/assets':'web/assets')
const inventory=new Map()
for(const [,files] of cargoList)for(const file of files){
 if(inventory.has(file)||!/^[-\w]+\.\w+$/.test(file))throw Error('Duplicate or invalid asset '+file)
 inventory.set(file,path.join(art,file))
}
for(const suffix of ['js','wasm']){
 const file='basis_transcoder.'+suffix
 inventory.set('basis/'+file,'node_modules/three/examples/jsm/libs/basis/'+file)
}
let size=Buffer.byteLength(html)
for(const source of inventory.values())size+=statSync(source).size
if(size>150e6)throw Error('150 MB release budget exceeded')
mkdirSync(dir+'/assets/basis',{recursive:true})
mkdirSync('work',{recursive:true})
// Replace individual resources atomically. A removed resource is moved to
// the work area so a stale asset cannot silently ship in a newer version.
for(const rel of readdirSync(dir+'/assets',{recursive:true})){
 const file=dir+'/assets/'+rel
 if(statSync(file).isDirectory()||inventory.has(rel))continue
 const dst='work/retired/'+Date.now()+'-'+path.basename(file)
 mkdirSync('work/retired',{recursive:true})
 renameSync(file,dst)
}
for(const [file,source] of inventory){
 const dest=dir+'/assets/'+file
 // An older release may have a different texture of exactly the same size.
 // Timestamps alone cannot verify a restore.
 if(existsSync(dest)&&statSync(dest).size===statSync(source).size&&readFileSync(dest).equals(readFileSync(source)))continue
 const tmp='work/'+process.pid+'-asset.tmp'
 copyFileSync(source,tmp);renameSync(tmp,dest)
}
writeFileSync('work/'+process.pid+'-index.next',html)
renameSync('work/'+process.pid+'-index.next',dir+'/index.html')
console.log(dir+' • '+inventory.size+' local resources • '+(size/1e6).toFixed(3)+' MB')
