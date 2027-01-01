import * as C from './calage.js'
import {joindre,domaine} from './liaison.js'
const $=k=>document.getElementById(k),D=window.RECIT,reduce=matchMedia('(prefers-reduced-motion: reduce)')
const get=(k,v)=>{try{return localStorage.getItem('ml-oral:'+k)??v}catch{return v}}
const save=(k,v)=>{try{localStorage.setItem('ml-oral:'+k,v)}catch{}}
const h=new URLSearchParams(location.hash.slice(1)),params=new URLSearchParams(location.search)
let cle=h.get('s')||'',version='',montage,prises=[],mots=[],spans=[],lignes=[],blocs=[],actuel=-1,precedente=-1,affiche=null
let taille=+get('taille',innerWidth<365?29:36),decalage=+get('decalage',0),vitesse=+get('vitesse',1),niveau=cle?'plein':get('niveau','plein')
let remote=null,lien=null,vu=0,lie=false,ts=0,offset=0,essais=[],fin=false,veille=null,chronoCache,impose=false,connexion=false
let local={t:0,play:false,ts:performance.now(),rate:vitesse},borne=-1,invite=false
const heure=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const maj=(k,s)=>{if($(k).textContent!==s)$(k).textContent=s}
const limite=(x,a,b)=>Math.min(b,Math.max(a,x))
const courant=t=>Math.max(0,prises.findLastIndex(a=>a.debut<=t+.0001))
const temps=()=>lie&&remote?limite(remote.t+(remote.play?(Date.now()+offset-remote.ts)*.001*remote.rate:0),0,remote.max):limite(local.t+(local.play?(performance.now()-local.ts)*.001*local.rate:0),0,montage.duree)
const joue=()=>lie?remote.play:local.play
function aller(t,play){
 t=limite(t,0,montage.duree)
 local={t,play,ts:performance.now(),rate:vitesse}
 borne=courant(t)
 invite=false
}
function mesurer(){
 document.documentElement.style.setProperty('--taille',taille+'px')
 lignes=C.lignes(mots.map((m,i)=>({...m,y:spans[i].offsetTop})))
}
function texte(){
 let clef=niveau
 spans.forEach((s,i)=>{
  const mot=mots[i].m
  let trou=clef==='memoire'||clef==='trous'&&i%3===2
  s.className='mot'+(trou?' masque':'')
  s.textContent=clef==='initiales'?mot.replace(/^(\p{L})[\p{L}\p{M}’'-]+/u,'$1…'):mot
 })
 actuel=-1;precedente=-1;mesurer()
}
function choisir(v){
 version=Object.hasOwn(D.versions,v)?v:'quatorze';montage=D.versions[version]
 $('version').value=version;save('v14',version)
 if($('studio')){
  const base=location.hostname==='oral-ml.altorbe.com'?'/studio/':'index.html'
  $('studio').href=base+'?mac=1&v='+version
 }
 $('texte').replaceChildren();$('chapitres').replaceChildren()
 prises=[];mots=[];blocs=[];spans=[];affiche=null;aller(0,false)
 for(const [i,a] of montage.prises.entries()){
  const p=document.createElement('p'),c=D.cues[a.nom],fin=a.voix+c.cc.at(-1)[1]
  if(i&&montage.prises[i-1].scene!==a.scene)p.className='partie'
  prises.push({debut:a.debut,fin,parole:a.voix})
  for(const [j,[m,z]] of c.mots.entries()){
   const sp=document.createElement('span');spans.push(sp)
   sp.textContent=m;p.append(sp,' ')
   mots.push({m,d:a.voix+z,f:j+1<c.mots.length?Math.min(a.voix+c.mots[j+1][1],a.voix+z+1):fin,phrase:i})
  }
  blocs.push(p);$('texte').append(p)
  const btn=document.createElement('button'),t=document.createElement('span')
  t.textContent=heure(a.debut)
  btn.append(t,a.texte.slice(0,71)+(a.texte.length>71?'…':''))
  btn.onclick=()=>{if(lie)return;aller(a.debut,false);affiche=a.debut;$('choix').close();fermerReglages();barre()}
  $('chapitres').append(btn)
 }
 texte();recalculer();barre()
}
async function allumer(){
 if(veille&&!veille.released||document.hidden)return
 try{veille=await navigator.wakeLock?.request('screen')}catch{}
}
function barre(){
 document.body.classList.remove('lecture')
 clearTimeout(chronoCache)
 if(joue()&&$('reglages').hidden&&!$('choix').open)chronoCache=setTimeout(()=>{if(joue())document.body.classList.add('lecture')},3500)
}
function fermerReglages(){$('reglages').hidden=true;impose=false;barre()}
function reglage(){
 $('reglages').hidden=!$('reglages').hidden
 impose=!$('reglages').hidden;barre()
}
function action(k){
 allumer();fermerReglages()
 if(lie){lien.envoyer({k});return}
 let t=temps(),i=courant(t)
 if(k==='play')aller(t>=montage.duree-.01?0:invite?(prises[i+1]?.debut??0):t,true)
 if(k==='pause')aller(t,false)
 if(k==='replay')aller(prises[i].debut,true)
 if(k==='prev'||k==='next'){let n=limite(i+(k==='next'?1:-1),0,prises.length-1);aller(prises[n].debut,joue())}
 barre()
}
function basculer(){action(joue()?'pause':lie&&remote.hold?'next':'play')}
function rafraichir(){
 const t=temps(),i=courant(t),play=joue()
 maj('temps',heure(t>=montage.duree-.05?Math.round(montage.duree):t)+' / '+heure(Math.round(montage.duree)))
 maj('origine',(lie?'Synchronisé':'Autonome')+' · '+(i+1)+' / '+prises.length)
 maj('action',play?'Pause':(lie&&remote.hold||invite)?'Suite':t>=montage.duree-.02?'Repartir':t<.02?'Lancer':'Reprendre')
 if($('studio'))$('studio').hidden=!!cle||play||!$('reglages').hidden
 maj('message',play?'':lie?(remote.hold?'Image maintenue · à toi de continuer':'Le Mac pilote le film'):(invite?'Fin du passage. Rejoue-le ou passe à la suite.':D.plans[montage.prises[i].scene][1]))
 $('libre').hidden=lie;$('options').hidden=lie
 $('alerte').hidden=!cle||lie
 if(cle&&!lie)maj('alerte',connexion?'En attente du Mac · lecture autonome possible':'Réseau coupé · le texte peut continuer seul')
 maj('decale',decalage?'Texte '+(decalage>0?'en avance':'en retard')+' de '+Math.abs(decalage).toFixed(1).replace('.',',')+' s':'Texte calé sur le film')
 $('version').disabled=lie;$('chapitres').hidden=lie;$('detacher').hidden=!cle
 maj('avert',lie?'Pour changer de version, utilise le Mac.':'')
}
function debrancher(){
 if(lie){
  const t=temps(),play=remote.play
  lie=false;aller(t,play);barre()
 }
 essais=[];rafraichir()
}
function recevoir(o){
 if(o.k==='fin'){debrancher();cle='';lien.quitter();return}
 if(o.k!=='etat')return
 let now=Date.now()
 if(o.echo!==null&&now-o.echo<3000&&now>=o.echo){
  essais.push({part:o.echo,revient:now,mac:o.ts});essais=essais.slice(-15)
  offset=C.ecartHorloges(essais).ecart
 }else if(!essais.length)offset=o.ts-now
 const avant=joue(),change=!lie||version!==o.v
 if(version!==o.v)choisir(o.v)
 vu=performance.now();remote=o;lie=true
 if(change||avant!==o.play){barre();allumer()}
 if(change){fermerReglages();$('choix').close()}
 rafraichir()
}
function connecter(){
 if(!/^[a-f0-9]{48}$/.test(cle)){cle='';return}
 const ping=()=>lien?.envoyer({k:'ping',ts:Date.now()})
 lien=joindre('mobile',cle,recevoir,x=>{
  connexion=x;if(!x){debrancher();return}
  ts=performance.now();ping();for(let i=1;i<=4;i++)setTimeout(ping,160*i)
 })
 setInterval(()=>{
  if(!cle)return
  if(lie&&performance.now()-vu>4500)debrancher()
  if(connexion&&performance.now()-Math.max(vu,ts)>15000)lien.reouvrir()
  if(connexion)ping()
 },1800)
}
function boucle(now){
 const t=temps()
 if(!lie&&local.play){
   let finPrise=prises[borne+1]?.debut??montage.duree
   if(($('boucle').checked||$('stop').checked)&&t>=finPrise-.04){
     if($('boucle').checked)aller(prises[borne].debut,true)
     else{aller(finPrise-.06,false);invite=true;barre()}
   }else if(t>=montage.duree){aller(montage.duree,false);barre()}
 }
 const cible=limite(t+decalage,0,lie?remote.max:invite?local.t:montage.duree),dt=Math.min(.3,(now-(boucle.avant??now))*.001)
 boucle.avant=now
 affiche=C.rattraper(affiche,cible,dt,joue()?dt*(lie?remote.rate:vitesse):0)
 const k=mots.findLastIndex(m=>m.d<=affiche),i=courant(affiche)
 if(k!==actuel){
   if(actuel>=0)spans[actuel].classList.remove('ici','aide')
   for(let j=Math.max(0,Math.min(k,actuel));j<=Math.max(k,actuel);j++)spans[j].classList.toggle('dit',j<k)
   if(k>=0)spans[k].classList.add('ici')
   actuel=k
 }
 if(precedente!==i){blocs[precedente]?.classList.remove('ici');blocs[i].classList.add('ici');precedente=i}
 let y=reduce.matches?lignes.findLast(l=>l.d<=affiche)?.y??0:C.hauteur(lignes,affiche)
 $('texte').style.transform='translate3d(0,'+(-y)+'px,0)'
 const s=joue()?C.silence(silences,affiche):null
 $('silence').hidden=!s
 if(s){$('silence').style.setProperty('--part',s.part);maj('reste',Math.ceil(s.reste))}
 requestAnimationFrame(boucle)
}
let silences=[]
function recalculer(){silences=prises.map(a=>({debut:a.parole,fin:a.fin}))}
$('version').onchange=()=>{choisir($('version').value);recalculer()}
$('menu').onclick=()=>{$('choix').showModal();barre()}
$('detacher').onclick=()=>{debrancher();cle='';lien?.quitter();history.replaceState(null,'',location.pathname);$('choix').close();fermerReglages()}
$('action').onclick=basculer;$('opts').onclick=reglage
for(let k of ['prev','next','replay'])$(k).onclick=()=>action(k)
for(let [k,i] of [['petit',-1],['grand',1],['tard',-1],['tot',1]])$(k).onclick=()=>{
 if(k==='petit'||k==='grand'){taille=limite(taille+i*4,20,72);save('taille',taille);mesurer()}
 else{decalage=limite(Math.round((decalage+i*.2)*10)/10,-3,3);save('decalage',decalage)}
 rafraichir()
}
$('vitesse').value=String(vitesse)
$('vitesse').onchange=()=>{const t=temps(),play=joue();vitesse=Number($('vitesse').value);save('vitesse',vitesse);aller(t,play)}
$('niveau').value=niveau
$('niveau').onchange=()=>{niveau=$('niveau').value;save('niveau',niveau);texte()}
$('stop').checked=get('stop','0')==='1'
$('stop').onchange=()=>{save('stop',$('stop').checked?'1':'0');if($('stop').checked)$('boucle').checked=false;borne=courant(temps())}
$('boucle').onchange=()=>{if($('boucle').checked)$('stop').checked=false;borne=courant(temps())}
// WebKit ne synthétise pas toujours un clic sur un mot qui continue à défiler.
// Le relâchement du doigt suffit pour revoir les commandes, sans agir sur le film.
document.addEventListener('pointerup',e=>{
 if(e.isPrimary && e.pointerType!=='mouse' && document.body.classList.contains('lecture'))barre()
},{passive:true})
document.addEventListener('click',e=>{
 allumer()
 if(!e.target.closest('button,input,select,label,dialog,#reglages')){
   if(impose)fermerReglages();else barre()
 }
 if(e.target.closest('#action')&&!document.fullscreenElement)document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})
})
document.onkeydown=e=>{
 if(e.target.closest('input,select,button')||$('choix').open)return
 const f={' ':basculer,ArrowRight:()=>action('next'),ArrowLeft:()=>action('prev'),r:()=>action('replay'),ArrowDown:()=>spans[Math.max(0,actuel)]?.classList.add('aide')}[e.key]
 if(f){e.preventDefault();f()}
}
addEventListener('resize',mesurer)
window.addEventListener('offline',debrancher)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){mesurer();allumer();essais=[]}})
choisir(h.get('v')||params.get('v')||get('v14','quatorze'));recalculer()
document.fonts.ready.then(mesurer)
connecter();rafraichir();requestAnimationFrame(boucle);setInterval(rafraichir,170)
setInterval(()=>{if(lie||joue())allumer()},7000)
if(location.origin===domaine&&'serviceWorker' in navigator)navigator.serviceWorker.register('/service.js').catch(()=>{})

window.lectureML={temps}
