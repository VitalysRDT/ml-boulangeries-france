const fs=require('fs'),path=require('path'),assert=require('assert/strict')
const {chromium}=require('playwright'),{pathToFileURL}=require('url')
const dir=path.resolve(process.env.ORAL_CACHE||'../cache','web')
const m=JSON.parse(fs.readFileSync(path.join(dir,'deroule.js'),'utf8').split(/^window.RECIT=/)[1])
let theme='',data=[]
for(const line of fs.readFileSync(path.join(__dirname,'questions.txt'),'utf8').trim().split('\n')){
 if(line.startsWith('# ')){theme=line.slice(2);continue}
 const [nom,q,r,e,a]=line.trim().split('|')
 assert(theme&&q&&r&&e&&a)
 const t=m.versions.quatorze.prises.find(p=>p.nom==='q14_'+nom).debut
 data.push({n:data.length+1,theme,q,r,e,a,t,min:Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')})
}
assert.equal(data.length,60);assert.equal(new Set(data.map(q=>q.q)).size,60)
const dest=path.join(dir,'questions.html')
fs.writeFileSync(dest,fs.readFileSync(path.join(__dirname,'entrainement.html'),'utf8').replace('__DONNEES__',JSON.stringify(data).replace(/ (?=[?%])/g,'\u202f')))
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
 const p=await b.newPage()
 p.on('pageerror',e=>console.error(e.message));await p.goto(pathToFileURL(dest).href);await p.evaluate(()=>document.fonts.ready)
 await p.click('#voir'); await p.screenshot({path:path.join(dir,'../qa/60.png')})
 await p.click('#ok');assert.match(await p.innerText('h2'),/Insee/);await p.click('#tour');await p.click('#revoir');assert.match(await p.innerText('h2'),/Insee/)
 await p.click('#revoir');await p.fill('#filtre','permutation');await p.fill('#filtre','mélange');assert.match(await p.innerText('h2'),/mélange/)
 await p.fill('#filtre','');await p.setViewportSize({width:340,height:750});await p.click('#cache')
 for(const q of data){
  await p.evaluate(n=>{num=n;afficher()},q.n)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.emulateMedia({media:'print'})
 await p.evaluate(()=>document.fonts.ready)
 const errors=await p.evaluate(()=>Array.from(document.querySelectorAll('.page')).map((el,i)=>[i,el.querySelector('.pied').getBoundingClientRect().top-el.querySelectorAll('article')[1].getBoundingClientRect().bottom]).filter(([,d])=>d<0))
 assert.deepEqual(errors,[])
 await p.pdf({path:path.join(dir,'Questions-expliquees.pdf'),printBackground:true,preferCSSPageSize:true})
 console.log('60 questions prêtes')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
