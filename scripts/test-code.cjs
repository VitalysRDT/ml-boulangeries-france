const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
fs.mkdirSync('../etudes/qa',{recursive:true});
const site=process.argv[2]||require('url').pathToFileURL(path.resolve('dist/index.html')).href;
const corpus=JSON.parse(fs.readFileSync('.contenu/code.json','utf-8'));
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-networking','--mute-audio','--no-default-browser-check','--no-first-run','--disable-sync','--use-angle=metal']});
 try{
 for (const [width,height] of [[1440,940],[390,844],[820,1050],[320,760]]){
   const p=await b.newPage({viewport:{width,height},locale:'fr-FR'});
   p.setDefaultTimeout(7500);
   let errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
   await p.goto(site+'#code/A21/8',{waitUntil:'domcontentloaded'});
   await p.locator('.explication').waitFor();
   await p.evaluate(()=>document.fonts.ready);
   await p.screenshot({path:'../etudes/qa/code-'+width+'.png'});
   assert((await p.locator('.explication').innerText()).includes('clone'));
   await p.locator('.pin').click();await p.locator('#acquis').click();
   assert.equal(await p.locator('.pair.sel').getAttribute('id'),'ln9');
   await p.locator('#avant').click();assert.equal(await p.locator('.pair.sel').getAttribute('id'),'ln8');
   await p.locator('button[data-mode="tous"]').click();
   await p.locator('button[data-mode="un"]').click();
   if(width<991)await p.locator('.openCells').click();
   await p.locator('.find input').fill('B11:9');
   await p.locator('.hit').first().click();await p.locator('.codeLayout[data-cell="B11"]').waitFor();
   assert.equal(await p.locator('.pair.sel').getAttribute('id'),'ln9');
   let total=0;
   for(const [k,c] of Object.entries(corpus)){
     if(width===820||width===320){if(!['X','V','A06','B04','A22','A33'].includes(k))continue;}
     await p.evaluate(k=>{location.hash='code/'+k+'/1'},k);
     await p.locator('.codeLayout[data-cell="'+k+'"]').waitFor();
     const obj=await p.evaluate(()=>{
       let lines=[...document.querySelectorAll('.cLine code')].map(e=>e.textContent);
       document.querySelector('#resultBlock')?.setAttribute('open','');
       return {lines, w:document.documentElement.scrollWidth,wide:[...document.querySelectorAll('code,.readerBar,.bottomSteps')].filter(e=>e.scrollWidth>e.clientWidth+3).length}
     });
     assert.deepEqual(obj.lines,c.lines);assert(obj.w<=width+1,k+' overflow '+obj.w);total+=c.lines.length;
     if(obj.wide)console.log('wide',k,obj.wide)
   }
   console.log(width,total,errs);assert.deepEqual(errs,[]);await p.close();
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
