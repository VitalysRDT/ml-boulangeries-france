const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const cache=path.resolve(process.env.ORAL_CACHE||'../cache')
const url=(process.argv[2]||pathToFileURL(cache+'/web/index.html').href)+'?sync=1&v=defense'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio','--disable-background-timer-throttling','--use-angle=metal']})
 try{
 const erreurs=[]
 for(const w of [1440,390]){
 const p=await b.newPage({viewport:{width:w,height:w>500?915:844},isMobile:w<500,offline:url.startsWith('file:')})
 p.setDefaultTimeout(40000);p.on('pageerror',e=>erreurs.push(e.message))
 await p.goto(url,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>document.getElementById('film')?.readyState>=1)
 const cli=k=>p.locator('#'+k).click()
 const seek=async t=>{await p.evaluate(x=>{const a=document.getElementById('position');a.value=x;a.dispatchEvent(new Event('input'))},t);await p.waitForFunction(()=>!film.seeking&&film.readyState>=2)}
 const assertTexte=async()=>{
 const d=await p.evaluate(()=>{
 const a=document.querySelector('mark.actif'),g=document.getElementById('guideSync')
 const milieu=n=>n.getBoundingClientRect().top+n.getBoundingClientRect().height/2
 return [a?.innerText, a?Math.abs(milieu(a)-milieu(g)):1e5,document.documentElement.scrollWidth-innerWidth]
 })
 console.log(w,d);assert(d[1]<9);assert(d[2]<2)
 }
 await cli('lancer');await p.waitForFunction(()=>film.currentTime>1.25);await cli('lecture');await seek(19.53)
 await assertTexte();await p.screenshot({path:cache+'/qa/lecture-sync'+w+'.jpg',quality:92})
 await cli('plus');await cli('avanceTexte');await assertTexte()
 await p.locator('#vitesse').selectOption('1.25')
 await seek(301.15);await assertTexte()
 if(w>500){
 const [q]=await Promise.all([p.waitForEvent('popup'),cli('projectionContinue')])
 q.on('pageerror',e=>erreurs.push(e.message))
 await q.waitForFunction(()=>Math.abs(document.querySelector('video').currentTime-301.15)<.1&&document.querySelector('video').readyState>=2)
 await cli('lecture')
 await q.waitForFunction(()=>document.querySelector('video').currentTime>302)
 await cli('lecture')
 await q.waitForFunction(()=>document.querySelector('video').paused)
 await seek(752.32)
 await q.waitForFunction(()=>Math.abs(document.querySelector('video').currentTime-752.32)<.12&&document.querySelector('video').readyState>=2)
 await assertTexte()
 await cli('lecture');await q.waitForFunction(()=>document.querySelector('video').currentTime>753.5)
 await cli('lecture')
 assert(await q.evaluate(()=>document.querySelector('video').muted&&!document.querySelector('#paroles')))
 await p.click('[data-v=calme]')
 await p.waitForFunction(()=>film.duration>1068)
 await seek(1054.12);await assertTexte()
 await q.waitForFunction(()=>Math.abs(document.querySelector('video').currentTime-1054.12)<.12&&document.querySelector('video').readyState>=2)
 await cli('lecture');await q.waitForFunction(()=>document.querySelector('video').currentTime>1055.6)
 await cli('lecture')
 await q.close()
 }
 await p.click('[data-v=court]');await p.waitForFunction(()=>film.duration<301);await seek(18.6);await assertTexte()
 await cli('sync');await cli('t-plan');await p.close()
 }
 assert.deepEqual(erreurs,[]);console.log('OK synchronisation avec la vidéo et projection continue')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
