// Chrome lancé sans profil personnel, accès limité aux ressources de la scène.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events')
const {chromium}=require('playwright')
const dir=path.resolve(process.env.ORAL_CACHE||'../cache')
const M=JSON.parse(fs.readFileSync(path.join(dir,'montage.json')))
let args=process.argv.slice(2),mode=args.shift()||'photos',width=Number(args.shift()||1280),height=width*9/16
const q=mode==='film'?.972:.955
const pth=path.join(dir,mode+'-'+width)
fs.mkdirSync(pth,{recursive:true})
const font=(n,k,it=false)=>{
 let f='node_modules/@fontsource-variable/'+n+'/files/'+n+'-latin-wght-'+(it?'italic':'normal')+'.woff2'
 return '@font-face{font-family:'+k+';font-weight:100 900;font-style:'+(it?'italic':'normal')+';src:url(data:font/woff2;base64,'+fs.readFileSync(f).toString('base64')+')}'
}
const print=(...s)=>console.log(new Date().toISOString().slice(11,19),...s)
async function main(){
 const file='soutenance/images.js'
 const src=fs.readFileSync(file,'utf8')+fs.readFileSync('soutenance/moteur.part','utf8')
 let js=(await require('esbuild').build({bundle:true,stdin:{contents:src,resolveDir:path.dirname(path.resolve(file))},format:'iife',write:false})).outputFiles[0].text
 let browser=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-networking','--disable-sync','--no-first-run','--no-default-browser-check','--ignore-gpu-blocklist','--disable-gpu-vsync','--enable-unsafe-swiftshader','--use-angle='+(process.env.GPU||'metal')]})
 try{
  const page=await browser.newPage({viewport:{width:1440,height:810},deviceScaleFactor:1,offline:true})
  page.on('pageerror',e=>print('JS',e.message))
  page.on('console',m=>{if(!m.text().includes('stall'))print(m.text().slice(0,256))})
  await page.setContent('<style>'+font('manrope','Manrope')+font('source-serif-4','Serif')+font('source-serif-4','Serif',true)+font('jetbrains-mono','Jet')+'</style>')
  await page.addScriptTag({content:js})
  await page.evaluate(init=>window.studio(init),{width,height,montage:M,data:JSON.parse(fs.readFileSync(path.join(dir,'graphiques.json'))),controle:mode!=='film'})
  let prises=M.prises.filter(a=>!args.length||args.includes(a.nom)||args.includes('@'+a.scene)||args.some(t=>t.startsWith(a.nom+':')))
  for(const nom of ['couverture','affiche'])if(args.includes(nom))prises.push({nom,frames:30})
  if(!prises.length)throw Error('Aucune prise sélectionnée')
  const vue=(k,i,format='jpeg')=>page.evaluate(([k,i,q,f])=>window.tourner(k,i,q,f),[k,i,q,format]).then(v=>v&&Buffer.from(v,'base64'))
  const start=Date.now()
  let total=0
  for(let a of prises){
   let nom=a.nom
   if(mode==='photos'||mode==='diapos'||mode==='test'){
    let moments=args.find(s=>s.startsWith(nom+':'))?.split(':').slice(1).map(Number) || (mode==='test'?[.06,.22,.38,.57,.77,.94]:[.875])
    for(let f of moments){
     let i=Math.round((a.frames-1)*f),ext=mode==='diapos'?'png':'jpg'
     const file=path.join(pth,nom+'-'+Math.round(f*1000)+'.'+ext)
     const pic=await vue(nom,i,ext==='png'?'png':'jpeg')
     fs.writeFileSync(file,pic)
     total++
    }
    continue
   }
   let dst=path.join(pth,nom+'.mp4')
   if(fs.existsSync(dst)&&mode==='film'){print('existant',nom);continue}
   const tmp=path.join(pth,nom+'-part.mp4')
   let enc=spawn('ffmpeg',['-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate',String(M.fps),'-vcodec','mjpeg','-i','pipe:0','-an','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','veryfast','-crf','16','-threads','5','-g',String(2*M.fps),'-movflags','+faststart',tmp],{stdio:['pipe','ignore','inherit']})
   let fin=once(enc,'exit');enc.stdin.on('error',e=>print('encodeur',e.message))
   const n=mode==='mesure'?Math.min(60,a.frames):a.frames,debut=Date.now()
   for(let i=0;i<n;i++){
    let pic=await vue(nom,i)
    if(!enc.stdin.write(pic))await once(enc.stdin,'drain')
    total++
    if(i===30||i>0&&i%350===0)print(nom,i,n,((i+1)*1000/(Date.now()-debut)).toFixed(1)+' i/s')
   }
   enc.stdin.end();let [status]=await fin;if(status)throw Error('Encodage échoué '+nom)
   fs.renameSync(tmp,dst);print('plan',nom,n,'images',fs.statSync(dst).size,'octets',Math.round((Date.now()-debut)/1000)+' s')
  }
  print('fin',total,'images',Math.round((Date.now()-start)/1000)+' s')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
