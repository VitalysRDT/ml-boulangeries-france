import {initialiser} from './maquettes.js'
let g,canvas,s,D,M,prise,scene,t,u,local,p,cam,theme,fondPlan,cartes
const W=1920,H=1080,PI=Math.PI,TAU=PI*2
const nuit={bg:'#0b202b',bg2:'#123c43',ink:'#fff6df',soft:'#c1d3d3',thin:'#375661',faint:'#1c3d48',green:'#78e0bd',gold:'#ffbd62',red:'#ff8869',blue:'#86c8fa',white:'#102f3c'}
const jour={bg:'#fbf6e9',bg2:'#f3ecdb',ink:'#102e39',soft:'#46616a',thin:'#cccec0',faint:'#eae7d9',green:'#007560',gold:'#b65c0e',red:'#c34328',blue:'#275ea0',white:'#fffcf4'}
const nuitPlans=new Set('duo carte profils validation grille courbes test bilan regions duofin final'.split(' '))
const clip=a=>Math.min(1,Math.max(0,a)),lerp=(a,b,x)=>a+(b-a)*x
const fmt=(n,k=0)=>n.toLocaleString('fr-FR',{minimumFractionDigits:k,maximumFractionDigits:k})
const d3=a=>fmt(a,3), pc=(a,n=1)=>fmt(100*a,n)+' %'
const ease=a=>(x=>x*x*(3-2*x))(clip(a)), out=a=>1-(1-clip(a))**3
const ev=(a,b,x=local)=>ease((x-a)/(b-a)),ent=(a,b,x=local)=>out((x-a)/(b-a))
const id=(...ids)=>ids.includes(prise.nom)
const mot=(str,d=0)=>prise.offset+(prise.mots.find(([x])=>x.toLowerCase().includes(str))?.[1]??d)
const marque=(str,d=0,avant=.35,pendant=.72)=>ev(mot(str,d)-avant,mot(str,d)+pendant-avant)
const mvt=(a=0)=>.5+.5*Math.sin(t*.63+a)
const couleur=(c,alpha=1)=>c+Math.round(255*clip(alpha)).toString(16).padStart(2,'0')
function avec(fn){g.save();fn();g.restore()}
function alpha(o,fn){if(o>.001)avec(()=>{g.globalAlpha*=clip(o);fn()})}
function monte(o,fn,y=20){alpha(o,()=>{g.translate(0,(1-o)*y);fn()})}
function point(x,y,r,c,bord=null,e=1){
 if(r<=0)return
 g.beginPath();g.arc(x,y,r,0,TAU)
 if(c){g.fillStyle=c;g.fill()}
 if(bord){g.lineWidth=e;g.strokeStyle=bord;g.stroke()}
}
function trait(pts,c,e=2,pointille=[]){
 g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=e
 g.setLineDash(pointille);g.stroke();if(pointille.length)g.setLineDash([])
}
function segment(x1,y1,x2,y2,c,e=2,k=1){if(k>0)trait([[x1,y1],[lerp(x1,x2,k),lerp(y1,y2,k)]],c,e)}
function boite(x,y,w,h,r,c,stroke=false,ep=2){
 if(w<=0||h<=0)return
 g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2))
 if(c){g.fillStyle=c;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=ep;g.stroke()}
}
function oval(x,y,rx,ry,c){
 if(rx<=0||ry<=0)return
 g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=c;g.fill()
}
function texte(a,x,y,z=38,c=theme.ink,weight=600,align='left',font='Manrope',max=1790,esp=0){
 if(a===undefined||a===null||/NaN|undefined/.test(String(a)))throw Error('Donnée absente '+prise.nom+' '+a)
 const ff=font==='I'?'italic ':''
 g.font=ff+weight+' '+z+'px '+(font==='I'?'Serif':font)
 g.letterSpacing=esp+'px';g.fillStyle=c;g.textAlign=align;g.textBaseline='middle'
 let w=g.measureText(String(a)).width
 if(w>max){
  if(max/w<.84&&window.controle)window.alerte('texte trop serré',a,Math.round(w),max)
  g.font=ff+weight+' '+(z*max/w)+'px '+(font==='I'?'Serif':font);w=max
 }
 const x1=align==='left'?x:align==='center'?x-w/2:x-w
 if(window.controle&&(x1<-1||x1+w>W+1||y<0||y>H))window.alerte('débordement',a,x1,y,w)
 g.fillText(String(a),x,y)
 g.letterSpacing='0px'
 return w
}
const serif=(a,x,y,z,c=theme.ink,al='left',max=1740,w=560)=>texte(a,x,y,z,c,w,al,'Serif',max,-.022*z)
const it=(a,x,y,z,c=theme.green,al='left',max=1705)=>texte(a,x,y,z,c,540,al,'I',max,-.02*z)
const mono=(a,x,y,z=23,c=theme.soft,al='left',max=1700)=>texte(a,x,y,z,c,550,al,'Jet',max,.01*z)
const label=(a,x,y,z=22,c=theme.soft,al='left',max=1700)=>texte(a.toLocaleUpperCase('fr'),x,y,z,c,780,al,'Manrope',max,2.2)
const val=(a,x,y,z,c=theme.ink,al='left',max=1700)=>texte(a,x,y,z,c,730,al,'Manrope',max,-.036*z)
function lignes(arr,x,y,z=37,c=theme.ink,max=800,al='left',fac=1.32,w=580){
 arr.forEach((l,i)=>texte(l,x,y+i*z*fac,z,c,w,al,'Manrope',max))
}
function fleche(x,y,z,h,c,k=1,w=3){
 if(k<=0)return
 let a=Math.atan2(h-y,z-x)
 z=lerp(x,z,k);h=lerp(y,h,k)
 segment(x,y,z,h,c,w)
 for(let d of [.60,-.60])segment(z,h,z-15*Math.cos(a+d),h-15*Math.sin(a+d),c,w)
}
function bulle(text,x,y,c=theme.green,z=26,w){
 w=w||text.length*z*.58+55
 boite(x-w/2,y-28,w,56,28,couleur(c,.11),couleur(c,.27),1.5)
 texte(text,x,y,z,c,760,'center','Manrope',w-36)
}
function aur(x,y,rx,ry,c='black'){
 avec(()=>{
  g.translate(x,y);g.scale(rx,ry);let b=g.createRadialGradient(0,0,0,0,0,1)
  b.addColorStop(0,c);b.addColorStop(1,'rgba(0,0,0,0)')
  g.fillStyle=b;g.fillRect(-1,-1,2,2)
 })
}
function epies(x,y,s=1,c=theme.gold){
 avec(()=>{
  g.translate(x,y);g.scale(s,s);g.rotate(.28);segment(0,-14,0,22,c,2.6)
  for(let j=0;j<3;j++)for(let k of [-1,1])avec(()=>{
   g.translate(k*5,j*8-9);g.rotate(-k*.70);oval(0,0,3,7.4,c)
  })
  oval(0,-18,2.9,6.4,c)
 })
}
function baguette(x,y,k=1,c=theme.gold){
 avec(()=>{
  g.translate(x,y);g.rotate(-.29);g.scale(k,k)
  boite(-40,-15,80,30,15,c)
  for(let j=-1;j<=1;j++)segment(16*j,-14,16*j-5,-5,theme.bg,4)
 })
}
function pin(x,y,c=theme.gold,r=1){
 avec(()=>{
  g.translate(x,y);g.scale(r,r);g.fillStyle=c;g.beginPath()
  g.moveTo(0,0);g.bezierCurveTo(-3,-9,-17,-19,-17,-31);g.bezierCurveTo(-17,-55,17,-55,17,-31);g.bezierCurveTo(17,-19,3,-9,0,0);g.fill()
  point(0,-31,6.4,theme.bg)
 })
}
function coche(x,y,c=theme.green,oui=true,r=1){
 avec(()=>{g.translate(x,y);g.scale(r,r)
  point(0,0,19,c)
  if(oui)trait([[-8,0],[-2,6],[9,-7]],theme.bg,4)
  else {segment(-7,-7,7,7,theme.bg,3.5);segment(-7,7,7,-7,theme.bg,3.5)}
 })
}
function formeFond(){
 const q=document.createElement('canvas');q.width=W*s;q.height=H*s
 let ancien=g;g=q.getContext('2d',{alpha:false});g.scale(s,s)
 const fonce=theme===nuit
 let d=g.createLinearGradient(55,12,1760,790)
 d.addColorStop(0,theme.bg2);d.addColorStop(.63,theme.bg);d.addColorStop(1,fonce?'#102934':'#f8f0df')
 g.fillStyle=d;g.fillRect(0,0,W,H)
 // Courbes de niveau purement ornementales, concentrées dans les coins.
 for(let a=0;a<2;a++){
  avec(()=>{
   g.translate(a?1960:-55,a?88:979);g.rotate(a?.65:-.5);g.scale(1.5,.83)
   for(let i=0;i<26;i++){
    let points=[]
    for(let j=0;j<=290;j++){
     let an=j*TAU/290,r=(32+i*14)*(1+.113*Math.cos(3*an+.09*i)+.084*Math.sin(5*an)+.028*Math.sin(9*an-.02*i))
     points.push([r*Math.cos(an),r*Math.sin(an)])
    }
    trait(points,couleur(fonce?'#7cc4b6':'#bea876',(fonce?.135:.20)*(1-i/29)),1.5)
   }
  })
 }
 g=ancien;return q
}
let fonds={}
function fond(){
 const dark=theme===nuit
 if(!fonds[dark])fonds[dark]=formeFond()
 g.drawImage(fonds[dark],0,0,W,H)
}
function entete(){
 const k=prise.chapitre,[titre,nom]=M.chapitres[k-1]
 epies(123,76,.91);label('Apprentissage automatique',162,76,21,theme.ink)

 let x=1812
 label(nom,x,76,22,theme.ink,'right')
 const l=g.measureText(nom.toUpperCase()).width+nom.length*2.2
 mono(String(k).padStart(2,'0')+'  /  08',x-l-39,76,21,theme.gold,'right')
 segment(108,122,1812,122,theme.thin,1.6)
 segment(108,122,108+(k/8)*1704,122,theme.gold,3.2)
}
function pied(){
 const m=theme.soft
 const sources={
 duo:'Maquettes illustratives  ·  Insee, recensement 2023 et BPE 2025',
 cible:'Insee  ·  Base permanente des équipements 2025, rubrique B207',
 jointure:'Insee  ·  Communes 2026, BPE 2025 et table d’évolution',
 carte:'Insee et API Géo  ·  Un point par mairie, coordonnées hors modèle',
 explore:'Développement  ·  Tranches de population de largeurs différentes',
 emploi:'Développement  ·  Insee, emplois salariés de 2023 et BPE 2025',
 pipeline:'Développement  ·  Paramètres appris dans le pli d’entraînement',
 profils:'Vue de 2 400 communes sur 27 912  ·  Groupes calculés sur tout le développement',
 critere:'Classe positive  ·  Au moins une boulangerie-pâtisserie recensée',
 ensemble:'Dix variantes au total  ·  Même seuil de décision à 0,50',
 validation:'Développement  ·  Plis stratifiés par classe, identiques pour tous les modèles',
 balance:'Exemple du premier entraînement interne du premier pli externe',
 grille:'Recherche finale  ·  Boosting équilibré, trois plis internes sur le développement',
 essais:'Essais sur la logistique  ·  Moyennes des cinq validations externes',
 courbes:'Boosting de référence  ·  Réglages fixes, cinq plis',
 choix:'Cinq validations externes  ·  Chaque point représente un pli',
 test:'Ouest  ·  6 828 communes réservées, même seuil à 0,50',
 matrice:'Ouest  ·  Boosting équilibré au seuil de 0,50',
 bilan:'Ouest  ·  Boosting équilibré comparé à la population seule',
 tranche:'Ouest  ·  Communes de 801 à 1 000 habitants',
 regions:'Ouest  ·  Même modèle, même seuil, quatre régions',
 importance:'Ouest  ·  Importance par permutation, sans nouvel entraînement',
 duofin:'Deux erreurs choisies après le test  ·  Maquettes illustratives',
 final:'Insee et API Géo  ·  Inventaire 2025, géographie communale 2026'
 }
 segment(108,965,1812,965,theme.thin,1.5)
 texte(sources[scene],110,1007,23,m,570,'left','Manrope',1400)
 mono('Carnet '+M.plans[scene][2],1810,1008,21,m,'right',278)
}
function titre(a,b='',precis=null,c=theme.green){
 let f=ent(-.30,.70,t)
 monte(f,()=>{
  let length=serif(a,104,217,74,theme.ink,'left',b?1280:1680)
  if(b)it(b,119+length,217,74,c,'left',1690-length)
  if(precis)texte(precis,110,304,32,theme.soft,560,'left','Manrope',1660)
 },17)
}
function halo(x,y,r,c){
 point(x,y,r*(1+mvt()*.08),couleur(c,.12))
 point(x,y,r*.58,c,theme.bg,3)
}
function camSol(x,y,w,h,t,c){
 aur(x,y,w*.50,h*.12,couleur(c,.47))
}
function horloge(x,y,w,labelText,c=theme.green){
 segment(x,y,x+w,y,theme.thin,2)
 segment(x,y,x+w*p,y,c,3)
 point(x+w*p,y,4,c)
 if(labelText)mono(labelText,x,y-27,20,c)
}
function bas(a,b,c=theme.green,y=871){
 segment(110,y-24,110,y+26,c,6)
 const w=texte(a,136,y,36,c,800,'left','Manrope',1185,-.5)
 if(b)texte(b,w+168,y,31,theme.soft,570,'left','Manrope',1625-w)
}
function liseret(k,a,b,y,c,max=520){
 const yy=y+4
 point(k,yy,5,c)
 label(a,k+20,yy,19,theme.soft,'left',max)
 val(b,k,yy+61,51,c,'left',max)
}

// — Les mêmes deux maquettes ouvrent et ferment l'enquête.
function duo(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 const fin=scene==='duofin'
 const q1=fin?0:ev(13.85,14.8,t),q2=fin?0:ev(24.34,25.35,t)
 const e=fin?1:ent(0,1.18,t)
 const intro=fin?'Le modèle se trompe':'Où est la'
 const entx=(a,b,col,y=220,z=81)=>{
  const v=serif(a,104,y,z,ink,'left',1195)
  it(b,122+v,y,z,col,'left',1670-v)
 }
 alpha(clip(1-2.15*q1),()=>monte(e,()=>entx(intro,fin?'deux fois.':'boulangerie ?',fin?gold:green)))
 if(!fin){
  alpha(clip(2.15*q1-1.15)*clip(1-2.15*q2),()=>entx('Deux habitants','d’écart.',gold))
  alpha(clip(2.15*q2-1.15),()=>entx('La population','suffit-elle ?',green))
  alpha(clip(1-2.15*q1),()=>{mono('INSEE   /   BPE 2025',1811,224,22,soft,'right')})
  alpha(clip(2.15*q1-1.15)*clip(1-2.15*q2),()=>{texte('Une seule commune équipée',1812,226,34,ink,630,'right')})
  alpha(clip(2.15*q2-1.15),()=>{texte('Que changent le logement et l’emploi ?',1812,226,30,soft,610,'right','Manrope',639)})
 }else{
  alpha(ev(1,2,t),()=>{mono('Seuil de présence   ≥   0,50',1808,222,24,soft,'right')})
 }
 const joue=id('explication')?ev(3.6,4.55):0
 const surprise=fin?ev(7.3,8.3,t):0
 for(let i=0;i<2;i++){
  let x=526+i*868,c=i?gold:green
  let start=fin?1:ent(.04+i*.36,1.6+i*.36,t)
  const niveau=fin?1:ev(i?8.95:4.12,i?9.90:5.1,t)
  const chiffre=fin?1:ev(i?12.05:6.58,i?12.95:7.4,t)
  const haut=fin?445:488
  const zoom=fin?.766:.974
  const r=1+(1-start)*.25
  alpha(start,()=>{
    const y=haut+(1-start)*130+3*Math.sin(.63*t+.7*i)
    aur(x,haut-10,491,336,couleur(c,.095+.065*niveau))
    camSol(x,y+(fin?156:176),fin?585:705,605,t,'#020e14')
    cam(g,i,x,y,850*zoom,606*zoom,t,(7.45-.24*Math.sin(.19*t+.45*i))*r,(i?-.48:.45)+.139*Math.sin(.19*t+i),.433+.035*Math.cos(.23*t+i),.55,surprise)
  })
  const tagY=fin?709:763
  const nom=D.cas[i][0]
  if(!fin){
   let Y=tagY
   monte(niveau,()=>{
    label(i?'Eure-et-Loir':'Indre',x,Y-9,21,c,'center')
    serif(nom,x,Y+48,i?50:54,ink,'center',743,590)
   })
   monte(chiffre,()=>val(fmt(D.cas[i][1])+' habitants',x,Y+118,37,c,'center'))
   alpha((1-niveau)*start,()=>{mono(i?'02   /   EURE-ET-LOIR':'01   /   INDRE',x,Y+27,24,soft,'center');it('?',x,Y+103,76,c,'center')})
  }else{
   const an=ev(i?5.22:1.56,i?6.08:2.2,t),ver=ev(i?7.42:4.08,i?8.34:4.75,t)
   serif(nom,x,tagY-36,i?44:48,ink,'center',725)
   mono(fmt(D.cas[i][1])+' hab.',x,tagY+12,24,soft,'center')
   monte(an,()=>{texte('Score '+d3(D.cas[i][3])+'    →    '+(i?'absence':'présence'),x,tagY+65,31,ink,640,'center')})
   monte(ver,()=>{
    coche(x-242,tagY+121,red,false,.87)
    texte(i?'Présence réelle  ·  faux négatif':'Absence réelle  ·  faux positif',x+19,tagY+121,31,red,720,'center','Manrope',454)
   })
   monte(joue,()=>texte(fmt(D.cas[i][2],2)+' emplois pour 100 habitants',x,tagY+185,27,c,680,'center'))
  }
 }
 if(!fin)monte(q1,()=>{
   segment(960,382,960,540,thin,1.6);segment(960,632,960,896,thin,1.6)
   point(960,585,42,couleur('#0a202b',.86),gold,2)
   val('+2',960,585,33,gold,'center')
 })
}
function cible(){
 const {green,gold,ink,soft,red,thin}=theme
 const a=id('unite'),b=id('label'),c=id('fuite')
 const vue=ev(0,1.32,t)
 aur(1385,604,570,420,'#edc57460')
 camSol(1372,812,964,716,t,'#8a5f34')
 cam(g,2,1373,546,1050,835,t,11.56+.47*Math.sin(t*.23)+1.45*(1-vue),.364+.37*Math.sin(t*.167-.4),.36+.064*Math.cos(t*.245),1.48)
 if(a){
  label('Insee    /    BPE 2025',111,238,24,green)
  monte(ent(-.2,.7,t),()=>{
   serif('Une commune,',105,353,88)
   it('une réponse.',105,454,95)
  })
  monte(ev(.6,1.6),()=>{
   lignes(['La Base permanente des équipements','recense les boulangeries-pâtisseries.'],110,586,34,soft,712)
  })
  monte(marque('ligne',5),()=>{
   segment(110,704,770,704,thin,2)
   label('Une ligne',110,770,22,gold)
   lignes(['Une commune habitée','de France métropolitaine'],110,827,36,ink)
  })
  return
 }
 label('B207    /    Boulangerie-pâtisserie',110,233,22,green)
 serif('Prédire la',106,327,76)
 it('présence',106,413,84)
 const retire=c?marque('retiré',2):0
 const avance=c?1:ev(.34,1.3)
 alpha(avance,()=>{
  label('Nombre recensé',111,544,20,soft)
  label('Cible',649,544,20,soft,'center')
  ;[0,1,12].forEach((n,j)=>{
   let y=622+j*95
   const k=c?1:ev([1,4.65,7.23][j],[1.8,5.45,8][j])
   monte(k,()=>{
    const col=n?green:soft
    val(fmt(n),136,y,45,retire>.5?red:ink)
    if(n>0)for(let b=0;b<n;b++)baguette(236+b%6*37,y+(n===1?0:(Math.floor(b/6)-.5)*27),.35,retire>.5?red:gold)
    fleche(479,y,564,y,thin,1,3);point(650,y,33,couleur(col,.12))
    val(n?'1':'0',650,y,39,col,'center')
   })
  })
 })
 alpha(retire,()=>{
  segment(96,855,454,520,red,5,retire)
  texte('Le comptage est ensuite retiré des entrées.',110,900,32,red,720)
 })
}
function jointure(){
 const {green,gold,red,ink,blue,thin,soft,faint}=theme
 if(id('arm')){
  titre('Trois villes','à reconstituer.','Le second contrôle croise deux sources de présence pour 2025.')
  const valids=ev(7.15,8.66)
  ;['Paris','Lyon','Marseille'].forEach((nom,i)=>{
   let x=394+565*i
   const k=ent(2.27+i*.63,3.1+i*.63)
   monte(k,()=>{
    point(x,559,128,couleur(green,.055))
    const n=[20,9,16][i]
    for(let j=0;j<n;j++){
     let angle=j*2.4,d=22*Math.sqrt(j)*(1-valids)
     point(x+d*Math.sin(angle),556+d*Math.cos(angle),13+(4*valids),lerp(0,1,valids)>.5?green:gold)
    }
    alpha(valids,()=>coche(x,556,green,true,2.4))
    serif(nom,x,736,46,ink,'center')
   })
  })
  alpha(clip(1-2*valids),()=>bas('12 686 communes','au niveau communal, avant regroupement',gold,877))
  monte(clip(2*valids-1),()=>bas('12 689 communes équipées','Les mêmes codes dans les deux sources.',green,877))
  return
 }
 const cle=id('controle')
 titre('Une commune peut','manquer au fichier.',null,green)
 const disparait=cle?0:ev(7.15,8.93)*(1-ev(10.15,12.25))
 const x=118,w=1620,base=463
 const k=ent(.45,1.58,t)
 const p=cle?1:ev(3.33,4.78)
 const v=cle?ev(.05,1.38):0,stat=cle?ev(5.6,7.84):0
 label('Référentiel communal français',x,349,23,soft)
 val('34 875',1745,351,47,ink,'right')
 boite(x,407,w,107,13,faint)
 const lim=20895/34875*w
 alpha(k,()=>{
  boite(x,407,lim*k,107,12,green)
  const fin=w-lim
  alpha(1-disparait,()=>{
   boite(x+lim+7,407,fin-7,107,11,cle?couleur(green,.17):couleur(gold,.19))
   avec(()=>{
    g.beginPath();g.rect(x+lim+7,407,fin-7,107);g.clip()
    for(let j=0;j<37;j++)segment(x+lim+j*24,514,x+lim+110+j*24,407,couleur(cle?green:gold,.20),3)
   })
  })
 })
 monte(k,()=>{
  val('20 895',x,603,72,green);texte('lignes dans l’onglet des commerces',x,681,33,soft)
 })
 monte(p,()=>{
  val('13 980',x+lim+12,603,72,cle?green:gold);texte(cle?'communes conservées':'communes absentes de cet onglet',x+lim+13,681,32,soft)
 })
 if(!cle){
  monte(marque('interne',8),()=>bas('Une jointure interne','aurait écarté ces communes.',red))
 }else{
  alpha(v,()=>{
   segment(118,759,1740,759,thin,2)
   texte('Jointure à gauche',119,843,38,ink,730)
   fleche(499,843,609,843,thin)
   alpha(clip(1-2*stat),()=>texte('Peut-on remplacer les valeurs absentes par zéro ?',666,843,37,gold,660))
   monte(clip(2*stat-1),()=>{
    coche(675,842,green,true,1.08)
    val('101 / 101',715,844,43,green);texte('totaux départementaux vérifiés',953,843,37,green,690)
   })
  })
 }
}
function batirCartes(){
 const proj=(x,y)=>[(x-2)*.69*80.8,(46.7-y)*80.8]
 const col=['#a0d4ce','#ffbc5b','#73e3bb','#f7997d','#85bdf8']
 const rasters=[]
 for(let i=0;i<6;i++){
  let c=document.createElement('canvas')
  c.width=988*s;c.height=873*s
  let ctx=c.getContext('2d');ctx.scale(s,s);ctx.translate(485,429)
  ctx.fillStyle=i<2?col[0]:col[i-1]
  for(const [x,y,r] of D.points){
   if(i===0&&r!==0||i===1&&r===0||i>=2&&[24,28,52,53][i-2]!==r)continue
   let [h,v]=proj(x,y)
   ctx.beginPath();ctx.arc(h,v,i<2?1.69:1.85,0,TAU);ctx.fill()
  }
  rasters.push(c)
 }
 return rasters
}
function carte(x,y,scale,k,ouest,reg=0){
 if(!cartes)cartes=batirCartes()
 avec(()=>{
  g.translate(x,y)
  g.scale(scale,scale)
  if(k<1){g.beginPath();g.rect(-560,-458,1110,920*k);g.clip()}
  const draw=i=>g.drawImage(cartes[i],-485,-429,988,873)
  alpha(.92*(1-.64*ouest),()=>draw(0))
  alpha(1-ouest,()=>draw(1))
  if(ouest>0)[24,28,52,53].forEach((r,i)=>alpha(ouest*(reg&&r!==reg?.45:1),()=>draw(i+2)))
 })
}
function geo(){
 const {ink,soft,green,gold,blue,red}=theme
 const test=id('champ')?0:id('ouest')?ev(.35,2.3):1
 const reste=id('dev')?ev(.05,1.37):0
 const sf=ent(-.35,3.64,t)
 const a=.975+.025*sf
 carte(1336,536,.971*a,sf,test)
 label('France métropolitaine',111,225,23,green)
 val('34 740',100,357,144,ink)
 serif('communes habitées',108,478,58,ink)
 alpha(1-test,()=>{
  segment(110,584,774,584,theme.thin)
  liseret(116,'Périmètre métropolitain','34 746 communes',638,theme.gold,630)
  monte(ev(1.54,3.64),()=>texte('6 communes sans habitant écartées',110,810,33,soft))
 })
 monte(test,()=>{
  segment(110,571,774,571,theme.thin)
  val('6 828',107,663,79,gold)
  texte('communes de test',380,663,34,ink,660)
  alpha(clip(1-2*reste),()=>{
   ;[['Centre-Val de Loire',gold],['Normandie',green],['Pays de la Loire',red],['Bretagne',blue]].forEach(([n,c],i)=>{
    let x=120+i%2*361,y=771+Math.floor(i/2)*71
    point(x,y,8,c);texte(n,x+27,y,30,soft,620)
   })
  })
  monte(clip(2*reste-1),()=>{
   val('27 912',107,791,76,green);texte('pour le développement',411,791,33,ink,670)
   mono('76 départements pour apprendre  ·  20 pour tester',110,880,23,soft)
  })
 })
}

// — Exploration descriptive.
function explore(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 titre('La part équipée','augmente puis plafonne.', 'Part des communes équipées dans chaque tranche de population')
 const centre=id('milieu'),lineaire=id('pearson'),a=id('taille')
 const bornes=['1–100','101–200','201–400','401–600','601–800','801–1 000','1 001–1 500','1 501–2 000','2 001–5 000','> 5 000']
 const x0=197,dx=161.5,Y=738,h=324
 for(let i=0;i<=4;i++){
  const y=Y-h*i/4
  segment(x0,y,1806,y,thin,i?1.6:2)
  mono(i*25+' %',166,y,21,soft,'right')
 }
 const haut=ent(-.3,1,t)
 D.tranches.forEach(([n,k],i)=>{
  let x=x0+dx*(i+.48),valeur=k/n,prog=ent(.08+i*.106,1.01+i*.106,t),hh=valeur*h*prog
  let prior=a?(i===0&&local<5.5||i===9&&local>5.35):centre?i===5:false
  let c=prior?gold:green
  let active=!lineaire||local>5+.34*i
  const w=prior?112:105
  boite(x-w/2,Y-hh,w,hh,6,couleur(c,prior?.93:active?.68:.38))
  alpha(prog,()=>{
   val(pc(valeur),x,Y-hh-29,prior?32:28,prior?gold:ink,'center')
   mono(bornes[i],x,Y+39,20.5,prior?gold:soft,'center',154)
  })
  if(prior){
   let f=mvt()
   segment(x-52,Y+65,x+52,Y+65,couleur(c,.62+.37*f),4)
  }
 })
 if(a){
  if(local<5.51)monte(ev(1,2)*(1-ev(5.12,5.48)),()=>bas('1 à 100 habitants','76 communes équipées sur 3 256.',gold,879))
  else monte(ev(5.5,6),()=>bas('Plus de 5 000 habitants','1 702 communes équipées sur 1 705.',gold,879))
 }else if(centre){
  monte(ent(.02,1),()=>bas('801 à 1 000 habitants','694 sur 1 428. Comment les départager ?',gold,879))
 }else{
  monte(ev(.15,1.05),()=>bas('Corrélation de Pearson de 0,13','La progression finit par plafonner.',blue,879))
 }
}
function emploi(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 if(id('emploi')){
  titre('Un bourg attire-t-il','aussi des clients ?')
  let k=ent(-.1,.93)
  camSol(540,784,760,738,t,'#b99061')
  cam(g,0,515,578,891,676,t,6.75-.38*k,.44-.21*Math.cos(t*.46),.38+.086*Math.sin(t*.5),.535)
  for(let i=0;i<3;i++){
   let a=i*.34,r=(t*.205+a)%1
   const debut=[[155,326],[690,343],[902,753]][i],fin=[[357,473],[580,466],[681,631]][i]
   segment(...debut,...fin,theme.thin,2)
   point(lerp(debut[0],fin[0],r),lerp(debut[1],fin[1],r),6+1.2*mvt(i),green)
  }
  label('Hypothèse',1076,358,22,gold)
  monte(ev(.34,1.28),()=>lignes(['Les salariés qui viennent','travailler sur place peuvent','élargir la clientèle.'],1073,438,41,ink,722))
  monte(ev(5.15,6.44),()=>{
   segment(1075,653,1768,653,thin)
   label('Indicateur',1075,717,22,green)
   serif('Emplois salariés',1073,790,52)
   it('pour 100 habitants',1073,858,54)
  })
  return
 }
 const causal=id('causal')
 titre('Même tranche,','deux niveaux d’emploi.','Communes de 701 à 900 habitants dans le développement')
 const base=761
 D.emplois.forEach(([n,k],j)=>{
  let x=505+872*j,c=j?green:gold
  let f=causal?1:ent(j?9.22:4.3,j?11.47:7.07)
  let r=causal?1:ent(j?2.45:1.25,j?3.51:2.64)
  monte(r,()=>{
   texte(j?'10 emplois ou plus':'Moins de 10 emplois',x,411,43,ink,750,'center')
   mono('pour 100 habitants',x,462,23,soft,'center')
   // Chaque bande est une proportion continue, sans arrondi à une case.
   const w=675,y=657
   boite(x-w/2,y,w,49,6,theme.faint)
   boite(x-w/2,y,w*(k/n)*f,49,6,c)
   for(let i=1;i<20;i++)segment(x-w/2+i*w/20,y,x-w/2+i*w/20,y+49,theme.bg,3)
   monte(f,()=>{
    val(pc(k/n),x,565,104,c,'center')
    texte(fmt(k)+' communes équipées sur '+fmt(n),x,base,30,soft,570,'center')
   })
  })
 })
 segment(941,388,941,782,thin,1.7)
 if(!causal)monte(ev(10.99,11.86),()=>bas('+22,7 points','Un écart observé à taille comparable.',green,886))
 else monte(ev(.03,.93),()=>bas('Association ou causalité ?','Des boulangers peuvent déjà être comptés parmi les salariés.',red,881))
}
function pipeline(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 if(id('colonnes')){
  titre('Ce que le modèle','peut connaître.')
  const nombres=['Population','Superficie','Densité','Part des 15–64 ans','Personnes par ménage','Emplois pour 100 habitants','Résidences secondaires','Logements vacants','Propriétaires','Niveau de vie']
  val('10',110,389,108,green)
  serif('variables numériques',269,405,51,ink)
  segment(112,479,1128,479,thin)
  nombres.forEach((l,j)=>{
   let k=ent(.8+(j%5)*.39+Math.floor(j/5)*1.17,1.46+(j%5)*.39+Math.floor(j/5)*1.17),x=115+471*Math.floor(j/5),y=547+j%5*77
   let c=j===2&&local>2.3&&local<4.19||j===6&&local>=4.19&&local<5.9?green:ink
   monte(k,()=>{point(x+7,y,6,green);texte(l,x+34,y,34,c,c===green?790:590,'left','Manrope',j<5?423:515)})
  })
  monte(ev(5.14,5.96),()=>{
   segment(1174,323,1174,889,thin)
   val('2',1246,389,108,gold);serif('catégorielles',1351,405,51,ink)
   segment(1249,479,1806,479,thin)
   ;['Rôle de la commune','Taille de l’aire'].forEach((l,j)=>{
    point(1257,548+j*79,6,gold);texte(l,1284,548+j*79,34,ink,640)
   })
   lignes(['Deux indications sur l’aire','d’attraction de la ville.'],1249,759,32,soft,543)
  })
 }else if(id('missing')){
  titre('Quand le niveau de vie','est absent.')
  const f=ent(.08,2.17),q=D.manques/27912
  val(pc(q),106,458,159,gold)
  serif('des communes',111,600,63,ink)
  mono('3 718 sur 27 912',113,705,33,soft)
  for(let i=0;i<15;i++)for(let j=0;j<25;j++){
   let n=j+i*25
   point(973+j*32,351+i*32,10,n<q*375*f?gold:couleur(green,.37))
  }
  monte(ev(3.95,5.42),()=>bas('Les petites communes sont les plus touchées.','Les supprimer modifierait l’échantillon.',red,888))
 }else{
  titre('Apprendre les transformations','dans chaque pli.')
  const progress=[ev(2.36,4.64),ev(4.7,6.17),ev(6.85,8.44)],test=ev(8.95,10.01)
  label('Apprentissage',111,337,23,green)
  segment(110,390,1798,390,thin,2)
  const xs=[364,950,1536]
  xs.forEach((x,j)=>{
   const c=[green,blue,gold][j],k=progress[j]
   const nom=['Compléter','Standardiser','Encoder'][j]
   const info=['Médiane du pli','Moyenne et écart-type','Une colonne par modalité'][j]
   point(x,390,12,k>.2?c:soft)
   alpha(.25+.75*k,()=>{
    serif(nom,x,474,52,ink,'center')
    if(j===0){
     for(let h=-1;h<=1;h++){
      boite(x+h*96-36,551,72,80,8,couleur(c,.11))
      if(h===0){if(k<.51)texte('?',x,590,44,c,600,'center');else coche(x,590,c,true,1.1)}
      else for(let l=0;l<3;l++)segment(x+h*96-18,574+16*l,x+h*96+18,574+16*l,c,4)
     }
    }else if(j===1){
     segment(x-176,604,x+176,604,c,2)
     for(let n=0;n<9;n++){
      let q=n-4
      point(x+lerp(q*22+43,q*36,k),582,8,c)
     }
     segment(x,609,x,621,c,2.5);mono('0',x,640,20,c,'center')
    }else{
     for(let i=-1;i<=1;i++){
      boite(x+i*93-38,552,76,73,9,couleur(c,i===0?.93:.15))
      val(i===0?'1':'0',x+i*93,589,39,i===0?theme.bg:c,'center')
     }
    }
    texte(info,x,701,31,soft,650,'center')
   })
  })
  monte(test,()=>{
   segment(110,781,1796,781,thin)
   label('Validation',113,858,23,green)
   fleche(346,858,525,858,green,test)
   texte('Réutiliser ces paramètres sans les recalculer.',581,858,40,ink,680)
  })
 }
}
function profils(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 const a=id('clusters'),b=id('projection'),c=id('profils')
 const nuance=[green,gold,blue]
 const flat=a?0:b?ev(3.2,8):1
 const color=a?ev(2.95,5.04):1
 let x0=603,y0=579
 const angle=(1-flat)*(-.81+1.3*Math.sin(.16*t)),elev=(1-flat)*.51
 const proj=(x,y,z)=>{
   const co=Math.cos(angle),si=Math.sin(angle)
   let yy=y*Math.cos(elev)+(-x*si+z*co)*Math.sin(elev)
   return [x0+73*(x*co+z*si),y0-59*yy,(-x*si+z*co)*Math.cos(elev)-y*Math.sin(elev)]
 }
 titre('Trois profils','sans fournir la cible.')
 for(let i=-4;i<=4;i++){
  const op=i? .36:.97
  trait([proj(-5.4,i,0),proj(5.4,i,0)],couleur(thin,op),i?1:2)
  trait([proj(i,-4.4,0),proj(i,4.4,0)],couleur(thin,op),i?1:2)
 }
 if(flat<1)trait([proj(0,0,-5),proj(0,0,5)],couleur(thin,1-flat),2.6)
 let dots=D.profils.points.map(([x,y,z,n,k],i)=>{
  let q=proj(x,y,z*(1-flat));return [q,n,k,i]
 }).sort((a,b)=>a[0][2]-b[0][2])
 const r=ent(-.1,2.07,t)
 for(let [[x,y,z],n,k,i] of dots){
   let f=clip(1.36*r-i/7030)
   if(!f||x<72||y<276||x>1102||y>915)continue
   let opacity=c?(local<2.55?n===1?1:.15:local<5.51?n===0?1:.15:.77):.73
   let col=color>(i%325)/326?nuance[n]:soft
   point(x,y,(3.86+.34*z+.25*Math.sin(i))*(.2+.8*f),couleur(col,opacity*f))
 }
 mono(flat>.98?'Axe 1  ·  36,69 %':'ACP  ·  Vue sur trois axes',589,914,21,soft,'center')
 if(flat>.98)mono('Axe 2  ·  19,77 %',114,316,21,soft)
 segment(1110,315,1110,894,thin)
 if(a){
  label('K-means',1186,372,26,green)
  monte(ev(.5,1.54),()=>{
   serif('Six mesures',1181,487,69,ink)
   lignes(['Ménages et logements,','âge et niveau de vie.'],1186,590,36,soft,623)
  })
  monte(ev(5.5,6.66),()=>{
   segment(1186,711,1795,711,thin)
   texte('Présence laissée de côté',1186,799,37,gold,740)
  })
 }else if(b){
  label('Projection par ACP',1184,367,23,green)
  D.profils.resume.forEach((a,i)=>{
   let y=465+69*i
   point(1194,y,10,nuance[i]);texte('Groupe '+'ABC'[i],1224,y,32,ink,690);val(fmt(a.n),1776,y,36,nuance[i],'right')
  })
  monte(ev(6.97,8.38),()=>{
   val('56,46 %',1179,754,86,gold)
   texte('de variance sur deux axes',1186,844,34,soft)
  })
 }else{
  label('Par groupe',1184,368,22,soft)
  mono('Population médiane',1327,443,21,soft);mono('Présence',1791,443,21,soft,'right')
  D.profils.resume.forEach((a,i)=>{
   const y=519+95*i
   point(1218,y,27,couleur(nuance[i],.14))
   val('ABC'[i],1218,y,30,nuance[i],'center')
   val(fmt(a.habitants)+' hab.',1440,y,35,i===0&&local>2.4?green:ink,'center')
   val(pc(a.presence),1795,y,41,i===1?gold:ink,'right')
  })
  monte(ev(5.53,6.58),()=>lignes(['Les deux réponses existent','dans chacun des groupes.'],1183,815,34,soft,616))
 }
}

// — Classer et comparer.
function critere(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 if(id('dummy')){
  titre('Toujours répondre','« absence ».','Que vaut une règle qui ne repère aucune présence ?')
  let f=ent(.8,2.89)
  let w=1620,r=18284/27912
  boite(140,456,w,107,12,theme.faint)
  boite(140,456,w*r*f,107,12,green)
  boite(148+w*r,456,(w*(1-r)-8)*f,107,12,couleur(red,.84))
  monte(f,()=>{
    mono('18 284 absences',181,509,27,theme.white)
    mono('9 628 présences',190+w*r,509,27,theme.white)
  })
  monte(ev(2.65,4.43),()=>{
   val('65,5 %',137,703,110,green)
   texte('de bonnes réponses',142,811,42,ink,630)
  })
  monte(ev(6.24,7.64),()=>{
   segment(885,654,885,843,thin)
   val('0',1028,703,110,red)
   texte('commune équipée repérée',1031,811,42,ink,630)
  })
  return
 }
 titre('Deux questions,','un seul score.')
 const f=id('harmonique')?1:ent(.06,1.6)
 monte(f,()=>{
  // Vers le centre, les deux fractions convergent vers la moyenne harmonique.
  const x=960,y=565
  point(x,y,161,couleur(green,.078));point(x,y,146,theme.green)
  val('F1',x,y-11,110,theme.white,'center')
  mono('CLASSE 1',x,y+70,21,theme.white,'center')
 })
 for(let j=0;j<2;j++){
   let x=401+1118*j,c=j?gold:blue,entree=id('harmonique')?1:ev(j?3.12:2.06,j?4.04:2.99)
   let dit=id('harmonique')?1:ev(j?7.76:4.08,j?8.71:5.12)
   monte(entree,()=>{
    fleche(x+(j?-251:251),562,j?1130:790,562,c,entree,3)
    serif(j?'Rappel':'Précision',x,424,61,c,'center')
    alpha(.25+.75*dit,()=>{
     texte('Présences retrouvées',x,551,36,ink,720,'center')
     segment(x-219,593,x+219,593,thin,3)
     texte(j?'Présences réelles':'Présences annoncées',x,641,35,soft,640,'center')
    })
   })
 }
 if(id('harmonique')){
  mono('F1 = 2 × précision × rappel / (précision + rappel)',962,790,28,green,'center')
  monte(ev(4.21,5.42),()=>bulle('Seuil identique pour tous les modèles    ≥ 0,50',960,889,gold,29,785))
 }else{
  monte(ev(4.33,5.2),()=>texte('Parmi mes annonces,',402,798,35,blue,670,'center'))
  monte(ev(5.44,6.71),()=>texte('combien sont justes ?',402,848,35,blue,670,'center'))
  monte(ev(8.18,9.22),()=>lignes(['Parmi les présences réelles,','combien ai-je retrouvées ?'],1515,798,34,gold,537,'center'))
 }
}
function arbreMath(x,y,w,h,c,f){
 const ligne=(a,b,d,e,k)=>{segment(a,b,d,e,c,3,k);point(d,e,7*k,c)}
 for(const j of [-1,1]){
  ligne(x,y,x+j*w*.27,y+h*.5,clip(2*f))
  for(const v of [-1,1])ligne(x+j*w*.27,y+h*.5,x+j*w*.27+v*w*.138,y+h,clip(2*f-1))
 }
 point(x,y,10*f,c)
}
function ensemble(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 let c=[green,blue,gold]
 if(id('modeles')){
  titre('Partir d’une','référence simple.','Régression logistique régularisée, puis ajout de variables et d’interactions')
  let xs=[350,929,1505]
  ;['Population seule','Territoire','Degré deux'].forEach((nom,j)=>{
   let k=ent([.38,5.03,8.57][j],[1.72,6.36,10.38][j])
   if(j>0)fleche(xs[j-1]+222,552,xs[j]-222,552,thin,k)
   let x=xs[j]
   monte(k,()=>{
    if(j===0){
     segment(x-155,651,x-155,432,thin,2);segment(x-155,651,x+155,651,thin,2)
     let pts=[]
     for(let i=0;i<=108*k;i++)pts.push([x-141+2.63*i,634-186/(1+Math.exp(-(i-54)/10))])
     if(pts.length>2)trait(pts,c[j],7)
    }else if(j===1){
     for(let r=0;r<3;r++)for(let col=0;col<4;col++){
      let n=r*4+col,o=out(k*2-n*.082)
      boite(x-135+col*71,451+r*68,57,56*o,7,couleur(n<10?c[j]:gold,n<10?.78:.85))
     }
    }else{
     for(let r=0;r<4;r++)for(let col=0;col<=r;col++){
      let y=423+r*61,xx=x-111+col*75
      boite(xx-33,y-27,66,55,8,couleur(c[j],r===col?.22:.10))
      let nom=r===col?['a²','b²','c²','d²'][r]:'abcd'[col]+'abcd'[r]
      serif(nom,xx,y+1,32,c[j],'center',65)
     }
    }
    serif(nom,x,747,50,ink,'center',510)
    texte(['1 variable','10 numériques et 2 catégories','Carrés et produits croisés'][j],x,831,31,c[j],660,'center','Manrope',535)
   })
  })
 }else if(id('arbres')){
  titre('Trois façons','de combiner les modèles.')
  let xs=[371,960,1549]
  ;['Forêt aléatoire','Boosting','Stacking'].forEach((nom,i)=>{
    let x=xs[i],k=ev([2.2,5.72,9.15][i],[3.42,6.95,10.31][i])
    if(i)segment(x-296,342,x-296,872,thin,2)
    alpha(.25+.75*k,()=>serif(nom,x,390,51,c[i],'center',518))
    monte(k,()=>{
     let f=ent([3.02,6.12,9.37][i],[5.69,8.65,11.68][i])
     if(i===0){
      for(let a=0;a<3;a++){
       let xx=x+154*(a-1)
       arbreMath(xx,506,133,81,c[i],clip(f*3-a*.35))
       segment(xx,625,x,698,c[i],2.5,clip(2*f-1))
      }
      point(x,698,9*f,c[i])
     }else if(i===1){
      for(let j=0;j<3;j++){
       let xx=x-172+j*172,yy=558-j*20,k=clip(f*3.1-j)
       arbreMath(xx,yy,116,98,c[i],k)
       if(j<2)fleche(xx+59,yy+27,xx+114,yy+9,c[i],k)
      }
     }else{
      for(let j=0;j<3;j++){
       let xx=x+(j-1)*164,k=clip(f*2.5-j*.27)
       point(xx,526,k*34,c[j]);alpha(k,()=>val('ABC'[j],xx,526,28,theme.white,'center'))
       segment(xx,569,x,664,c[j],3,clip(f*2-1))
      }
      point(x,667,22*f,c[i])
     }
     lignes([['Moyenne des scores','de 120 arbres'],['Corrections ajoutées','l’une après l’autre'],['Combinaison apprise','à partir de trois scores']][i],x,785,34,ink,507,'center')
    })
  })
 }else{
  titre('Le dernier modèle','apprend sur des scores.','Pour chaque commune, les trois modèles de base ont appris sans cette ligne.')
  ;['Logistique','Forêt','Boosting'].forEach((nom,i)=>{
   let y=442+i*140,k=ent(.4+i*.78,1.76+i*.78)
   monte(k,()=>{
    point(144,y,11,c[i]);serif(nom,187,y,44,ink)
    segment(462,y,717,y,c[i],3,k);segment(717,y,973,584,c[i],3,k)
    const a=(t*.4+.2*i)%1
    point(lerp(717,973,a),lerp(y,584,a),8,c[i])
    mono('score '+(i+1),543,y-36,22,c[i])
   })
  })
  monte(ev(1,2.27),()=>{
   boite(973,487,495,194,23,green)
   lignes(['Régression logistique','de combinaison'],1220,554,36,theme.white,450,'center',1.4,720)
   fleche(1471,584,1632,584,green,1,4);val('0 / 1',1734,584,44,green,'center')
  })
  monte(ev(6.47,7.55),()=>bas('Scores hors pli','Chaque prédiction de base porte sur une ligne tenue à l’écart.',green,874))
 }
}
function validation(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 let a=id('plis'),b=id('interne'),r=id('rotation')
 titre('Séparer le réglage','de l’évaluation.')
 const k=ent(.25,1.73,t),plis=ent(5.23,8.03,t)
 label('Développement',112,330,22,soft);mono('27 912 communes',1809,330,24,ink,'right')
 const taille=1701/5,x0=111,y=390
 const lequel=r?Math.min(4,Math.floor(local/1.28)):0
 const index=r?lequel:0,solo=a?0:b?ev(.04,1.42):1
 const q=b?ev(6,7.68):0,evaluer=b?ev(8.33,9.67):0
 alpha(k,()=>{
  for(let i=0;i<5;i++){
   let w=taille-15*plis,x=x0+i*taille
   const col=i===index?gold:green
   const actif=i===index?solo:0
   const y0=y+actif*22
   boite(x,y0,w,105,plis*11,couleur(i===index&&solo>.2?col:green,.18+.10*q))
   segment(x+1,y0+104,x+w-1,y0+104,actif?gold:green,4)
   alpha(plis,()=>{mono(b?(i===0?'RÉSERVÉ':'APPRENTISSAGE'):'PLI 0'+(i+1),x+w/2,y0+53,b?25:31,actif?gold:green,'center')})
  }
 })
 if(a){
  monte(ev(1.44,2.65),()=>{serif('Choisir',116,668,73,green);lignes(['Comparer les réglages','sur les données internes.'],117,772,38,soft)})
  monte(ev(4.26,5.19),()=>{serif('Évaluer',1000,668,73,gold);lignes(['Réserver un pli externe','pour mesurer le résultat.'],1001,772,38,soft)})
 }else if(b){
  const inter=ent(1.7,3.25)
  segment(269,519,269,648,gold,3,solo)
  monte(solo,()=>{
   serif('Évaluation',269,703,44,gold,'center')
   mono('5 583 communes',269,769,24,soft,'center')
   monte(evaluer,()=>bulle('F1 externe',269,873,gold,28,274))
  })
  const x=508
  segment(x,553,1781,553,green,2,inter)
  segment(x,550,x,512,green,2,inter);segment(1781,550,1781,512,green,2,inter)
  monte(inter,()=>{
   label('22 329 communes pour apprendre',1132,611,22,green,'center')
   for(let i=0;i<3;i++){
    const c=i===Math.floor(Math.max(0,local-3.4)/.97)%3&&q<.3?blue:green
    let dx=408*i*(1-q)
    boite(535+dx,669,390+817*q,84,9,couleur(c,.28))
    alpha(clip(1-3.8*q),()=>texte('Pli interne '+(i+1),730+dx,711,30,c,720,'center'))
   }
   alpha(clip(2*q-1),()=>texte('Réentraînement avec le réglage choisi',1137,711,35,ink,750,'center'))
   alpha(clip(1-2*q),()=>texte('Chaque pli sert une fois à la validation interne.',1137,840,32,soft,620,'center'))
   alpha(clip(2*q-1),()=>{fleche(1137,866,460,866,gold,evaluer);texte('Un score sur le pli tenu à part',1445,866,29,gold,640,'center')})
  })
 }else{
  for(let j=0;j<5;j++){
   const x=x0+taille*(j+.47),f=ent(j*1.28+.37,j*1.28+1.12)
   monte(f,()=>{segment(x,542,x,634,thin,2);point(x,650,10,gold);mono('F1 du pli '+(j+1),x,724,26,ink,'center')})
  }
  monte(ev(6.5,7.55),()=>bas('Comparer les familles','Moyenne des cinq F1 externes.',gold,865))
 }
}
function balance(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 const a=id('balance')
 const n=D.plis[0].internes[0]
 const copie=a?ent(3.6,8.57):1
 titre('Répéter des exemples','après la séparation.')
 label('Apprentissage',113,351,22,green)
 label('Validation',1377,351,22,blue)
 segment(1287,320,1287,783,thin,2)
 const w=1020,init=n.tr[1]/n.tr[0]
 for(let i=0;i<2;i++){
  let y=468+195*i,c=i?green:blue
  texte(i?'Présences':'Absences',114,y,36,ink,670)
  val(i&&copie>.01?'5 135 + 4 616 = 9 751':fmt(n.tr[i]),1140,y,i&&copie>.01?38:44,c,'right')
  boite(116,y+52,w,58,7,theme.faint)
  boite(116,y+52,w*(i?init:1)*ent(-.2,1.35,t),58,7,c)
  if(i){
   boite(116+w*init,y+52,w*(1-init)*copie,58,7,couleur(gold,.77))
   monte(copie,()=>mono('+ 4 616 copies',116+w*(init+(1-init)*.5),y+81,23,theme.white,'center'))
  }
  val(fmt(n.val[i]),1377,y+10,54,blue)
  texte(i?'présences':'absences',1380,y+82,34,soft)
 }
 if(a)monte(ev(8.02,9.49),()=>bas('9 751 exemples par classe','La validation conserve sa répartition initiale.',green,871))
 else{
  if(local<6.89)monte(ev(.04,.81)*(1-ev(6.18,6.88)),()=>bas('Copier avant la séparation ?','Une copie et son original pourraient se retrouver de part et d’autre.',red,867))
  else monte(ev(6.89,7.81),()=>bas('Aucune commune en commun','Les indices des deux ensembles restent disjoints.',green,867))
 }
}
function grille(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 const a=id('grille')
 titre('Seize réglages','pour le boosting équilibré.')
 const xs=[196,532,858,1184,1550],ya=420,yb=731
 ;['Taux','Étapes','Feuilles max.','Min. par feuille','F1 interne'].forEach((m,i)=>{
   const x=xs[i]
   label(m,x,330,21,soft,'center')
   segment(x,ya-22,x,yb+22,thin,2)
 })
 const data=D.grille,key=[['learning_rate',.05,.12],['max_iter',60,150],['max_leaf_nodes',7,23],['min_samples_leaf',20,75]]
 const haut=Math.max(...data.map(z=>z['F1 moyen']))
 const yy=(d,i)=>i===4?yb-(d['F1 moyen']-.794)*((yb-ya)/.004):d[key[i][0]]===key[i][2]?ya:yb
 const choisit=a?0:ev(.18,2.1)
 const traits=[...data].sort((p,q)=>p['F1 moyen']-q['F1 moyen'])
 traits.forEach((d,j)=>{
   let bon=d['F1 moyen']===haut,k=ent(.91+j*.235,5.71+j*.235,t)
   let c=bon&&choisit?gold:couleur(blue,choisit?.13:.31)
   for(let i=1;i<=4;i++)segment(xs[i-1],yy(d,i-1),xs[i],yy(d,i),c,bon&&choisit?6:2.8,clip(k*4-i+1))
   if(k>.99)point(xs[4],yy(d,4),bon?6.7:4.5,bon&&choisit?gold:blue)
 })
 key.forEach(([nom,l,h],i)=>{
  for(const v of [l,h]){
   const ok=data.find(q=>q['F1 moyen']===haut)[nom]===v, c=ok&&choisit?gold:soft
   let y=v===l?yb:ya
   point(xs[i],y,10,c,theme.bg,3)
   mono(fmt(v,i?0:2),xs[i],y+(v===l?47:-46),27,c,'center')
  }
 })
 for(let i=0;i<=4;i++){
  let y=yb-i*(yb-ya)/4
  segment(1561,y,1584,y,thin,2)
  mono(d3(.794+i*.001),1611,y,24,soft)
 }
 if(a)monte(ev(1,2.1),()=>bas('2 × 2 × 2 × 2','Une ligne par configuration. Le F1 moyen se lit à droite.',green,886))
 else monte(choisit,()=>bas('F1 interne de '+fmt(haut,4),'150 étapes, taux de 0,12, au plus 7 feuilles et au moins 20 lignes par feuille.',gold,885))
}

// — Résultats lus sur les tableaux gelés, sans ajuster un nouveau modèle.
function essais(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 let a=id('echec'),b=id('interpretation')
 const moy=(n,col)=>D.essais.filter(r=>r.Essai===n).reduce((s,r)=>s+r[col],0)/5
 if(a||b){
  titre('L’essai qui a','fait baisser le F1.', 'Régression logistique, avec les mêmes variables catégorielles dans les deux cas',red)
  let attente=b?1:ev(.29,1.34),choix=b?1:ev(2.67,4.84)
  let xs=[437,1437],etapes=[a?ev(8.23,9.41):1,a?ev(10.35,11.8):1]
  xs.forEach((x,i)=>{
   let c=i?red:green,f=i?choix:attente,n=i?2:10
   monte(f,()=>{
    for(let j=0;j<n;j++){
     let w=43,y=397
     let h=101*ent(.2+j*.17,1.15+j*.17,t)
     boite(x+(j-(n-1)/2)*53-w/2,y+101-h,w,h,6,couleur(c,.88))
    }
    texte(i?'2 axes de l’ACP':'10 mesures numériques',x,571,41,ink,740,'center')
    let score=moy(i?'Deux axes ACP':'Douze variables','F1')
    monte(etapes[i],()=>{val(d3(score),x,714,112,c,'center')})
   })
  })
  fleche(812,472,1112,472,soft,choix,3)
  mono('Projection',962,426,23,soft,'center')
  if(a)monte(etapes[1],()=>bas('−14,2 points de F1','La version réduite est écartée pour la classification.',red,877))
  else{
   if(local<5.4)monte(1-ev(4.85,5.38),()=>bas('Une autre ACP','Ici, la projection est apprise à nouveau dans chaque pli.',blue,877))
   else monte(ev(5.4,6.83),()=>bas('Forte variance','Les axes retenus peuvent perdre du signal utile à la prédiction.',gold,877))
  }
 }else{
  titre('Retrouver plus de présences,','à quel prix ?','Régression logistique avant et après suréchantillonnage du pli d’apprentissage')
  const x0=561,w=999
  for(let i=0;i<6;i++){
   segment(x0+i*w/5,435,x0+i*w/5,793,thin,1.6)
   mono(20*i+' %',x0+i*w/5,391,21,soft,'center')
  }
  ;['Rappel','Précision'].forEach((metric,j)=>{
   let y=513+201*j,k=ev(j?6.72:.2,j?8.35:1.4)
   monte(k,()=>{
    serif(metric,112,y,49,ink)
    ;['Douze variables','Suréchantillonnage'].forEach((mod,h)=>{
     let value=moy(mod,metric),c=h?green:blue
     let e=ent((j?7.26:1)+h*1.74,(j?8.2:2.44)+h*1.76)
     if(j)e=ent(7.26+h*.84,8.48+h*.78)
     let yh=y-30+62*h
     boite(x0,yh-20,w*value*e,40,6,couleur(c,.86))
     monte(e,()=>val(pc(value),1627,yh,37,c))
    })
   })
  })
  point(122,884,10,blue);texte('Répartition initiale',151,884,30,soft)
  point(624,884,10,green);texte('Classes équilibrées à l’entraînement',654,884,30,soft)
 }
}
function courbes(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 const row=D.apprentissage.filter(r=>r.Base==='boost')
 const a=id('courbes')
 titre('Quand le modèle','apprend par cœur.')
 let x0=209,y0=799,w=1440,h=392
 const X=n=>x0+(n-2232)/(22329-2232)*w
 const Y=v=>y0-h*(v-.75)/.25
 const dernier=a?0:ev(.05,3.6)
 ;['Entraînement','Validation'].forEach((m,i)=>{
  let x=1084+i*397
  point(x,312,9,i?green:gold)
  texte(m,x+25,312,30,ink,660)
 })
 mono('F1',113,312,25,ink)
 for(let i=0;i<6;i++){
  let y=Y(.75+i*.05)
  segment(x0,y,x0+w,y,thin,1.75)
  mono(fmt(.75+i*.05,2),171,y,23,soft,'right')
 }
 for(const r of row){
  let x=X(r.Communes)
  segment(x,y0,x,y0+10,thin)
  mono(fmt(r.Communes),x,y0+43,24,soft,'center')
 }
 const f=a?ent(.95,5.06):1
 const xx=X(row[0].Communes)+w*dernier
 if(!a||local>4.21){
  let k=a?ev(4.21,5.5):1
  alpha(k,()=>{
   segment(xx,Y(1)-10,xx,y0,soft,1.5);point(xx,y0,5.5,soft)
   let i=a?0:3
   if(a||dernier>.96){
    let y1=Y(row[i].Entraînement),y2=Y(row[i].Validation)
    let xe=xx+(a?62:69)
    alpha(a?ev(10.2,11.7):ev(3.45,4.61),()=>{
     segment(xe,y1,xe,y2,red,4);segment(xe-10,y1,xe+10,y1,red,4);segment(xe-10,y2,xe+10,y2,red,4)
     if(a){val('22,1 pts',xe+34,(y1+y2)/2+8,36,red)}
     else val('4,0 pts',xe+22,(y1+y2)/2,30,red,'left',132)
    })
   }
  })
 }
 ;['Entraînement','Validation'].forEach((v,j)=>{
  const c=j?green:gold
  for(let i=1;i<row.length;i++){
   let a1=row[i-1],b=row[i]
   let z=clip((f*w-(X(a1.Communes)-x0))/(X(b.Communes)-X(a1.Communes)))
   segment(X(a1.Communes),Y(a1[v]),X(b.Communes),Y(b[v]),c,6,z)
  }
  row.forEach((r,i)=>{
    let x=X(r.Communes),y=Y(r[v])
    if(f*w+1>=x-x0&&f>.005){
     const sel=a?i===0&&local>4.24:i===3&&dernier>.967
     if(sel)halo(x,y,23,c);else point(x,y,8,c,theme.bg,2)
     const k=a?ev(j?10.55:6,j?11.74:7.41):1
     if(i===0)monte(k,()=>val(j?'0,779':'0,9997',x+(j?116:71),y+(j?21:-46),35,c,'center'))
     if(i===3&&!a)monte(ev(2.5,3.6),()=>val(d3(r[v]),x-51,y+(j?38:-43),33,c,'center'))
    }
  })
 })
 if(a)mono('Nombre de communes d’entraînement',950,910,24,soft,'center')
 else monte(ev(3.75,4.79),()=>texte('L’écart entre apprentissage et validation passe de 22,1 à 4,0 points.',957,915,32,ink,670,'center'))
}
function choix(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 const a=id('choix')
 titre('Quel modèle','retenir ?','F1 moyen des cinq plis externes, au seuil de 0,50')
 const lignesCV=[['Population','Population seule'],['Logistique','Logistique enrichie'],['Forêt','Forêt aléatoire'],['Logit équilibré','Logistique équilibrée'],['Boosting équilibré','Boosting équilibré']]
 const X=n=>638+905*(n-.745)/.065
 const y0=444
 for(let i=0;i<=6;i++){
  let n=.75+.01*i,x=X(n)
  mono(fmt(n,2),x,370,21,soft,'center')
  segment(x,401,x,817,thin,1.6)
 }
 mono('MOYENNE',1712,370,21,soft,'center')
 lignesCV.forEach(([id1,n],j)=>{
  let y=y0+j*82,z=D.cv.filter(q=>q.Modèle===id1)
  const m=D.test.find(r=>r.Modèle===id1)['F1 validation']
  const c=j===4?green:j===3&&(!a||local>11)?blue:soft
  const tau=[.43,4.28,7.23,8.32,10.64][j],k=a?ev(tau,tau+.8):1
  const sel=j===4&&k>.65
  if(sel)boite(98,y-38,1700,77,10,couleur(green,.079))
  alpha(.28+.72*k,()=>texte(n,120,y,35,sel?green:ink,sel?810:620,'left','Manrope',486))
  let min=Math.min(...z.map(r=>r.F1)),max=Math.max(...z.map(r=>r.F1))
  alpha(k,()=>{
   segment(X(min),y,X(max),y,c,2,k)
   z.forEach((r,i)=>{
    let f=a?ent(tau+i*.21,tau+i*.21+.69):1
    let v=y+[0,-16,14,-10,12][i]
    segment(X(r.F1),y,X(r.F1),v,couleur(c,.64),1.4,f)
    point(X(r.F1),v,7*f,c,theme.bg,1.9)
   })
   const x=X(m)
   avec(()=>{g.translate(x,y);g.rotate(PI/4);boite(-9,-9,18,18,1,c,theme.bg,2.8)})
   val(fmt(m,4),1714,y,40,c,'center')
  })
 })
 if(a){
  if(local<11.62){
   point(135,890,7,soft);texte('Un pli',164,890,28,soft)
   avec(()=>{g.translate(395,890);g.rotate(PI/4);boite(-8,-8,16,16,1,soft)})
   texte('Moyenne',425,890,28,soft)
  }else monte(ev(11.62,12.65),()=>bas('Choix arrêté avant le test','Le boosting équilibré obtient le meilleur F1 moyen.',green,893))
 }else{
  monte(ev(.08,.90),()=>bas('0,28 point d’écart','L’avance sur la logistique équilibrée reste faible.',blue,892))
 }
}
function test(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 const f=id('foret')
 titre('Le classement résiste-t-il','au test dans l’Ouest ?',null,gold)
 let rows=[['Population','Population seule'],['Logistique','Logistique enrichie'],['Logit équilibré','Logistique équilibrée'],['Boosting équilibré','Boosting équilibré'],['Forêt','Forêt aléatoire']]
 label('Modèle',120,345,21,soft)
 label('F1 en validation',932,345,21,soft,'right')
 for(const z of [.80,.82,.84]){const x=1032+438*(z-.795)/.05;mono(fmt(z,2),x,347,21,soft,'center');segment(x,384,x,807,thin,1.3)}
 label('F1 dans l’Ouest',1756,345,21,soft,'right')
 rows.forEach(([n,nom],i)=>{
  const r=D.test.find(q=>q.Modèle===n),y=437+i*83
  let active=f?i===4?ev(.45,2.33):1:i===4?0:ev([3.3,7.52,10.74,11.57][i],[4.95,8.74,11.50,13.24][i])
  let c=i===3?green:i===4&&f?gold:soft
  if(i===3)boite(99,y-39,1705,78,10,couleur(c,.091))
  texte(nom,121,y,36,i===3||i===4&&f?c:ink,i===3?760:590)
  val(fmt(r['F1 validation'],4),933,y,39,c,'right')
  segment(1032,y,1470,y,thin,1.5)
  alpha(1-active,()=>mono('• • •',1756,y,26,thin,'right'))
  alpha(active,()=>{
   let x=1032+438*(r.F1-.795)/.05
   segment(1032,y,x,y,c,2.8,active)
   point(lerp(1032,x,active),y,10,c,theme.bg,3)
   val(fmt(r.F1,4),1756,y,44,c,'right')
  })
 })
 if(!f)monte(ev(.52,2.18),()=>bas('6 828 communes','Aucune n’a servi au réglage des modèles.',green,892))
 else monte(ev(3.45,5.94),()=>bas('La forêt passe devant.','Le choix fait en validation reste le même.',gold,892))
}

function matrice(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 const a=id('matrice')
 titre('Que cache','le score de 0,835 ?')
 const c=D.confusion['Boosting équilibré']
 const x0=417,y0=387,dx=323,dy=212
 label('Prédiction du modèle',x0+dx-5,295,22,soft,'center')
 ;['Absence','Présence'].forEach((l,i)=>{
  texte(l,x0+dx*(i+.5)-7,350,29,ink,720,'center')
  texte(l,x0-55,y0+dy*(i+.5)-5,32,ink,660,'right')
 })
 label('Réalité',x0-55,350,20,soft,'right')
 const h=a?ev(3.3,4.9):1-ev(4.1,5.72)
 const v=a?0:ev(4.1,5.72)
 for(let n=0;n<4;n++){
  let x=x0+(n%2)*dx,y=y0+Math.floor(n/2)*dy
  const couleurCase=n===0?blue:n===3?green:n===1?red:gold
  const actif=clip((n>=2?h:0)+(n%2?v:0))
  let k=ent(.2+.32*n,1.18+.32*n,t)
  monte(k,()=>{
   boite(x,y,dx-13,dy-13,10,couleur(couleurCase,.086+actif*.102))
   val(fmt(c[n]),x+(dx-13)/2,y+84,77,couleurCase,'center')
   texte(['Vrais négatifs','Faux positifs','Faux négatifs','Vrais positifs'][n],x+(dx-13)/2,y+157,27,ink,570,'center')
  })
 }
 alpha(h,()=>boite(x0-6,y0+dy-6,dx*2-1,dy-1,14,null,green,4))
 alpha(v,()=>boite(x0+dx-6,y0-6,dx-1,dy*2-1,14,null,green,4))
 const x=1173
 if(a){
  monte(ev(3.68,4.99),()=>{
   val('2 944',x,419,83,ink);texte('communes équipées',x,497,34,soft)
  })
  monte(ev(6.67,8.07),()=>{val('2 604',x,620,60,green);texte('retrouvées',x+223,623,33,ink)})
  monte(ev(9.27,10.46),()=>{val('340',x,731,60,gold);texte('manquées',x+223,734,33,ink)})
 }else{
  label('Rappel',x,376,23,green)
  val('88,5 %',x,473,80,green)
  mono('2 604 / (2 604 + 340)',x,558,26,soft)
  monte(ev(4.73,6.13),()=>{
   label('Précision',x,648,23,blue)
   alpha(ev(8.12,9.58),()=>val('79,1 %',x,736,80,blue))
   mono('2 604 / (2 604 + 688)',x,815,26,soft)
  })
 }
 if(a)monte(ev(3.26,4.26),()=>bas('Lire une ligne','Parmi les communes réellement équipées.',green,889))
 else if(v<.5)alpha(1-v*2,()=>bas('Rappel','Parmi les présences réelles, combien sont retrouvées ?',green,889))
 else monte(v*2-1,()=>bas('Lire une colonne','Parmi les présences annoncées, combien sont justes ?',blue,889))
}
function bilan(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 const a=id('bilan')
 titre('Davantage de détections,','davantage de fausses alertes.',null,gold)
 const x0=134,x1=1024,w=723,y=648
 let duo=[['Présences retrouvées',3,green,1.33],['Fausses alertes',1,red,6.2]]
 duo.forEach(([l,q,c,del],j)=>{
  let x=j?x1:x0,k=a?ent(del,del+1.83):1
  let ref=D.confusion.Population[q],apres=D.confusion['Boosting équilibré'][q],gain=apres-ref
  alpha(.26+.74*k,()=>serif(l,x,377,48,ink,'left',790))
  monte(k,()=>{
   val('+'+fmt(gain),x-5,513,124,c)
   mono(fmt(ref)+'   →   '+fmt(apres),x,612,30,soft)
   const len=(a?ent(del+.86,del+3.44):1)*gain/371
   boite(x,675,w,26,7,theme.thin);boite(x,675,w*len,26,7,c)
  })
 })
 segment(941,330,941,717,thin)
 if(a)monte(ev(2.5,3.46),()=>bas('Même test, deux modèles','Population seule puis boosting équilibré.',green,861))
 else{
  segment(119,772,1790,772,thin)
  monte(ev(.09,1.59),()=>{val('65',114,870,103,gold);serif('erreurs en moins',273,875,52,ink)
   mono('1 093  →  1 028 erreurs',1763,873,31,soft,'right')
  })
 }
}
function tranche(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 titre('De 801 à 1 000 habitants,','des erreurs persistent.','434 communes par modèle. Les points colorés représentent les erreurs, regroupées pour la lecture.')
 for(let i=0;i<2;i++){
  const x=135+i*877
  const n=D.erreurs[i],c=i?green:gold,f=ent(1+i*.96,3.91+i*.95),a=ent(i?7.4:5.6,i?8.75:7.68)
  serif(i?'Boosting équilibré':'Population seule',x,406,45,ink)
  for(let j=0;j<434;j++){
   const k=clip(f*1.4-j*.4/433)
   point(x+10+(j%31)*23.65,486+Math.floor(j/31)*21.64,k*7.75,(j<n*a?c:thin))
  }
  monte(a,()=>{
   val(pc(n/434),x,872,65,c)
   texte(n+' erreurs',x+287,878,35,soft,610)
  })
 }
}
function regions(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 titre('Le résultat dépend','du territoire.')
 const choix=local<2.57?0:local<6.26?28:local<9.28?52:0
 carte(484,605,.746,1,1,choix)
 const xs=910
 label('Région',xs,377,20,soft)
 label('Part équipée',1585,377,19,soft,'right')
 label('F1',1795,377,19,soft,'right')
 ;[['Normandie',28,green],['Pays de la Loire',52,red],['Centre-Val de Loire',24,gold],['Bretagne',53,blue]].forEach(([nom,r,c],i)=>{
  let [n,k,f]=D.regions[String(r)]
  let y=466+i*90
  monte(ent(.32+i*.22,1.18+i*.22),()=>{
   if(choix===r)boite(883,y-41,941,82,10,couleur(c,.08))
   point(xs+10,y,8,c);texte(nom,xs+34,y,32,ink,670,'left','Manrope',368)
   mono(pc(k/n),1586,y,29,soft,'right')
   val(d3(f),1795,y,39,c,'right')
  })
 })
 monte(ev(8.7,10.19),()=>lignes(['La fréquence des présences varie','elle aussi d’une région à l’autre.'],907,835,33,soft,847))
}
function importance(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 titre('Que se passe-t-il','si on mélange la population ?')
 const rows=[...D.importance].reverse().slice(0,4)
 const f=ev(1.25,4.47)
 const c=[green,gold,blue,red]
 label('Population',111,379,21,soft)
 label('Après mélange',513,379,21,soft)
 const perm=[2,0,3,1]
 for(let i=0;i<4;i++){
  const y=475+i*87,y1=lerp(y,475+perm[i]*87,f)
  mono('Commune '+'ABCD'[i],113,y,23,ink)
  boite(292,y-17,61,34,4,c[i])
  segment(373,y,565,y1,couleur(c[i],.75),3)
  boite(586,y1-17,61,34,4,c[i])
 }
 mono('Schéma de permutation',109,855,22,soft)
 segment(793,327,793,888,thin)
 label('Les quatre plus fortes baisses du F1',879,365,20,soft)
 mono('points',1787,365,21,soft,'right')
 rows.forEach((r,i)=>{
  let y=461+i*114,n=r['Baisse F1']*100,k=ent(i?7.5-.42*i:4.3,i?8.75-.32*i:7.8)
  let col=i?blue:green
  texte(['Population','Personnes par ménage','Part de propriétaires','Emplois pour 100 habitants'][i],886,y,32,ink,640)
  boite(887,y+38,765,22,5,theme.faint)
  boite(887,y+38,n/31*765*k,22,5,col)
  monte(k,()=>val(fmt(n,2),1793,y+24,i?37:56,col,'right'))
 })
}
function final(){
 const {green,gold,ink,soft,thin,red,blue}=theme
 let f=id('fin')
 let v=f?ev(5.69,7.52):0
 let x=1380-46*v,y=519
 aur(x,500,584,466,'#ffbf651b')
 camSol(x,828,1000,880,t,'#030d0f')
 cam(g,2,x,y,1060,859,t,11.95+.49*Math.sin(.22*t)-.4*v,.058+.56*Math.cos(t*.175),.37+.055*Math.sin(t*.22),1.49)
 if(!f){
  label('Conclusion',113,248,24,gold)
  monte(ent(-.15,1.1),()=>{
   serif('La population',105,362,79,ink)
   it('donne un indice.',105,451,81,green)
  })
  monte(ev(2.97,4.17),()=>lignes(['Emploi et logement aident à distinguer','les communes de taille intermédiaire.'],110,591,34,soft,740))
  monte(ev(8.17,9.48),()=>{
   segment(111,721,748,721,thin,2)
   texte('Présence recensée en 2025',111,791,36,ink,740)
  })
  monte(ev(10.43,11.9),()=>texte('La rentabilité reste inconnue.',111,856,33,gold,710))
 }else{
  alpha(clip(1-v*2),()=>{
    label('Pour aller plus loin',111,259,23,gold)
    serif('Changer de',104,389,87,ink)
    it('territoire.',104,482,97,green)
    lignes(['Reprendre le même protocole','et la même règle de sélection','sur une nouvelle zone réservée.'],110,662,39,soft,786)
  })
  monte(clip(v*2-1),()=>{
    epies(138,319,1.68,gold)
    serif('Merci pour',106,469,94,ink)
    it('votre attention.',106,577,98,green,'left',752)
    segment(112,691,713,691,thin)
    texte('Je vous écoute.',112,781,38,ink,660)
  })
 }
}

// Deux vues fixes dédiées à la couverture du diaporama et à l'affiche du lecteur.
function couverture(vignette=false){
 theme=nuit
 fond()
 aur(1372,519,730,503,'#5eb19f40')
 camSol(1374,855,1000,885,0,'#04151b')
 cam(g,2,1380,531,1104,922,3.2,11.14,.48,.365,1.55)
 epies(128,152,1.14)
 texte('Apprentissage automatique',173,153,32,theme.soft,700)
 segment(105,222,802,222,theme.thin,2)
 serif('Une commune',96,358,104,theme.ink,'left',824)
 serif('a-t-elle une',96,475,104,theme.ink,'left',815)
 it('boulangerie ?',96,589,110,theme.green,'left',826)
 if(!vignette){
  texte('Vitalys Rougetet--De Troyane',105,794,41,theme.ink,720)
  texte('IMT Atlantique   /   FIL A3   /   2026–2027',106,858,29,theme.soft,600)
 }else{
  texte('Deux villages, deux habitants d’écart.',108,755,34,theme.soft,610,'left','Manrope',768)
 }
}
