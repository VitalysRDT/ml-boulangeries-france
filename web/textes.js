import {tpLesson} from './ressources.js';
import {ico,esc,$,$$,pad,pct,fmt,doc,canal,openTab,lineLink,raccourci} from './commun.js';
import {codes} from './code.js';
import contenu from '../.contenu/cours.json';
import {etat,garder,marquer,ajouterZoom,ouvrir} from './etat.js';
import {carteFilm} from './films.js';
import {montrerBourg,activerBourg} from './maquette.js';
import {labo} from './labs.js';
import katex from 'katex';
export const {cours,questions,lexique}=contenu;
export const titreCourt=['La prédiction','Les bases de Python','Tableaux et index','Jointure et cible','Le test à part','Le pipeline','Statistiques','K-means et ACP','F1 et courbes','La logistique','Les deux boucles','Les ensembles','Réglages et tirages','Les courbes d’apprentissage','Le test de l’Ouest','Les neuf essais','La reproduction','La soutenance'];
export const refs={P:'74823','01':'65824','02':'65825','03':'66011','04':'66012','05':'66013'};
const sujet={P:'Projet','01':'Introduction','02':'Projet de bout en bout','03':'Classification','04':'Modèles linéaires','05':'Ensembles'};
export const lienMoodle=(k,pages)=>'<a href="https://moodle.imt-atlantique.fr/mod/resource/view.php?id='+refs[k]+'"'+openTab+'>'+sujet[k]+' · p. '+esc(pages)+' '+ico('external',12)+'</a>';
export const inline=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
export const ptrLink=(ptr,txt)=>{const [k,i]=ptr.split('/');return lineLink(k,+i,txt)};
export const chLink=(ch,txt)=>'<a class="linelink" href="#cours/'+ch+'">'+ico('book',15)+esc(txt||('Leçon '+ch))+'</a>';
const groupes=[['Démarrer','Comprendre ce qu’on cherche et lire Python.',1,3],['Préparer les données','De la première jointure aux profils de communes.',4,8],['Apprendre et comparer','Des quatre cases du F1 aux modèles d’ensemble.',9,14],['Interpréter et défendre','Vérifier le test, les essais et ta réponse à l’oral.',15,18]];
const plan=[['Prendre en main le projet',1,3],['Construire le jeu de données',4,6],['Décrire, regrouper, projeter',7,8],['Calculer et prédire',9,10],['Sélectionner et combiner',11,12],['Régler et évaluer',13,15],['Reproduire et défendre',16,18]];
const duree=n=>Math.floor(n/60)?Math.floor(n/60)+' h'+(n%60?' '+pad(n%60):''):n+' min';
const ligne=c=>'<a class="lineLesson '+(etat.lu[c.id]?'valid':'')+'" href="#cours/'+c.id+'"><span class="numero">'+(etat.lu[c.id]?ico('check',19):c.id)+'</span><span class="lineName"><b>'+esc(c.titre)+'</b><small>'+esc(c.intro)+'</small></span><span class="minutes">'+ico('time',15)+' '+c.temps+' min</span><span class="arrow">'+ico('fleche',17)+'</span></a>';
const progress=(v,m)=>'<div class="meter"><i style="width:'+Math.min(100,v/m*100)+'%"></i></div>';
const table=t=>'<div class="tablewrap" tabindex="0"><table><thead><tr>'+t[1].map(x=>'<th scope="col">'+inline(x)+'</th>').join('')+'</tr></thead><tbody>'+t[2].map(r=>'<tr>'+r.map((v,j)=>j?'<td>'+inline(v)+'</td>':'<th scope="row">'+inline(v)+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
const heroBg='<svg class="routeDecor" viewBox="0 0 720 510" aria-hidden="true"><g fill="none" stroke="#12665b" stroke-width="1.5" opacity=".19"><path stroke-dasharray="4 7" d="M22 453Q146 416 112 326T228 145T378 89T550 166T688 68"/><circle cx="570" cy="122" r="95"/><circle cx="570" cy="122" r="111"/><circle cx="570" cy="122" r="126"/><circle cx="570" cy="122" r="142"/><path d="M78 388h28m-14-14v28m522-179h28m-14-14v28"/></g></svg>';
export function accueil(){
 const n=Object.keys(etat.lu).filter(z=>cours.some(x=>x.id===z)).length;
 const active=etat.resume||'01',reprise=n>0||active!=='01';
 return '<div class="wrap pageDepart"><section class="hero"><div class="introHero"><div class="rep"><i></i> Projet FIL A3 &nbsp; / &nbsp; 18 leçons</div>'+
 '<h1>Une commune<br>a&#8209;t&#8209;elle une<br>boulangerie&#8239;?</h1><p>Apprends à prédire la réponse. Pars d’une ligne de Python, suis les décisions du modèle et explique le résultat à l’oral.</p>'+
 '<div class="heroActions"><a class="btn" href="#cours/'+active+'">'+(reprise?'Reprendre la leçon '+active:'Commencer le cours')+' '+ico('next',19)+'</a><a class="btn muted" href="#films/commune">'+ico('play',15)+' Première vidéo</a></div>'+
 '<div class="repereTemps"><span>11 h 15 de cours guidé</span><i></i><span>6 films en 3D</span><i></i><span>72 exercices</span></div></div>'+
 '<div class="paysage">'+heroBg+montrerBourg()+'</div></section>'+
 '<div class="chemin"><div class="chapList"><div class="choiceRow"><h2>Ton parcours</h2><div class="switch" id="plan"><button aria-pressed="true" data-plan="chap">Par thème</button><button aria-pressed="false" data-plan="jour">Sur 7 jours</button></div></div><div id="programme">'+programme('chap')+'</div></div>'+
 '<aside class="penseBete"><section class="scorecard"><p class="legend">Ma progression</p><strong>'+n+' <span>/ 18 leçons</span></strong>'+progress(n,18)+
 '<dl><div><dt>Exercices réussis</dt><dd>'+Object.values(etat.quiz).filter(v=>v===1).length+' / 72</dd></div><div><dt>Films terminés</dt><dd>'+Object.keys(etat.videos).length+' / 6</dd></div><div><dt>Lignes comprises</dt><dd>'+fmt(Object.keys(etat.line).length)+' / 1 198</dd></div></dl>'+
 '<button data-save>'+ico('save',15)+' Sauvegarde et notes</button></section>'+
 '<section class="blocRessource"><h3>Les deux notebooks</h3><p>Choisis une ligne pour voir son explication, le piège à éviter et la sortie de la cellule.</p><a href="#code/A01/1">'+ico('code')+' Étude · 36 cellules</a><a href="#code/B01/1">'+ico('code')+' Essais · 14 cellules</a><a href="#code/X/1">'+ico('code')+' Scripts techniques</a></section>'+
 '<section class="blocRessource"><h3>Pour pratiquer</h3><a class="versTout" href="#ressources">'+ico('download')+' TP et mémento PDF</a><a href="#exercices">'+ico('quiz')+' Quiz corrigés</a><a href="#oral">'+ico('mic')+' Simulation d’oral</a><a href="#lexique">'+ico('gloss')+' Lexique · 130 notions</a><a href="'+doc+'"'+openTab+'>'+ico('external')+' Dépôt du projet</a></section></aside></div></div>'
}
function programme(mode){
 const jour=mode==='jour';
 return (jour?'<p class="mutedResult">Sept séances de 1 h 25 à 1 h 50. Pour un travail exhaustif sur toutes les lignes, prévois du temps en plus dans le lecteur de code.</p>':'')+(jour?plan:groupes).map((u,i)=>{
  let min=u.at(-2),max=u.at(-1),portion=cours.slice(min-1,max);
  return '<section class="groupe"><div class="groupTitle"><div><h3>'+(jour?'Jour '+(i+1)+' · ':'')+u[0]+'</h3>'+(jour?'':'<p>'+u[1]+'</p>')+'</div><span>'+duree(portion.reduce((a,b)=>a+b.temps,0))+'</span></div>'+portion.map(ligne).join('')+'</section>'
 }).join('')
}
export function initHome(){
 const stop=activerBourg($('.modele3d'));
 $('#plan').onclick=e=>{let b=e.target.closest('button');if(!b)return;$$('#plan button').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));$('#programme').innerHTML=programme(b.dataset.plan)};
 $('[data-save]').onclick=()=>$('#mesReglages').click();
 return stop
}
function texteBloc(u,i){
 let [type,s,more,rest]=u;
 switch(type){
   case 'p':return '<p>'+inline(s)+'</p>';
   case 'h':return '<h2 id="s'+i+'">'+esc(s)+'</h2>';
   case 'table':return table(u);
   case 'lab':return '<section class="lab" data-lab="'+s+'" id="lab-'+s+'"></section>';
   case 'eq':return '<div class="formula"><div class="mathBody" tabindex="0">'+katex.renderToString(s,{displayMode:true,throwOnError:true,strict:'warn',trust:false})+'</div><div class="legende">'+inline(more)+'</div></div>';
   case 'line':return '<div class="goCode">'+lineLink(s,more,s+' · L'+more)+'<a href="#code/'+s+'/'+more+'">'+esc(rest)+' '+ico('fleche',15)+'</a></div>';
   case 'film':return carteFilm(s,true);
   case 'fig':return '<details class="graphOriginal" open><summary>'+ico('eye',17)+' Graphique du carnet · '+s+'</summary><div class="renderOriginal">'+codes[s].output.match(/<figure>.*?<\/figure>/s)[0].replace('Figure originale du notebook',esc(codes[s].title))+'</div></details>';
   case 'ex':return '<section class="pauseEx"><b>À toi de jouer</b><h3>'+inline(s)+'</h3><details><summary>Indice</summary><p>'+inline(more)+'</p></details><details><summary>Voir la correction</summary><p>'+inline(rest)+'</p></details></section>'
 }
 throw Error('Bloc inconnu '+type)
}
const lienChap=(z,compact=false)=>'<a href="#cours/'+z.id+'" class="'+(etat.lu[z.id]?'vu':'')+'" data-courant="'+z.id+'"><strong>'+(etat.lu[z.id]?ico('check',16):z.id)+'</strong><span>'+esc(compact?titreCourt[+z.id-1]:z.titre)+'</span></a>';
export function lecon(k){
 const c=cours.find(x=>x.id===k)||cours[0];const suivant=cours[+c.id],prev=cours[+c.id-2];
 let ancre=[...c.items.map((v,i)=>[v[0],v[1],i])].filter(v=>v[0]==='h');
 let nav='<aside class="lesson-nav"><a class="upPath" href="#parcours">'+ico('prev',17)+' Parcours</a><div class="lecons">'+cours.map(z=>lienChap(z,true)).join('')+'</div></aside>';
 return '<div class="wrap pageLecon" data-chap="'+c.id+'">'+nav+
 '<article class="article"><div class="pathMini"><a href="#parcours">Parcours</a>'+ico('fleche',14)+' Leçon '+c.id+' / 18 <span class="push">'+ico('time',15)+' '+c.temps+' min</span></div>'+
 '<h1>'+esc(c.titre)+'</h1><p class="chIntro">'+esc(c.intro)+'</p>'+
 '<details class="leconRefs"><summary>PDF du cours et repères de code '+ico('bas',15)+'</summary>'+c.refs.map(x=>lienMoodle(...x)).join('')+
 '<div class="codesLiens">'+c.code.map(x=>lineLink(x,1,x)).join('')+'</div><small>Les pages comptent la couverture. Les liens Moodle nécessitent une connexion à l’école.</small></details>'+
 c.items.map(texteBloc).join('')+
 '<div class="reponseOrale"><span>'+ico('mic')+' À reformuler à voix haute</span><p>'+esc(c.oral)+'</p></div>'+
 '<div class="reflexes"><a href="#exercices/'+c.id+'" class="btn">'+ico('quiz',17)+' 4 exercices corrigés</a> <a href="#lexique/'+c.id+'" class="btn muted">Notions du chapitre</a></div>'+
 tpLesson(c.id)+'<div class="noteZone"><label for="mesNotes">Explique cette leçon avec tes propres mots</label><textarea id="mesNotes" placeholder="Sans regarder, qu’as-tu retenu ?" rows="3" maxlength="4000">'+esc(etat.notes['lecon'+c.id]||'')+'</textarea><small>Notes conservées sur cet appareil.</small></div>'+
 '<div class="endLesson"><button id="valider" class="btn">'+ico('check')+' <span>'+(etat.lu[c.id]?'Reprendre cette leçon':'Marquer comme comprise')+'</span></button>'+
 (suivant?'<a class="btn muted" href="#cours/'+suivant.id+'">Leçon '+suivant.id+' '+ico('next')+'</a>':'<a class="btn muted" href="#oral">Simuler l’oral '+ico('mic')+'</a>')+'</div>'+
 (prev?'<a class="precedente" href="#cours/'+prev.id+'">'+ico('prev',15)+' '+esc(prev.titre)+'</a>':'')+'</article>'+
 '<aside class="planLecon"><p class="legend">Dans cette leçon</p>'+ancre.map(([_,s,i])=>'<button data-scroll="s'+i+'">'+esc(s)+'</button>').join('')+
 '<div class="etapeRappel">'+(c.labs.length?'<button data-scroll="lab-'+c.labs[0]+'">'+ico('sliders',16)+' Manipuler</button>':'')+
 '<a href="#exercices/'+c.id+'">'+ico('quiz',16)+' Exercices</a><a href="#oral/'+c.id+'">'+ico('mic',16)+' À l’oral</a></div></aside></div>'
}
export function initLesson(k,l){
 let id=$('.pageLecon').dataset.chap,c=cours.find(q=>q.id===id);
 const item=$('[data-courant="'+id+'"]');item.classList.add('here');item.setAttribute('aria-current','page');
 etat.resume=id;garder();
 $('.lecons').scrollTop=item.offsetTop-$('.lecons').clientHeight*.37;
 const fins=$$('[data-lab]').map(el=>labo(el.dataset.lab,el));
 let nav=$$('[data-scroll]');
 nav.forEach(el=>el.onclick=()=>document.getElementById(el.dataset.scroll)?.scrollIntoView({block:'start',behavior:reduce()?'instant':'smooth'}));
 $('#mesNotes').oninput=e=>{etat.notes['lecon'+id]=e.target.value;garder()};
 $('#valider').onclick=()=>{
    const lu=!etat.lu[id];marquer('lu',id,lu);item.classList.toggle('vu',lu);
    $('strong',item).innerHTML=lu?ico('check',16):id;
    $('#valider span').textContent=lu?'Reprendre cette leçon':'Marquer comme comprise';
    if(lu)etat.resume=cours.find(z=>!etat.lu[z.id])?.id||id;
    else etat.resume=id;garder()
 };
 ajouterZoom($('.article'),$('#overlay'));
 let rAF=0;
 function onScroll(){
   if(rAF)return;
   rAF=requestAnimationFrame(()=>{rAF=0;let els=nav.filter(b=>b.dataset.scroll.startsWith('s'));let j=0;
     els.forEach((v,i)=>{if((document.getElementById(v.dataset.scroll)?.getBoundingClientRect()?.top??900)<200)j=i});
     els.forEach((v,i)=>v.classList.toggle('active',i===j))
   })
 }
 window.addEventListener('scroll',onScroll,{passive:true});onScroll();
 if(l){let cible=document.getElementById(l);if(cible)requestAnimationFrame(()=>cible.scrollIntoView({block:'start'}))}
 return ()=>{cancelAnimationFrame(rAF);window.removeEventListener('scroll',onScroll);fins.forEach(f=>f())}
}
