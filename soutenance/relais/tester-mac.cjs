// Deux fenêtres du même navigateur. Le jumelage avec un troisième appareil
// est contrôlé séparément dans tester.cjs, sans jamais enregistrer le QR.
const { chromium, webkit } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const source = process.argv[2]
if (!source) throw Error('Indiquer l’URL du studio ou le chemin de son index.html')
const adresse = /^https?:|^file:/.test(source) ? source : pathToFileURL(source).href

async function verifier(){
  const navigateur = process.env.MAC_WEBKIT
    ? await webkit.launch()
    : await chromium.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--mute-audio']})
  const erreurs=[]
  try {
    const page=await navigateur.newPage({viewport:{width:1366,height:820}})
    page.setDefaultTimeout(24000)
    page.on('pageerror',e=>erreurs.push(e.message))
    await page.goto(adresse,{waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>document.getElementById('film')?.readyState>=1)
    const versions=await page.locator('[data-v]').evaluateAll(a=>a.map(b=>b.dataset.v))
    const cli=id=>page.locator('#mp-'+id).click()
    async function centrer(){
      await page.waitForFunction(()=>{
        const mot=document.querySelector('#mp-copy span[aria-current]')
        const centre=n=>{const r=n.getBoundingClientRect();return r.y+r.height/2}
        return mot && Math.abs(centre(mot)-centre(document.querySelector('.mp-guide')))<2
      })
    }
    for(const id of versions.length?versions:['radar']){
      if(versions.length)await page.locator('[data-v="'+id+'"]').click()
      await page.waitForFunction(()=>document.getElementById('film').readyState>=1)
      const [jury]=await Promise.all([page.waitForEvent('popup'),page.click('#ouvrirMac')])
      jury.setDefaultTimeout(24000)
      jury.on('pageerror',e=>erreurs.push(e.message))
      await jury.waitForFunction(()=>document.querySelector('video')?.readyState>=1)
      await page.bringToFront()
      assert(await jury.evaluate(()=>document.querySelector('video').muted&&!document.querySelector('#mp-copy,#association,#script,#paroles,#tel')))
      const attendu=await page.evaluate(id=>{
        if(!window.RECIT)return window.RADAR.plans.flatMap(p=>p.words).length
        return window.RECIT.versions[id].prises.flatMap(p=>window.RECIT.cues[p.nom].mots).length
      },id)
      assert.equal(await page.locator('#mp-copy span').count(),attendu)
      assert(await page.locator('#film').evaluate(f=>f.muted))
      const duree=await page.locator('#mp-seek').evaluate(e=>+e.max)
      await centrer()
      await cli('larger')
      await cli('earlier')
      await centrer()
      await cli('offset')
      await cli('smaller')
      for(const largeur of [1024,820,390,1440]){
        await page.setViewportSize({width:largeur,height:800})
        await centrer()
        assert(await page.locator('#pupitreMac').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
      }
      const aller=async t=>{
        await page.locator('#mp-seek').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},t)
        for(const p of [page,jury])await p.waitForFunction(t=>{
          const v=document.querySelector('video')
          return v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-t)<.14
        },t)
        await centrer()
      }
      // Contrôler aussi les mots déjà prononcés dans la ligne active et les retours en arrière.
      const verifierCouleurs=async()=>{
        const bilan=await page.evaluate(()=>{
          const mots=[...document.querySelectorAll('#mp-copy span')]
          const i=mots.findIndex(m=>m.hasAttribute('aria-current'))
          const couleur=n=>getComputedStyle(n).color
          const actif=window.RADAR?'rgb(255, 185, 103)':'rgb(255, 187, 119)'
          const gris='rgba(244, 241, 234, 0.3)'
          return {i,erreur:mots.findIndex((mot,j)=>couleur(mot)!==(j<i?gris:j===i?actif:'rgb(250, 250, 245)'))}
        })
        assert(bilan.i>=0)
        assert.equal(bilan.erreur,-1,'couleur incorrecte autour du mot '+bilan.i)
      }
      await aller(duree*.54)
      await verifierCouleurs()
      await page.locator('#mp-rate').selectOption('1.25')
      await cli('play')
      await jury.waitForFunction(t=>{
        const v=document.querySelector('video')
        return !v.paused && v.currentTime>t+.45 && v.playbackRate===1.25
      },duree*.54)
      await jury.keyboard.press('Space')
      await page.waitForFunction(()=>document.getElementById('film').paused)
      await jury.waitForFunction(()=>document.querySelector('video').paused)
      await aller(duree-1.25)
      await verifierCouleurs()
      await aller(duree*.25)
      await verifierCouleurs()
      await cli('prev'); await centrer()
      await cli('next'); await centrer()
      await cli('tel')
      assert(await page.locator('#association').isVisible())
      await page.keyboard.press('Escape')
      assert(await page.locator('#pupitreMac').isVisible())
      await cli('exit')
      await page.waitForFunction(()=>!document.querySelector('#pupitreMac').open)
      if(!jury.isClosed())await jury.waitForEvent('close')
      console.log('OK',id,attendu,'mots,',duree,'s')
    }
    await page.evaluate(()=>{window.open=()=>null})
    await page.click('#ouvrirMac')
    assert.match(await page.locator('#mp-notice').innerText(),/bloquée/)
    await centrer()
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#pupitreMac').isVisible(),false)
    assert.deepEqual(erreurs,[])
  } finally { await navigateur.close() }
}
verifier().catch(e=>{console.error(e);process.exitCode=1})
