const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),b64=p=>fs.readFileSync(p).toString('base64')
const mods=fs.existsSync('node_modules/@fontsource-variable')?'node_modules/':'../node_modules/'
let man=mods+'@fontsource-variable/manrope/',lic=read(man+'LICENSE')+'\n'+read(mods+'three/LICENSE')
let fonts=read(man+'index.css').replace(/url\(\.\/(.*?)\)/g,(_,p)=>'url(data:font/woff2;base64,'+b64(man+p)+')')
const app=require('esbuild').buildSync({entryPoints:['src/motion.js'],bundle:true,write:false,minify:true,legalComments:'inline',define:{BIN:JSON.stringify(b64('src/sculpt.bin')),BLOOD:JSON.stringify(Array.from({length:4},(_,i)=>"data:image/png;base64,"+b64("src/static/blood"+i+".png"))),STILLS:JSON.stringify(Array.from({length:16},(_,i)=>b64('src/static/'+i+'.webp')))}}).outputFiles[0].text
let h=read('src/index.html').replace('/*STYLES*/',()=>fonts+read('src/site.css')).replace('/*CODE*/',()=>app.replace(/<\/script/gi,'<\\/script'))+'\n<!--\n'+lic+'\n-->'
fs.writeFileSync('docs/index.html',h)
