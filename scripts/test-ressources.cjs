const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
fs.mkdirSync('../etudes/qa',{recursive:true});
const site=process.argv[2]||require('url').pathToFileURL(path.resolve('dist/index.html')).href;
const out='../etudes/qa/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-networking','--mute-audio','--no-default-browser-check','--no-first-run','--disable-sync','--use-angle=metal']});
 try{
 for (const w of [1440,1120,900,390,320]){
   const p=await b.newPage({viewport:{width:w,height:w>1200?960:840},locale:'fr-FR'});
   p.setDefaultTimeout(7500);
   let errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('JS error',e.message)});
   if(site.startsWith('file:'))await p.route('https://**',r=>{errs.push('requête hors ligne '+r.request().url());r.abort()});
   const diag=async k=>{let v=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...[...document.querySelectorAll('p,h1,h2,.readerBar,.reader,header,nav.wrap,.linksFin')].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>3).map(e=>'overflow '+e.className+':'+e.textContent.slice(0,20))]);if(v[0]<v[1]||v.length>2){console.log(k,v);errs.push(k)}};
   await p.goto(site,{waitUntil:'domcontentloaded'});
   await p.locator('.introHero').waitFor();
   await p.evaluate(()=>document.fonts.ready);await diag('accueil');
   await p.locator('.ressLink').click();await p.locator('.ressourcesList').waitFor();
   await diag('fiches');await p.screenshot({path:out+'ressources-'+w+'.png'});
   assert.equal(await p.locator('a[download]').count(),3);
   await p.locator('.topNav [data-route=code]').click();await p.locator('.memoToggle').waitFor();
   await p.locator('.memoToggle').click();
   await p.locator('#devoiler').click();assert((await p.locator('.explication').innerText()).includes('pathlib'));
   await p.locator('#acquis').click();await p.locator('#devoiler').waitFor();await diag('masquer');
   await p.locator('.pin').click();await p.locator('#notesCode').fill('Lecture de la ligne deux');
   const a=p.locator('#mesReglages');await a.click();
   let tele=p.waitForEvent('download');await p.locator('#sauver').click();let f=await (await tele).path();
   p.once('dialog',d=>d.accept());await p.locator('#effacerEtat').click();await p.waitForTimeout(120);
   assert.equal(await p.locator('#notesCode').inputValue(),'');
   await a.click();p.once('dialog',d=>d.accept());
   await p.locator('#fichierEtat').setInputFiles(f);
   await p.waitForFunction(()=>document.querySelector('#notesCode')?.value==='Lecture de la ligne deux');
   assert.equal(await p.locator('.pin').getAttribute('aria-pressed'),'true');
   await p.locator('.topNav [data-route=exercices]').click();await p.locator('.task').waitFor();await diag('exercices');
   await p.locator('.topNav [data-route=oral]').click();await p.locator('.oralTask').waitFor();await diag('oral');
   await p.locator('.topNav [data-route=lexique]').click();await p.locator('.terme').first().waitFor();await diag('lexique');
   await p.locator('#trouver').click();await p.locator('#cherche').fill('mémento');await p.locator('#suggestions a').first().click();await p.locator('.ressourcesList').waitFor();
   if(w===390||w===1440){
     await p.goto(site+'#cours/11/lab-plis');await p.locator('#lab-plis').waitFor();
     await p.waitForTimeout(200);
     const y=await p.locator('#lab-plis').evaluate(e=>e.getBoundingClientRect().top);
     console.log('ancre du simulateur',w,y);
     await p.locator('#lab-plis [data-f=suivant]').click();
     await p.locator('.goCode a').first().click();await p.locator('.codeLayout').waitFor();
     await p.goBack();await p.locator('.pageLecon').waitFor()
   }
   console.log(w,errs);assert.deepEqual(errs,[]);await p.close();
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
