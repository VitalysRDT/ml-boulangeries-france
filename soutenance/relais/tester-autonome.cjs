const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 let b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio']})
 try{
 const p=await b.newPage({viewport:{width:360,height:780},hasTouch:true,isMobile:true,offline:true})
 const click=s=>p.locator('#'+s).tap()
 await p.goto('file://'+require('path').resolve(process.env.ORAL_CACHE||'../cache','web')+'/prompteur.html?v=defense')
 await p.waitForFunction(()=>document.querySelectorAll('.mot').length>1000)
 await click('opts');await click('menu')
 for(let [v,n] of [['court',27],['oral',43],['integral',58],['calme',65],['quatorze',65],['defense',65]]){
 await p.selectOption('#version',v);assert.equal(await p.locator('#chapitres button').count(),n)
 }
 await p.locator('#chapitres button').nth(1).tap()
 await click('opts')
 await p.selectOption('#niveau','trous');assert(await p.locator('.masque').count()>100)
 await p.selectOption('#niveau','memoire');assert.equal(await p.locator('.masque').count(),await p.locator('.mot').count())
 await p.selectOption('#niveau','initiales');assert((await p.locator('.mot').first().innerText()).includes('…'))
 await p.selectOption('#niveau','plein');await p.selectOption('#vitesse','1.3')
 await click('stop');await click('action')
 await p.waitForFunction(()=>document.getElementById('action').innerText==='Suite',null,{timeout:13000})
 console.log('Arrêt',await p.evaluate(()=>window.lectureML.temps()))
 await click('action');await p.waitForFunction(()=>window.lectureML.temps()>25)
 await click('action');await click('opts');await click('boucle');await click('action')
 await p.waitForFunction(()=>window.lectureML.temps()>31)
 await p.waitForFunction(()=>window.lectureML.temps()<26,null,{timeout:5000})
 console.log('Six durées et quatre modes de mémoire, pause, reprise, boucle OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
