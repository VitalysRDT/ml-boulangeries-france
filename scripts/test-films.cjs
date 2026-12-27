const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
fs.mkdirSync('../etudes/qa',{recursive:true});
const site=process.argv[2]||require('url').pathToFileURL(path.resolve('dist/index.html')).href;
const pending=require('../film/chronologie.json');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-networking','--mute-audio','--no-default-browser-check','--no-first-run','--disable-sync','--use-angle=metal']});
 try{
 for (const [width,height] of [[1440,940],[390,844]]){
   const p=await b.newPage({viewport:{width,height},locale:'fr-FR'});
   let errs=[];p.on('pageerror',e=>errs.push(e.message));
   for(const f of pending){
     await p.goto(site+'#films/'+f.id,{waitUntil:'domcontentloaded'});
     await p.locator('.screen video').waitFor();
     await p.waitForFunction(([s,t])=>document.querySelector('.screen video')?.src.includes('/'+s+'.mp4')&&Math.abs(document.querySelector('video').duration-t)<.25,[f.id,f.duree],{timeout:25000});
     await p.evaluate(()=>document.fonts.ready);
     let check=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('video').textTracks[0].cues.length,document.querySelectorAll('.seqlist button').length]);
     assert(check[0]<=width+1);assert(check[1]>=f.cues.length);assert.equal(check[2],f.cues.length);
     if(f.id==='commune')await p.screenshot({path:'../etudes/qa/film-'+width+'.png'});
     await p.locator('#captions').click();await p.locator('#speed').selectOption('1.25');
     await p.locator('.seqlist button').nth(2).click();
     await p.waitForFunction(t=>{let v=document.querySelector('video');return !v.paused&&v.currentTime>t&&v.playbackRate==1.25&&v.textTracks[0].mode==='showing'},f.cues[2].debut,{timeout:16000});
     await p.locator('video').evaluate(v=>v.pause());
     console.log(width,f.id,check);
   }
   assert.deepEqual(errs,[]);await p.close();
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
