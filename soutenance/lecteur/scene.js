'use strict'
const $=id=>document.getElementById(id),v=$('apercu'),recit=window.RECIT
const liste=Object.keys(recit.versions)
const web=location.protocol!=='file:',origine=web?location.origin:'*'
const versionDemandee=new URLSearchParams(location.search).get('v')
$('version').value=liste.includes(versionDemandee)?versionDemandee:'quatorze'
const reserves={stack:['ensemble','Stacking'],reglage:['grille','Grille de réglages'],regions:['regions','Résultats régionaux'],importance:['importance','Importance des variables']}
const vue=document.createElement.bind(document)
const secondes=x=>Math.round(Math.max(0,x))
const repere=t=>temps(Math.floor(t))
function temps(t){let z=secondes(t);return Math.floor(z/60)+':'+String(z%60).padStart(2,'0')}
const copie=(node,text)=>{if(node.textContent!==text)node.textContent=text}
const bouton=(nom,fn)=>{const b=vue('button');b.textContent=nom;b.onclick=fn;return b}
const alerte=s=>{$('alerte').textContent=s;$('alerte').hidden=!s}
let version,montage,etapes,index=-1,suspendu=false,fige=false,fini=false,masque=false,reserve='',positionMemo=0
let ecran=null,relie=false,sequence=0,instant=performance.now(),depuis=0,actif=false,raf=0
let laps=Array(8).fill(0)
let dernierEnvoi=0
const etape=()=>etapes[index]
const lecture=()=>index>=0&&!fini&&!reserve
const enCours=()=>lecture()&&!suspendu
const somme=()=>laps.reduce((a,b)=>a+b,0)
function compter(){
 const maintenant=performance.now()
 if(actif&&lecture())laps[etape().chapitre-1]+=(maintenant-instant)*.001
 instant=maintenant;actif=enCours()
 $('chrono').textContent=temps(somme())
 if(enCours()||lecture()&&suspendu){
  const restant=etape().fin-etape().debut-(somme()-depuis)
  $('cible').textContent=(restant<0?'+':'')+temps(Math.abs(restant))
  $('repere').textContent=restant<0?'Au-delà du repère':'Repère restant'
  $('cible').classList.toggle('depasse',restant<0)
 }
}
function texteEtat(){
 let s=fini?'Discussion':index<0?'Accueil':suspendu?'En pause':fige?'Image maintenue':v.readyState<2?'Chargement…':'Animation en cours'
 if(reserve)s='Visuel de réserve'
 copie($('etat'),s)
 if(lecture())$('progres').style.width=Math.max(0,Math.min(100,(v.currentTime-etape().debut)/(etape().gel-etape().debut)*100))+'%'
 else $('progres').style.width='0%'
}
function contact(on){
 relie=on
 $('connexion').classList.toggle('actif',on)
 $('projeter').textContent=on?'Écran du jury ouvert ↗':'Ouvrir l’écran du jury ↗'
}
function envoyer(saut=false){
 if(!ecran||!relie)return
 if(ecran.closed){contact(false);return}
 const type=reserve?'reserve':fini?'questions':index<0?'intro':'film'
 const donnee={version,type,masque,fiche:reserve,temps:v.currentTime,fin:etape()?.gel||0,joue:enCours()&&!fige&&!v.paused,vitesse:v.playbackRate,envoi:Date.now(),saut}
 ecran.postMessage({canal:'bpe-scene',acte:'etat',donnee},origine)
 dernierEnvoi=performance.now()
}
function ecranJury(){
 if(ecran&&!ecran.closed){ecran.focus();envoyer(true);return}
 ecran=window.open('projecteur.html','_blank','popup,width=1280,height=780')
 if(!ecran)alerte('Le navigateur a bloqué la fenêtre. Autorise les fenêtres pour ce site ou utilise le plein écran local.')
 else alerte('')
}
window.addEventListener('message',e=>{
 if(!ecran||e.source!==ecran||origine!=='*'&&e.origin!==origine||e.data?.canal!=='bpe-scene')return
 const {acte,donnee}=e.data
 if(acte==='pret'){contact(true);envoyer(true)}
 if(acte==='touche')commande(donnee)
 if(acte==='fin')contact(false)
 if(acte==='erreur')alerte('La vidéo du projecteur n’est pas disponible. Vérifie la connexion ou utilise le studio hors ligne.')
})
function arreterAnimation(){
 if(!lecture())return
 fige=true;v.pause()
 if(Math.abs(v.currentTime-etape().gel)>.045)v.currentTime=etape().gel
 texteEtat();envoyer()
}
function suivreDiscours(){
 if(!lecture()||etape().rep.length<2)return
 const i=Math.max(0,etape().rep.findLastIndex(x=>x<=v.currentTime+.01))
 const mots=[...$('discours').querySelectorAll('p:not(.geste)')]
 const actuel=mots[i]
 if(!actuel||actuel.getAttribute('aria-current')==='true')return
 mots.forEach((p,j)=>p.setAttribute('aria-current',String(i===j)))
 const cadre=$('feuille')
 const sommet=actuel.getBoundingClientRect().top-cadre.getBoundingClientRect().top
 if(sommet+actuel.clientHeight>cadre.clientHeight-12||sommet<0)cadre.scrollTop+=sommet-16
}
function verifierImage(){
 if(!enCours()||fige)return
 if(v.currentTime>=etape().gel-.035){arreterAnimation();return}
 texteEtat();suivreDiscours()
 if(performance.now()-dernierEnvoi>1200&&v.readyState>=2&&!v.seeking)envoyer()
 raf=requestAnimationFrame(verifierImage)
}
function animer(a,verif=true){
 const jeton=++sequence
 cancelAnimationFrame(raf)
 const position=()=>{
  if(jeton!==sequence||!lecture())return
  v.playbackRate=Number($('vitesse').value)
  if(Math.abs(a-v.currentTime)>.016)v.currentTime=a
  if(verif)$('fixe').hidden=true
  if(!suspendu&&!fige){
   v.play().then(()=>{
     if(jeton===sequence){verifierImage();envoyer(true)}
   }).catch(err=>{if(err.name!=='AbortError')alerte('Impossible de démarrer le film. Vérifie que tous les fichiers sont accessibles.')})
  }else{v.pause();envoyer(true)}
 }
 if(v.readyState>=1)position()
 else v.addEventListener('loadedmetadata',position,{once:true})
}
function fixe(nom){
 ++sequence;v.pause();cancelAnimationFrame(raf)
 $('fixe').src=nom+'.jpg';$('fixe').hidden=false;envoyer(true)
}
function renduNotes(){
 const corps=$('discours')
 corps.replaceChildren()
 const dire=texte=>{let p=vue('p');p.textContent=texte.replace(/ (?=[?%])/g,'\u202f');corps.append(p)}
 const consigne=s=>{let p=vue('p');p.textContent=s;p.className='geste';corps.append(p)}
 const intervalle=lecture()
 $('pause').disabled=!intervalle
 $('pause').textContent=suspendu?'Reprendre':'Pause'
 $('arriere').disabled=index<0&&!reserve
 $('rejouer').disabled=!intervalle
 $('bilan').disabled=index<0
 $('version').disabled=$('pas').disabled=index>=0||Boolean(reserve)
 $('next').disabled=suspendu&&!reserve&&intervalle
 $('next').innerHTML=reserve?'Retour au film <span>↩</span>':fini?'Voir le bilan':index<0?'Commencer <span>→</span>':index===etapes.length-1?'Conclure <span>→</span>':'Suite <span>→</span>'
 $('detail').textContent=intervalle?'Étape '+(index+1)+' / '+etapes.length+'   ·   '+repere(etape().debut):'Projection silencieuse'
 $('cible').classList.remove('depasse')
 $('cible').textContent=temps(montage.duree)
 $('repere').textContent='Film de référence'
 if(reserve){
  const [code,titre]=reserves[reserve],q=recit.plans[code]
  $('numero').textContent='En réserve'
  $('sujet').textContent=titre
  dire(q[4]);dire(q[5]);consigne(q[3])
  $('futur').textContent='Reviens au film pour retrouver le fil de ta présentation.'
 }else if(fini){
  $('numero').textContent='Après la conclusion'
  $('sujet').textContent='Laisser la parole au jury'
  dire('Écoute la question jusqu’au bout. Donne d’abord ta réponse, puis appuie-la sur une observation du projet.')
  consigne('Les quatre visuels de réserve restent disponibles sous le plan. Le chrono s’est arrêté.')
  $('futur').textContent='Le bilan reste sur cet écran.'
 }else if(index<0){
  $('numero').textContent='Avant de commencer'
  $('sujet').textContent='Les notes restent ici.'
  dire('Déplace la fenêtre du jury sur le projecteur. Appuie sur F pour le plein écran.')
  dire('Espace lance l’animation. La dernière image reste visible jusqu’au prochain appui.')
  consigne('Sur un seul écran, répète directement ici, sans son.')
  $('futur').textContent='Pour ouvrir, présente les deux villages sans donner la réponse.'
 }else{
  const pas=etape(),n=recit.plans[pas.scene]
  $('numero').textContent='Chapitre '+pas.chapitre+'   /   '+recit.titres[pas.chapitre-1][1]
  $('sujet').textContent=n[1]
  pas.lignes.forEach(dire);consigne(n[3])
  const suite=etapes[index+1]
  $('futur').textContent=suite?'Ensuite   ·   '+(suite.scene===pas.scene?suite.lignes[0].split(/[.!?]/)[0].slice(0,98):recit.plans[suite.scene][1]):'Ensuite   ·   Questions du jury'
 }
 $('feuille').scrollTop=0;corps.scrollTop=0
 ;[...$('chapitres').children].forEach((b,i)=>b.setAttribute('aria-current',String(intervalle&&etape().chapitre===i+1)))
 ;[...$('reserves').children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===reserve)))
 texteEtat()
}
function aller(i){
 compter()
 index=Math.max(-1,Math.min(etapes.length,i));suspendu=false;fige=false;reserve='';fini=index===etapes.length
 depuis=somme();actif=enCours()
 if(index<0)fixe('couverture')
 else if(fini)fixe('fin')
 else animer(etape().debut)
 renduNotes();compter()
}
function avance(){
 if(reserve)afficherReserve(reserve)
 else if(fini)ouvrirBilan()
 else if(!suspendu)aller(index+1)
}
function retour(){
 if(reserve)afficherReserve(reserve)
 else if(index>=0)aller(index-1)
}
function rejouer(){
 if(!lecture())return
 compter();fige=false;suspendu=false;actif=true
 animer(etape().debut);renduNotes();compter()
}
function pause(){
 if(!lecture())return
 compter();suspendu=!suspendu;actif=enCours()
 if(suspendu){v.pause();envoyer()}
 else if(!fige)animer(v.currentTime)
 renduNotes();compter()
}
function volet(){
 masque=!masque;$('noir').hidden=!masque;$('masque').setAttribute('aria-pressed',String(masque));$('masque').textContent=masque?'Rétablir l’image':'Écran noir';envoyer()
}
function afficherReserve(cle){
 compter()
 if(reserve===cle){
  reserve='';actif=enCours()
  if(lecture())animer(positionMemo)
  else fixe(fini?'fin':'couverture')
 }else{
  if(!reserve)positionMemo=v.currentTime
  reserve=cle;actif=false;fixe(cle)
 }
 renduNotes();compter()
}
function initialiser(){
 if(masque)volet()
 index=-1;fini=false;suspendu=false;fige=false;reserve='';actif=false;laps.fill(0);depuis=0
 version=$('version').value;montage=recit.versions[version]
 const lignes=montage[$('pas').value]
 etapes=lignes.map((a,i)=>{
   const fin=lignes[i+1]?.debut??montage.duree
   const gel=fin-(i===lignes.length-1?1.25:.18)
   const prises=montage.prises.filter(p=>p.debut>=a.debut&&p.debut<fin)
   const textes=prises.map(p=>p.texte)
   return {scene:a.scene,chapitre:recit.plans[a.scene][0],debut:a.debut,fin,gel,lignes:textes,rep:prises.map(p=>p.debut)}
 })
 v.src=version+'.mp4';v.muted=true;v.load()
 $('seul').href='prompteur.html?v='+version; $('studio').href='index.html?v='+version
 $('chapitres').replaceChildren()
 montage.chapitres.forEach((ch,i)=>{
   const b=bouton('',()=>aller(etapes.findIndex(e=>e.chapitre===i+1)))
   const n=vue('span');n.textContent=repere(ch.debut)
   const label=vue('strong');label.textContent=recit.titres[i][1]
   b.append(n,label);$('chapitres').append(b)
 })
 if(web){let url=new URL(location.href);url.searchParams.set('v',version);history.replaceState(null,'',url)}
 aller(-1)
}
function statistiques(){
 return montage.chapitres.map((c,i)=>{let cible=(montage.chapitres[i+1]?.debut??montage.duree)-c.debut
  return {nom:recit.titres[i][1],valeur:laps[i],cible}
 })
}
function ouvrirBilan(){
 if(index<0)return
 if(enCours())pause()
 const liste=statistiques(),max=Math.max(...liste.flatMap(e=>[e.valeur,e.cible]))
 $('total').textContent=temps(somme())+' de parole pour un film de '+temps(montage.duree)+'.'
 $('barres').replaceChildren()
 for(const e of liste){
  let r=vue('div');r.className='barre'
  let n=vue('b');n.textContent=e.nom
  let duo=vue('div')
  for(const k of ['valeur','cible']){let ligne=vue('i');ligne.style.width=e[k]*100/max+'%';duo.append(ligne)}
  let z=vue('time');z.textContent=(e.valeur>0?temps(e.valeur):'—')+' / '+temps(e.cible)
  r.append(n,duo,z);$('barres').append(r)
 }
 const vus=liste.filter(e=>e.valeur>.1).sort((a,b)=>(b.valeur-b.cible)-(a.valeur-a.cible))
 const grand=vus[0]
 $('analyse').textContent=!grand?'Commence l’exposé pour mesurer ton rythme.':grand.valeur-grand.cible>1?('Le plus grand dépassement concerne le chapitre « '+grand.nom+' » (+'+temps(grand.valeur-grand.cible)+').'):vus.length===8?'Chaque chapitre est resté dans sa durée indicative.':'Cet essai couvre '+vus.length+' chapitre'+(vus.length>1?'s':'')+' sur 8.'
 $('resultats').showModal()
}
function exporter(){
 const d=statistiques()
 const texte='Chapitre,Temps actif (s),Durée indicative (s)\n'+d.map(e=>[e.nom,e.valeur.toFixed(2),e.cible.toFixed(2)].join(',')).join('\n')+'\n'
 const f=URL.createObjectURL(new Blob(['\ufeff',texte],{type:'text/csv;charset=utf-8'})),l=vue('a')
 l.href=f;l.download='Repetition-'+version+'.csv';l.click();setTimeout(()=>URL.revokeObjectURL(f),3000)
}
async function plein(){
 if(document.fullscreenElement)await document.exitFullscreen()
 else if($('image').requestFullscreen)await $('image').requestFullscreen()
 else $('image').classList.toggle('plein')
}
function commande(k){
 if($('resultats').open||$('effacer').open)return
 const map={' ':avance,arrowright:avance,pagedown:avance,arrowleft:retour,pageup:retour,p:pause,r:rejouer,b:volet,f:plein}
 if(Object.hasOwn(map,k)){map[k]();return true}
}
document.addEventListener('click',e=>{if(e.detail>0)e.target.closest('button')?.blur()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$('image').classList.remove('plein');return}
 if(e.repeat||e.altKey||e.metaKey||e.ctrlKey||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return
 if(e.key===' '&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
 if(commande(e.key.toLowerCase()))e.preventDefault()
})
for(const [cle,[code,nom]] of Object.entries(reserves)){
 let b=bouton(nom,()=>afficherReserve(cle));b.dataset.id=cle;$('reserves').append(b)
}
$('projeter').onclick=ecranJury;$('pause').onclick=pause;$('masque').onclick=volet;$('agrandir').onclick=plein
$('bilan').onclick=ouvrirBilan;$('export').onclick=exporter;$('reprendre').onclick=()=>$('resultats').close()
$('arriere').onclick=retour;$('next').onclick=avance;$('rejouer').onclick=rejouer
$('version').onchange=$('pas').onchange=initialiser
$('vitesse').onchange=()=>{v.playbackRate=Number($('vitesse').value);envoyer()}
$('reset').onclick=()=>{if(somme()>.1){if(enCours())pause();$('effacer').showModal()}else initialiser()}
$('annuler').onclick=()=>$('effacer').close()
$('valider').onclick=()=>{$('effacer').close();initialiser()}
v.onerror=()=>alerte('Impossible de lire la vidéo. Garde les fichiers du studio ensemble ou vérifie la connexion.')
v.ontimeupdate=()=>{if(!v.seeking&&enCours()&&!fige&&v.currentTime>=etape().gel-.035)arreterAnimation()}
window.addEventListener('pagehide',()=>{if(ecran&&!ecran.closed)ecran.close()})
setInterval(()=>{compter();if(relie&&ecran?.closed)contact(false);if(!document.hidden)texteEtat()},175)
initialiser()

window.liaisonOral={
 video:v,
 voir:()=>({t:index<0?0:fini?montage.duree:v.currentTime||0,max:lecture()?etape().gel:montage.duree,rate:v.playbackRate,v:version,play:enCours()&&!fige&&!v.paused&&!v.seeking&&v.readyState>=2,stage:true,hold:fige&&!suspendu||!!reserve}),
 commande:k=>{
  if($('resultats').open||$('effacer').open)return
  if(k==='play'){if(fini)aller(0);else if(suspendu)pause();else if(index<0||fige)avance()}
  if(k==='pause'&&enCours())pause()
  if(k==='prev')retour()
  if(k==='next')avance()
  if(k==='replay')rejouer()
 }
}
