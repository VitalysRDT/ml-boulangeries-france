import {ico,esc,$,$$,brand,doc,canal,openTab} from './commun.js';
import {player,activerFilm} from './films.js';
import {lecteur,activerLecteur} from './code.js';
import {etat,marquer,garder,ouvrir,exporter,importer,reinitialiser,persistant} from './etat.js';

export function construire({pages={},after={},noms={},plein=false,navExtra=()=>{},recherche=()=>{}}={}){
 let cleaner;
 document.body.insertAdjacentHTML('beforeend','<dialog id="overlay" aria-label="Détail"></dialog>');
 const nav=plein?[['parcours','home','Parcours'],['code','code','Code'],['films','films','Films'],['exercices','quiz','Exercices'],['oral','mic','Oral'],['lexique','gloss','Lexique']]:[['films','films','Films'],['code','code','Code commenté']];
 const liens=nav.map(([key,icon,nom])=>'<a data-route="'+key+'" href="#'+key+'">'+ico(icon,17)+'<span>'+nom+'</span></a>').join('');
 const premier=plein?'parcours':'films';
 $('#haut').innerHTML='<header><nav class="wrap"><a href="#'+premier+'" class="brand">'+brand+'<b>Boulangeries<small>Apprentissage automatique</small></b></a><div class="topNav">'+liens+'</div><div class="push tools">'+(plein?'<button class="iconBtn" id="trouver" aria-label="Rechercher" title="Rechercher (Ctrl ou ⌘ K)">'+ico('search')+'</button>':'')+(plein?'<a class="source ressLink" aria-label="Ressources, mémento et exercices Python" title="Fiches et TP" href="#ressources">'+ico('download',16)+'<span>Fiches et TP</span></a>':'<a class="source" href="'+canal+'"'+openTab+'>Projet '+ico('external',16)+'</a>')+'<button type="button" class="iconBtn" id="mesReglages" aria-label="Ma progression" title="Ma progression">'+ico('save',18)+'</button></div></nav></header>';
 const dlg=$('#overlay');
 if(plein){$('#trouver').onclick=()=>recherche(dlg);document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(dlg.open)dlg.close();recherche(dlg)}})}
 $('#mesReglages').onclick=()=>{
 const nn=o=>Object.keys(o).length;
 ouvrir(dlg,'<div class="pref"><h2>Ma progression</h2><p>'+(persistant?'Les données restent dans ce navigateur. Exporte ta progression pour la reprendre sur un autre appareil.':'Le stockage local est indisponible. Exporte une copie avant de fermer cette page.')+'</p><ul><li>'+nn(etat.lu)+' leçons terminées</li><li>'+nn(etat.line)+' lignes de code comprises</li><li>'+nn(etat.marked)+' lignes à revoir</li><li>'+nn(etat.videos)+' films terminés</li><li>'+Object.values(etat.quiz).filter(x=>x===1).length+' exercices réussis</li></ul><div><button id="sauver" class="btn slim">'+ico('download',16)+' Exporter</button> <button id="retablir" class="btn slim muted">Importer</button><input id="fichierEtat" type="file" accept=".json,application/json" hidden></div><p role="status" id="msgEtat"></p><button id="effacerEtat" class="danger">Réinitialiser la progression</button></div>',d=>{
 $('#sauver',d).onclick=exporter;$('#retablir',d).onclick=()=>$('#fichierEtat',d).click();
 $('#fichierEtat',d).onchange=async e=>{try{if(await importer(e.target.files[0])){d.close();go()}}catch{$('#msgEtat',d).textContent='Ce fichier ne contient pas une progression reconnue.'}};
 $('#effacerEtat',d).onclick=()=>{if(reinitialiser()){d.close();go()}}
 })
 };
 const meta={code:'Code commenté',films:'Vidéos de cours',...noms};
 const retour={};
 function go(){
   const ancien=$('.pageLecon');
   if(ancien)retour[ancien.dataset.chap]=scrollY;
   if(dlg.open)dlg.close();cleaner?.();cleaner=undefined;
   let [r,k,l]=location.hash.slice(1).split('/');
   if(!nav.some(([key])=>key===r)&&!Object.hasOwn(pages,r))r=premier;
   let current=r==='cours'?'parcours':r;
   for(let a of $$('.topNav a')){if(current===a.dataset.route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
   document.body.dataset.view=r;document.body.classList.toggle('complet',plein);
   const main=$('#cours');main.innerHTML=r==='films'?player(k,l,plein):r==='code'?lecteur(k,l,plein):pages[r]?.(k,l)||'';
   scrollTo(0,0);
   if(r==='films')activerFilm(k,l,id=>marquer('videos',id));
   else if(r==='code')cleaner=activerLecteur();
   else if(after[r])cleaner=after[r](k,l);
   document.title=(r==='cours'||r==='films'?$('h1',main)?.innerText:meta[r]||'Parcours')+' · Boulangeries';
   navExtra(r,k,l);
   if(r==='cours'&&retour[k]&&!l&&history.state?.revient){requestAnimationFrame(()=>scrollTo(0,retour[k]))}
   if(r==='cours'&&!l)history.replaceState({revient:true},'',location.href)
 }
 addEventListener('hashchange',go);
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href^="#"]');
   if(a&&a.hash===location.hash&&!e.defaultPrevented&&a.getAttribute('href')!=='#cours'&&!e.metaKey&&!e.ctrlKey){e.preventDefault();go()}
 });
 go();
}
