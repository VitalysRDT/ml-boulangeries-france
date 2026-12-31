// Le film du lecteur reste la seule horloge, y compris quand le téléphone le pilote.
// Ce pupitre ne transmet ni les mots ni le contenu du QR à la fenêtre du jury.
window.installerPrompteur = function (api) {
  'use strict'
  const film = api.film, entree = document.getElementById('ouvrirMac')
  const tel = document.getElementById('tel')
  const vue = document.createElement('dialog')
  vue.id = 'pupitreMac'
  vue.setAttribute('aria-label', 'Prompteur Mac')
  vue.dataset.theme = api.theme
  const icons = {
    back:'M20 12H4m7-7-7 7 7 7', down:'m6 9 6 6 6-6',
    phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM10 5h4m-3 14h2',
    pop:'M13 4H4v16h16v-9m-4-8h5v5m0-5L10 14',
    screen:'M3 4h18v13H3zM8 21h8m-4-4v4',
    black:'M3 4h18v13H3zM8 21h8m-4-4v4M3 2l18 19',
    full:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
    play:'M6 4l13 8-13 8Z', pause:'M6 4h4v16H6zM14 4h4v16h-4z',
    prev:'M5 4v16M19 5 9 12l10 7z', next:'M19 4v16M5 5l10 7-10 7z',
    replay:'M3 12a9 9 0 1 1 3 7m-3-7V5m0 7h7',
    minus:'M5 12h14', plus:'M5 12h14M12 5v14'
  }
  const svg = name => '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="' +
    (['play','pause'].includes(name) ? 'currentColor' : 'none') + '"><path d="' + icons[name] + '"/></svg>'
  const button = (id,label,icon,caption='') =>
    '<button type="button" id="mp-' + id + '" aria-label="' + label + '" title="' + label + '">' +
    (icon ? svg(icon) : '') + (caption ? '<span>' + caption + '</span>' : '') + '</button>'
  vue.innerHTML =
    '<div class="mp-head">' + button('exit','Retour au lecteur (Échap)','back') +
    '<div class="mp-topic"><strong></strong><label><span id="mp-current"></span>' + svg('down') +
    '<select id="mp-part" aria-label="Choisir un passage"></select></label></div>' +
    button('tel','Synchroniser le téléphone','phone','Téléphone') +
    button('detach','Détacher la vidéo','pop','Détacher la vidéo') +
    button('blank','Masquer la projection (B)','black') +
    button('full','Agrandir le prompteur (F)','full') + '</div>' +
    '<div class="mp-body"><div id="mp-panel" tabindex="0" aria-label="Texte synchronisé. Cliquer sur un mot pour le rejoindre.">' +
    '<div id="mp-copy"></div></div><div class="mp-guide" aria-hidden="true"></div>' +
    '<div id="mp-notice" role="status" hidden></div>' +
    button('resume','Recentrer le texte','down','Reprendre le suivi') + '</div>' +
    '<div class="mp-timeline"><time id="mp-time"></time><input id="mp-seek" type="range" aria-label="Position de la vidéo" min="0" step="0.01" value="0"><time id="mp-duration"></time></div>' +
    '<div class="mp-controls"><div class="mp-left">' +
    button('smaller','Réduire le texte','', 'A−') + button('larger','Agrandir le texte','', 'A+') +
    '<span class="mp-sep"></span><div class="mp-offset" role="group" aria-label="Décalage du texte">' +
    button('later','Retarder le texte de 0,2 seconde','minus') +
    button('offset','Remettre le texte à l’heure du film','','0,0 s') +
    button('earlier','Avancer le texte de 0,2 seconde','plus') +
    '</div></div><div class="mp-mid">' +
    button('prev','Passage précédent (Page précédente)','prev') +
    button('play','Lire (Espace)','play') +
    button('next','Passage suivant (Page suivante)','next') +
    '</div><div class="mp-right">' + button('repeat','Reprendre le passage (R)','replay') +
    button('audio','Activer la voix sur le Mac (M)','mute','Sans voix') +
    '<select id="mp-rate" aria-label="Vitesse de lecture"></select></div></div>'
  document.body.append(vue)
  const get = id => vue.querySelector('#mp-' + id)
  const copie = get('copy'), panel = get('panel'), curseur = get('seek'), menu = get('part')
  const options = get('rate'), avis = get('notice')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const temps = t => Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0')
  const borne = (n,min,max) => Math.min(max,Math.max(min,n))
  const stockage = 'prompteur-mac-' + api.theme
  let prefs = {}
  try { prefs = JSON.parse(localStorage.getItem(stockage)) || {} } catch {}
  let taille = borne(Number(prefs.taille)||Math.round(borne(innerWidth/27,32,66)),24,94)
  let avance = borne(Number(prefs.avance)||0,-3,3)
  let mots = [], passages = [], duree = 0, index = -1, passage = -1, seconde = -1
  let manuel = false, cible = 0, boucle = 0, dernier = 0, ancienEcran = false
  let temporisation, eteint = false, clavier = false, veille, demandeVeille=false
  const vitesse = api.vitesse
  if (vitesse) {
    for (const o of vitesse.options) options.add(new Option(o.text,o.value))
  } else {
    for (const n of [.75,.85,.9,1,1.1,1.25,1.5]) options.add(new Option(String(n).replace('.',',')+'×',String(n)))
  }
  function bouton(id,label,icon,texte) {
    const b = get(id)
    if (b.title === label) return
    b.setAttribute('aria-label',label)
    b.title = label
    if (icon) b.querySelector('svg').outerHTML = svg(icon)
    if (texte) b.querySelector('span').textContent = texte
  }
  function message(s,persistant=false) {
    clearTimeout(temporisation)
    avis.textContent = s
    avis.hidden = !s
    if (!persistant) temporisation = setTimeout(()=>{ avis.hidden=true },4300)
  }
  function chercher(liste,t) {
    let a=0,b=liste.length
    while(a<b) {
      const m=(a+b)>>1
      if(liste[m].t<=t+.001) a=m+1
      else b=m
    }
    return Math.max(0,a-1)
  }
  function preparer() {
    const modele = api.texte()
    duree = modele.duree
    get('duration').textContent = temps(Math.round(duree))
    curseur.max = duree
    vue.querySelector('.mp-topic strong').textContent = modele.titre
    menu.replaceChildren()
    passages = modele.passages
    passages.forEach((p,i)=>menu.add(new Option(temps(p.t)+'   '+p.titre,i)))
    copie.replaceChildren()
    mots = []
    const fragment = document.createDocumentFragment()
    for (const ligne of modele.lignes) {
      const p = document.createElement('p')
      for (const [mot,t] of ligne) {
        const node = document.createElement('span')
        node.textContent = mot
        node.dataset.t = t
        mots.push({t,node})
        if (p.childNodes.length) p.append(/^[!?%:;.,]+$/.test(mot)?'\u00a0':' ')
        p.append(node)
      }
      fragment.append(p)
    }
    copie.append(fragment)
    index = passage = seconde = -1
    manuel = false
    get('resume').hidden = true
  }
  function centrer(saut) {
    if (index<0 || !vue.open || manuel) return
    const rect = mots[index].node.getBoundingClientRect()
    const ligne = vue.querySelector('.mp-guide').getBoundingClientRect()
    cible = panel.scrollTop + rect.y + rect.height/2 - ligne.y - ligne.height/2
    if (saut || reduced.matches || Math.abs(cible-panel.scrollTop)>panel.clientHeight*.55) panel.scrollTop=cible
  }
  function suivre(saut=false) {
    const t = film.currentTime || 0
    const i = chercher(passages,t)
    if (passage!==i) {
      passage=i
      menu.selectedIndex=i
      get('current').textContent = (i+1)+' / '+passages.length+'   ·   '+passages[i].titre
      get('prev').disabled = i===0
      get('next').disabled = i===passages.length-1
    }
    const instant=t+avance
    const entree=passages[chercher(passages,instant)].premier
    const j=chercher(mots,Math.max(instant,entree??0))
    if (index!==j || saut) {
      if(index>=0) mots[index].node.removeAttribute('aria-current')
      index=j
      mots[j].node.setAttribute('aria-current','true')
      centrer(saut)
    }
    if(seconde!==Math.floor(t)||saut||film.ended) {
      seconde=Math.floor(t)
      get('time').textContent=temps(film.ended?Math.round(duree):t)
      curseur.setAttribute('aria-valuetext',get('time').textContent+' sur '+get('duration').textContent)
    }
    if(saut || Math.abs(+curseur.value-t)>.04) {
      curseur.value=t
      curseur.style.setProperty('--mp-percent',(t/duree*100)+'%')
    }
  }
  function recaler() {
    if (!vue.open) return
    manuel=false
    get('resume').hidden=true
    suivre(true)
  }
  function regler(enregistrer=false) {
    copie.style.fontSize=taille+'px'
    get('smaller').disabled=taille<=24
    get('larger').disabled=taille>=94
    get('earlier').disabled=avance>=3
    get('later').disabled=avance<=-3
    get('offset').querySelector('span').textContent=(avance>0?'+':'')+avance.toFixed(1).replace('.',',')+' s'
    if(enregistrer) {
      try { localStorage.setItem(stockage, JSON.stringify({taille,avance})) } catch {}
    }
    recaler()
  }
  function changerTaille(delta) {
    taille=borne(taille+delta,24,94)
    regler(true)
  }
  function decaler(n) {
    avance=n ? borne(Math.round((avance+n)*10)/10,-3,3) : 0
    regler(true)
    message(avance===0?'Texte calé sur la vidéo':(avance>0?'Texte en avance de ':'Texte en retard de ')+Math.abs(avance).toFixed(1).replace('.',',')+' s')
  }
  function aller(t) {
    api.aller(borne(t,0,duree))
    recaler()
  }
  function etape(n) { aller(passages[borne(passage+n,0,passages.length-1)].t) }
  function lire() {
    if (eteint) masquer()
    if (film.ended) aller(0)
    if (film.paused) recaler()
    api.lire()
  }
  function etat() {
    if (!vue.open) return
    const voix = !film.muted, pause = film.paused
    bouton('audio', (voix?'Couper':'Activer')+' la voix sur le Mac (M)',voix?'sound':'mute',voix?'Avec voix':'Sans voix')
    bouton('play',film.ended?'Repartir (Espace)':pause?'Lire (Espace)':'Pause (Espace)',film.ended?'replay':pause?'play':'pause')
    const rate = [...options.options].find(o=>+o.value===film.playbackRate)
    if(rate) options.value=rate.value
    if(film.error) message('Vidéo indisponible. Vérifie la connexion ou le dossier du film.',true)
  }
  function projection() {
    const ouverte = !!api.ecran() && !api.ecran().closed
    if (ancienEcran && !ouverte) {
      if(eteint) { eteint=false; api.masquer(false) }
      message('Fenêtre vidéo fermée. Tu peux la rouvrir à la position actuelle.')
    }
    ancienEcran = ouverte
    bouton('detach',ouverte?'Afficher la fenêtre vidéo':'Détacher la vidéo',ouverte?'screen':'pop',ouverte?'Vidéo détachée':'Détacher la vidéo')
    get('detach').classList.toggle('mp-ok',ouverte)
    get('blank').hidden=!ouverte
    bouton('blank',eteint?'Rétablir la projection (B)':'Masquer la projection (B)',eteint?'screen':'black')
    get('blank').setAttribute('aria-pressed',String(eteint))
  }
  function detacher() {
    if (api.ecran() && !api.ecran().closed) { api.ecran().focus(); return }
    // Laisser les mots visibles sur un écran unique, même lorsque le film a le focus.
    const largeur=Math.round(Math.min(630,Math.max(340,Math.min(screen.availWidth*.37,screen.availHeight*.54))))
    const hauteur=Math.round(largeur*9/16)
    const x=Math.round((screen.availLeft||0)+screen.availWidth-largeur-24)
    const y=Math.round((screen.availTop||0)+screen.availHeight*.45)
    api.projeter('popup=yes,width='+largeur+',height='+hauteur+',left='+x+',top='+y)
    projection()
    if (ancienEcran) message('Déplace la vidéo sur le second écran. Appuie sur F dans sa fenêtre pour le plein écran.')
    else message('Fenêtre bloquée. Autorise les fenêtres surgissantes puis clique sur « Détacher la vidéo ».',true)
  }
  function masquer() {
    if(!api.ecran() || api.ecran().closed) return
    eteint=!eteint
    if(eteint) film.pause()
    api.masquer(eteint)
    projection()
    message(eteint?'Projection masquée. Appuie sur B pour retrouver l’image.':'Image rétablie.',eteint)
  }
  function telEtat() {
    const lie=tel.textContent.includes('relié')
    get('tel').classList.toggle('mp-ok',lie)
    bouton('tel',lie?'Téléphone relié':'Synchroniser le téléphone','phone',lie?'Téléphone relié':'Téléphone')
  }
  function raf(now) {
    if (!vue.open) return
    if (!film.paused) suivre()
    if (!manuel && Math.abs(cible-panel.scrollTop)>1) {
      const reste=cible-panel.scrollTop
      panel.scrollTop+=Math.abs(reste)<4 ? reste : reste*Math.min(1,(now-dernier)/60)
    }
    dernier=now
    if (ancienEcran && (!api.ecran() || api.ecran().closed)) projection()
    boucle=requestAnimationFrame(raf)
  }
  async function ecranActif() {
    if (!vue.open || document.hidden || !navigator.wakeLock || veille || demandeVeille) return
    demandeVeille=true
    try {
      const verrou=await navigator.wakeLock.request('screen')
      if (!vue.open) { await verrou.release(); return }
      veille=verrou
      verrou.addEventListener('release',()=>{if(veille===verrou) veille=null})
    } catch {} finally { demandeVeille=false }
  }
  function ouvrir(detache=true) {
    if (vue.open) return
    api.preparer()
    preparer()
    message('')
    vue.showModal()
    document.documentElement.classList.add('mp-ouvert')
    get('play').focus({preventScroll:true})
    regler()
    etat()
    telEtat()
    projection()
    if(detache) detacher()
    ecranActif()
    if(film.error) etat()
    boucle=requestAnimationFrame(raf)
  }
  function quitter() {
    if(!vue.open) return
    if(document.fullscreenElement===document.documentElement) document.exitFullscreen().catch(()=>{})
    vue.close()
    veille?.release().catch(()=>{}); veille=null
    document.documentElement.classList.remove('mp-ouvert')
    cancelAnimationFrame(boucle)
    clearTimeout(temporisation)
    if(eteint) { eteint=false; api.masquer(false) }
    ancienEcran=false
    api.fermer()
    entree.focus({preventScroll:true})
  }
  async function plein() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch { message('Utilise la commande Plein écran du navigateur.') }
  }
  function raccourci(key) {
    if(!vue.open) return false
    switch(key) {
      case ' ': case 'k': case 'p': lire(); break
      case 'b': masquer(); break
      case 'm': api.voix(!film.muted); break
      case 'f': plein(); break
      case 'arrowleft': aller(film.currentTime-5); break
      case 'arrowright': aller(film.currentTime+5); break
      case 'pageup': etape(-1); break
      case 'pagedown': etape(1); break
      case 'home': aller(0); break
      case 'r': etape(0); break
      case '+': case '=': changerTaille(3); break
      case '-': changerTaille(-3); break
      case 'escape': quitter(); break
      default: return false
    }
    return true
  }
  vue.oncancel=e=>{ e.preventDefault(); quitter() }
  vue.addEventListener('pointerdown',()=>{clavier=false})
  vue.addEventListener('keydown',e=>{
    e.stopPropagation()
    if(e.key==='Tab') clavier=true
    if(e.metaKey||e.altKey||e.ctrlKey||e.repeat) return
    if(e.target.matches('input,select') && ![' ','Escape'].includes(e.key)) return
    if(e.key===' ' && clavier && e.target.closest('button,select')) return
    if(raccourci(e.key.toLowerCase())) e.preventDefault()
  })
  function defiler() {
    manuel=true
    get('resume').hidden=false
  }
  panel.addEventListener('wheel',e=>{ if(!e.ctrlKey && Math.abs(e.deltaY)>0) defiler() },{passive:true})
  panel.addEventListener('touchmove',defiler,{passive:true})
  panel.addEventListener('keydown',e=>{ if(['ArrowDown','ArrowUp'].includes(e.key)) defiler() })
  copie.onclick=e=>{ const n=e.target.closest('[data-t]'); if(n) aller(Number(n.dataset.t)) }
  get('resume').onclick=recaler
  get('exit').onclick=quitter
  get('tel').onclick=()=>tel.click()
  get('detach').onclick=detacher
  get('blank').onclick=masquer
  get('full').onclick=plein
  get('play').onclick=lire
  get('audio').onclick=()=>api.voix(!film.muted)
  get('prev').onclick=()=>etape(-1)
  get('next').onclick=()=>etape(1)
  get('repeat').onclick=()=>etape(0)
  get('smaller').onclick=()=>changerTaille(-3)
  get('larger').onclick=()=>changerTaille(3)
  get('offset').onclick=()=>decaler(0)
  get('earlier').onclick=()=>decaler(.2)
  get('later').onclick=()=>decaler(-.2)
  menu.onchange=()=>{ aller(passages[+menu.value].t); menu.blur() }
  options.onchange=()=>{
    if(vitesse) vitesse.value=options.value
    film.playbackRate=Number(options.value)
    options.blur()
  }
  curseur.oninput=()=>aller(Number(curseur.value))
  new MutationObserver(telEtat).observe(tel,{childList:true,characterData:true,subtree:true})
  new ResizeObserver(()=>{if(vue.open) centrer(true)}).observe(panel)
  document.fonts.ready.then(()=>{if(vue.open) centrer(true)})
  for(const e of ['play','pause','ended','volumechange','ratechange','loadedmetadata','error']) film.addEventListener(e,etat)
  for(const e of ['seeking','seeked','ended']) film.addEventListener(e,recaler)
  film.addEventListener('timeupdate',()=>{ if(vue.open && (film.paused || document.hidden)) suivre(true) })
  film.addEventListener('play',()=>{ if(vue.open && eteint) masquer() })
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) { recaler();ecranActif() } })
  document.addEventListener('fullscreenchange',()=>{
    bouton('full',document.fullscreenElement?'Réduire le prompteur (F)':'Agrandir le prompteur (F)','full')
  })
  entree.onclick=()=>ouvrir()
  if(api.direct || new URLSearchParams(location.search).get('mac')==='1') ouvrir(false)
  return {ouvrir,quitter,raccourci,actif:()=>vue.open,message}
}
