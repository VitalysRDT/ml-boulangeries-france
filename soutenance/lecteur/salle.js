'use strict'
const $=id=>document.getElementById(id), model=window.RECIT
const film=$('film'),ecran=$('cinema'),voix=$('voixJury')
const onglets=[...document.querySelectorAll('[role=tab]')],versions=[...document.querySelectorAll('[data-v]')]
const cles=Object.keys(model.plans)
const get=(t,arr)=>Math.max(0,arr.findLastIndex(item=>item.debut<=t+.001))
const heure=(s,arrondi=false)=>{let n=arrondi?Math.round(s):Math.floor(s);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
const active=(el,b)=>el.setAttribute('aria-pressed',String(b))
const icone=(id,nom)=>$(id).querySelector('use').setAttribute('href','#'+nom)
const lien=new URL(location.href)
if(lien.pathname==='/studio/'&&!lien.search){
 lien.searchParams.set('mac','1')
 history.replaceState(null,'',lien)
}
let synchronise=false,deltaTexte=0
let version,partie,chap=-1,scene=-1,instant=-1,mot=-1,question=0,mode='plan',repetition=false,cc=false,ancienSon=false
let prochain=0,masque,decompte,raf=0
const nomVersion={court:'Synthèse',oral:'Oral',integral:'Version détaillée',defense:'Projet et cours',calme:'Révision lente',quatorze:'Soutenance'}
const mouvement=matchMedia('(prefers-reduced-motion: reduce)')
const ruban=document.createElement('div'),motsLus=[],debutPrise=[]
const pisteLecture=Defilement.piste($('paroles'),ruban,()=>{
 const cadre=$('paroles').getBoundingClientRect()
 return cadre.top+cadre.height*(synchronise ? .34 : .32)
})
const box=(tag,classe,texte='')=>{
 let el=document.createElement(tag);el.className=classe;el.textContent=texte.replace(/ (?=[?%])/g,'\u202f');return el
}
function informer(s){
 $('message').textContent=s;$('message').hidden=!s
}
function stopperJury(){
 clearInterval(decompte)
 voix.pause()
 icone('ecouter','son')
 $('ecouter').querySelector('span').textContent='Écouter la question'
 $('compte').textContent='Réponds à voix haute. Rien n’est enregistré.'
}
function lire(){
 if(film.paused){
  if(!$('autopause').hidden){continuer();return}
  stopperJury()
  if(mode==='jury')onglet('plan')
  const promesse=film.play()
  if(promesse)promesse.catch(e=>{
   if(e.name!=='AbortError')informer('La lecture est indisponible. Essaie le lien « Film HD » sous le lecteur.')
  })
 }else film.pause()
}
function masquer(){
 $('couverture').hidden=true
 film.removeAttribute('poster')
}
function definirPosition(t,demarrer=false){
 t=Math.min(partie.duree-.05,Math.max(0,t))
 $('autopause').hidden=true
 masquer();informer('')
 prochain=t
 if(film.readyState>=1){film.currentTime=t;prochain=null}
 maj(t,true)
 if(demarrer&&film.paused)lire()
}
function onglet(nom){
 if(synchronise&&nom!=='texte')syncActiver(false)
 mode=nom
 if(mode==='jury'){
   film.pause()
   afficherQuestion(cles.indexOf(partie.plans[Math.max(0,scene)].scene))
 }else stopperJury()
 for(const el of onglets){
   const vu=el.id==='t-'+nom
   el.setAttribute('aria-selected',String(vu));el.tabIndex=vu?0:-1
   $(el.getAttribute('aria-controls')).hidden=!vu
 }
 if(mode==='texte')mesurerTexte()
 if(mode==='plan')recentrerPlan()
}
function mesurerTexte(){
 if(mode!=='texte'||!$('paroles').clientHeight)return
 pisteLecture.mesurer(motsLus)
 centrer(true)
}
function centrer(force=false,t=film.currentTime+(synchronise?deltaTexte:0)){
 if(mode!=='texte'||instant<0||!$('defile').checked||$('pupitreMac')?.open)return
 pisteLecture.placer(t,debutPrise[instant]+Math.max(0,mot),force)
}
function recentrerPlan(){
 if(mode!=='plan'||chap<0)return
 const e=$('chap'+chap),p=$('plan')
 if(!e)return
 if(e.offsetTop<p.scrollTop||e.offsetTop+e.offsetHeight>p.scrollTop+p.clientHeight){
  p.scrollTo({top:Math.max(e.offsetTop-76,0),behavior:mouvement.matches?'instant':'smooth'})
 }
}
function monterPlan(){
 pisteLecture.liberer()
 ruban.replaceChildren()
 motsLus.length=debutPrise.length=0
 for(const el of ['chapitres','graduation','paroles'])$(el).replaceChildren()
 $('paroles').append(ruban)
 for(const [i,ch] of partie.chapitres.entries()){
   let b=box('button','chapitre');b.id='chap'+i
   b.append(box('i','',String(i+1).padStart(2,'0')),box('b','',ch.titre),box('time','',heure(ch.debut)))
   b.onclick=()=>definirPosition(ch.debut,true)
   $('chapitres').append(b)
   if(i){
     let p=box('i','');p.style.left=(ch.debut/partie.duree*100)+'%'
     $('graduation').append(p)
   }
 }
 for(const [i,a] of partie.prises.entries()){
   if(!i||a.scene!==partie.prises[i-1].scene)ruban.append(box('h3','',heure(a.debut)+'   '+model.plans[a.scene][1]))
   let b=box('button','paragraphe');b.id='ligne'+i
   b.setAttribute('aria-label','Lire à '+heure(a.debut)+' — '+a.texte)
   debutPrise.push(motsLus.length)
   for(const [n,[m,debut]] of model.cues[a.nom].mots.entries()){
    const w=box('mark','',m);w.id='m'+i+'-'+n
    motsLus.push({node:w,t:a.voix+debut})
    b.append(w,document.createTextNode(' '))
   }
   b.onclick=e=>{
    const numero=e.target.tagName==='MARK'?Number(e.target.id.split('-').pop()):0
    definirPosition(numero?Math.max(a.debut,a.voix+model.cues[a.nom].mots[numero][1]-.14):a.debut,true)
   }
   ruban.append(b)
 }
}
function changer(v,t=0,demarrer=false){
 film.pause();stopperJury();informer('')
 version=v;partie=model.versions[v]
 chap=scene=instant=mot=-1
 $('position').max=partie.duree;$('duree').textContent=heure(partie.duree,true)
 for(const b of versions)active(b,b.dataset.v===v)
 $('seul').href='prompteur.html?v='+v; $('pupitre').href='scene.html?v='+v; $('mp4').href=v+'.mp4';$('diapos').href=['defense','calme','quatorze'].includes(v)?'Projet-et-cours.pdf':'Diaporama.pdf'
 $('infoDiapos').textContent=['defense','calme','quatorze'].includes(v)?'Visuels du film enrichi':'23 vues et 4 en réserve'
 $('notesPDF').href=v==='quatorze'?'Oral-14-min.pdf':v==='calme'?'Notions-et-oral-lent.pdf':v==='defense'?'Notions-et-oral.pdf':'Repetition.pdf'
 $('infoNotes').textContent=['defense','calme','quatorze'].includes(v)?'Rappels du cours et texte à dire':'Oral de 7 min 56 et 24 questions'
 $('mp4').download='Soutenance-'+v+'-HD.mp4'
 $('srt').href=v+'.srt';$('srt').download='Soutenance-'+v+'.fr.srt'
 $('infoFilm').textContent=nomVersion[v]+' · '+heure(partie.duree,true)+' · MP4'
 $('infoCC').textContent=nomVersion[v]+' · SRT'
 $('autopause').hidden=true
 $('couverture').hidden=t>0||demarrer
 if(t<=0&&!demarrer)film.poster='affiche.jpg';else film.removeAttribute('poster')
 prochain=Math.max(0,Math.min(t,partie.duree-.12))
 film.src=v+'.mp4'
 monterPlan();maj(prochain)
 film.load()
 if(demarrer)lire()
 if(mode==='jury')onglet('plan')
 if(mode==='texte')mesurerTexte()
 if(location.protocol!=='file:'){
   const u=new URL(location.href);u.searchParams.set('v',v);if(t)u.searchParams.set('t',t);else u.searchParams.delete('t')
   history.replaceState(null,'',u)
 }
}
function maj(t,saut=false){
 const k=get(t,partie.chapitres),p=get(t,partie.plans),i=get(t,partie.prises)
 const a=partie.prises[i],pause=repetition&&$('pauseAuto').checked
 if(pause&&scene>=0&&p===scene+1&&!film.paused&&!film.seeking&&t-partie.plans[p].debut<.19){
   film.pause()
   const avant=partie.plans[p].debut-.095
   film.currentTime=avant
   $('autopause').hidden=false
   $('autopause').querySelector('b').textContent='Fin du passage '+(scene+1)
   return
 }
 if(!$('pupitreMac')?.open || film.paused || saut){
   $('position').value=t
   $('graduation').style.setProperty('--avance',(100*t/partie.duree)+'%')
   const lu=t>=partie.duree-.04?heure(partie.duree,true):heure(t)
   if($('temps').textContent!==lu||saut){
    $('temps').textContent=lu
    $('position').setAttribute('aria-valuetext',lu+' sur '+heure(partie.duree,true))
   }
 }
 if(k!==chap){
   $('chap'+chap)?.removeAttribute('aria-current')
   chap=k;$('chap'+chap).setAttribute('aria-current','true')
   recentrerPlan()
 }
 if(p!==scene){
   scene=p
   const plan=partie.plans[p],donnee=model.plans[plan.scene]
   $('acte').textContent=model.titres[donnee[0]-1][1]+'   /   Passage '+(p+1)+' sur '+partie.plans.length
   $('intitule').textContent=plan.titre
   $('conseil').textContent=donnee[3]
   $('suivant').disabled=p===partie.plans.length-1
   $('precedent').disabled=p===0&&t<.25
 }else $('precedent').disabled=p===0&&t<.25
 const tempsTexte=synchronise?Math.max(0,t+deltaTexte):t
 const ix=synchronise?get(tempsTexte,partie.prises):i
 if(ix!==instant){
   $('m'+instant+'-'+mot)?.classList.remove('actif')
   $('ligne'+instant)?.removeAttribute('aria-current')
   instant=ix;mot=-1
   $('ligne'+instant).setAttribute('aria-current','true')
 }
 let mots=model.cues[partie.prises[ix].nom].mots,q=t-a.voix
 let j=mots.findLastIndex(m=>m[1]<=tempsTexte-partie.prises[ix].voix)
 if(mot!==j){
   $('m'+instant+'-'+mot)?.classList.remove('actif')
   mot=j;$('m'+instant+'-'+mot)?.classList.add('actif')
 }
 centrer(saut,tempsTexte)
 if(cc){
   const l=model.cues[a.nom].cc.find(([debut,fin])=>q>=debut&&q<fin)
   const s=l?l[2]:''
   if($('legende').textContent!==s)$('legende').textContent=s
 }
}
const tick=()=>{
 if(film.paused||film.ended)return
 if(!film.seeking&&film.readyState>=2)maj(film.currentTime)
 if(!film.paused)raf=requestAnimationFrame(tick)
}
function son(){
 icone('audio',film.muted?'silence':'son')
 $('audio').setAttribute('aria-label',film.muted?'Activer le son':'Couper le son')
}
function repeter(){
 repetition=!repetition
 if(repetition){ancienSon=film.muted;film.muted=true;onglet('texte')}
 else{film.muted=ancienSon;$('autopause').hidden=true}
 $('exercice').querySelector('span').textContent=repetition?'Quitter la répétition':'Répéter sans voix'
 $('lancer').querySelector('span').textContent=repetition?'Commencer':'Voir la soutenance'
 $('indication').hidden=!repetition;active($('exercice'),repetition);son()
}
function sousTitres(){
 cc=!cc;active($('sousTitres'),cc);$('legende').hidden=!cc;maj(film.currentTime)
}
function passer(n){
 let i=Math.max(0,Math.min(partie.plans.length-1,scene+n))
 definirPosition(partie.plans[i].debut,!film.paused)
}
function continuer(){
 const debut=partie.plans[scene+1]?.debut||0
 definirPosition(debut,true)
}
function reveil(){
 clearTimeout(masque)
 ecran.classList.remove('discret')
 if(!film.paused)masque=setTimeout(()=>{if(!film.paused&&(document.fullscreenElement||ecran.classList.contains('agrandi')))ecran.classList.add('discret')},3000)
}
async function plein(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(ecran.classList.contains('agrandi'))ecran.classList.remove('agrandi')
  else if(ecran.requestFullscreen)await ecran.requestFullscreen()
  else ecran.classList.add('agrandi')
 }catch{ecran.classList.toggle('agrandi')}
 etatEcran()
}
function etatEcran(){
 const full=document.fullscreenElement||ecran.classList.contains('agrandi')
 icone('grand',full?'sortir':'ecran');$('grand').setAttribute('aria-label',full?'Quitter le plein écran':'Plein écran')
 document.body.style.overflow=full?'hidden':''
 reveil()
}
function afficherQuestion(i){
 film.pause();stopperJury()
 question=(i+cles.length)%cles.length
 const cle=cles[question],q=model.plans[cle]
 $('numero').textContent='Question '+(question+1)+' sur '+cles.length
 $('question').textContent=q[4].replace(/ (?=[?%])/g,'\u202f');$('corrige').textContent=q[5].replace(/ (?=[?%])/g,'\u202f')
 $('reponse').open=false;$('jury').scrollTop=0
 voix.src='jury/'+cle+'.mp3'
 const meme=partie.plans.find(p=>p.scene===cle)
 const aller=model.versions.quatorze.plans.some(q=>q.scene===cle)?'quatorze':'integral'
 const temps=meme||model.versions[aller].plans.find(p=>p.scene===cle)
 $('retourFilm').textContent='Revoir le passage à '+heure(temps.debut)+(meme?'':' · '+nomVersion[aller])
 $('retourFilm').onclick=()=>{
   onglet('plan')
   if(meme)definirPosition(meme.debut,true);else changer(aller,temps.debut,true)
 }
}
function ecouter(){
 if(!voix.paused){stopperJury();return}
 film.pause();stopperJury();voix.currentTime=0
 $('reponse').open=false
 voix.play().catch(()=>{$('compte').textContent='La voix est indisponible. La question reste affichée.'})
}
voix.onplaying=()=>{
 icone('ecouter','pause')
 $('ecouter').querySelector('span').textContent='Arrêter la question'
 $('compte').textContent='À toi après la question.'
}
voix.onended=()=>{
 stopperJury();const start=Date.now()
 const compteur=()=>{$('compte').textContent='Temps de réponse   '+heure((Date.now()-start)/1000)}
 compteur();decompte=setInterval(compteur,500)
}
$('reponse').ontoggle=()=>{if($('reponse').open){stopperJury();$('compte').textContent='Compare ta réponse à cet exemple.'}}
$('avantQ').onclick=()=>afficherQuestion(question-1)
$('apresQ').onclick=()=>afficherQuestion(question+1)
$('melange').onclick=()=>{afficherQuestion(question+1+Math.floor(Math.random()*(cles.length-1)));ecouter()}
$('ecouter').onclick=ecouter
film.onloadedmetadata=()=>{
 if(prochain!==null){film.currentTime=prochain;maj(prochain);prochain=null}
 film.playbackRate=Number($('vitesse').value)
}
film.onplay=()=>{
 masquer();icone('lecture','pause');$('lecture').setAttribute('aria-label','Pause')
 stopperJury();reveil();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)
}
film.onpause=()=>{icone('lecture','play');$('lecture').setAttribute('aria-label','Lire');reveil();cancelAnimationFrame(raf)}
film.ontimeupdate=()=>{if(prochain===null&&!film.seeking)maj(film.currentTime)}
film.onseeked=()=>{if(prochain===null)maj(film.currentTime,true)}
film.onended=()=>{maj(partie.duree);icone('lecture','reprendre');$('lecture').setAttribute('aria-label','Revoir la soutenance')}
film.onvolumechange=son
film.onerror=()=>informer('Le film n’a pas pu être chargé. Vérifie le fichier ou utilise le lien « Film HD » ci-dessous.')
film.onclick=lire
film.ondblclick=plein
$('lecture').onclick=lire;$('couverture').onclick=lire
$('audio').onclick=()=>{if(repetition){repeter();film.muted=false}else film.muted=!film.muted;son()}
$('sousTitres').onclick=sousTitres
$('vitesse').onchange=()=>film.playbackRate=Number($('vitesse').value)
$('exercice').onclick=repeter
$('precedent').onclick=()=>passer(-1);$('suivant').onclick=()=>passer(1)
$('position').oninput=e=>definirPosition(Number(e.target.value))
$('revoir').onclick=()=>definirPosition(partie.plans[scene].debut,true)
$('suite').onclick=continuer
$('grand').onclick=plein;document.onfullscreenchange=etatEcran
ecran.onpointermove=reveil;ecran.onpointerdown=reveil;ecran.onfocusin=reveil
$('taille').onclick=()=>{const actif=$('paroles').classList.toggle('large');active($('taille'),actif);mesurerTexte()}
$('defile').onchange=()=>{if($('defile').checked)mesurerTexte();else pisteLecture.liberer()}
for(const evt of ['wheel','touchmove'])$('paroles').addEventListener(evt,()=>{
 if(!synchronise&&$('defile').checked){
  $('defile').checked=false
  pisteLecture.liberer()
 }
},{passive:true})
for(let el of versions)el.onclick=()=>{if(el.dataset.v!==version)changer(el.dataset.v)}
onglets.forEach((b,i)=>{
 b.onclick=()=>onglet(b.getAttribute('aria-controls'))
 b.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  let j=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowLeft'?2:1))%3
  onglets[j].focus();onglets[j].click()
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&ecran.classList.contains('agrandi')){plein();return}
 if($('association')?.open)return
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,select,summary,textarea')||e.defaultPrevented)return
 if(e.key===' '&&e.target.closest('button,a'))return
 const agir={' ':lire,'k':lire,'f':plein,'m':()=>$('audio').click(),'c':sousTitres,'arrowright':()=>definirPosition(film.currentTime+5),'arrowleft':()=>definirPosition(film.currentTime-5)}
 const fn=agir[e.key.toLowerCase()]
 if(typeof fn==='function'){e.preventDefault();reveil();fn()}
})
let param=lien.searchParams.get('v')
changer(Object.hasOwn(model.versions,param)?param:'quatorze',Number(lien.searchParams.get('t'))||0)

window.liaisonOral={
 video:film,
 voir:()=>({t:film.currentTime||0,max:partie.duree,rate:film.playbackRate,v:version,play:!film.paused&&!film.seeking&&film.readyState>=2,stage:false,hold:!$('autopause').hidden}),
 commande:k=>{
  if(k==='play'&&film.paused)lire()
  if(k==='pause'&&!film.paused)film.pause()
  if(k==='prev')passer(-1)
  if(k==='next'){if(!$('autopause').hidden)continuer();else passer(1)}
  if(k==='replay')definirPosition(partie.plans[scene].debut,true)
 }
}

// L'horloge du lecteur reste la seule référence pour le texte et la projection.
let projecteur=null,voile=false,dernierEtat=0,tailleSync=innerWidth<=940?24:30
const origineProjection=location.protocol==='file:'?'*':location.origin
function syncActiver(on){
 synchronise=on
 document.body.classList.toggle('synchro',on)
 active($('sync'),on)
 $('sync').querySelector('span').textContent=on?'Quitter le prompteur':'Vidéo + prompteur'
 $('cmdSync').hidden=$('guideSync').hidden=$('projectionContinue').hidden=!on
 if(on){
   $('defile').checked=true
   onglet('texte')
   maj(film.currentTime)
   requestAnimationFrame(()=>centrer(true))
 }else{
   $('paroles').style.removeProperty('padding-top')
   if(projecteur&&!projecteur.closed)projecteur.close()
   projecteur=null;voile=false
   maj(film.currentTime);mesurerTexte()
 }
 if(location.protocol!=='file:'){
  const url=new URL(location.href)
  if(on)url.searchParams.set('sync','1');else url.searchParams.delete('sync')
  history.replaceState(null,'',url)
 }
}
function caler(){
 const p=$('paroles')
 if(!synchronise){mesurerTexte();return}
 if(!p.clientHeight)return
 p.style.paddingTop=(p.clientHeight*.34)+'px'
 $('guideSync').style.top=(p.offsetTop+p.clientHeight*.34)+'px'
 mesurerTexte()
}
function reglageSync(taille,decalage){
 tailleSync=Math.max(19,Math.min(62,tailleSync+taille))
 deltaTexte=Math.max(-3,Math.min(3,Math.round((deltaTexte+decalage)*10)/10))
 $('paroles').style.setProperty('--lecture',tailleSync+'px')
 $('delta').textContent=(deltaTexte>0?'+':'')+deltaTexte.toFixed(1).replace('.',',')+' s'
 maj(film.currentTime);caler()
}
$('moins').onclick=()=>reglageSync(-3,0)
$('plus').onclick=()=>reglageSync(3,0)
$('avanceTexte').onclick=()=>reglageSync(0,.2)
$('retardTexte').onclick=()=>reglageSync(0,-.2)
$('sync').onclick=()=>{syncActiver(!synchronise);caler();$('sync').blur()}
new ResizeObserver(caler).observe($('paroles'))
document.fonts.ready.then(caler)
function suivreFilm(saut=false){
 if(!projecteur||projecteur.closed)return
 const s=window.liaisonOral.voir()
 const type=film.ended?'questions':!$('couverture').hidden?'intro':'film'
 projecteur.postMessage({canal:'bpe-scene',acte:'etat',donnee:{version,type,masque:voile,temps:s.t,fin:s.max,joue:s.play,vitesse:s.rate,envoi:Date.now(),saut}},origineProjection)
 dernierEtat=performance.now()
}
function ouvrirProjection(taille='popup,width=1280,height=780'){
 if(projecteur&&!projecteur.closed){projecteur.focus();suivreFilm(true);return}
 // La voix est coupée sur le lecteur et le projecteur pendant la présentation.
 film.muted=true;son();voile=false
 projecteur=window.open('projecteur.html','_blank',taille)
 if(!projecteur)informer('Autorise l’ouverture de la fenêtre du jury dans ton navigateur.')
}
$('projectionContinue').onclick=()=>ouvrirProjection()
addEventListener('message',e=>{
 if(!projecteur||e.source!==projecteur||origineProjection!=='*'&&e.origin!==origineProjection||e.data?.canal!=='bpe-scene')return
 let {acte,donnee}=e.data
 if(acte==='pret'){suivreFilm(true);return}
 if(acte==='erreur')(mac.actif()?mac.message:informer)('Le projecteur ne parvient pas à lire le film.')
 if(acte==='fin'){projecteur=null;return}
 if(acte!=='touche')return
 if(mac.actif()){mac.raccourci(donnee);return}
 if([' ','p'].includes(donnee))lire()
 if(['arrowright','pagedown'].includes(donnee))passer(1)
 if(['arrowleft','pageup'].includes(donnee))passer(-1)
 if(donnee==='r')window.liaisonOral.commande('replay')
 if(donnee==='b'){voile=!voile;suivreFilm()}
})
for(const ev of ['play','playing','pause','waiting','seeked','loadedmetadata','ratechange','ended','emptied'])film.addEventListener(ev,()=>suivreFilm(ev==='seeked'))
film.addEventListener('timeupdate',()=>{if(performance.now()-dernierEtat>650)suivreFilm()})
window.addEventListener('pagehide',()=>{if(projecteur&&!projecteur.closed)projecteur.close()})
if(lien.searchParams.get('sync')==='1'){syncActiver(true);caler()}

// Les six versions gardent leurs propres mots et leurs propres débuts de prise.
const mac=window.installerPrompteur({
 theme:'ml',film,vitesse:$('vitesse'),
 texte:()=>({titre:'Boulangeries · '+nomVersion[version],duree:partie.duree,
   passages:partie.plans.map(p=>({t:p.debut,titre:p.titre})),
   lignes:partie.prises.map(p=>model.cues[p.nom].mots.map(([mot,s])=>[mot,p.voix+s]))}),
 preparer(){
  if(mode==='jury')onglet('plan')
  stopperJury()
  film.muted=true;son();voile=false;suivreFilm(true)
 },
 lire,aller:definirPosition,voix(muet){if(muet!==film.muted)$('audio').click()},
 ecran:()=>projecteur,projeter:ouvrirProjection,
 masquer(b){voile=b;suivreFilm(true)},
 fermer(){
  if(projecteur&&!projecteur.closed)projecteur.close()
  projecteur=null;voile=false;informer('');maj(film.currentTime,true)
 }
})
