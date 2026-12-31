'use strict'
const $=k=>document.getElementById(k)
const e=(tag,contenu='',nom='')=>{let a=document.createElement(tag);a.className=nom;a.textContent=contenu.replace(/ (?=[?%;])/g,'\u202f');return a}
const A=window.AUDIT,cle='oral-bpe-2025-notions-v1'
const norm=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'')
let deja=new Set(),mode='film',chap='*',audio,unique=''
try{deja=new Set(JSON.parse(localStorage.getItem(cle)||'[]'))}catch{}
function progression(){
 $('compteur').textContent=deja.size+' / '+A.fiches.length+' réponses maîtrisées'
 $('jauge').value=deja.size
}
const min=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
const appui=(t,f,n)=>{let b=e('button',t,n);b.onclick=f;return b}
function montrer(k){chap=k;unique='';if(k==='P')mode='film';if(k==='*')$('chercher').value='';afficher()}
const enTete=c=>(c==='P'?'Projet':'Support 0'+c)
for(let [k,v] of Object.entries(A.titres)){
 let b=appui(v,()=>montrer(k))
 b.id='matiere'+k;b.prepend(e('span',k==='P'?'P':'0'+k));$('sommaire').append(b)
}
function renvoi(a){
 let art=e('article','','notion')
 const lien=e('a','','extrait')
 lien.href='index.html?v=quatorze&t='+a.t
 let colonne=e('div')
 colonne.append(e('b',a.titre),e('span',enTete(a.c)+' · p. '+a.p+'   /   Carnet '+a.preuve))
 lien.append(e('time',min(a.t)),colonne)
 let d=e('details');d.append(e('summary','Lire le passage'),e('p',a.citation))
 art.append(lien,d);return art
}
function reponse(f){
 const art=e('article','','notion'+(unique?' solo':'')),top=e('header'),co=e('div','','entrainer')
 top.append(e('span',enTete(f.chapitre)+' · p. '+f.pages),f.statut==='projet'?e('strong','Dans le projet'):e('strong','Pour aller plus loin','plus'))
 const parole=e('audio');parole.controls=true;parole.hidden=true;parole.preload='none'
 const exp=e('p',f.texte,'reponse');exp.hidden=true
 const lire=appui('Écouter',()=>{
   if(audio&&audio!==parole)audio.pause()
   if(!parole.src)parole.src='reponses/'+f.code+'.mp3'
   parole.hidden=false;audio=parole
   if(parole.paused)parole.play().catch(()=>{if(parole.error){exp.hidden=false;lire.textContent='Indisponible'}});else parole.pause()
 })
 parole.onplay=()=>{if(audio&&audio!==parole)audio.pause();audio=parole;lire.textContent='Pause'}
 parole.onpause=()=>lire.textContent='Écouter'
 parole.onended=()=>lire.textContent='Réécouter'
 const voir=appui('Voir la réponse',()=>{
   exp.hidden=!exp.hidden
   voir.textContent=exp.hidden?'Voir la réponse':'Masquer la réponse'
   voir.setAttribute('aria-expanded',String(!exp.hidden))
 },'voir');voir.setAttribute('aria-expanded','false')
 const check=e('label','Je sais répondre'),caseOk=e('input');caseOk.type='checkbox';caseOk.checked=deja.has(f.code)
 caseOk.onchange=()=>{
   if(caseOk.checked)deja.add(f.code);else deja.delete(f.code)
   try{localStorage.setItem(cle,JSON.stringify([...deja]))}catch{}
   progression()
 }
 check.prepend(caseOk);co.append(lire,voir,check)
 art.append(top,e('h3',f.question),co,parole,exp)
 return art
}
function afficher(){
 if(audio)audio.pause()
 const n=norm($('chercher').value)
 for(let btn of ['film','fiches'])$(btn).setAttribute('aria-pressed',String(mode===btn))
 for(let k of Object.keys(A.titres))$('matiere'+k).setAttribute('aria-pressed',String(chap===k))
 const estFilm=mode==='film'
 let src=estFilm?A.liens:A.fiches
 const ret=src.filter(f=>{
   if(unique)return f.code===unique
   let k=String(estFilm?f.c:f.chapitre)
   return (chap==='*'||chap===k)&&norm(A.titres[k]+(estFilm?f.titre+f.citation+f.preuve:f.question+f.texte)).includes(n)
 })
 $('intro').textContent=estFilm?'Clique sur un temps pour ouvrir le bon passage. Les numéros renvoient aux PDF du cours et aux cellules exécutées.':'Les méthodes citées comme pistes de comparaison n’ont pas toutes été essayées. Chaque exemple précise ce que tu peux défendre.'
 const resultat=$('sortie');resultat.replaceChildren()
 if(!ret.length){
  const retour=appui('Effacer les filtres',()=>montrer('*'),'voir')
  resultat.append(e('p','Aucun résultat dans cette sélection.'),retour)
 }
 let precedent
 for(const a of ret){
   let k=String(estFilm?a.c:a.chapitre)
   if(precedent!==k){resultat.append(e('h2',A.titres[k]));precedent=k}
   resultat.append(estFilm?renvoi(a):reponse(a))
 }
 progression()
}
$('chercher').oninput=()=>{unique='';afficher()}
$('tous').onclick=()=>montrer('*')
$('fiches').onclick=()=>{mode='fiches';if(chap==='P')chap='*';unique='';afficher()}
$('film').onclick=()=>{mode='film';unique='';afficher()}
$('tirage').onclick=()=>{
 mode='fiches'
 const candidats=A.fiches.filter(x=>!deja.has(x.code)&&x.code!==unique)
 const pool=candidats.length?candidats:A.fiches.filter(x=>x.code!==unique)
 unique=pool[Math.floor(Math.random()*pool.length)].code;chap='*';$('chercher').value=''
 afficher();$('sortie').scrollIntoView({block:'nearest'})
}
if(location.hash==='#entrainement')mode='fiches'
afficher()
