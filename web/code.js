import corpus from '../.contenu/code.json';
import {ico,esc,$,$$,pad,doc,colab,fmt,raccourci,openTab} from './commun.js';
import {etat,garder,marquer,ajouterZoom} from './etat.js';
export const codes=corpus;
const list=Object.values(corpus);
const defs={A:'Étude',B:'Essais',X:'Extraction',E:'Exécution',V:'Vérification'};
const groupe=key=>['A','B'].includes(key[0])?key[0]:'S';
const longueur=cell=>cell.lines.filter(l=>l.trim()).length;
const pos=(cell,i)=>cell.id+'/'+(i+1);
const compris=(cell)=>cell.lines.reduce((a,l,i)=>a+(l.trim()&&etat.line[pos(cell,i)]?1:0),0);
const done=cell=>compris(cell)===longueur(cell);
const pin='2923fa6c2822fc8d2bc62537b1729719539cbf94';
function listeEtapes(){
 let res=[];for(let cell of list)cell.lines.forEach((s,i)=>{if(s.trim())res.push([cell.id,i+1])});return res;
}
const etapes=listeEtapes();
export function chercherCode(mot,only=false){
 let m=raccourci(mot);
 let line=/^\s*([ab]\d\d|[xev])\s*(?:\/|:|l|ligne|\.)?\s*(\d+)?\s*$/i.exec(m);
 const result=[];
 for(let c of list){
   let tt=raccourci(c.id+' '+c.title+' '+c.source);
   if(line&&c.id.toLowerCase()!==line[1])continue;
   if(!only&&!line&&m&&tt.includes(m))result.push({c,l:1,txt:c.title,heading:true});
   for(let [i,s] of c.lines.entries()){
     if(!s.trim())continue;
     if(only&&!etat.marked[pos(c,i)])continue;
     if(line){if(i+1!==+(line[2]||1))continue;}
     else if(m&&!raccourci(s+' '+c.notes[i]).includes(m))continue;
     result.push({c,l:i+1,txt:s.trim()});
   }
 }
 return result
}
function groupeListe(c){
 return '<button class="cellNav '+(done(c)?'finished':'')+'" id="goto'+c.id+'" data-go="'+c.id+'"><b>'+c.id+'</b><span>'+esc(c.title)+'</span><i>'+(done(c)?ico('check',15):'')+'</i></button>'
}
function recap(c){
 const o=longueur(c),m=compris(c);
 return '<span class="meter" aria-hidden="true"><i style="width:'+100*m/o+'%"></i></span><span class="meterText">'+m+' / '+o+' lignes comprises</span>'
}
export function lecteur(id,row,avecCours=true){
 let key=Object.hasOwn(codes,id)?id:etat.retour.split('/')[0],c=codes[key]||codes.A01;
 let n=Math.max(1,Math.min(+row||(!id?Number(etat.retour.split('/')[1]):1)||1,c.lines.length));
 const working=groupe(c.id),section=list.filter(cell=>groupe(cell.id)===working);
 return '<div class="codeLayout" data-cell="'+c.id+'" data-ligne="'+n+'"><aside class="codeSide">'+
 '<div class="cSideTop"><h1>Code commenté</h1><label class="find">'+ico('search',17)+'<input type="search" autocomplete="off" placeholder="Ex. iloc ou A21:8" aria-label="Rechercher dans le code"></label>'+
 '<div class="tPanel">'+[['A','Étude'],['B','Essais'],['S','Scripts'],['M',ico('save',16)]].map(([t,k])=>'<button data-tab="'+t+'" '+(t==='M'?'title="Lignes à revoir" aria-label="Lignes à revoir"':'')+' class="'+(working===t?'active':'')+'">'+k+'</button>').join('')+'</div></div>'+
 '<div class="cellIndex">'+section.map(groupeListe).join('')+'</div></aside>'+
 '<div class="reader" data-mode="un">'+
 '<button class="openCells">'+ico('menu')+' Changer de cellule ou rechercher '+ico('bas',15)+'</button>'+
 '<div class="readHead"><div><p class="legend">'+defs[c.id[0]]+(working==='S'?' · '+esc(c.source):' · Cellule '+c.id.slice(1)+' sur '+section.length)+'</p><h2>'+esc(c.title)+'</h2></div>'+
 '<div class="readTools">'+(avecCours?'<a class="btn muted slim" href="#cours/'+c.lesson+'">'+ico('book',15)+' Leçon '+c.lesson+'</a>':'')+
 '<a class="btn muted slim" href="'+(working==='S'?doc+'/blob/'+pin+'/'+c.source:colab+c.source)+'"'+openTab+'>'+(working==='S'?'GitHub':'Colab')+ico('external',15)+'</a></div></div>'+
 '<p class="but">'+esc(c.but)+'</p>'+
 '<div class="readerBar"><div class="switch"><button data-mode="un" aria-pressed="true">Pas à pas</button><button data-mode="tous" aria-pressed="false">Toutes les lignes</button></div><button class="memoToggle" type="button" aria-pressed="false">Me tester</button><div class="readProgress">'+recap(c)+'</div><button class="copyCell iconBtn" title="Copier toute la cellule" aria-label="Copier toute la cellule">'+ico('copy',17)+'</button></div>'+
 '<div class="reading">'+
 '<div class="lignes" tabindex="0" aria-label="Code source, flèches haut et bas pour se déplacer">'+c.lines.map((l,i)=>'<div id="ln'+(i+1)+'" class="pair '+(!l.trim()?'vide':'')+'"><button class="cLine" data-i="'+(i+1)+'" aria-label="Ligne '+(i+1)+' '+esc(l)+'" tabindex="-1"><span class="idx">'+(i+1)+'</span><code>'+c.colored[i]+'</code></button>'+(l.trim()?'<div class="allNote">'+esc(c.notes[i])+'</div>':'')+'</div>').join('')+'</div>'+
 '<div class="explication"></div></div>'+
 '<div class="readFooter"><div class="bottomSteps"><button id="avant" class="btn muted slim">'+ico('prev',16)+' Précédente</button><span class="ligneCompteur"></span><button class="btn slim" id="apres">Suivante '+ico('next',16)+'</button></div>'+
 '<div class="readEnd"><button class="markAll">'+ico('check',16)+' <span>Valider la cellule</span></button><button class="nextCell">Cellule suivante '+ico('next',15)+'</button></div></div>'+
 '<section class="resultats">'+(c.output?'<details id="resultBlock"><summary>Sortie de la cellule originale '+ico('bas',18)+'</summary><div class="renderOriginal">'+c.output+'</div></details>':'<p class="mutedResult">'+(working==='S'?'Script à lancer depuis la racine du dépôt.':'Aucune sortie affichée. Cette cellule prépare des objets pour la suite.')+'</p>')+
 '<div class="dangerNote">'+ico('bulb',22)+'<div><strong>Le piège à éviter</strong><p>'+esc(c.piege)+'</p></div></div>'+
 '<details class="solution"><summary>'+esc(c.q)+'</summary><p>'+esc(c.rep)+'</p></details>'+
 '<div class="noteZone"><label for="notesCode">Mes notes sur '+c.id+'</label><textarea rows="3" maxlength="4000" placeholder="Reformule la cellule avec tes mots…" id="notesCode">'+esc(etat.notes[c.id]||'')+'</textarea><small>Enregistrées sur ce navigateur.</small></div></section>'+
 '</div></div>'
}
export function activerLecteur(){
 const root=$('.codeLayout'),c=codes[root.dataset.cell],zone=$('.reader'),html=$('.explication'),sheet=$('.lignes'),idx=$('.cellIndex');
 let line=+root.dataset.ligne,tab=groupe(c.id),prevPage=list.indexOf(c),only=false;
 function va(id,l=1,mode='un'){
    if(id===c.id){show(l);setMode(mode);root.classList.remove('drawer');return}
    location.hash='code/'+id+'/'+l
 }
 function actives(){
   $$('.cellNav').forEach(b=>b.classList.toggle('here',b.dataset.go===c.id));
   let page=$('.cellNav.here');if(page)idx.scrollTop=Math.max(0,page.offsetTop-idx.clientHeight*.35)
 }
 function maj(){
   $('.readProgress').innerHTML=recap(c);
   const v=done(c);
   $('.markAll span').textContent=v?'Reprendre la cellule':'Valider la cellule';
   $$('.pair',sheet).forEach((el,i)=>{
       el.classList.toggle('acquis',!!etat.line[pos(c,i)]);el.classList.toggle('repere',!!etat.marked[pos(c,i)])
   });
   const item=$('#goto'+c.id);if(item){item.classList.toggle('finished',v);$('i',item).innerHTML=v?ico('check',15):''}
 }
 function afficherMenu(){
   const q=$('.find input').value.trim(),recherche=q||only;
   $$('.tPanel button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
   if(recherche){
     const result=chercherCode(q,only);
     idx.innerHTML='<p class="hitcount">'+(only?'À revoir · ':'')+result.length+' résultat'+(result.length>1?'s':'')+'</p>'+
         (result.length?result.map(({c:cell,l,txt,heading})=>'<button data-go="'+cell.id+'" data-l="'+l+'" class="hit"><b>'+cell.id+' · '+(heading?'Cellule':'Ligne '+l)+'</b><span>'+esc(txt)+'</span></button>').join(''):'<p class="mutedResult">'+(only?'Marque une ligne avec le signet pour la retrouver ici.':'Essaie un nom de variable, une fonction ou un repère comme A04:9.')+'</p>');
     idx.scrollTop=0
   }else{idx.innerHTML=list.filter(k=>groupe(k.id)===tab).map(groupeListe).join('');actives()}
 }
 function move(step){let l=line+step;while(c.lines[l-1]!=null&&!c.lines[l-1].trim())l+=step;
  if(l>0&&l<=c.lines.length)show(l);
  else{let page=list[prevPage+step];if(page)va(page.id,step===1?1:page.lines.length)}
 }
 let interroger=false;
 function show(l,revele=false){
   line=+l;let code=c.lines[l-1],s=pos(c,l-1),acquis=!!etat.line[s],mark=!!etat.marked[s];
   etat.retour=s;garder();
   if(location.hash!=='#code/'+s)history.replaceState(null,'','#code/'+s);
   let active=$('#ln'+line);for(let old of $$('.pair.sel'))old.classList.remove('sel');
   active.classList.add('sel');
   for(let a of $$('.cLine[aria-current]'))a.removeAttribute('aria-current');
   $('.cLine',active).setAttribute('aria-current','true');
   html.innerHTML='<div class="noteTop"><strong>'+c.id+' · ligne '+line+'</strong><button class="pin iconBtn '+(mark?'saved':'')+'" aria-pressed="'+mark+'" title="À revoir" aria-label="À revoir">'+ico('save',18)+'</button></div>'+
     '<pre><code>'+c.colored[line-1].trim()+'</code></pre>'+
     (interroger&&!revele&&code.trim()?'<div class="maskedExplain"><p>Explique cette ligne à voix haute.</p><ol><li>Que lit-elle ?</li><li>Quelle opération fait-elle ?</li><li>Quel résultat ou effet obtiens-tu ?</li></ol><button id="devoiler" class="btn slim">'+ico('eye',16)+' Voir l’explication</button></div>':'<p>'+esc(c.notes[line-1])+'</p>'+
     (code.trim()?'<button aria-pressed="'+acquis+'" class="btn slim '+(acquis?'muted':'')+'" id="acquis">'+ico('check',16)+' '+(acquis?'Ligne comprise':'Compris, continuer')+'</button>':''))+
     (c.commun?'<small>À comparer avec <a href="#code/'+c.commun+'/1">'+c.commun+'</a> dans le premier carnet.</small>':'');
   if($('#devoiler'))$('#devoiler').onclick=()=>show(line,true);
   $('.pin').onclick=()=>{marquer('marked',s,!mark);show(line);if(only)afficherMenu();$('.pin').focus({preventScroll:true})};
   const lu=$('#acquis');if(lu)lu.onclick=()=>{
       marquer('line',s,!acquis);if(acquis||line===c.lines.length)show(line);else move(1)
   };
   const rec=$('.ligneCompteur');rec.textContent=line+' / '+c.lines.length;
   $('#avant').disabled=prevPage===0&&l<=1;$('#apres').disabled=prevPage===list.length-1&&l===c.lines.length;
   maj();
   if(zone.dataset.mode==='un'){
     const r=active.getBoundingClientRect(),b=sheet.getBoundingClientRect();
     if(r.top<b.top+10||r.bottom>b.bottom-10||l===1)sheet.scrollTop+=r.top-b.top-0.31*sheet.clientHeight
   }
 }
 function setMode(mode){
   $('.memoToggle').hidden=mode==='tous';zone.dataset.mode=mode;$$('.switch button',zone).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
   if(mode==='un')show(line)
   else {const target=$('#ln'+line); if(line>1)target.scrollIntoView({block:'center'})}
 }
 $('.memoToggle').onclick=e=>{interroger=!interroger;e.currentTarget.setAttribute('aria-pressed',String(interroger));e.currentTarget.textContent=interroger?'Test actif · Quitter':'Me tester';show(line)};
 root.onclick=e=>{
    let b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.i)show(+b.dataset.i);
    if(b.dataset.go)va(b.dataset.go,+(b.dataset.l||1));
    if(b.dataset.tab){tab=b.dataset.tab;only=tab==='M';$('.find input').value='';afficherMenu()}
    if(b.dataset.mode)setMode(b.dataset.mode);
 };
 $('.openCells').onclick=()=>{root.classList.toggle('drawer');if(root.classList.contains('drawer')){actives();$('.find input').focus({preventScroll:true})}};
 $('.find input').oninput=afficherMenu;$('.find input').onkeydown=e=>{if(e.key==='Enter')$('button[data-go]',idx)?.click();if(e.key==='Escape')root.classList.remove('drawer')};
 $('#avant').onclick=()=>move(-1);$('#apres').onclick=()=>move(1);
 $('.markAll').onclick=()=>{
   const tout=done(c);c.lines.forEach((l,i)=>{if(l.trim()){let k=pos(c,i);if(tout)delete etat.line[k];else etat.line[k]=true}});show(line)
 };
 let next=list[prevPage+1];
 if(!next){$('.nextCell').textContent='Retour au début';next=list[0]}
 $('.nextCell').onclick=()=>va(next.id);
 $('#notesCode').oninput=e=>{etat.notes[c.id]=e.target.value;garder()};
 $('.copyCell').onclick=async e=>{
   let b=e.currentTarget;
   try{await navigator.clipboard.writeText(c.lines.join('\n'));b.innerHTML=ico('check');setTimeout(()=>b.innerHTML=ico('copy'),1800)}
   catch{const dlg=$('#overlay');dlg.innerHTML='<form method="dialog"><button class="btn">Fermer</button></form><p>Sélectionne et copie le code complet.</p><textarea class="copyArea" readonly>'+esc(c.lines.join('\n'))+'</textarea>';dlg.showModal();$('textarea',dlg).select()}
 };
 sheet.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();move(e.key==='ArrowDown'?1:-1)}};
 ajouterZoom(zone,$('#overlay'));
 actives();show(line);
 return ()=>{root.onclick=null}
}
