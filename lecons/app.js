const $=s=>document.querySelector(s), A=$('audio'),seek=$('#seek'),fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),html=(s,v)=>$(s).innerHTML=v
const labels=`10 → 12|20 → 24|15 → ?
12 ÷ 10|1,2|15 × 1,2
+2 et −2|4 et 4|Moyenne 4
Exemples|Règle|Nouveau jour
18 cafés|20 tasses|Réserve
799 hab.|801 hab.|Qui a du pain ?
Commune|B207 ≥ 1|y = 1
27 912 lignes|12 entrées|21 colonnes
Apprendre|Prédire|Évaluer
Noyau|Cellules|Résultat
799|== 799|True
[20,24,28]|Indice 1|24
for|Bloc indenté|Suite
Colonnes|Exclure CAT|Nombres
def|Appel|return
Tableau|Colonne|Valeur
loc · nom|iloc · rang|at · case
[0,2,3]|> 0|[2,3]
2 × 3|axis = 1|2 moyennes
Communes|Commerces|Contrôles
Jointure|Totaux|Zéros
pop|fillna|gt → int8
Métropole|Habitée|34 740
34 740|27 912|6 828
Apprendre|Valider|Tester
76 dép.|20 dép.|Ouest
34,49 %|43,12 %|Taux de base
799|17,08 km²|46,78 / km²
10 nombres|2 catégories|12 entrées
20 · 24 · 28|Médiane 24|z ≈ 1,41
5 rôles|6 tranches|11 indicatrices
fit|transform|predict_proba
Trier|Milieu|Médiane
9 628|÷ 27 912|34,49 %
Roissy|2 508 emplois|100 habitants
1 · 2 · 3|2 · 4 · 6|r = 1
Δx = 3|Δy = 4|d = 5
Centres|Affecter|Recentrer
36,7 %|19,8 %|56,5 %
A · 6 mesures|B · 10 mesures|2 axes
Score|≥ 0,50|Présence
Vérité|Prédiction|Erreurs
Précision|Rappel|F1
0,35|0,50|0,65
Seuils|Courbe|Aire
Entrées|Poids|Sigmoïde
799|−0,538|0,369
Perte|Gradient|Mise à jour
C faible|Pénalité forte|Poids réduits
10 nombres|10 carrés|45 produits
5 plis|4 pour apprendre|1 pour valider
3 internes|Réglages|5 externes
14 886|7 443|5 583
[0,2,4]|[0,2]|[0,4]
5 blocs|Réaligner|27 912 scores
Nœud|Coupure|Feuille
Tirages|120 arbres|Moyenne
Score|Correction|Sigmoïde
3 modèles|3 scores|Logistique
4 choix binaires|16 options|48 calculs
Séparer|Dupliquer|Ajuster
Même tirage|Chaque réglage|Comparer
2 232|22 329|Écart 0,040
0,7978|0,7950|0,28 point
27 912|Ajustement|Test
0,12|150 tours|7 feuilles max.
801–1 000|162 / 434|37,3 %
799 hab.|0,533|Fausse alerte
Mélanger|Prédire|Perte de F1
7 vues|2 variantes|9 essais
Douze entrées|Quatre|−1,69 pt
Rééquilibrer|Rappel ↑|Précision ↓
Sources|Carnets|Contrôles
Sortie|Calcul|Entrées
Versions|Noyau neuf|Tout exécuter
La Vernelle|799 hab.|Fausse alerte
Question|Méthode|Résultat
Entrées|Opération|Risque
Faits|Hypothèses|Limites
2 oui|1 non|Oui
1 voisin|k voisins|Tout le jeu
Rayon|Densité|Bruit
Composantes|Poids|Ajustement
8 − 3 − 2|ReLU|3
2x + 1|× 3|6x + 3
× 2|× 3|× 6
32 × 21|8 neurones|32 × 8
½|½ × ½|1 / 1 024
Gradient|Pas|Adam
Validation|Arrêt|Transfert
Unité|Identifiant|Vecteur
Mot|État|Mot suivant
0,75 × 10|0,25 × 2|8
Ordre|Masque|Contexte
pop|gt|astype
0,49|0,50|0 ou 1
Pli|Réglage|Score
[2,5,9]|Indice 1|5
concat|loc|assert
2 604|1 028 erreurs|0,8352
0,7978|0,8352|0,8388
0,28 pt|0,48 pt|Prudence
Score|Fréquence|Calibration
Présence|Demande ?|Étude future`.split('\n')
const groups={0:'01 · Premiers pas',4:'02 · Préparer les données',8:'03 · Comprendre les modèles',14:'04 · Lire les résultats',19:'05 · Au-delà du projet',23:'06 · Soutenir son travail'}
let n=0,a,chapter,frame,quizIndex=0,stamp=0
html('nav',C.map((c,i)=>(groups[i]?'<small>'+groups[i]+'</small>':'')+'<button><span>'+String(i+1).padStart(2,'0')+'</span>'+c.title+'</button>').join(''))
$('#total').textContent=C.length+' chapitres · '+fmt(C.reduce((s,c)=>s+c.duration,0))+' min'
const buttons=[...document.querySelectorAll('nav button')]
buttons.forEach((b,i)=>b.onclick=()=>load(i,0,!A.paused))
$('#menu').onclick=()=>$('aside').classList.toggle('show')
function load(i,t=0,go=false){
 if(!C[i])return
 n=i;chapter=C[i];a=null;A.pause();A.src=i+'.mp3';A.currentTime=t;A.playbackRate=+$('select').value
 $('aside').classList.remove('show');buttons.forEach((b,j)=>b.classList.toggle('active',j===i))
 $('aside').scrollTop=buttons[i].offsetTop-140
 $('h1').textContent=chapter.title;$('#meta').textContent='Chapitre '+(i+1)+' / '+C.length+'  ·  '+fmt(chapter.duration)
 seek.max=chapter.duration
 html('#steps',chapter.parts.map((p,j)=>'<button onclick="jump('+j+')">'+fmt(p.start)+' · '+esc(p.title)+'</button>').join(''))
 html('#quiz','<small>À toi de jouer</small>'+chapter.quiz.map(([q,h,r])=>'<h2>'+esc(q)+'</h2><details><summary>Indice</summary>'+esc(h)+'</details><details><summary>Correction</summary>'+esc(r)+'</details>').join('')+(chapter.oral?'<p>'+esc(chapter.oral)+'</p>':'')+(C[i+1]?'<button onclick="load(n+1,0,true)">Chapitre suivant →</button>':'<button onclick="exam()">Passer devant le jury</button>'))
 location.hash='chapitre-'+(i+1);scrollTo(0,0);draw(t);if(go)listen()
}
function jump(j){const p=chapter.parts[j];if(p){A.currentTime=p.start;draw(p.start)}else if(j<0&&n)load(n-1,C[n-1].parts.at(-1).start,!A.paused);else if(j>0)load(n+1,0,!A.paused)}
function code(l){return '<pre>'+l[3].map((s,i)=>i===l[4]?'<mark>'+esc(s)+'</mark>':esc(s)).join('\n')+'</pre>'}
function notes(){
 html('#notes',a.links.map(l=>'<details open><summary>'+l[0]+' · ligne '+l[1]+' · '+esc(l[2])+'</summary>'+code(l)+esc(l[5])+'</details>').join('')+a.eq.map(([f,s])=>'<article><div class="scroll">'+f+'</div>'+esc(s)+'</article>').join('')+(a.rows.length?'<article class="scroll"><table>'+a.rows.map(r=>'<tr>'+r.map(s=>'<td>'+esc(s)+'</td>').join('')+'</tr>').join('')+'</table></article>':'')+'<details><summary>Transcription · '+esc(chapter.ref)+'</summary>'+a.text.map(s=>'<p>'+esc(s)+'</p>').join('')+'</details>')
}
function draw(t){
 const j=Math.max(0,chapter.parts.findLastIndex(p=>p.start<=t))
 if(a!==chapter.parts[j]){
 a=chapter.parts[j];$('#step').textContent=(j+1)+' / '+chapter.parts.length+'   ·   '+a.title
 document.querySelectorAll('#steps button').forEach((b,k)=>b.classList.toggle('active',k===j));notes();frame=''
 }
 const u=t-a.start,p=Math.max(0,Math.min(1,u/a.duration)),cap=a.caps.findLast(x=>x[0]<=u)||a.caps[0]
 if($('#caption').textContent!==cap[1])$('#caption').textContent=cap[1]
 seek.value=t;$('#time').textContent=fmt(t)+' / '+fmt(chapter.duration)
 const key=Math.floor(p*500)
 if(frame!==key){frame=key;visual(a.id,p)}
 if(Date.now()-stamp>1000&&!A.paused){try{localStorage.mlOrus=JSON.stringify([n,t])}catch{}stamp=Date.now()}
}
function listen(){A.play().catch(e=>{if(e.name!=='AbortError')$('#play').textContent='▶ Reprendre'})}
A.onplay=()=>$('#play').textContent='Ⅱ Pause'
A.onpause=()=>$('#play').textContent='▶ Écouter'
A.ontimeupdate=()=>draw(A.currentTime)
A.onended=()=>{if(C[n+1])load(n+1,0,true);else exam()}
seek.oninput=()=>{A.currentTime=+seek.value;draw(+seek.value)}
$('#back').onclick=()=>jump(chapter.parts.indexOf(a)-1)
$('#next').onclick=()=>jump(chapter.parts.indexOf(a)+1)
$('#play').onclick=()=>A.paused?listen():A.pause()
$('select').onchange=e=>A.playbackRate=+e.target.value
function exam(){
 A.pause();const d=$('dialog');if(!d.open)d.showModal()
 $('#count').textContent='Jury · '+(quizIndex+1)+' / '+J.length
 $('#question').textContent=J[quizIndex][0];$('textarea').value='';html('#answer','')
 $('#reveal').onclick=()=>html('#answer',J[quizIndex].slice(1).map(s=>'<p>'+esc(s)+'</p>').join(''))
}
$('#more').onclick=()=>{quizIndex=(quizIndex+1)%J.length;exam()}
$('#close').onclick=()=>$('dialog').close()
$('#exam').onclick=()=>{quizIndex=Math.floor(Math.random()*J.length);exam()}
function visual(id,p){
 const mint='#9aebcc',gold='#ffd08a',ink='#143837'
 const txt=(x,y,s,c='white',size=26)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle">'+s+'</text>'
 const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="7" fill="'+c+'"/>'
 const line=(x,y,X,Y,c=mint)=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'" stroke="'+c+'" stroke-width="4"/>'
 const dot=(x,y,c=gold,r=9)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const ramp=(x=0,d=.25)=>Math.min(1,Math.max(0,(p-x)/d))
 let g='',items=labels[id].split('|')
 if([40,43,95].includes(id)){
 const cutoff=id===43?.65-.3*ramp(.1,.8):.5
 g+=txt(380,37,'Seuil  '+cutoff.toFixed(2).replace('.',','),gold)
 g+=line(60,125,700,125)+line(60+640*cutoff,63,60+640*cutoff,194,gold)
 ;[.16,.41,.49,.5,.61,.92].forEach((v,i)=>{
 const x=60+640*v,y=i%2?161:93
 g+=dot(x,y,v>=cutoff?mint:gold,11)+txt(x,y+(i%2?38:-20),v.toFixed(2).replace('.',','),'white',20)
 })
 g+=txt(380,239,'Exemple · orange = absence, vert = présence',mint,21)
 }else if([62,63,100,101].includes(id)){
 const rows=id===62?[['Apprentissage',1,.834],['Validation',.779,.794]]:id===100?[['Boosting',.7978,.8352],['Forêt',.7943,.8388]]:[['Boosting',.7978,.7978],['Logistique',.795,.795]]
 g+=txt(380,32,id===62?(p<.5?'2 232 observations':'22 329 observations'):id===100&&p>=.5?'Test · Ouest':'Validation externe',gold)
 rows.forEach(([name,v,w],i)=>{
 const f=p<.5?v:w,y=77+i*85
 g+=txt(112,y+23,name,'white',23)+rect(217,y,364,29,'#315956')+rect(217,y,364*f*ramp(0,.35),29,i?gold:mint)+txt(657,y+24,f.toFixed(4).replace('.',','))
 })
 g+=txt(380,238,'F1 · échelle de 0 à 1',mint,22)
 }else if(id===36){
 g+=line(210,205,450,205)+line(450,205,450,25)+line(210,205,210+240*ramp(.2,.6),205-180*ramp(.2,.6),gold)+dot(210,205)+dot(450,25)+txt(330,239,'3')+txt(480,120,'4')+txt(278,94,'d = 5',gold)
 }else if(id<2){
 ;[[10,12],[20,24],[15,18]].forEach(([x,y],i)=>{
 let X=115+i*245
 g+=txt(X,42,x+' clients',mint)+txt(X,227,i===2&&p<.65?'?':y+' cafés',gold,32)
 for(let j=0;j<y*ramp([0,.2,.65][i]);j++){
 let u=X-91+j%6*32,v=64+Math.floor(j/6)*31
 g+=rect(u+13,v+3,13,12,gold)+rect(u+15,v+6,8,6,ink)+rect(u,v,20,20,'#fff6dc')
 }
 })
 }else if([23,24,25,26,50,51,52,54].includes(id)){
 g+=txt(295,38,'Développement · 27 912',mint)+txt(664,38,'Test',gold)
 const fold=Math.min(4,Math.floor(p*5))
 for(let i=0;i<5;i++)g+=rect(24+i*110,62,102,70,i===fold?gold:mint)+txt(75+i*110,105,'P'+(i+1),ink)
 g+=rect(590,62,146,70,'#ffdea4')+txt(663,105,'6 828',ink)
 if(id>=50){for(let i=0;i<3;i++)g+=rect(24+i*183,157,175,39,i===Math.floor(p*15)%3?gold:mint)
 g+=txt(300,232,'3 plis internes sur 4 plis externes',mint,22)}
 else g+=txt(380,204,id===26?'34,49 % équipées   →   43,12 % dans l’Ouest':'L’Ouest reste à part',gold)
 }else if([41,42,65,99].includes(id)){
 g+=txt(156,42,'Réalité ↓',mint)+txt(390,42,'Prédit 0')+txt(599,42,'Prédit 1')
 ;['Absence','Présence'].forEach((v,i)=>g+=txt(156,107+i*83,v))
 ;['VN  3 196','FP  688','FN  340','VP  2 604'].forEach((v,i)=>{
 const x=292+i%2*209,y=64+Math.floor(i/2)*83
 g+=rect(x,y,196,68,(i===0||i===3)?mint:gold)+txt(x+98,y+43,ramp(i*.18)>0?v:'…',ink)
 })
 }else if([36,37,38,79,81,82].includes(id)){
 for(let i=0;i<24;i++){
 const j=i%2,x=192+j*360+Math.sin(i*42)*95,y=107+Math.cos(i*13)*68
 const X=192+j*360+(j?1:-1)*95*(1-ramp(.4,.5))
 g+=line(x,y,X,107,'#ffffff22')+dot(x,y,i/24>p*2?'#ddd':j?gold:mint)
 if(i<2)g+=rect(X-12,95,24,24,'white')
 }
 g+=txt(380,235,'Schéma · deux nuages de points',mint,22)
 }else if([45,46].includes(id)){
 const y=x=>208-180/(1+Math.exp(-(x-380)/52))
 g=line(50,208,715,208)+line(50,208,50,20)+txt(27,38,'1')+txt(26,214,'0')
 for(let x=50;x<710;x+=3)g+=line(x,y(x),x+3,y(x+3),gold)
 let x=id===46?60+292*ramp(0,.8):60+640*p
 g+=dot(x,y(x),'white',12)+txt(380,240,id===46?'La Vernelle · score 0,369':'σ(z) = 1 / (1 + exp(−z))')
 }else if([55,56,57,58,83,84,85,86].includes(id)){
 let layers=id<59?[1,2,4]:[3,4,2]
 const pos=(i,j)=>[105+275*i,100+45*(j-(layers[i]-1)/2)]
 layers.forEach((v,i)=>{for(let j=0;j<v;j++){
 if(i)for(let k=0;k<layers[i-1];k++){
 const [x,y]=pos(i-1,k),[X,Y]=pos(i,j),z=ramp((i-1)*.45,.45)
 g+=line(x,y,X,Y,'#69918c')+dot(x+(X-x)*z,y+(Y-y)*z,gold,5)
 }
 }})
 layers.forEach((v,i)=>{for(let j=0;j<v;j++)g+=dot(...pos(i,j),mint,15)
 g+=txt(105+i*275,234,items[i],gold,22)})
 }else if(id===59||id===96){
 for(let i=0;i<48;i++)g+=rect(85+i%16*37,35+Math.floor(i/16)*45,31,37,i<48*p?mint:'#396361')
 g+=txt(380,217,'16 réglages × 3 plis internes',gold)
 }else if(id>=94&&id<99){
 g=a.links[0];html('#scene',code(g)+'<b>'+items[Math.floor(p*2.99)]+'</b>');return
 }else{
 html('#scene','<div class="chips">'+items.map((s,i)=>'<div class="'+(Math.floor(p*2.99)===i?'on':'')+'" style="opacity:'+(0.45+.55*ramp(i*.3,.12))+'">'+esc(s)+'</div>').join(' → ')+'</div>');return
 }
 html('#scene','<svg viewBox="0 0 760 260" role="img" aria-label="'+items.join(', ')+'">'+g+'</svg>')
}
let last=[0,0]
try{last=JSON.parse(localStorage.mlOrus||'[0,0]')}catch{}
const hash=()=>Number(location.hash.split('-')[1])-1
if(C[hash()]&&hash()!==last[0])last=[hash(),0]
load(...last)
window.onhashchange=()=>{if(C[hash()]&&hash()!==n)load(hash())}
