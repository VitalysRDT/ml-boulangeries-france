const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const site=process.argv[2]||require('url').pathToFileURL(path.resolve('dist/index.html')).href;
const {cours,questions}=JSON.parse(fs.readFileSync('.contenu/cours.json','utf8'));
const log=console.log;const folder='../etudes/qa/';
fs.mkdirSync(folder,{recursive:true});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-networking','--mute-audio','--no-default-browser-check','--no-first-run','--disable-sync','--use-angle=metal']});
 try{
 for (const width of (process.env.WS||'1440,390,1040,768,320').split(',').map(Number)){
   const h=width>900?960:840;
   const p=await b.newPage({viewport:{width,height:h},locale:'fr-FR'});
   p.setDefaultTimeout(7500);
   let errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('JS error',e.message,e.stack?.slice(0,420))});p.on('console',m=>{if(m.type()==='error')log(m.text().slice(0,300))});
   await p.goto(site,{waitUntil:'domcontentloaded'});
   await p.locator('.introHero').waitFor();
   await p.evaluate(()=>document.fonts.ready);
   async function diag(label){
     const x=await p.evaluate(()=>{
       return [document.documentElement.scrollWidth,
       [...document.querySelectorAll('h1,h2,h3,p,.lab .readout,.bar,.task,.lab .calc,.controls, .lineLesson, .choix, header, .headP, .explication, aside .scorecard, .article .result')].filter(e=>e.clientWidth&&e.scrollWidth-e.clientWidth>3).map(e=>[e.className,e.textContent.slice(0,42),e.scrollWidth-e.clientWidth])]
     });
     if(x[0]>width+1||x[1].length)log('OVERFLOW',width,label,x);
     if(x[0]>width+1)errs.push('débordement '+label)
   }
   await p.waitForFunction(()=>document.querySelector('.modele3d')?.classList.contains('interactif')||document.querySelector('.modele3d canvas')?.hidden);
   log('maquette',width,await p.locator('.modele3d').getAttribute('class'));
   await diag('accueil');await p.screenshot({path:folder+'accueil-'+width+'.png'});
   await p.locator('[data-plan=jour]').click();assert.equal(await p.locator('.groupe').count(),7);
   await p.locator('[data-plan=chap]').click();assert.equal(await p.locator('.lineLesson').count(),18);
   let total=0;
   for(let c of cours){
    await p.evaluate(k=>{location.hash='cours/'+k},c.id);
    await p.locator('.pageLecon[data-chap="'+c.id+'"]').waitFor();
    await p.waitForTimeout(70);
    const all=await p.evaluate(()=>[document.querySelectorAll('.lab').length,document.querySelectorAll('.lab h3').length,document.querySelectorAll('.katex').length]);
    if(all[0]!==all[1]){log('manquant',c.id,all);errs.push('non monté '+c.id)}
    total+=all[1];
    await diag(c.id);
    if([1440,390].includes(width)){
     if(['01','06','10'].includes(c.id))await p.screenshot({path:folder+'lecon-'+c.id+'-'+width+'.png'});
     for(const id of c.labs){
       const box=p.locator('#lab-'+id);
       if(await box.count())await box.screenshot({path:folder+'lab-'+id+'-'+width+'.png',timeout:8500});
     }
    }
   }
   log('sections',width,total);
   for(const r of ['exercices','oral','lexique']){
    await p.evaluate(k=>location.hash=k,r);
    await p.locator('.pageP').waitFor();await p.waitForTimeout(60);await diag(r);
    if([1440,390].includes(width))await p.screenshot({path:folder+r+'-'+width+'.png'});
   }
   await p.locator('#trouver').click();await p.locator('#cherche').fill('A21:8');await p.locator('#suggestions a').first().click();await p.locator('.pair.sel#ln8').waitFor();
   await diag('lecteur');await p.locator('.readTools .btn').first().click();await p.locator('.pageLecon[data-chap="13"]').waitFor();
   await p.locator('#mesReglages').click();await p.locator('#sauver').waitFor();await p.keyboard.press('Escape');
   log('erreurs',width,errs);if(errs.length)process.exitCode=2;await p.close();
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
