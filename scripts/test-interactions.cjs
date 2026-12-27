const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const site=process.argv[2]||require('url').pathToFileURL(path.resolve('dist/index.html')).href;
const {cours,questions,lexique,oral}=JSON.parse(fs.readFileSync('.contenu/cours.json','utf8'));
const donnees=JSON.parse(fs.readFileSync('.contenu/chiffres.json','utf8'));
const traces=JSON.parse(fs.readFileSync('.contenu/traces.json','utf8'));
const out='../etudes/qa/';
const expect=(v,msg)=>{if(!v)throw Error(msg)};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--disable-background-networking','--mute-audio','--no-default-browser-check','--no-first-run','--disable-sync','--use-angle=metal']});
 try{
 for (const width of [1440,390]){
   const p=await b.newPage({viewport:{width,height:900},locale:'fr-FR'});
   p.setDefaultTimeout(7500);
   let errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('JS error',e.message,e.stack?.slice(0,320))});
   await p.goto(site,{waitUntil:'domcontentloaded'});
   const go=async(r,selector)=>{await p.evaluate(k=>{location.hash=k},r);await p.locator(selector).first().waitFor({state:'attached'});};
   for(const c of cours){
    await go('cours/'+c.id,'.pageLecon[data-chap="'+c.id+'"]');
    for(const lab of c.labs){
      const el=p.locator('#lab-'+lab);
      const issues=await el.evaluate((div)=>{
       const errors=[];
       const check=state=>{
         const r=div.querySelector('.result');
         if(/undefined|NaN(?!\s|$)|Infinity|[Nn]ull(?: |$)/.test(r.innerText)&&!['lab-jointure','lab-attributs','lab-echelle'].includes(div.id))errors.push([state,r.innerText.slice(0,60)]);
         if(document.documentElement.scrollWidth>innerWidth+1)errors.push([state,'overflow']);
         let nan=r.querySelector('svg.trace');if(nan&&nan.outerHTML.includes('NaN'))errors.push([state,'NaN graphique']);
       };
       for(let f of [...div.querySelectorAll('select')]){
        for(let o of [...f.options]){f.value=o.value;f.dispatchEvent(new Event('input',{bubbles:true}));check(o.value)}
       }
       for(let f of [...div.querySelectorAll('input[type=range]')]){
        for(let n of [f.min,f.max,Math.floor((Number(f.min)+Number(f.max))/2)]){f.value=n;f.dispatchEvent(new Event('input',{bubbles:true}));check('slider '+n)}
       }
       for(let f of [...div.querySelectorAll('button[data-k],button[data-f]')]){
          if(f.isConnected){f.click();check(f.textContent.slice(0,24))}
       }
       div.querySelector('[data-f=reset]').click();
       return errors
      });
      if(issues.length)console.log(width,lab,JSON.stringify(issues.slice(0,3)));
      assert(!issues.length,lab);
      const content=()=>el.innerText();
      if(lab==='jointure'){await el.locator('[data-v="0"]').click();expect((await content()).includes('2 lignes'),'join interne');await el.locator('[data-v="2"]').click();expect((await content()).includes('Ambérieu'),'join gauche')}
      if(lab==='plis'){await el.locator('[data-k="ext"][data-v="4"]').click();expect((await content()).includes('Validation externe.'),'externe')}
      if(lab==='logit'){await el.locator('[data-f="suiv"]').click();expect((await content()).includes('prédite 1'),'logit seuil');await el.locator('[data-f="juste"]').click();expect((await content()).includes('prédite 0'),'logit seuil bas')}
      if(lab==='grille'){await el.locator('[data-f="best"]').click();expect((await content()).includes('1 / 16'),'classement grille')}
      if(lab==='matrice'){await el.locator('[data-v="2"]').click();expect((await content()).includes('0,8352'),'F1 matrice')}
      if(lab==='seuil'){
        const stat=await el.evaluate(div=>{let s=div.querySelector('input'),m=div.querySelector('select');let res={};for(let opt of m.options){m.value=opt.value;m.dispatchEvent(new Event('input',{bubbles:true}));let row=[];for(let i=0;i<101;i++){s.value=i;s.dispatchEvent(new Event('input',{bubbles:true}));row.push([...div.querySelectorAll('.matrice strong')].map(e=>Number(e.textContent.replace(/\s+/g,''))))}res[opt.value]=row}return res});
        for(let [k,v] of Object.entries(stat))assert.deepEqual(v,donnees.seuils[k].seuils)
      }
      if(lab==='stack'){await el.locator('[data-v="2"]').click();let scores=await el.locator('.readout strong').allTextContents();assert.equal(scores[0],scores[1])}
      if(lab==='foret'){await el.locator('[data-f=tous]').click();let s=await el.locator('.readout strong').allTextContents();assert.equal(s[1],s[2])}
      if(lab==='kmeans'){for(let i=0;i<6;i++)await el.locator('[data-f=after]').click();expect((await content()).includes('stables'),'centres');await el.locator('[data-rotate]').click();await el.locator('[data-rotate]').click()}
      if(lab==='acp'){await el.locator('[data-f=flat]').click();await el.locator('canvas').press('ArrowRight');await el.locator('[data-f=back]').click()}
    }
    const maths=await p.locator('.katex').count();
    assert.equal(maths,c.items.filter(v=>v[0]==='eq').length);
    if(c.id==='01'){await p.locator('#mesNotes').fill("Une ligne = une commune");await p.locator('#valider').click()}
   }
   console.log(width,'ateliers validés et 909 matrices vérifiées');
   await go('lexique','#lexItems');assert.equal(await p.locator('.terme').count(),lexique.length);
   await p.locator('#filtreTermes').fill('regression logistique');expect(await p.locator('.terme').count()>=1,'recherche accents');
   await go('exercices/tout','.task');
   const quiz=await p.evaluate(qs=>{
      let erreurs=[];
      for(let q of qs){
        let t=document.querySelector('.task h2').textContent;
        const vrai=q.q.replaceAll(String.fromCharCode(96),'');
        if(t!==vrai)erreurs.push('q '+q.id+' '+t);
        if(q.choix)document.querySelector('[data-choix="'+q.reponse+'"]').click();
        else{document.querySelector('#entreeNombre').value=String(q.reponse).replace('.',',');document.querySelector('#formN').requestSubmit()}
        if(!document.querySelector('.corr.ok'))erreurs.push('corr '+q.id);
        document.getElementById('suite').click()
      }
      return {erreurs,fin:document.querySelector('.task').innerText}
    },questions);
    assert.deepEqual(quiz.erreurs,[]);expect(quiz.fin.includes('72 bonnes réponses sur 72'),'bilan');
    await p.locator('#encore').click();await p.locator('[data-choix="'+((questions[0].reponse+1)%3)+'"]').click();
    assert.equal(await p.locator('.corr.ko').count(),1);
    await p.locator('#themeEx').selectOption('erreurs');expect((await p.locator('.taskHead b').innerText()).includes('1 / 1'),'erreur isolée');
    console.log(width,'72 corrigés, bilan et reprise des erreurs validés');
    await go('oral','#oZone .task');await p.locator('#marche').click();await p.waitForTimeout(1250);await p.locator('#marche').click();
    expect((await p.locator('#valOral').innerText())!=='1:00','chronomètre');
    for(let [k,n] of [['tout',32],['code',50],['scripts',3]]){
      await p.locator('#themeOral').selectOption(k);
      const t=await p.evaluate(n=>{const titres=new Set();for(let i=0;i<n;i++){titres.add(document.querySelector('#oZone h2').textContent);document.querySelector('#plus').click()}return titres.size},n);
      assert.equal(t,n)
    }
    await p.locator('#markOral').click();await p.locator('#themeOral').selectOption('marque');expect((await p.locator('.taskHead b').innerText()).includes('1 / 1'),'marquage oral');
    await p.reload();await go('cours/01','#mesNotes');await p.waitForFunction(()=>document.querySelector('#mesNotes')?.value==='Une ligne = une commune');
    await p.locator('#mesReglages').click();let telech=p.waitForEvent('download');await p.locator('#sauver').click();let tele=await telech;
    let etat=JSON.parse(fs.readFileSync(await tele.path(),'utf8'));assert.equal(etat.lu['01'],true);assert.equal(etat.notes.lecon01,"Une ligne = une commune");assert.equal(Object.keys(etat.quiz).length,72);
    console.log(width,'oral, notes et sauvegarde validés',errs);
    assert.deepEqual(errs,[]);await p.close();
 }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exit(1)})
