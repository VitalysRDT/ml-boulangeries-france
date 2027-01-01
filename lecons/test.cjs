const {chromium,webkit}=require('playwright'),assert=require('node:assert')
;(async()=>{
 for(const type of [chromium,webkit]){
 const b=await type.launch(type===chromium?{channel:'chrome'}:{}),p=await b.newPage({viewport:type===webkit?{width:375,height:812}:{width:1280,height:840}})
 try{
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 await p.goto(process.argv[2]||'file://'+process.cwd()+'/work/telephone/cours/index.html')
 await p.click('#play',{timeout:5000})
 await p.waitForFunction(()=>document.querySelector('audio').currentTime>.25,null,{timeout:10000})
 await p.click('#next')
 await p.waitForFunction(()=>document.querySelector('audio').currentTime>25,null,{timeout:8000})
 await p.waitForTimeout(500)
 assert(await p.evaluate(()=>document.querySelector('audio').currentTime>25))
 await p.click('#play')
 console.log(type.name(),await p.evaluate(()=>{let overflow=[]
 for(const c of C){chapter=c;for(const x of c.parts){
 for(const f of [.01,.56,.99])draw(x.start+f*x.duration)
 if(document.documentElement.scrollWidth>innerWidth||$('#scene').scrollWidth>$('#scene').clientWidth+2)overflow.push(x.id)
 }}
 return [C.length,labels.length,C.flatMap(c=>c.parts).length,J.length,overflow]}))
 await p.click('#exam');await p.click('#reveal');assert((await p.innerText('#answer')).length>30)
 await p.click('#more');await p.click('#close');assert.deepEqual(errors,[])
 }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)})
