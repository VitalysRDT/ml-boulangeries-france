import {ico,esc,$,$$,pad,pct,fmt,reduce} from './commun.js';
import chiffres from '../.contenu/chiffres.json';
import traces from '../.contenu/traces.json';
import exemple from '../.contenu/exemple.json';
export const D=chiffres, T=traces;
export const noms=['Population','Surface','Densité','Part des 15–64 ans','Taille du ménage','Résidences secondaires','Logements vacants','Propriétaires','Emplois pour 100 hab.','Niveau de vie','Présence'];
const green='#007565',blue='#276096',orange='#b74b22',yellow='#e6a543',gray='#75919a',ink='#143444',colors=[green,blue,orange];
const n=x=>fmt(x),f=(x,d=3)=>fmt(x,d),taux=(x,d=1)=>pct(x,d);
const nomsModeles=Object.keys(D.confusion);
const calcul=(a,b)=>b?a/b:0,nomRetenu='Boosting équilibré';
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const uniques=a=>[...new Set(a)];
const sig=z=>1/(1+Math.exp(-z));
const valeur=(s,detail='')=>'<div class="readout"><strong>'+s+'</strong>'+(detail?'<span>'+detail+'</span>':'')+'</div>';
const cartes=(...s)=>'<div class="chiffres">'+s.join('')+'</div>';
const tip=s=>'<p class="feedback">'+s+'</p>';
const eq=s=>'<div class="calc">'+s+'</div>';
const table=(cols,rows,cls='')=>'<div tabindex="0" class="tablewrap"><table class="'+cls+'"><thead><tr>'+cols.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,j)=>j?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';
const select=(key,lib,choices,start)=>'<label class="choose"><span>'+lib+'</span><select data-k="'+key+'">'+choices.map(v=>{let [k,t]=Array.isArray(v)?v:[v,v];return '<option value="'+esc(k)+'" '+(k===start?'selected':'')+'>'+esc(t)+'</option>'}).join('')+'</select></label>';
const opts=(key,choices,start=0)=>'<div class="choix">'+choices.map((v,i)=>'<button data-k="'+key+'" data-v="'+i+'" aria-pressed="'+(i===start)+'">'+v+'</button>').join('')+'</div>';
const curseur=(key,lib,min,max,start,step=1)=>'<label class="gliss"><span>'+lib+'</span><input aria-label="'+esc(lib)+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+start+'" data-k="'+key+'"><output data-output="'+key+'">'+start+'</output></label>';
const agir=(key,lib)=>'<button class="btn muted slim" data-f="'+key+'">'+lib+'</button>';
const villeSel=(ids=Object.keys(T.exemples),start='36233')=>select('ville','Commune',ids.map(k=>[k,T.exemples[k].nom+' ('+k+')']),start);
const modeleVille=()=>select('case','Commune du test',T.modeles.map((x,j)=>[j,x.nom+' · '+n(x.pop)+' hab.']),0);
const points=(a,b)=>{let v=100*(a-b);return (v>0?'+':'')+f(v,2)+' pts'};
const sonde=(q,s)=>'<div class="consigne"><b>'+q+'</b> '+s+'</div>';
const lien=(k,l,t)=>'<a class="linelink" href="#code/'+k+'/'+l+'">'+ico('code',16)+' '+esc(t)+'</a>';
const opt={};
export function labo(id,root){
  if(!opt[id])throw Error('Atelier inconnu '+id);
  let stop=opt[id](root);return typeof stop==='function'?stop:()=>{}
}
function installer(root,titre,consigne,cmd,init,peindre,actions={},preserve=''){
 const conf={...init};
 root.innerHTML='<div class="labTitle"><b>'+ico('sliders',17)+' Manipulation</b><button aria-label="Recommencer" class="repartir" data-f="reset">'+ico('reset',16)+' Recommencer</button></div><h3>'+titre+'</h3><p class="instructions">'+consigne+'</p><div class="controls">'+cmd+'</div>'+preserve+'<div class="result" aria-live="polite"></div>';
 const r=$('.result',root);
 function app(){
    $$('input[data-k],select[data-k]',root).forEach(b=>{let k=b.dataset.k;if(conf[k]!==undefined)b.value=String(conf[k])});
    $$('button[data-k]',root).forEach(b=>b.setAttribute('aria-pressed',String(conf[b.dataset.k]===+b.dataset.v)));
    $$('[data-output]',root).forEach(o=>o.value=String(conf[o.dataset.output]));
    const out=peindre(conf,root);
    if(out!=null)r.innerHTML=out;
 }
 root.addEventListener('input',e=>{let z=e.target,k=z.dataset.k;if(!k||!z.matches('input,select'))return;conf[k]=z.type==='range'||typeof init[k]==='number'?Number(z.value):z.value;app()});
 root.addEventListener('click',e=>{
    let b=e.target.closest('button');
    if(!b||b.disabled)return;
    const {k,v,f:fn}=b.dataset;
    if(k)conf[k]=+v;
    else if(fn==='reset'){Object.assign(conf,init);actions.reset?.(conf,root)}
    else if(fn in actions)actions[fn](conf,root,b);else return;
    app()
 });
 app();return conf
}
function sortie(root,k,v){let a=$('[data-output="'+k+'"]',root);if(a)a.value=v}
function echelleBar(label,v,c=green,end=1,extra='',value=taux(v)){
 const w=100*Math.max(0,Math.min(1,v/end));
 return '<div class="bar"><span>'+label+'</span><div class="track"><i style="--pct:'+w+'%;--color:'+c+'"></i></div><b>'+value+'</b>'+(extra?'<small>'+extra+'</small>':'')+'</div>'
}
function svgLine(series,{xMin=0,xMax=1,yMin=0,yMax=1,xTicks,yTicks,xTitle='',yTitle='',marqueurs=[],vert=null,horiz=null,label='Graphique'}={}){
 const x=v=>66+548*(v-xMin)/(xMax-xMin),y=v=>242-202*(v-yMin)/(yMax-yMin),f2=a=>Number(a.toFixed(2));
 const tr=(p)=>p.map(([v,w])=>f2(x(v))+','+f2(y(w))).join(' ');
 let s='<svg class="trace" role="img" aria-label="'+esc(label)+'" viewBox="0 0 655 298" xmlns="http://www.w3.org/2000/svg"><g font-size="12" font-weight="620" fill="#46646d">';
 s+='<text x="66" y="18" font-size="13" fill="'+ink+'">'+yTitle+'</text>';
 for(let [v,title] of yTicks||[[0,'0'],[.25,'0,25'],[.5,'0,5'],[.75,'0,75'],[1,'1']]){
   s+='<path stroke="#dbe4e2" d="M66 '+y(v)+'H614"/><text x="57" y="'+(y(v)+4)+'" text-anchor="end">'+title+'</text>'
 }
 for(let [v,title] of xTicks||[[0,'0'],[.25,'0,25'],[.5,'0,5'],[.75,'0,75'],[1,'1']]){
   s+='<path stroke="#c3d6d4" d="M'+x(v)+' 242v5"/><text x="'+x(v)+'" y="263" text-anchor="middle">'+title+'</text>'
 }
 s+='<path stroke="#8ca7a9" fill="none" d="M66 40V242H614"/><text text-anchor="middle" x="340" y="290" font-size="13" fill="'+ink+'">'+xTitle+'</text></g>';
 if(vert!=null)s+='<path d="M'+x(vert)+' 40V242" stroke="'+gray+'" stroke-width="1.5" stroke-dasharray="4 5"/>';
 if(horiz!=null)s+='<path d="M66 '+y(horiz)+'H614" stroke="'+gray+'" stroke-width="1.5" stroke-dasharray="4 5"/>';
 for(const q of series){
    s+='<polyline class="curve" points="'+tr(q.data)+'" fill="none" stroke="'+(q.c||green)+'" stroke-width="'+(q.width||3)+'" stroke-linecap="round" stroke-linejoin="round" '+(q.dash?'stroke-dasharray="7 6"':'')+'/>';
    if(q.dots)for(let [u,v] of q.data)s+='<circle cx="'+x(u)+'" cy="'+y(v)+'" r="4" fill="white" stroke="'+q.c+'" stroke-width="2"/>';
 }
 for(let [u,v,c,t] of marqueurs){
    s+='<circle cx="'+x(u)+'" cy="'+y(v)+'" r="7" stroke="white" stroke-width="2.5" fill="'+c+'"/>';
    if(t)s+='<text x="'+(x(u)+(u>(xMin+xMax)/2?-14:14))+'" y="'+(y(v)+(v>yMax-.2*(yMax-yMin)?23:-12))+'" text-anchor="'+(u>(xMin+xMax)/2?'end':'start')+'" font-size="15" font-weight="800" fill="'+ink+'">'+esc(t)+'</text>';
 }
 return s+'</svg>'
}
const leg=s=>'<div class="legendPlot">'+s.map(([label,col])=>'<span style="--color:'+col+'">'+label+'</span>').join('')+'</div>';
const br=(txt)=>'<span class="nbtag">'+txt+'</span>';
opt.entree=root=>{
 const cas=T.modeles.slice(0,2);
 installer(root,'Laquelle est équipée ?','Ces deux communes ont presque la même population. Choisis-en une, puis confronte ton intuition au relevé de l’Insee.',
  '<div class="villageChoices">'+cas.map((v,j)=>'<button data-k="rep" data-v="'+j+'"><span>'+n(v.pop)+' habitants</span><strong>'+esc(v.nom)+'</strong><em>'+esc(T.exemples[v.code].x.role)+' · '+f(T.exemples[v.code].x.surface,2)+' km²</em></button>').join('')+'</div>',
  {rep:-1},({rep})=>rep<0?tip('Ton choix ne compte pas dans les exercices. Essaie avant de lire les réponses.'):
    tip((rep===1?'Tu as choisi la commune équipée. ':'La commune équipée est l’autre. ')+'Dans la BPE 2025, La Vernelle vaut <strong>0</strong> et Mittainvilliers-Vérigny vaut <strong>1</strong>. Avec deux exemples, on ne peut pas savoir si ta règle fonctionnera dans une troisième commune.')+
    table(['Commune','Entrée x','Réponse y'],cas.map(m=>[m.nom,n(m.pop)+' habitants',br(m.scores.presence)])))
};
opt.python=root=>{
 const lignes=['valeurs = [0, 1, 0, 1]','total = 0','for v in valeurs:','    if v == 1:','        total = total + 1','taux = total / len(valeurs)','print(taux)'];
 const steps=[[0,'—','—','On range quatre étiquettes dans une liste.'],[1,'—',0,'Le compteur est initialisé une seule fois.'],[2,0,0,'Premier passage. v reçoit le premier élément.'],[3,0,0,'0 == 1 est faux. Le bloc additionnant un est sauté.'],[2,1,0,'Deuxième passage. v vaut maintenant 1.'],[3,1,0,'1 == 1 est vrai. On entre dans le bloc.'],[4,1,1,'L’ancien total était zéro. Il devient un.'],[2,0,1,'Troisième passage, avec la valeur 0.'],[3,0,1,'La condition échoue. Le compteur reste à un.'],[2,1,1,'Dernier passage de la boucle.'],[3,1,1,'La condition est à nouveau vraie.'],[4,1,2,'On remplace total par 1 + 1.'],[5,1,2,'Plus de valeur à parcourir. On sort de la boucle. 2 / 4 = 0,5.'],[6,1,2,'Python affiche 0.5. La même opération s’écrit aussi np.mean(valeurs).']];
 installer(root,'Exécuter une boucle à la main','Observe la ligne surlignée, puis l’état de la mémoire juste après son exécution. Cet exemple est simulé, tu modifieras toi-même du Python dans le TP.',
  agir('prev','← Retour')+agir('next','Une instruction →')+curseur('i','Étape',1,steps.length,1),{i:1},({i},el)=>{
  const [l,v,t,txt]=steps[i-1];
  $('[data-f=prev]',el).disabled=i===1;$('[data-f=next]',el).disabled=i===steps.length;
  return '<div class="prog">'+lignes.map((s,j)=>'<code class="'+(j===l?'now':'')+'">'+esc(s)+'</code>').join('')+'</div>'+cartes(valeur(v,'v'),valeur(t,'total'),valeur(i<13?'—':'0.5','taux'))+tip(txt)
 },{prev:s=>s.i=Math.max(1,s.i-1),next:s=>s.i=Math.min(steps.length,s.i+1)})
};
opt.index=root=>{
 let qs=['mini.loc["01002", "population"]','mini.iloc[1, 1]','mini["population"]','mini[["population"]]','mini.loc[mini.population > 500]','mini.iloc[:2]'];
 let cols=['nom','population','km2'];
 let cases=['01001','01002','01004'].map(k=>T.exemples[k].raw);
 installer(root,'Sélectionner sans se perdre','Cette table miniature se limite à trois lignes et trois colonnes, avec le code en index. Choisis une expression et repère les cases retenues.',
  select('i','Expression Python',qs.map((q,j)=>[j,q]),0),{i:0},({i})=>{
   const sel=(x,y)=>i<=1?x===1&&y===1:i<=3?y===1:i===4?cases[x].population>500:x<2;
   let r=cases.map((m,j)=>[m.code,...cols.map((c,k)=>{let v=c==='nom'?m.nom:c==='km2'?f(m[c],2):n(m[c]);return sel(j,k)?'<mark>'+v+'</mark>':v})]);
   const res=['Scalaire · 270','Scalaire · 270','Series · (3,)','DataFrame · (3, 1)','DataFrame · (2, 3)','DataFrame · (2, 3)'][i];
   return table(['Index',...cols],r)+eq(res)+tip(['loc utilise le code 01002 et le nom de la colonne.','La position 1 correspond à la deuxième ligne et à la deuxième colonne. L’index ne fait pas partie des colonnes.','Une chaîne seule dans les crochets demande une série à un axe.','La petite liste garde une table avec une colonne.','La condition conserve la première et la troisième ligne. Les codes gardent leur sens.','La tranche s’arrête juste avant la position 2. On obtient les deux premières lignes.'][i])
 })
};
opt.jointure=root=>{
 installer(root,'Retrouver la ligne qui disparaît','Les trois noms viennent du référentiel. Le deuxième code n’a pas de ligne dans l’onglet Commerce. Change de jointure, puis applique la règle contrôlée du projet.',
  opts('i',['Interne','Gauche','Gauche puis cible'],1),{i:1},({i})=>{
    let rows=['01001','01002','01004'].map(k=>T.exemples[k].raw).filter(c=>i>0||c.nb_b207!=null);
    return table(['Code','Commune','B207 brut',...(i===2?['y']:[])],rows.map(z=>[z.code,z.nom,z.nb_b207??'<em class="orange">NaN</em>',...(i===2?[br(z.nb_b207>0?1:0)]:[])]))+
      eq(['how="inner" · 2 lignes','how="left" · 3 lignes','fillna(0).gt(0).astype("int8")'][i])+tip(['L’Abergement-de-Varey disparaît. On ne peut plus apprendre sur cette commune.','Une absence dans l’onglet et une valeur explicitement égale à zéro restent deux états différents.','Après contrôle de la source, les deux premières lignes ont la cible 0. Les douze commerces d’Ambérieu-en-Bugey donnent une seule présence.'][i])
 })
};
opt.carte=root=>{
 const bin=atob(T.carte),data=Uint8Array.from(bin,s=>s.charCodeAt(0)),vue=new DataView(data.buffer);
 installer(root,'Séparer sans regarder les scores','Chaque point représente une mairie. Sélectionne un territoire pour savoir combien de communes il contient. Les couleurs indiquent les groupes, jamais les étiquettes de présence.',
  select('zone','Territoire',[[0,'Développement'],[1,'Les quatre régions du test'],...T.regions.map((r,j)=>[j+2,r.nom])],1),
  {zone:1},({zone},el)=>{
     const can=$('canvas',el),ctx=can.getContext('2d');ctx.clearRect(0,0,can.width,can.height);
     let nb=0;const choisis=[];
     for(let i=0;i<bin.length;i+=5){
       let id=vue.getUint8(i+4),x=440+vue.getInt16(i,true)*.046,y=377-vue.getInt16(i+2,true)*.0664;
       let actif=zone===0?id===0:zone===1?id!==0:id===zone-1;
       if(actif){choisis.push([x,y]);nb++}
       else{ctx.fillStyle='#b9ccce';ctx.fillRect(x,y,2.4,2.4)}
     }
     ctx.fillStyle=zone===0?green:orange;for(let p of choisis)ctx.fillRect(...p,3.8,3.8);
     can.setAttribute('aria-label','Carte de la France métropolitaine, '+nb+' communes mises en évidence.');
     return cartes(valeur(n(nb),'communes dans la sélection'),valeur(taux(nb/34740),'du champ total'),valeur(n(34740-nb),'autres communes'))+tip(zone<2?'La séparation est fixée avant le choix des paramètres. Les 27 912 communes de développement serviront à comparer les modèles.':'Cette région reste toujours dans le test. La sélection modifie uniquement le dessin.')
  },{},'<canvas class="map" role="img" width="1060" height="730"></canvas>');
};
opt.attributs=root=>{
 const defs=[['population','Habitants'],['surface','Superficie, km²'],['densite','Habitants / km²','population','km2'],['part_15_64','Part de 15–64 ans','pop_15_64','population'],['pers_par_menage','Taille du ménage','pop_menages','principales'],['part_secondaires','Part de secondaires','secondaires','logements'],['part_vacants','Part de logements vacants','vacants','logements'],['part_proprietaires','Part de propriétaires','proprietaires','principales'],['emplois_100','Emplois / 100 hab.','emplois_salaries','population',100],['niveau_vie','Niveau de vie en milliers d’euros'],['role','Rôle dans l’aire'],['aire','Tranche de l’aire']];
 installer(root,'Reconstruire une variable','Choisis une commune et une colonne. Le calcul part des valeurs publiées. Les décimales du détail sont arrondies uniquement pour la lecture.',
 villeSel()+select('col','Variable',defs.map(([k,a],i)=>[i,k+' · '+a]),2),{ville:'36233',col:2},({ville,col})=>{
   let m=T.exemples[ville],d=m.raw,[k,nm,num,den,mult]=defs[col],v=m.x[k];
   let str=num?(mult?'100 × ':'')+f(d[num],4)+' / '+f(d[den],4):col===9?(v===null?'Valeur non diffusée':n(d.niveau_vie)+' / 1 000'):col>=10?'Code '+(col===10?d.categorie:d.taille_aire):k==='population'?'Population publiée':'Superficie publiée';
   return eq(str+' → '+(v===null?'NaN':typeof v==='string'?v:f(v,4)))+cartes(valeur(n(d.population),'habitants'),valeur(f(d.km2,2),'km²'),valeur(d.code,'code communal'))+
     tip(col>=10?'L’encodage de cette catégorie interviendra ensuite dans le pipeline.':v===null?'La valeur reste manquante jusqu’à la médiane apprise dans le pli.':col===8?'Ce nombre peut dépasser 100. Sélectionne Roissy-en-France pour le constater.':num?'La division est réalisée pour chaque commune séparément. Le code est en '+lien('A09',col+9,'A09, ligne '+(col+9))+'.':'Cette information est conservée pour la suite.')
 })
};
opt.echelle=root=>{
 installer(root,'Du revenu brut au nombre standardisé','Ces statistiques sont celles de la préparation sur tout le développement sans rééquilibrage. Choisis Ambléon pour observer le remplacement d’une absence.',
   villeSel(undefined,T.manquant)+opts('i',['Entrée','Médiane','Centrage','Réduction'],0),{ville:T.manquant,i:0},({ville,i})=>{
    const a=T.exemples[ville],v=a.x.niveau_vie,{mediane,mu,std}=T.preparation;
    let u=v??mediane[9],m=mu[9],s=std[9];
    const col=[v,u,u-m,(u-m)/s],steps=['Revenu en k€','Après imputation','Écart à la moyenne','En écarts-types'];
    return '<div class="process">'+col.map((z,j)=>'<span class="'+(i===j?'act':i>j?'past':'')+'"><small>'+steps[j]+'</small><b>'+(j>i?'…':z==null?'NaN':f(z,j===3?4:3))+'</b></span>').join('')+'</div>'+
    eq([v==null?'Revenu non diffusé':n(1000*v)+' € / 1 000',v==null?'Médiane = '+f(u,2)+' k€':'Valeur déjà connue, on garde '+f(v,2),f(u)+' − '+f(m)+' = '+f(u-m),'('+f(u)+' − '+f(m)+') / '+f(s)+' ≈ '+f((u-m)/s,4)][i])+
    tip(['Cette ligne suit une seule variable. Les autres nombres ont chacun leurs propres statistiques.','Une valeur connue n’est pas changée. La médiane du développement vaut 25,8 k€.','La moyenne est celle du développement une fois les valeurs manquantes imputées. Une valeur centrée négative est sous cette moyenne.','Le résultat n’a plus d’unité. Changer de commune ici ne recalcule jamais la moyenne ni l’écart-type.'][i])+
    '<p class="miniTitle">En parallèle, le rôle et la tranche d’aire de '+esc(a.nom)+'</p><div class="badges">'+T.preparation.noms.slice(10).map((nm,j)=>'<span class="'+(a.z[10+j]?'yes':'')+'">'+esc(nm.replace(/^cat__(role|aire)_/,''))+' <b>'+a.z[10+j]+'</b></span>').join('')+'</div>'
   })
};
opt.population=root=>{
 installer(root,'Lire les tranches de population','Passe du nombre de communes au taux équipé. Un même groupe peut occuper une place très différente selon la question.',
 opts('genre',['Effectif','Part équipée'],1)+select('classe','Tranche détaillée',T.population.map((v,i)=>[i,v.taille+' hab.']),5),{genre:1,classe:5},({genre,classe})=>{
   const maxi=genre?1:Math.max(...T.population.map(t=>t.size)),q=T.population[classe];
   return '<div class="barList">'+T.population.map((x,j)=>'<button data-k="classe" data-v="'+j+'" class="barPick '+(j===classe?'selected':'')+'">'+echelleBar(x.taille,genre?x.mean:x.size,classe===j?orange:green,maxi,'',genre?taux(x.mean):n(x.size))+'</button>').join('')+'</div>'+
    eq(n(q.sum)+' équipées / '+n(q.size)+' communes = '+taux(q.mean))+
    tip('Le groupe « '+q.taille+' » contient '+n(q.size-q.sum)+' communes sans B207. Les tailles intermédiaires sont les moins faciles à trancher avec la seule population.')
 })
};
opt.correlation=root=>{
 const options=noms.map((s,i)=>[i,s]);
 installer(root,'Interroger une corrélation','Choisis deux colonnes du développement. À gauche, le coefficient vaut −1 pour une droite décroissante parfaite. Au centre, la corrélation linéaire est nulle.',
   select('x','Première colonne',options,0)+select('y','Seconde colonne',options,10),{x:0,y:10},({x,y})=>{
    const v=T.corr[x][y];
    return '<div class="diverge"><div class="corrAxis"><i style="left:'+((v+1)*50)+'%"></i></div><div><span>−1</span><span>0</span><span>+1</span></div></div>'+
     eq('r = '+f(v,3))+
     tip(x===y?'Tu as choisi la même colonne. Une variable non constante est parfaitement corrélée à elle-même.':(x===0&&y===10||x===10&&y===0)?'Le taux d’équipement plafonne. Une droite sur les populations brutes décrit mal cette relation.':(v>0?'Relation linéaire positive. Les écarts aux moyennes ont plutôt le même signe. ':'Relation linéaire négative. Les écarts ont plutôt des signes opposés. ')+(Math.abs(v)<.15?'Le lien linéaire est faible. ':'')+'Une association ne prouve pas une cause.')+
     ((x===9||y===9)?'<small>Calcul limité aux 24 194 lignes dont le niveau de vie est renseigné.</small>':'<small>27 912 communes de développement.</small>')
   })
};
// Nuages tournants. Les positions sont projetées à chaque geste, sans déplacer une image.
function espace(canvas,points,angle,hauteur,flat,centres,assign,cible,labels){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 ctx.clearRect(0,0,W,H);const rad=angle*Math.PI/180,rh=hauteur*Math.PI/180;
 const facteur=centres?75:48;
 const proj=([x,y,z])=>{z*=1-flat;const u=x*Math.cos(rad)+z*Math.sin(rad),v=z*Math.cos(rad)-x*Math.sin(rad);
   return[W/2+u*facteur,H/2-(y*Math.cos(rh)-v*Math.sin(rh))*facteur,v*Math.cos(rh)+y*Math.sin(rh)]};
 function trait(p,q,col,w){
    ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
 }
 ctx.font='650 19px Manrope,Arial';ctx.textAlign='center';
 for(let j=0;j<3;j++){
   if(j===2&&flat>.95)continue;
   let a=[0,0,0],b=[0,0,0];a[j]=-3.2;b[j]=3.25;
   trait(proj(a),proj(b),'#b2c7ca',2);

 }
 const pts=points.map((p,j)=>[...proj(p),j]).sort((a,b)=>a[2]-b[2]);
 if(centres)for(let [x,y,z,j]of pts)trait([x,y],proj(centres[assign[j]]),colors[assign[j]]+'52',1.2);
 for(let [x,y,z,j] of pts){
   let k=assign[j],r=centres?6.6:4.7;
   ctx.fillStyle=colors[k]+(centres?'df':'a0');ctx.beginPath();
   if(!centres&&cible&&points[j][4]===0){ctx.strokeStyle=colors[k]+'bf';ctx.lineWidth=1.5;ctx.arc(x,y,r,0,2*Math.PI);ctx.stroke();continue}
   if(k===0)ctx.arc(x,y,r,0,Math.PI*2);else if(k===1)ctx.rect(x-r*.8,y-r*.8,r*1.6,r*1.6);else{ctx.moveTo(x,y-r);ctx.lineTo(x+r,y+r);ctx.lineTo(x-r,y+r);ctx.closePath()}ctx.fill()
 }
 if(centres)centres.forEach((v,j)=>{let [x,y]=proj(v);ctx.fillStyle=colors[j];ctx.strokeStyle='white';ctx.lineWidth=4;ctx.fillRect(x-16,y-16,32,32);ctx.strokeRect(x-16,y-16,32,32);ctx.fillStyle='white';ctx.font='800 20px Manrope';ctx.fillText(String(j+1),x,y+7)})
 // Repère orienté, à l'écart des points, afin de lire la rotation même sur téléphone.
 const ox=88,oy=H-105;
 ctx.lineCap='round';
 for(let j=0;j<3;j++){
   if(j===2&&flat>.95)continue;
   const dest=[0,0,0];dest[j]=1;
   let [px,py]=proj(dest),dx=(px-W/2)/facteur,dy=(py-H/2)/facteur;
   let X=ox+dx*54,Y=oy+dy*54;
   trait([ox,oy],[X,Y],colors[j],4);
   ctx.font='800 20px Manrope';ctx.fillStyle=colors[j];
   ctx.fillText(String(j+1),X+dx*15,Y+6+dy*15)
 }
 const encarts=pts.filter(([x,y])=>x<4||x>W-4||y<4||y>H-4).length;
 return encarts
}
function rotation(root,cf,redraw,resetAuto=true){
 const can=$('.cloud',root);let mouvement=null,anim=0,stop=false;
 can.onpointerdown=e=>{can.setPointerCapture(e.pointerId);mouvement=[e.clientX,e.clientY,cf.x,cf.y]};
 can.onpointerup=can.onpointercancel=()=>mouvement=null;
 can.onpointermove=e=>{if(!mouvement)return;const [x0,y0,ax,ay]=mouvement;cf.x=((ax+(e.clientX-x0)*.62+540)%360)-180;cf.y=Math.min(80,Math.max(-80,ay+(e.clientY-y0)*.44));if(resetAuto)cf.flat=0;redraw()};
 can.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();cf.x+=e.key==='ArrowRight'?8:e.key==='ArrowLeft'?-8:0;cf.y+=e.key==='ArrowUp'?-6:e.key==='ArrowDown'?6:0;if(resetAuto)cf.flat=0;redraw()}
 };
 const button=$('[data-rotate]',root);
 if(button)button.onclick=()=>{
   if(anim){cancelAnimationFrame(anim);anim=0;button.textContent='Tourner';return}
   let last=performance.now();button.textContent='Pause';
   function loop(t){if(stop||!can.isConnected)return;cf.x+=(t-last)*.025;last=t;cf.flat=0;redraw();anim=requestAnimationFrame(loop)}
   anim=requestAnimationFrame(loop)
 };
 return ()=>{stop=true;cancelAnimationFrame(anim)}
}
opt.kmeans=root=>{
 const exempleT=exemple.etapes;
 const n=exempleT.length;let orient={x:22,y:11,flat:0},at=0;
 const draw=()=>{let cur=exempleT[at];espace($('.cloud',root),exemple.points,orient.x,orient.y,0,cur.centres,cur.assign,false,['Secondaires','Vacance','Propriétaires'])};
 installer(root,'Déplacer les centres de K-means','Fais glisser le nuage pour le tourner. Avance d’une itération. Les petits points sont 102 communes réelles décrites ici par trois proportions. Les carrés numérotés sont les centres de cet exemple réduit.',
   agir('before','←')+agir('after','Itération suivante')+'<button class="btn muted slim" data-rotate>Tourner</button>'+curseur('i','Itération',1,n,1),
   {i:1},({i},el)=>{
     at=i-1;let cur=exempleT[at];draw();
     $('[data-f=before]',el).disabled=i<=1;$('[data-f=after]',el).disabled=i>=n;
     let mod=at?cur.assign.filter((v,j)=>v!==exempleT[at-1].assign[j]).length:0;
     return cartes(...[0,1,2].map(j=>valeur(cur.assign.filter(a=>a===j).length,'groupe '+(j+1))))+
     tip(at===0?'Trois centres de départ sont choisis parmi les points. Les traits relient chaque point à son centre le plus proche.':(mod===0?'Les affectations sont maintenant stables. ':'Ce tour a déplacé '+mod+' communes vers un autre groupe. ')+'Dans le notebook, le regroupement complet porte sur six variables et 27 912 communes.')
   },{before:s=>s.i=Math.max(1,s.i-1),after:s=>s.i=Math.min(n,s.i+1),reset:()=>Object.assign(orient,{x:22,y:11})},
   '<canvas class="cloud" width="1040" height="644" tabindex="0" role="img" aria-label="Nuage de 102 communes. Flèches ou glissement pour pivoter."></canvas><small>Axes standardisés · 1 résidences secondaires, 2 logements vacants, 3 propriétaires.</small>');
 return rotation(root,orient,draw)
};
opt.acp=root=>{
 const nuage=D.profils.points;let orient={x:32,y:16,flat:0},cible=false,frame=0;
 const draw=()=>{
    const r=espace($('.cloud',root),nuage,orient.x,orient.y,orient.flat,null,nuage.map(v=>v[3]),cible,['Axe 1','Axe 2','Axe 3']);
    const info=$('.cadre',root);info.textContent=r?r+' points sortent du cadre à cet angle.':'Les 2 400 communes de l’échantillon sont dans le cadre.'
 };
 function projeter(f){
    cancelAnimationFrame(frame);
    const stock={...orient},start=performance.now();
    const cible2=f?{x:0,y:0,flat:1}:{x:32,y:16,flat:0};
    function tick(t){
      let a=reduce()?1:Math.min(1,(t-start)/900);a=a*a*(3-2*a);
      for(const k in stock)orient[k]=stock[k]+(cible2[k]-stock[k])*a;
      draw();if(a<1)frame=requestAnimationFrame(tick)
    }
    tick(start)
 }
 installer(root,'Aplatir les trois premiers axes','Fais pivoter le nuage, puis projette les points sur les axes 1 et 2. Les points viennent d’un échantillon de 2 400 lignes projetées avec les axes appris sur tout le développement. Le tableau récapitule la totalité des 27 912 lignes.',
   agir('flat','Projeter sur le plan')+agir('back','Revenir en 3D')+opts('show',['Profils','Montrer la cible']),
   {show:0},({show})=>{
     cible=!!show;draw();
     return leg([['A · cercles',green],['B · carrés',blue],['C · triangles',orange]])+
       (show?tip('Un symbole plein indique une présence. Un symbole vide indique une absence. Les couleurs représentent toujours les groupes d’origine.'):'')+
       table(['Profil','Communes','Médiane (hab.)','Équipées'],D.profils.resume.map((v,j)=>['ABC'[j],n(v.n),n(v.habitants),taux(v.presence)]))+
       tip('Variance des axes 1 et 2 réunis, '+taux(D.profils.variance[0]+D.profils.variance[1])+'. Avec le troisième axe, '+taux(D.profils.variance.reduce((a,b)=>a+b,0))+'. Même la vue 3D ne représente donc pas les six dimensions.')
   },{flat:()=>projeter(true),back:()=>projeter(false),reset:()=>projeter(false)},
   '<canvas class="cloud" width="1020" height="694" role="img" tabindex="0" aria-label="Projection sur les trois premières composantes, faire glisser ou utiliser les flèches."></canvas><small class="cadre"></small>');
 const dispose=rotation(root,orient,draw);return()=>{dispose();cancelAnimationFrame(frame)}
};
function pm(m){const [vn,fp,fn,vp]=m;return [calcul(vp,vp+fp),calcul(vp,vp+fn),calcul(2*vp,2*vp+fp+fn),calcul(vp+vn,vp+vn+fp+fn),calcul(fp,fp+vn)]}
const matHtml=(m,sel=[0,1,2,3])=>'<div class="matrice" role="group" aria-label="Matrice de confusion"><span></span><b>Prédit 0</b><b>Prédit 1</b>'+m.map((v,i)=>(i%2===0?'<b>Réel '+i/2+'</b>':'')+'<div class="'+(sel.includes(i)?'fort ':'faible ')+(i===1||i===2?'faux':'vrai')+'"><strong>'+n(v)+'</strong><span>'+['VN · Absence','FP · Fausse alerte','FN · Manquée','VP · Détectée'][i]+'</span></div>').join('')+'</div>';
opt.matrice=root=>{
 installer(root,'Quel dénominateur choisir ?','Les quatre nombres concernent le boosting équilibré sur le test. Clique sur une métrique. Les cases qu’elle utilise restent colorées.',
   opts('choix',['Précision','Rappel','F1','Exactitude','Taux de faux positifs']),{choix:0},({choix:i})=>{
     let m=D.confusion[nomRetenu],ms=pm(m),form=['2 604 / (2 604 + 688)','2 604 / (2 604 + 340)','2 × 2 604 / (2 × 2 604 + 688 + 340)','(2 604 + 3 196) / 6 828','688 / (688 + 3 196)'];
     return matHtml(m,[[1,3],[2,3],[1,2,3],[0,1,2,3],[0,1]][i])+eq(form[i]+' = '+(i===2?f(ms[i],4):taux(ms[i])))+
     tip(['Je pars des 3 292 communes annoncées positives.','Je pars des 2 944 communes réellement équipées.','Les vrais négatifs n’entrent pas dans le F1 positif.','Toutes les communes entrent dans le dénominateur.','Je pars des 3 884 communes réellement sans B207.'][i])
 })
};
opt.seuil=root=>{
 const models=Object.keys(D.seuils);
 installer(root,'Seuil de décision et courbes','Utilise les 27 912 scores hors pli du développement. Les effectifs sont recalculés pour 101 seuils. Les courbes affichent au plus 300 points échantillonnés pour la lecture.',
    select('nom','Modèle',models,nomRetenu)+opts('courbe',['Précision-rappel','ROC'])+curseur('s','Seuil',0,100,50)+agir('baisser','0,35')+agir('milieu','0,50')+agir('lever','0,65'),
    {nom:nomRetenu,courbe:0,s:50},({nom,courbe,s},el)=>{
      sortie(el,'s',f(s/100,2));const d=D.seuils[nom],m=d.seuils[s],[P,R,F,A,TFP]=pm(m),ref=9628/27912;
      let cour=svgLine([...(courbe?[{data:[[0,0],[1,1]],c:gray,dash:true,width:1.5}]:[]),{data:courbe?d.roc:d.pr,c:green}],{xTitle:courbe?'Taux de faux positifs':'Rappel',yTitle:courbe?'Rappel':'Précision',label:'Courbe des prédictions hors pli',marqueurs:[[courbe?TFP:R,courbe?R:P,orange,'seuil '+f(s/100,2)]],horiz:courbe?null:ref});
      return cartes(valeur(taux(P),'Précision'),valeur(taux(R),'Rappel'),valeur(f(F,4),'F1'))+
       '<div class="seuils2">'+matHtml(m)+'<div>'+cour+'</div></div>'+
       tip('Sur '+n(m[3]+m[1])+' présences annoncées, '+n(m[3])+' sont justes. '+(m[3]+m[1]===0?'En l’absence d’annonce positive, la précision est affichée à zéro par convention. ':'')+'À ce seuil, '+n(m[2])+' présences sont manquées. Les scores de départ restent inchangés.')
    },{baisser:s=>s.s=35,milieu:s=>s.s=50,lever:s=>s.s=65})
};
opt.logit=root=>{
 const m=T.logit,prob=a=>sig(m.b+m.w*(a-m.mu)/m.s);
 installer(root,'Rejouer le modèle Population','Déplace la population. La moyenne, l’écart-type, la constante et le coefficient sont ceux de la véritable logistique réajustée sur le développement. Les positions intermédiaires représentent des scénarios.',
 curseur('p','Population',2,3500,799)+agir('v','La Vernelle · 799')+agir('juste','988 habitants')+agir('suiv','989 habitants'),{p:799},({p},el)=>{
    sortie(el,'p',n(p)+' hab.');let x=(p-m.mu)/m.s,z=m.b+m.w*x,q=prob(p);
    return cartes(valeur(f(x,5),'Valeur centrée et réduite'),valeur(f(z,4),'Somme pondérée z'),valeur(f(q,4),'Score de présence'))+
    svgLine([{data:Array.from({length:141},(_,j)=>[j*25,prob(j*25)]),c:green}],{xMax:3500,xTicks:[0,500,1000,1500,2000,2500,3000,3500].map(v=>[v,n(v)]),horiz:.5,vert:m.limite,marqueurs:[[p,q,orange,f(q)]],xTitle:'Nombre d’habitants',yTitle:'Score de présence',label:'Courbe logistique ajustée à la population'})+
    eq(f(m.b,4)+' + '+f(m.w,4)+' × ('+f(x,5)+') ≈ '+f(z,4))+
    tip('Classe prédite <strong>'+Number(q>=.5)+'</strong>. La somme passe par zéro près de '+f(m.limite,2)+' habitants, donc à population entière, la décision change de 988 à 989 habitants. Cette frontière vaut pour ce modèle et cette version des données.')
 },{v:s=>s.p=799,juste:s=>s.p=988,suiv:s=>s.p=989})
};
opt.plis=root=>{
 function pieces(data,j,lab){
  return '<div class="foldPieces" style="--pieces:'+data.length+'">'+data.map((v,k)=>'<button data-k="'+lab+'" data-v="'+k+'" class="'+(j===k?(lab==='ext'?'ext':'int'):'tr')+'"><small>'+(lab==='ext'?'Pli ':'Interne ')+(k+1)+'</small><b>'+n(v.val[0]+v.val[1])+'</b><span>'+(j===k?'Valider':'Apprendre')+'</span></button>').join('')+'</div>'
 }
 installer(root,'Où est ma commune à ce tour ?','Sélectionne un pli externe, puis un pli interne. Les nombres sont les effectifs du projet avant duplication. On suit le code 01001, L’Abergement-Clémenciat.',
  agir('suivant','Passage interne suivant '+ico('next',16)),{ext:0,ins:0},({ext,ins})=>{
    const externe=D.plis[ext],interne=externe.internes[ins],c=T.ligne_exemple[ext],somme=l=>l[0]+l[1];
    let place=c.externe?'Validation externe. On n’a pas le droit de l’utiliser pour le réglage de ce tour.':c.interne===ins?'Validation interne. La commune sert à comparer les réglages, elle est exclue de l’apprentissage à cet instant.':'Apprentissage interne. La commune fait partie des lignes autorisées pour cette étape.';
    return '<p class="miniTitle">Les cinq validations possibles du développement</p>'+pieces(D.plis,ext,'ext')+
      '<p class="miniTitle">Redécouper seulement les '+n(somme(externe.tr))+' lignes d’apprentissage</p>'+pieces(externe.internes,ins,'ins')+
      '<p class="keepOut">Test de l’Ouest · 6 828 lignes exclues des deux boucles</p>'+
      eq(n(somme(interne.tr))+' + '+n(somme(interne.val))+' + '+n(somme(externe.val))+' + 6 828 = 34 740')+
      tip('<strong>01001</strong> · '+place+' Pour ce pli, les deux blocs verts internes représentent '+n(interne.tr[0])+' absences et '+n(interne.tr[1])+' présences.')
 },{suivant:s=>{if(++s.ins>2){s.ins=0;s.ext=(s.ext+1)%5}}})
};
function choixModele(root,titre,consigne,cmd,init,peindre,actions={}){
 return installer(root,titre,consigne,modeleVille()+cmd,{case:0,...init},(s,el)=>peindre(T.modeles[s.case],s,el),actions)
}
opt.arbre=root=>{
 choixModele(root,'Descendre dans le premier arbre','Voici le chemin réel dans le premier arbre de la forêt du projet. Les valeurs sont déjà transformées. Avance d’un nœud jusqu’à la feuille.',
  agir('prev','←')+agir('next','Question suivante →')+agir('fin','Feuille'),{i:0,ancien:0},(m,s,el)=>{
    if(s.case!==s.ancien){s.ancien=s.case;s.i=0}
    const ch=m.chemin,q=ch[s.i],fin=s.i===ch.length-1,lettre=q.valeur<=q.seuil;
    $('[data-f=prev]',el).disabled=s.i===0;$('[data-f=next]',el).disabled=fin;
    const nom=T.preparation.noms[q.feature]?.replace(/^num__|^cat__/,'');
    return '<div class="trail">'+ch.map((_,j)=>'<button data-k="i" data-v="'+j+'" class="'+(j===s.i?'now':j<s.i?'past':'')+'">'+(j===ch.length-1?'Feuille':j+1)+'</button>').join('')+'</div>'+
    (fin?eq('Score de la feuille = '+f(q.p,4)):eq(esc(nom)+' ≤ '+f(q.seuil,4)+' ?')+
    '<div class="branches"><b class="'+(lettre?'focusOn':'')+'">Oui · gauche</b><b class="'+(!lettre?'focusOn':'')+'">Non · droite</b></div>')+
    cartes(valeur(n(q.n),'Lignes distinctes au nœud'),valeur(f(q.gini,3),'Impureté de Gini'),valeur(taux(q.p),'Part positive pondérée'))+
    tip(fin?'Ce nombre est le score de cet arbre. Les 119 autres arbres donnent aussi leur propre score. Les proportions tiennent compte des répétitions du tirage.':'La valeur transformée est <strong>'+f(q.valeur,4)+'</strong>. On suit la branche '+(lettre?'gauche':'droite')+'. Le test porte sur '+(q.feature<10?'un nombre standardisé.':'une indicatrice de catégorie.'))
  },{prev:s=>s.i=Math.max(0,s.i-1),next:s=>s.i=Math.min(T.modeles[s.case].chemin.length-1,s.i+1),fin:s=>s.i=T.modeles[s.case].chemin.length-1})
};
opt.foret=root=>{
 choixModele(root,'Écouter la forêt arbre par arbre','Toutes les valeurs proviennent des 120 arbres de la forêt entraînée. Le curseur fait varier le nombre de scores que tu inclus dans une moyenne partielle.',
   curseur('q','Nombre d’arbres',1,120,3)+agir('premier','Premier')+agir('tous','Les 120 arbres'),{q:3},(m,{q})=>{
     const portion=m.arbres.slice(0,q),moyenne=mean(portion),final=m.scores['Forêt'];
     return '<div class="forestPlot" role="img" aria-label="Cent vingt scores de présence de zéro à un, les arbres utilisés sont en vert">'+m.arbres.map((v,j)=>'<i title="Arbre '+(j+1)+' · '+f(v,4)+'" style="--h:'+Math.max(.7,v*100)+'%;--col:'+(j<q?green:'#d3e2e1')+'"></i>').join('')+'</div>'+
       cartes(valeur(f(m.arbres[q-1],4),'Arbre '+q),valeur(f(moyenne,4),'Moyenne des '+q+' premiers'),valeur(f(final,4),'Forêt complète'))+
       tip('Chaque trait est le score d’un arbre. Le tireté indique 0,50. La moyenne complète conduit à une '+(final>=.5?'présence':'absence')+' prédite. Les moyennes partielles ne servent ici qu’à décomposer le calcul du modèle final.')
   },{premier:s=>s.q=1,tous:s=>s.q=120})
};
opt.boost=root=>{
 choixModele(root,'Voir les 150 étapes du boosting','Le graphique révèle le score de présence après chaque correction du modèle retenu. La courbe peut monter et descendre. Elle ne représente pas un F1.',
   curseur('q','Étape',1,150,1)+agir('pas','Une étape de plus')+agir('fin','Dernière étape'),{q:1},(m,{q})=>{
     const pts=m.stades.slice(0,q).map((p,i)=>[i+1,p]),v=m.stades[q-1];
     return svgLine([{data:pts,c:green}],{xMin:1,xMax:150,xTicks:[1,25,50,75,100,125,150].map(t=>[t,t]),xTitle:'Étapes du boosting',yTitle:'Score de présence',horiz:.5,marqueurs:[[q,v,orange,f(v,4)]],label:'Score après chaque correction'})+
       cartes(valeur(f(v,4),'Étape '+q),valeur(v>=.5?'1':'0','Décision à cette étape'),valeur(f(m.stades.at(-1),4),'Score final à 150'))+
       tip((q>1?'Depuis l’étape précédente, le score change de '+points(v,m.stades[q-2])+'. ':'La première correction a déjà été appliquée. ')+'Le taux de 0,12 concerne le score interne avant la sigmoïde.')
   },{pas:s=>s.q=Math.min(150,s.q+1),fin:s=>s.q=150})
};
opt.stack=root=>{
 choixModele(root,'Que reçoit le mélangeur ?','Choisis une commune. Ces trois bases fixes ne reprennent pas les réglages optimisés des autres lignes du classement.',
  opts('mode',['1. Bases','2. Combinaison','3. Sigmoïde']),{mode:0},(m,{mode})=>{
   const {w,b}=T.melange,P=m.bases,z=P.reduce((a,v,i)=>a+v*w[i],b);
   return table(['Base','Score',...(mode?['Poids','Produit']:[])],P.map((v,j)=>[['Logistique C = 1','Forêt','Boosting fixe'][j],f(v,5),...(mode?[f(w[j],5),f(w[j]*v,5)]:[])]))+
    (mode>0?eq('z ≈ '+f(b,4)+' + '+P.map((v,i)=>f(v*w[i],4)).join(' + ')+' ≈ '+f(z,4)):'')+
    (mode===2?cartes(valeur(f(sig(z),5),'Sigmoïde de z'),valeur(f(m.scores.Stacking,5),'Score du carnet'),valeur(f(mean(P),5),'Moyenne simple')):'')+
    tip(['Le mélangeur a appris à partir de scores hors pli. Les bases réajustées produisent ici les trois entrées du test.','Les coefficients ne sont pas des parts à additionner jusqu’à 100 %. Ils sont multipliés par les scores des bases puis ajoutés à la constante.','La sigmoïde donne le score du stacking. Une moyenne arithmétique ignorerait les coefficients appris et la constante.'][mode])
  })
};
opt.grille=root=>{
 const liste=['Boosting réglé','Boosting équilibré'];
 const solution=(s)=>{const a=D.grilles.filter(z=>z['Modèle']===liste[s.g]).sort((a,b)=>b['F1 moyen']-a['F1 moyen'])[0];s.rate=a.learning_rate;s.it=a.max_iter;s.leaf=a.max_leaf_nodes;s.min=a.min_samples_leaf};
 installer(root,'Explorer les seize combinaisons','Chaque ligne bleue représente une configuration calculée. Choisis quatre paramètres pour suivre ta ligne jusqu’au F1 interne. Le test reste fermé.',
   opts('g',liste,1)+select('rate','Taux',[[.05,'0,05'],[.12,'0,12']],.05)+select('it','Itérations',[60,150],60)+select('leaf','Feuilles max.',[7,23],7)+select('min','Min. par feuille',[20,75],20)+agir('best','Meilleur réglage'),
   {g:1,rate:.05,it:60,leaf:7,min:20},s=>{
     const vals=D.grilles.filter(z=>z['Modèle']===liste[s.g]).sort((a,b)=>b['F1 moyen']-a['F1 moyen']);
     const rang=vals.findIndex(a=>a.learning_rate===s.rate&&a.max_iter===s.it&&a.max_leaf_nodes===s.leaf&&a.min_samples_leaf===s.min);
     const low=.788,high=.799;
     const xx=[55,196,337,478,619];
     const poly=a=>[a.learning_rate===.12,a.max_iter===150,a.max_leaf_nodes===23,a.min_samples_leaf===75,(a['F1 moyen']-low)/(high-low)].map((t,j)=>xx[j]+','+(219-154*(+t))).join(' ');
     const axes=[['Taux','0,05','0,12'],['Itérations','60','150'],['Feuilles','7','23'],['Minimum','20','75'],['F1',f(low),f(high)]];
     return '<svg class="trace" role="img" aria-label="Coordonnées parallèles des seize essais de boosting" viewBox="0 0 680 297">'+axes.map(([l,mi,ma],j)=>'<g text-anchor="middle" fill="'+ink+'" font-size="15" font-weight="650"><path d="M'+xx[j]+' 65V219" stroke="'+gray+'" stroke-width="1.5"/><text x="'+xx[j]+'" y="24">'+l+'</text><text x="'+xx[j]+'" y="54">'+ma+'</text><text x="'+xx[j]+'" y="248">'+mi+'</text></g>').join('')+
       vals.map(a=>'<polyline points="'+poly(a)+'" fill="none" stroke="'+blue+'" stroke-width="1.5" opacity=".22"/>').join('')+
       '<polyline points="'+poly(vals[rang])+'" stroke-width="4" stroke-linejoin="round" fill="none" stroke="'+orange+'"/></svg>'+
       cartes(valeur((rang+1)+' / 16','Rang interne'),valeur(f(vals[rang]['F1 moyen'],5),'F1 interne moyen'),valeur(f(vals[rang].Dispersion,5),'Écart-type des 3 plis'))+
       tip('À droite, l’échelle de F1 est agrandie de 0,788 à 0,799. Le meilleur F1 interne de cette grille vaut '+f(vals[0]['F1 moyen'],5)+'.')
   },{best:solution})
};
opt.tirage=root=>{
 const jeux=[['Premier pli interne',[9751,5135],[4876,2567]],['Premier apprentissage externe',[14627,7702],[3657,1926]],['Développement entier',[18284,9628],null]];
 installer(root,'À quoi servent les copies ?','Le tirage ne porte que sur la classe à modifier. Les nombres ci-dessous comptent les positions, y compris les répétitions.',
    select('set','Ensemble autorisé',jeux.map(([l],i)=>[i,l]),0)+opts('mode',['Naturel','Sous-échantillonnage','Suréchantillonnage'],2),
    {set:0,mode:2},({set,mode})=>{
       const [l,[a,b],v]=jeux[set],z=mode===1?b:a,p=mode===2?a:b;
       return '<div class="barList">'+echelleBar('Absences',z,blue,a,'',n(z))+echelleBar('Présences',p,green,a,'',n(p))+'</div>'+cartes(valeur(n(z+p),'Positions'),valeur(n(z+b),'Communes distinctes'),valeur(taux(p/(z+p)),'Présences'))+
       eq([n(a)+' + '+n(b)+' = '+n(a+b),n(a-b)+' négatifs retirés',n(a)+' − '+n(b)+' = '+n(a-b)+' copies ajoutées'][mode])+
       tip(v?'La validation correspondante conserve '+n(v[0])+' absences et '+n(v[1])+' présences, quel que soit ton choix.':'Le test de l’Ouest conserve ses 6 828 lignes d’origine. Le tirage s’applique au réentraînement final uniquement dans les versions équilibrées.')
    })
};
opt.courbes=root=>{
 const types=['logit','foret','boost'];
 installer(root,'Mesurer le surapprentissage','Ces courbes sont celles des trois bases fixes, pour les quatre tailles du notebook. Déplace le repère pour lire les moyennes des cinq plis.',
   opts('i',['Logistique L2','Forêt','Boosting'],2)+curseur('j','Taille',1,4,1),{i:2,j:1},({i,j},el)=>{
     const l=D.apprentissage.filter(r=>r.Base===types[i]),t=l[j-1];sortie(el,'j',n(t.Communes)+' lignes');
     return leg([['Entraînement',blue],['Validation',orange]])+
       svgLine(['Entraînement','Validation'].map((m,k)=>({data:l.map(v=>[v.Communes,v[m]]),c:k?orange:blue,dots:true,dash:!!k})),{xMin:0,xMax:23000,yMin:.7,yMax:1,xTicks:l.map(t=>[t.Communes,n(t.Communes)]),yTicks:[.70,.75,.80,.85,.90,.95,1].map(t=>[t,f(t,2)]),vert:t.Communes,xTitle:'Nombre de lignes d’apprentissage',yTitle:'F1 moyen · axe de 0,70 à 1',label:'Courbe d’apprentissage de '+types[i]})+
       cartes(valeur(f(t['Entraînement'],4),'Entraînement'),valeur(f(t.Validation,4),'Validation'),valeur(points(t['Entraînement'],t.Validation),'Écart'))+
       tip(i===0?'Les deux lignes sont proches. Une petite différence n’empêche pas que le F1 soit plus bas que pour les ensembles.':i===1?'Même au dernier point, l’écart entre les deux scores reste proche de neuf points de F1.':'Le score sur les lignes déjà vues baisse quand on ajoute des observations. Celui sur les nouvelles lignes augmente. L’écart se resserre.')
   })
};
opt.classement=root=>{
 installer(root,'Comparer les cinq plis','Les lignes donnent les cinq F1 externes et la moyenne. Compare un modèle à un autre. Le plus grand score de chaque colonne est mis en évidence.',
  select('a','Premier modèle',nomsModeles,nomRetenu)+select('b','Second modèle',nomsModeles,'Logit équilibré'),{a:nomRetenu,b:'Logit équilibré'},({a,b})=>{
   let r=[a,b].map(nom=>D.cv.filter(q=>q['Modèle']===nom).map(w=>w.F1)),m=r.map(mean),rows=r.map((q,i)=>[[a,b][i],...q.map((v,j)=>v>r[1-i][j]?'<mark>'+f(v,4)+'</mark>':f(v,4)),f(m[i],4)]);
   return table(['Modèle','Pli 1','Pli 2','Pli 3','Pli 4','Pli 5','Moyenne'],rows)+
   cartes(valeur(points(m[0],m[1]),'Premier moins second'),valeur(r[0].filter((v,j)=>v>r[1][j]).length+' / 5','Plis gagnés par le premier'))+
   tip('Le classement est obtenu par moyenne des cinq F1. Les plis partagent des communes dans leurs ensembles d’apprentissage. Compter les victoires ne suffit pas à établir une supériorité générale.')
 })
};
opt.test=root=>{
 installer(root,'Comparer deux décisions déjà prises','Les deux modèles ont été ajustés avant de connaître les scores ci-dessous. Le seuil reste fixé à 0,50 pour toutes les comparaisons du test.',
  select('a','Premier modèle',nomsModeles,nomRetenu)+select('b','Référence',nomsModeles,'Population'),{a:nomRetenu,b:'Population'},({a,b})=>{
   let [r,l]=[a,b].map(k=>D.test.find(v=>v['Modèle']===k)),u=D.confusion[a],v=D.confusion[b];
   const sign=x=>(x>0?'+':'')+n(x);
   return table(['Modèle','F1 validation','F1 test','Précision','Rappel','AUC ROC'],[r,l].map(x=>[x['Modèle'],f(x['F1 validation'],4),f(x.F1,4),taux(x['Précision']),taux(x.Rappel),f(x['AUC ROC'],4)]))+
    cartes(valeur(points(r.F1,l.F1),'Différence de F1 test'),valeur(sign(u[3]-v[3]),'Présences détectées'),valeur(sign(u[1]-v[1]),'Fausses alertes'))+
    tip('Le premier modèle commet '+n(u[1]+u[2])+' erreurs. La référence en commet '+n(v[1]+v[2])+'. Les écarts marqués d’un signe comparent le premier modèle à la référence.')
  })
};
opt.erreurs=root=>{
 installer(root,'Dénominateurs et territoires','Le classement change-t-il entre le nombre d’erreurs et leur fréquence ? Observe les dix tranches, puis compare les quatre régions.',
 opts('g',['Nombre d’erreurs','Taux d’erreur','Régions'],1),{g:1},({g})=>{
  if(g===2)return table(['Région','Communes','Équipées','F1','Précision','Rappel'],T.regions.map(r=>[r.nom,n(r.n),taux(r.presence/r.n),f(r.F1,4),taux(r['Précision']),taux(r.Rappel)]))+tip('Les fréquences d’équipement varient de 29,8 % en Normandie à 63,6 % en Bretagne. Évite de moyenner les quatre F1 pour calculer celui du test complet.');
  const val=v=>g?v.t/v.n:v.t,maximum=g?1:Math.max(...T.erreurs.map(val));
  const top=T.erreurs.slice().sort((x,y)=>val(y)-val(x))[0];
  return '<div class="barList">'+T.erreurs.map(v=>echelleBar(v.taille,val(v),v===top?orange:blue,maximum,'',g?taux(val(v)):n(val(v)))).join('')+'</div>'+
   tip('Pic pour la tranche '+top.taille+' habitants. Elle représente '+n(top.t)+' erreurs sur '+n(top.n)+' communes, soit '+taux(top.t/top.n)+'.')
 })
};
opt.essais=root=>{
 const noms=uniques(D.essais.map(v=>v.Essai));
 installer(root,'Contrôler la perte ou le gain','La référence est la logistique sur douze variables sans tirage. Choisis une autre condition et compare la même mesure sur les mêmes cinq validations.',
  select('q','Variante',noms,'Deux axes ACP')+select('m','Mesure',['F1','Précision','Rappel','Exactitude','AUC ROC'],'F1'),{q:'Deux axes ACP',m:'F1'},({q,m})=>{
   const vals=[noms[0],q].map(x=>D.essais.filter(t=>t.Essai===x).map(t=>t[m])),[a,b]=vals;
   return '<div class="barList">'+echelleBar('Douze variables',mean(a),blue,1,'',f(mean(a),4))+echelleBar(q,mean(b),green,1,'',f(mean(b),4))+'</div>'+
   eq('Écart moyen = '+points(mean(b),mean(a)))+
   table(['Pli',noms[0],q,'Écart'],a.map((v,j)=>[j+1,f(v,4),f(b[j],4),points(b[j],v)]))+
   tip('Ici, on compare uniquement des variantes de la logistique. Une différence de F1 pour l’ACP ne dit pas ce que ferait une autre méthode de classification.')
 })
};
opt.fichiers=root=>{
 const items=[
 ['D’où vient la cible de présence ?','data/commerces.csv.gz','La colonne nb_b207 est rapprochée du référentiel puis transformée en 0 et 1.','A04',9],
 ['Où lire la prédiction de La Vernelle ?','resultats/predictions_test.csv.gz','Le code 36233 identifie la ligne. Le champ Boosting équilibré vaut environ 0,533.','A36',11],
 ['Comment retrouver le F1 de chaque pli ?','resultats/validation.csv','Dix variantes sur cinq plis produisent cinquante lignes.','A23',19],
 ['Comment retrouver les quatre réglages ?','resultats/grilles.csv','Filtre la famille et repère la meilleure moyenne interne. Les résultats par pli sont dans reglages_plis.csv.','A26',10],
 ['Où sont les neuf expériences ?','resultats/essais.csv','La version sur douze variables et celle suréchantillonnée sont également vérifiées contre le carnet A.','V',91],
 ['Comment relancer le projet ?','scripts/executer.py','Chaque document est exécuté depuis ses sources. Les nouvelles copies sont rangées dans sorties.','E',19]
 ];
 installer(root,'Retrouver la preuve','Choisis ce que tu dois vérifier. Essaie de nommer le fichier avant de révéler le chemin.',
  select('k','Question',items.map(([q],i)=>[i,q]),0)+agir('revele','Voir le fichier'),{k:0,actif:-1},({k,actif})=>{
   const [q,file,texte,c,j]=items[k];return k!==actif?tip('Dans quel dossier chercherais-tu la réponse ?'):eq(file)+tip(texte+' '+lien(c,j,'Voir la ligne'))
 },{revele:s=>s.actif=s.k})
};
