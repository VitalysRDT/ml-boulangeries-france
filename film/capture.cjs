// Rendu hors écran avec Chrome, puis encodage local H.264. Aucune session personnelle.
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const target=path.resolve(process.env.VDIR||'../etudes/video');fs.mkdirSync(target,{recursive:true});
const clips=require('./chronologie.json');
const names=process.argv.slice(2),sample=names.includes('--apercu');
const fps=+(process.env.FPS||24), ratio=+(process.env.RATIO||1);
const WIDTH=Math.round(1440*ratio/2)*2,HEIGHT=Math.round(WIDTH*9/32)*2;
const print=(...s)=>console.log(new Date().toISOString().slice(11,19),...s);
function font(name,k){
 const path='node_modules/@fontsource-variable/'+name+'/files/'+name+'-latin-wght-normal.woff2';
 return '@font-face{font-family:"'+k+'";font-weight:100 900;src:url(data:font/woff2;base64,'+fs.readFileSync(path).toString('base64')+')}'
}
(async()=>{
  let js=(await require('esbuild').build({bundle:true,entryPoints:['film/tournage.js'],write:false,format:'iife',minify:false})).outputFiles[0].text;
  let b=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,
    args:['--disable-background-networking','--enable-unsafe-swiftshader','--disable-sync','--no-default-browser-check','--no-first-run','--disable-gpu-vsync','--ignore-gpu-blocklist','--use-angle='+(process.env.GPU||'metal')]});
  try {
  const page=await b.newPage({viewport:{width:WIDTH,height:HEIGHT},deviceScaleFactor:1});
  page.on('pageerror',e=>print('JS',e.message));
  page.on('console',m=>{if(m.type()!=='warning'||!m.text().includes('stall'))print(m.text().slice(0,200))});
  await page.setContent('<style>'+font('manrope','Manrope')+font('source-serif-4','Serif')+font('jetbrains-mono','Jet')+'</style>');
  await page.addScriptTag({content:js});
  await page.evaluate(async setup=>await window.studio(setup),{width:WIDTH,height:HEIGHT});
  const save=(str,nm)=>fs.writeFileSync(path.join(target,nm),Buffer.from(str,'base64'));
  if(names.includes('photo')){
    const photos=await page.evaluate(()=>window.photos());
    for(const [key,val] of Object.entries(photos))save(val,key+'.png')
  }
  for(const [idx,info] of clips.entries()){
    if(!names.includes('tout')&&!names.includes(info.id))continue;
    let id=info.id;print(id,info.duree);
    await page.evaluate(n=>window.charger(n),idx);
    if(sample){
      for(const [no,c] of info.cues.entries()){
        const pic=await page.evaluate(t=>window.rendre(t,true),(c.debut*.39+c.fin*.61));
        save(pic,id+'-'+no+'.jpg');
      }
      continue
    }
    const mp=path.join(target,id+'.mp4'),tmp=path.join(target,id+'-en-cours.mp4'),audio=path.join(target,id+'.wav');
    const F=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',audio,'-map','0:v:0','-map','1:a:0','-vcodec','libx264','-preset','veryfast','-threads','3','-pix_fmt','yuv420p','-crf','18','-maxrate','3700k','-bufsize','8400k','-g',String(fps*2),'-movflags','+faststart','-c:a','aac','-b:a','112k','-ar','44100','-af','loudnorm=I=-16:LRA=8:TP=-1.5',tmp],{stdio:['pipe','ignore','inherit']});
    const result=once(F,'exit');F.stdin.on('error',e=>print(e.message));
    const N=Math.ceil(info.duree*fps),start=Date.now();
    for(let i=0;i<N;i++){
       let s=await page.evaluate(t=>window.rendre(t,false),i/fps);
       if(i===Math.round((info.cues[0].fin*.7)*fps))save(s,id+'.jpg');
       if(!F.stdin.write(Buffer.from(s,'base64')))await once(F.stdin,'drain');
       if(i===35 || (i>0&&i%300===0))print(id,i,N,((i+1)*1000/(Date.now()-start)).toFixed(2)+' fps');
    }
    F.stdin.end();let [code]=await result;
    if(code!==0)throw Error('ffmpeg '+code);
    fs.renameSync(tmp,mp);print('export',mp,fs.statSync(mp).size);
  }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
