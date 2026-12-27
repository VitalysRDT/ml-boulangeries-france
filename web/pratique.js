import {ico,esc,$,$$,pad,clock,fmt,doc,canal,openTab,lineLink,raccourci} from './commun.js';
import {codes,chercherCode} from './code.js';
import {cours,questions,lexique,titreCourt,ptrLink,chLink,inline} from './textes.js';
import contenu from '../.contenu/cours.json';
import {etat,garder,marquer,ouvrir} from './etat.js';
import {films} from './films.js';
const chapOpts=prefix=>'<option value="tout">'+prefix+'</option>'+cours.map(c=>'<option value="'+c.id+'">'+c.id+' · '+esc(titreCourt[+c.id-1])+'</option>').join('');
const lienV=(id,titre)=>'<a class="linelink" href="#films/'+id+'">'+ico('films',16)+esc(titre)+'</a>';
const findIn=(t,r)=>r.split(/\s+/).every(w=>raccourci(t).includes(w));
const premier=(k,lst)=>lst.some(x=>x.ch===k)?k:'tout';
const barre=(i,total)=>'<div class="meter"><i style="width:'+100*i/total+'%"></i></div>';
const pageHead=(tag,titre,desc)=>'<div class="headP"><p class="legend">'+esc(tag)+'</p><h1>'+esc(titre)+'</h1><p>'+esc(desc)+'</p></div>';
const lisible=(v)=>String(v).replace('.',',');
export function exercices(k){
 return '<div class="wrap pageP">'+pageHead('Entraînement · 72 questions','Une question à la fois','Réponds avant de lire l’explication. Tu retrouveras la ligne exacte du projet après chaque essai.')+
 '<div class="exGrid"><aside class="selectionEx"><label>Choisir une séance<select id="themeEx">'+chapOpts('Les 18 leçons')+'<option value="erreurs">Mes erreurs à reprendre</option><option value="neuves">Questions non tentées</option></select></label>'+
 '<div id="progressQuiz"></div><button id="brasser" class="btn muted slim">'+ico('shuffle',16)+' Mélanger cette séance</button><a class="petitLien" href="#parcours">'+ico('prev',15)+' Revenir au parcours</a><a class="petitLien" href="#ressources">Faire le TP Python</a></aside>'+
 '<section id="travail" aria-label="Question en cours"></section></div></div>'
}
function mix(tab){
 let v=tab.slice();for(let j=v.length-1;j>0;j--){let a=Math.floor(Math.random()*(j+1));[v[j],v[a]]=[v[a],v[j]]}return v
}
const valnum=s=>{
 let t=String(s).trim().replace(/[\s\u00a0\u202f]/g,'').replace(/%$/,'').replace(',','.').replace('−','-');
 if(!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t))return NaN;
 return Number(t)
}
export function initEx(k,l){
 let select=$('#themeEx'),zone=$('#travail'),set=[],position=0,local={};
 const stats=()=>{
   let reponses=Object.values(etat.quiz);
   let juste=reponses.filter(q=>q===1).length;
   $('#progressQuiz').innerHTML='<p><b>'+juste+' / 72</b> réussis</p>'+barre(juste,72)+'<span>'+reponses.filter(q=>q===-1).length+' à revoir · '+(72-reponses.length)+' à découvrir</span>';
 };
 function filtrer(){
   const type=select.value;
   set=questions.filter(q=>type==='tout'||type===q.ch||(type==='erreurs'&&etat.quiz[q.id]===-1)||(type==='neuves'&&!etat.quiz[q.id]));
   local={};position=0;dessiner()
 }
 function dessiner(){
    stats();$('#brasser').disabled=set.length<2;
    if(!set.length){
      zone.innerHTML='<section class="task"><h2>'+(select.value==='erreurs'?'Aucune erreur à reprendre':'Tu as essayé les 72 questions')+'</h2><p>Tu peux choisir une leçon ou reprendre toutes les questions.</p><a class="btn" href="#exercices/tout">Toutes les questions</a></section>';
      $('a',zone).onclick=e=>{e.preventDefault();select.value='tout';filtrer()};return;
    }
    const a=set[position];
    if(!a){
       const bon=Object.values(local).filter(x=>x===true).length;
       zone.innerHTML='<section class="task"><p class="legend">Bilan de cette séance</p><h2>'+bon+' bonnes réponses sur '+set.length+'</h2><p>Le bilan utilise ta dernière réponse pour chaque question de cette séance.</p><div class="taskActions"><button class="btn" id="encore">Recommencer</button><button class="btn muted" id="mesErreurs">Revoir mes erreurs</button></div><p>'+chLink(set[0].ch,'Revenir à la leçon '+set[0].ch)+'</p></section>';
       $('#encore').onclick=filtrer;$('#mesErreurs').onclick=()=>{select.value='erreurs';filtrer()};return
    }
    zone.innerHTML='<section class="task"><div class="taskHead"><a href="#cours/'+a.ch+'">Leçon '+a.ch+' · '+esc(titreCourt[+a.ch-1])+'</a><b>'+(position+1)+' / '+set.length+'</b></div>'+barre(position+1,set.length)+
      '<h2>'+inline(a.q)+'</h2>'+
      (a.choix?'<div class="possibles">'+a.choix.map((t,i)=>'<button data-choix="'+i+'"><b>'+'ABC'[i]+'</b><span>'+inline(t)+'</span></button>').join('')+'</div>':
        '<form id="formN"><label for="entreeNombre">'+esc(a.unite)+'</label><div><input id="entreeNombre" inputmode="decimal" type="text" required autocomplete="off" placeholder="Ta réponse"><button class="btn" type="submit">Vérifier</button></div><small id="msgN">Virgule ou point acceptés.</small><details class="indice"><summary>Un indice</summary><p>'+inline(a.indice)+'</p></details></form>')+
       '<div id="corrige" role="status"></div><div class="taskActions"><button id="retourQuestion" class="petitLien" '+(position===0?'disabled':'')+'>'+ico('prev',16)+' Précédente</button><button id="suite" class="btn" hidden>'+(position+1===set.length?'Voir mon bilan':'Question suivante')+ico('next',16)+'</button></div></section>';
    function corriger(choix){
      let bon=a.choix?choix===a.reponse:Math.abs(choix-a.reponse)<=a.tolerance+1e-10;
      local[a.id]=bon;etat.quiz[a.id]=bon?1:-1;garder();stats();
      $$('[data-choix]',zone).forEach(b=>{b.disabled=true;if(+b.dataset.choix===a.reponse)b.classList.add('ok');else if(+b.dataset.choix===choix)b.classList.add('ko')});
      if(!a.choix){$('#entreeNombre').disabled=true;$('#formN button').disabled=true}
      $('#corrige').innerHTML='<div class="corr '+(bon?'ok':'ko')+'"><strong>'+(bon?'Bonne réponse.':'À reprendre.')+'</strong> '+inline(a.correction)+'<p>'+ptrLink(a.ptr,'Retrouver '+a.ptr.replace('/',' · L'))+' '+chLink(a.ch)+'</p></div>';
      $('#suite').hidden=false;
    }
    $$('[data-choix]',zone).forEach(b=>b.onclick=()=>corriger(+b.dataset.choix));
    if(!a.choix)$('#formN').onsubmit=e=>{e.preventDefault();let n=valnum($('#entreeNombre').value);if(!Number.isFinite(n)){$('#msgN').textContent='Écris un nombre, par exemple 0,72 ou 12,5.';return}corriger(n)};
    $('#suite').onclick=()=>{position++;dessiner();ramener(zone)};
    $('#retourQuestion').onclick=()=>{position=Math.max(position-1,0);dessiner();ramener(zone)}
 }
 select.value=premier(k,questions);
 select.onchange=()=>{history.replaceState(null,'','#exercices/'+select.value);filtrer()};
 if(['erreurs','neuves'].includes(k))select.value=k;
 $('#brasser').onclick=()=>{set=mix(set);position=0;local={};dessiner()};
 filtrer()
}
function ramener(t){if(t.getBoundingClientRect().top<80)t.scrollIntoView({block:'start'})}
const oralChap=contenu.oral;
const oralCode=Object.values(codes).map(c=>({ch:c.lesson,q:c.q,rep:c.rep,criteres:'Décrire les entrées, l’opération et son effet',ptr:c.id+'/1',cell:c.id}));
export function oral(){
 return '<div class="wrap pageP">'+pageHead('Soutenance · Pratique individuelle','Explique-le à voix haute','Essaye une première réponse sans regarder le corrigé. Les durées proposées servent à t’entraîner. Aucun son n’est enregistré.')+
 '<div class="exGrid"><aside class="selectionEx"><label>Thème<select id="themeOral">'+chapOpts('Tout le projet')+'<option value="code">Les 50 cellules</option><option value="scripts">Les trois scripts</option><option value="marque">Questions à renforcer</option></select></label>'+
 '<label>Temps par réponse<select id="duree"><option value="30">30 secondes</option><option selected value="60">1 minute</option><option value="90">1 min 30</option><option value="180">3 minutes</option><option value="300">5 minutes</option></select></label>'+
 '<button class="btn muted slim" id="shuffleOral">'+ico('shuffle',16)+' Tirer une question</button><a class="petitLien" href="#cours/18">Voir la trame de présentation '+ico('next',15)+'</a></aside>'+
 '<section id="oZone"></section></div><section class="presenter"><h2>Répéter l’ensemble du projet</h2><p>Sans support, enchaîne les quatre étapes. Recommence ensuite avec les chiffres sous les yeux.</p>'+
 '<ol><li><b>Question</b> Que signifie une présence B207 ?</li><li><b>Population</b> Qui entre dans les 34 740 communes ?</li><li><b>Décision</b> Comment choisir sans utiliser le test ?</li><li><b>Bilan</b> Pourquoi 371 présences de plus donnent-elles seulement 65 erreurs en moins ?</li></ol></section></div>'
}
export function initOral(k){
 const sel=$('#themeOral'),zone=$('#oZone'),all=[...oralChap,...oralCode];
 all.forEach((v,j)=>v.key='oral'+j);
 let ordre=[],i=0,timer=0,restant=60,compte=0;
 function pause(){
    if(timer){clearInterval(timer);timer=0;restant=Math.max(0,(compte-performance.now())/1000)}
    if($('#marche'))$('#marche').textContent=restant<=0?'Recommencer':'Démarrer'
 }
 function maj(){
    const t=timer?Math.max(0,(compte-performance.now())/1000):restant;
    const div=$('#valOral');if(!div)return;
    div.textContent=clock(Math.ceil(t));$('.minuteur',zone).style.setProperty('--ratio',Math.min(1,t/Number($('#duree').value)));
    if(t===0){pause();$('#etatChrono').textContent='Temps écoulé. Termine ta phrase puis compare ta réponse.'}
 }
 function initialiser(){
    pause();restant=+$('#duree').value;maj();
    if($('#marche'))$('#marche').textContent='Démarrer';
    if($('#etatChrono'))$('#etatChrono').textContent='Lis la question avant de lancer le minuteur.'
 }
 function construirePaquet(){
    const q=sel.value;
    ordre=q==='tout'?oralChap.slice():q==='code'?oralCode.filter(z=>z.cell.length===3):q==='scripts'?oralCode.filter(z=>z.cell.length===1):q==='marque'?all.filter(v=>etat.oral[v.key]):all.filter(v=>v.ch===q);
    i=0;dessin()
 }
 function dessin(){
    pause();const x=ordre[i];$('#shuffleOral').disabled=!ordre.length;
    if(!x){zone.innerHTML='<div class="task"><h2>Aucune question marquée</h2><p>Utilise « À renforcer » après une réponse pour l’ajouter à cette liste.</p></div>';return}
    const ligne=x.cell?esc(codes[x.cell].title):esc(titreCourt[+x.ch-1]);
    zone.innerHTML='<div class="task oralTask"><div class="taskHead"><span>'+(x.cell?x.cell:'Leçon '+x.ch)+' · '+ligne+'</span><b>'+(i+1)+' / '+ordre.length+'</b></div><h2>'+inline(x.q)+'</h2>'+
     '<div class="chrono"><div class="minuteur"><span id="valOral"></span></div><div><button id="marche" class="btn">Démarrer</button> <button class="iconBtn" title="Remettre le minuteur à zéro" aria-label="Remettre le minuteur à zéro" id="zero">'+ico('reset')+'</button><p id="etatChrono" role="status"></p></div></div>'+
     '<details class="solution" id="solutionOrale"><summary>Comparer avec une réponse possible</summary><p>'+inline(x.rep)+'</p><p><strong>À citer</strong> · '+esc(x.criteres)+'</p><p>'+ptrLink(x.ptr)+' '+chLink(x.ch)+'</p></details>'+
     '<div class="taskActions"><button class="petitLien" id="moins">'+ico('prev',15)+' Précédente</button><button id="markOral" class="btn slim muted">'+(etat.oral[x.key]?'Retirer de la liste':'À renforcer')+'</button><button class="btn slim" id="plus">Suivante '+ico('next',15)+'</button></div></div>';
    initialiser();$('#zero').onclick=initialiser;
    $('#marche').onclick=()=>{
      if(timer){pause();$('#etatChrono').textContent='En pause.';$('#marche').textContent='Reprendre';return}
      if(restant<=0)restant=+$('#duree').value;
      compte=performance.now()+restant*1000;timer=setInterval(maj,140);$('#marche').textContent='Pause';$('#etatChrono').textContent='Explique avec tes mots, donne un nombre, puis une limite.';maj()
    };
    $('#solutionOrale').ontoggle=e=>{if(e.target.open&&timer){pause();$('#etatChrono').textContent='Compare ta réponse aux éléments indiqués.'}};
    $('#plus').onclick=()=>{i=(i+1)%ordre.length;dessin();ramener(zone)};$('#moins').onclick=()=>{i=(i-1+ordre.length)%ordre.length;dessin();ramener(zone)};
    $('#markOral').onclick=e=>{marquer('oral',x.key,!etat.oral[x.key]);e.target.textContent=etat.oral[x.key]?'Retirer de la liste':'À renforcer'}
 }
 sel.value=['code','scripts','marque'].includes(k)?k:premier(k,all);
 sel.onchange=()=>{history.replaceState(null,'','#oral/'+sel.value);construirePaquet()};
 $('#duree').onchange=initialiser;
 $('#shuffleOral').onclick=()=>{let prev=ordre[i];ordre=mix(ordre);if(ordre.length>1&&ordre[0]===prev)ordre.push(ordre.shift());i=0;dessin()};
 construirePaquet();return pause
}
export function lex(){
 return '<div class="wrap pageP">'+pageHead('Index du projet','130 notions pour lire le code','Retrouve une définition, puis ouvre la leçon ou l’instruction exacte qui l’emploie.')+
 '<div class="glossFiltre"><label class="find">'+ico('search')+'<input autocomplete="off" type="search" id="filtreTermes" aria-label="Rechercher une définition" placeholder="Ex. rappel, imputation, axe…"></label><label><select aria-label="Limiter à une leçon" id="chapLex">'+chapOpts('Toutes les leçons')+'</select></label></div><div id="lexItems"></div></div>'
}
export function initLex(k,l){
 let filter=$('#filtreTermes'),sel=$('#chapLex'),zone=$('#lexItems');sel.value=premier(k,lexique);
 function redraw(){
    let items=lexique.filter(x=>(sel.value==='tout'||sel.value===x.ch)&&findIn(x.nom+' '+x.desc+' '+x.ptr,raccourci(filter.value))).slice().sort((a,b)=>a.nom.localeCompare(b.nom,'fr'));
    zone.innerHTML='<p class="legend">'+items.length+' notion'+(items.length>1?'s':'')+'</p>'+
      items.map(x=>'<section class="terme" id="terme'+lexique.indexOf(x)+'"><h2>'+inline(x.nom)+'</h2><div><p>'+inline(x.desc)+'</p><div>'+chLink(x.ch)+' '+ptrLink(x.ptr)+'</div></div></section>').join('')+
      (!items.length?'<p>Essaie une autre orthographe ou cherche dans toutes les leçons.</p>':'')
 }
 filter.oninput=redraw;sel.onchange=()=>{history.replaceState(null,'','#lexique/'+sel.value);redraw()};redraw();
 if(l!==undefined){const t=$('#terme'+String(parseInt(l,10)));if(t)requestAnimationFrame(()=>t.scrollIntoView({block:'start'}))}
}
export function chercher(d){
 ouvrir(d,'<h2 class="searchTitle">Chercher dans le cours</h2><label class="find">'+ico('search',21)+'<input id="cherche" placeholder="Un mot, une fonction ou A21:8" type="search" autocomplete="off" aria-label="Rechercher partout"></label><div id="suggestions"></div>',dlg=>{
   const box=$('#cherche',dlg),out=$('#suggestions',dlg);
   function render(){
    const mot=raccourci(box.value).replace(/[<>]/g,'');
    let noms=cours.filter(x=>findIn(x.titre+' '+x.intro+' '+x.id,mot)).slice(0,5);
    let result=lexique.filter(z=>findIn(z.nom+' '+z.desc,mot)).sort((a,b)=>Number(findIn(b.nom,mot))-Number(findIn(a.nom,mot))).slice(0,6);
    let videos=films.flatMap(v=>v.cues.map((q,i)=>({t:v.id,k:q.titre,txt:q.texte,time:q.debut}))).filter(v=>findIn(v.k+' '+v.txt,mot)).slice(0,3);
    let selections=mot?chercherCode(mot).slice(0,7):[];
    let docs=findIn('ressources exercices python tp corrigé fiches mémento pdf téléchargement',mot)?[['ressources','TP','Fiches, exercices Python et corrigé']]:[];
    let pages=cours.flatMap(x=>x.items.map((v,i)=>({v,i,ch:x.id}))).filter(y=>y.v[0]==='h'&&findIn(y.v[1],mot)).slice(0,4);
    let rs=(title,vals,fn)=>vals.length?'<h3>'+title+'</h3>'+vals.map(v=>{const [key,label,nom]=fn(v);return '<a href="#'+key+'"><b>'+esc(label)+'</b><span>'+esc(nom)+'</span>'+ico('fleche',15)+'</a>'}).join(''):'';
    out.innerHTML=mot?(rs('Ressources',docs,x=>x)+rs('Leçons',noms,x=>['cours/'+x.id,x.id,x.titre])+rs('Passages',pages,x=>['cours/'+x.ch+'/s'+x.i,x.ch,x.v[1]])+rs('Notions',result,x=>['lexique/tout/'+lexique.indexOf(x),x.ch,x.nom])+rs('Code',selections,x=>['code/'+x.c.id+'/'+x.l,x.c.id+' · '+x.l,x.txt])+rs('Films',videos,x=>['films/'+x.t+'/'+x.time,clock(x.time),x.k])):rs('Accès rapides',[['cours/01','01','Commencer par une commune'],['code/A21/8','A21','Décomposer une ligne de code'],['cours/09/lab-seuil','09','Faire varier le seuil'],['oral','Oral','Simuler une question du professeur'],['ressources','TP','Ouvrir les exercices Python et les fiches']],x=>x);
    if(!out.innerHTML)out.innerHTML='<p class="mutedResult">Aucun résultat. Essaie un terme plus court.</p>';
   }
   out.onclick=e=>{if(e.target.closest('a'))dlg.close()};
   box.oninput=render;box.onkeydown=e=>{if(e.key==='Enter')$('a',out)?.click()};render();box.focus()
 })
}
