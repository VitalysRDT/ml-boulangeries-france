import * as T from 'three';
import {groupe,forme,bloc,boule,tige,lien,texte,figer,place,maison,arbre,village,decor,cadrer,color} from './bourg.js';
import chapitres from './chronologie.json';
let renderer,scene,cam,g,film,vue,actif,scale,id,clip,base;
const {sin,cos,PI}=Math;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
const {ink,sea,cream,brick,blue,deep,gold}=color;
function reset(){
 scene=new T.Scene();cam=new T.OrthographicCamera(-8,8,4.5,-4.5,.1,80);
 base=groupe(scene);decor(renderer,scene,true);
}
window.studio=async({width,height})=>{
 await Promise.all(['800 32px Manrope','700 40px Serif','500 20px Jet'].map(f=>document.fonts.load(f)));
 renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 renderer.setSize(width,height,false);
 let gl=renderer.getContext(),ex=gl.getExtension('WEBGL_debug_renderer_info');
 console.log('GPU : '+(ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):'inconnu'));
 film=document.createElement('canvas');film.width=width;film.height=height;scale=width/1440;
 g=film.getContext('2d',{alpha:false});g.scale(scale,scale);reset();
};
window.photos=()=>{
 const images={};
 for(const k of ['boutique','village']){
  reset();renderer.setSize(1380,1120,false);
  let objet=k==='boutique'?place(base):village(base,0,0);
  let wide=k==='boutique'?11.05:6.5;
  cadrer(cam,wide*1120/1380,wide,.50,.416,[0,k==='boutique'?1.65:.82,.19]);
  renderer.render(scene,cam);
  images[k]=renderer.domElement.toDataURL('image/png').split(',')[1];
  console.log(k+' '+renderer.info.render.triangles+' triangles')
 }
 renderer.setSize(film.width,film.height,false);
 return images
};
function fill(x,y,w,h,r,c){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
}
function txt(s,x,y,size,c=ink,weight=760,font='Manrope',align='left',maxW=1400){
 g.font=weight+' '+size+'px '+font;g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';
 if(g.measureText(s).width>maxW){g.font=weight+' '+size*maxW/g.measureText(s).width+'px '+font}
 g.fillText(s,x,y)
}
function etiquette(v,s,c,code=''){
 txt(v,921,326,77,c,800,'Manrope','left',443);
 let lignes=s.split('|');
 lignes.forEach((ligne,n)=>txt(ligne,923,407+42*n,31,ink,610,'Manrope','left',445));
 if(code){fill(921,531,456,62,12,'#e1edee');txt(code,940,562,22,'#15595c',620,'Jet','left',417)}
}
function label3(o,s,dy=0,c=ink,siz=24){
 const v=new T.Vector3();o.getWorldPosition(v);v.project(cam);
 const x=720*(1+v.x),y=405*(1-v.y)+dy;
 g.font='800 '+siz+'px Manrope';let w=g.measureText(s).width+36;
 fill(x-w/2,y-22,w,44,12,'#ffffffef');txt(s,x,y,siz,c,790,'Manrope','center');
}
function intro(i,t){
 const gr=g.createLinearGradient(0,0,1440,810);
 gr.addColorStop(0,'#e2f1f0');gr.addColorStop(.58,'#f5f8f6');gr.addColorStop(1,'#faf9f3');
 g.fillStyle=gr;g.fillRect(0,0,1440,810);
 txt('Apprentissage automatique',63,46,22,sea,800);
 txt(clip.nom,1377,46,23,ink,700,'Manrope','right');
 fill(63,77,1314,2,1,'#cad9d9');
 txt(clip.cues[i].titre,62,135,51,ink,700,'Serif','left',1310);
 fill(62,733,1316,2,1,'#d7e3e3');
 const step=1290/clip.cues.length;
 clip.cues.forEach((v,j)=>{
   const at=v.debut-.3,fin=(clip.cues[j+1]?.debut||clip.duree)-.3;
   fill(64+j*step,765,step-7,7,3,'#d3dfdf');
   const part=(step-7)*clamp((t-at)/(fin-at));
   if(part>1)fill(64+j*step,765,part,7,3,sea)
 });
 txt(String(i+1).padStart(2,'0'),1375,769,19,ink,700,'Jet','right')
}
function sol(p,w,d,x=0,z=0,c='#b6d6d0'){
 bloc(p,x,-.247,z,w,.466,d,c,.164);
 bloc(p,x,-.046,z,w-.025,.091,d-.025,'#edf5e6',.055)
}
function vueGauche(largeur,angle=.32,hauteur=.40,Y=.97){
 const W=largeur*1440/846,H=W*9/16;
 cadrer(cam,H,W,angle,hauteur,[0,Y,0],(720-459)*W/1440);
}
function display(){
 renderer.render(scene,cam);g.drawImage(renderer.domElement,0,0,1440,810);
}
function bornes(p,colors,n,x0,inc){return new Array(n).fill(0).map((_,i)=>bloc(p,x0+inc*i,0,0,1.04,.5,.98,colors[i%colors.length],.076))}
function stageCommune(){
 const b1=village(base,-2.62,0),b2=village(base,2.62,0,1);
 let boutique=place(base);let data=groupe(base);
 let hist=bornes(data,[sea,blue],13,0,1.3);
 hist.forEach(h=>h.material=h.material.clone());
 const centre=[b1,b2];
 const desc=[
  ['799 et 801','Deux communes|presque aussi peuplées.','Quel sera le résultat ?'],
  ['1 ligne','L’unité est la commune.|Une ligne par code Insee.','code = "36233"'],
  ['799 hab.','La Vernelle • Indre|Superficie de 17,08 km²','population = 799'],
  ['46,78','habitants par km²','799 / 17.08 ≈ 46.78'],
  ['12 colonnes','10 mesures numériques|et 2 catégories.','X.shape = (27912, 12)'],
  ['0 ou 1','La cible est à prédire.|On la sépare de X.','y = dev.presence'],
  ['Au moins 1','Un comptage positif|devient une présence.','nb_b207 > 0'],
  ['0 puis 1','La Vernelle sans B207.|La seconde est équipée.','y = [0, 1]'],
  ['Le test','Faire la comparaison|sur un autre territoire.','6 828 communes']
 ];
 return (i,u,t)=>{
   const d=desc[i];etiquette(d[0],d[1],i===7?deep:sea,d[2]);
   const pair=[0,7,8].includes(i),chart=[3,4,5].includes(i);b1.visible=pair||i===1||i===2;b2.visible=pair;
   boutique.visible=i===6;data.visible=chart;
   if(pair){
     vueGauche(11.9,.18+.07*sin(t*.4),.47,.74);
     b1.position.x=-2.64;b1.rotation.y=.12;b2.rotation.y=-.14;
     b2.scale.setScalar(1);b1.scale.setScalar(1);
   }else if(chart){
     vueGauche(9.7,.16*cos(t*.27),.41,.56);
     hist.forEach((o,j)=>{
       let height=i===3?1.52:1.04;
       o.visible=i===3?j<3:j<12||i===5;
       if(!o.visible)return;
       o.position.x=i===3?(j-1)*3.1:j===12?3.7:(j%6-2.5)*1.17-(i===5?.77:0);
       o.position.z=i===3?0:j===12?1.08*ease(u*2):(j<6?-1.27:1.27);
       o.scale.x=i===3?1.79:.957;
       o.material.color.set(i===3?(j===2?sea:blue):j===12?brick:(j%2?blue:sea));
       o.scale.y=height*2*ease(.08+Math.min(1.6,u*3.1)-j*.05);
       o.position.y=o.scale.y*.25-.16
     });
   }else if(i===6){
     vueGauche(13.45,.64-.38*u,.36,1.68);
   }else{
     vueGauche(7.21,.47-.29*u,.425,.74);b1.position.x=0;b1.rotation.y=.14*sin(.74*t);b1.scale.setScalar(1)
   }
   display();
   if(pair){
     label3(b1,i===7?'799 hab.  ·  0':'799 hab.',118,ink);
     label3(b2,i===7?'801 hab.  ·  1':'801 hab.',118,ink);
   }
   if(i===3){
     ['799','17,08','46,78'].forEach((v,j)=>{if(u>.06+j*.04)label3(hist[j],v,5,ink,29)});
     txt('÷',325,408,46,ink,750,'Manrope','center');txt('≈',594,408,46,ink,750,'Manrope','center')
   }
   if(i===5){label3(hist[2],'X',0,sea);label3(hist[12],'y',0,deep)}
 }
}
window.charger=n=>{
  clip=chapitres[n];id=clip.id;reset();actif=stages[id]();
};
window.rendre=(t,sample)=>{
 let i=Math.max(0,clip.cues.findLastIndex(c=>t>=c.debut-.29)),c=clip.cues[i];
 let start=c.debut-.29,end=(clip.cues[i+1]?.debut||clip.duree+.29)-.29;
 const u=clamp((t-start)/(end-start));
 intro(i,t);actif(i,u,t);
 let a=1-Math.min(ease((t-start)/.30),ease((end-t)/.26));
 if(i===0&&t<.62)a=1;
 if(a>0){g.fillStyle='rgba(244,248,246,'+(a*.92)+')';g.fillRect(0,88,1440,642)}
 return film.toDataURL('image/jpeg',sample?.97:.94).split(',')[1]
};
const stages={commune:stageCommune,preparer:stagePreparer,profils:stageProfils,plis:stagePlis,modeles:stageModeles,scores:stageScores};


import exemple from '../.contenu/exemple.json';
function peindre(o,c){if(!o.userData.perso){o.material=o.material.clone();o.userData.perso=true}o.material.color.set(c)}
const gray='#92afba',ocean='#135e82',jaune='#f0b040';
const labels=(a,names,offset,taille=25)=>a.forEach((v,j)=>{if(v.visible&&names[j]!=null)label3(v,names[j],offset,ink,taille)});
function stagePreparer(){
 const socle=groupe(base);sol(socle,7.23,1.98,-.84);sol(socle,1.75,1.98,3.98,0,'#e98758');
 const barres=bornes(base,[sea],5,-3.39,1.69);barres[4].position.x=3.98;
 const cases=groupe(base);sol(cases,7.2,2.38);const cat=bornes(cases,[sea],3,-2.16,2.16);
 const desc=[
  ['1 absence','Niveau de vie|en milliers d’euros.','20   24   28   ?'],
  ['Séparer','On garde la validation|à l’écart du calcul.','Apprendre sur X_train'],
  ['24','La valeur du milieu|parmi les valeurs connues.','20  <  24  <  28'],
  ['24','Même médiane|pour toute case vide.','strategy="median"'],
  ['− 24','On retire la moyenne|à chaque valeur.','20 − 24 = −4'],
  ['÷ 2,83','La même échelle|pour toutes les lignes.','(28 − 24) / √8 ≈ 1,41'],
  ['Couronne','Extrait de 3 modalités|sur les 5 possibles.','OneHotEncoder()'],
  ['Même règle','En validation, appliquer|les paramètres appris.','fit → transform']
 ];
 return (i,u,t)=>{
    let d=desc[i];etiquette(d[0],d[1],sea,d[2]);
    vueGauche(10.98,.16+.15*sin(t*.4),.30+.055*cos(t*.54),.85);
    let v=ease((u-.17)*1.95), estCat=i===6;
    cases.visible=estCat;socle.visible=!estCat;
    const valeurs=['20','24','28','?','?'];
    barres.forEach((b,j)=>{
      b.visible=!estCat;
      let c=j===4?brick:j===3?gray:blue;
      let raise=0,show=1;let y=[1.43,1.83,2.23,.42,.42][j];
      if(i===2&&j===1){raise=.84*v;c=sea}
      if(i>=3&&j>=3){
       let r=i===3?ease((u-(j===3?.036:.46))*2.7):1;
       y=lerp(.42,1.83,r);if(r>.5)valeurs[j]='24';if(j===3)c=sea;
      }
      if(i>=4){
        let cent = [-4,0,4,0,0][j];
        const fin=['−1,41','0','+1,41','0','0'][j];
        if((i===4&&v>.5)||i===5)valeurs[j]=i===5&&v>.5?fin:String(cent).replace('-','−');
        if(i===7){valeurs[j]=j===4&&u<.32?'?':fin;raise=j===4?.56*v:0}
        const centree=cent*.25;
        if(i===4){y=lerp(y,1.39,v);raise=v*centree}
        if(i===5||i===7){y=1.39;raise+=centree*(i===7?.52:1-.48*v)}
      }
      if(i===0&&j===4)show=0;
      b.visible=b.visible&&show>0;b.scale.set(1.24,y*2,.99);b.position.y=y/2+.065+raise;
      if(i>=4){b.scale.y=.98*2;b.position.y=1.34+raise}
      peindre(b,c)
    });
    if(estCat){
      cat.forEach((v,j)=>{v.scale.set(1.52,j===1?2+1.6*ease(u*2):.79,1.5);v.position.y=.12+v.scale.y*.25;peindre(v,j===1?sea:gray)})
    }
    display();
    if(estCat){labels(cat,['0','1','0'],0,28);['Centre','Couronne','Hors attraction'].forEach((nom,j)=>label3(cat[j],nom,118,ink,20))}
    else{
      labels(barres,valeurs,0,22);
      txt('Entraînement',355,656,23,sea,780,'Manrope','center');if(i>0)txt('Validation',763,656,23,deep,780,'Manrope','center');
    }
 }
}
function stageProfils(){
 const group=groupe(base),col=[sea,blue,brick];
 const {points,etapes,axes}=exemple;
 const lineMaterial=new T.LineBasicMaterial({color:'#517b81',opacity:.23,transparent:true});
 const axesG=groupe(group);
 for(let e=0;e<3;e++){let a=[0,0,0],b=[0,0,0];a[e]=-3.2;b[e]=3.2;lien(axesG,a,b,.018,'#aac1be')}
 const dots=points.map(pt=>{let b=boule(group,...pt,.103,.103,.103,gray,11);b.castShadow=false;return b});
 const centres=col.map(cl=>{let b=bloc(group,0,0,0,.4,.4,.4,cl,.07);let fil=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.41,.41,.41)),new T.LineBasicMaterial({color:ink}));b.add(fil);return b});
 const liens=new Float32Array(6*points.length),ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(liens,3));let traits=new T.LineSegments(ge,lineMaterial);traits.frustumCulled=false;group.add(traits);
 let matrix=new T.Matrix4().set(...axes[0],0,...axes[1],0,...axes[2],0,0,0,0,1);
 let rotation=new T.Quaternion().setFromRotationMatrix(matrix);
 let feuille=new T.Mesh(new T.PlaneGeometry(7.7,6.6),new T.MeshBasicMaterial({color:'#c7e6ea',side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false}));base.add(feuille);
 const desc=[
   ['102 points','Exemple miniature tiré|du développement.','3 attributs de logement'],
   ['3 axes','Secondaires, vacants,|propriétaires.','StandardScaler()'],
   ['3 centres','Chaque point rejoint|son centre le plus proche.','3 groupes provisoires'],
   ['Une moyenne','Replacer les centres|d’après leurs membres.','Puis réaffecter les points'],
   ['K-means','Répéter jusqu’à obtenir|des groupes stables.','3 groupes sur cet exemple'],
   ['6 variables','Dans le projet complet,|le regroupement utilise|six mesures standardisées.','KMeans(n_clusters=3)'],
   ['Un plan','On oriente les axes pour|préserver la dispersion.','PCA(n_components=2)'],
   ['56,5 %','Variance des 6 mesures|conservée sur les 2 axes|du notebook complet.','36,7 % + 19,8 %'],
   ['3 profils','Taux équipés sur le jeu|de développement entier.','A 33,2   B 41,1   C 23,5 %']
 ];
 return (i,u,t)=>{
   const d=desc[i];etiquette(d[0],d[1],sea,d[2]);
   const p=i===3?ease(u*1.35):i===4?lerp(1,etapes.length-1,clamp(u*1.13)):i>4?etapes.length-1:0;
   let a=etapes[Math.floor(p)],b=etapes[Math.ceil(p)],frac=ease(p-Math.floor(p));
   const r=i===6?ease(u*1.26):i>=7?1:0;
   const flat=i===7?ease((u-.08)*1.75):i>=8?1:0;
   const cent=a.centres.map((arr,j)=>arr.map((x,e)=>lerp(x,b.centres[j][e],frac)));
   let hrot=i>=6?.62*(1-flat):.42*sin(t*.32);
   vueGauche(13.6,hrot,(1-flat)*.21,0);
   group.quaternion.identity().slerp(rotation,r);
   group.position.y=.06;
   feuille.visible=i>=6;feuille.scale.y=1;feuille.scale.x=1;feuille.position.z=-.12;
   traits.visible=(i>=2&&i<=5);
   const facteur=.82;
   const v1=new T.Vector3(),v2=new T.Vector3(),inv=group.quaternion.clone().invert();
   function pos(q){
      v1.set(...q).applyQuaternion(group.quaternion);v1.z*=1-flat;
      v1.applyQuaternion(inv);return v1.multiplyScalar(facteur)
   }
   axesG.visible=i<6;
   for(let j=0;j<3;j++){
     let mesh=centres[j];mesh.visible=i>=2&&i<6;mesh.position.copy(pos(cent[j]));
     mesh.rotation.set(.16,.35+.6*t,.17);mesh.scale.setScalar(i===2?ease(u*3.1):1);
   }
   dots.forEach((obj,j)=>{
      obj.position.copy(pos(points[j]));
      let k=a.assign[j],c=col[k];
      if(i<2||(i===2&&u<j/points.length*.49))c=gray;
      peindre(obj,c);
      const taille=i===0?ease(.22+u*2.7-j/points.length):1;
      obj.scale.setScalar(.112*taille);
      if(i===8&&exemple.cible[j])obj.scale.setScalar(.154);
      obj.position.toArray(liens,6*j);centres[k].position.toArray(liens,6*j+3)
   });
   ge.attributes.position.needsUpdate=true;
   display();
   txt(i===8?'Gros point = présence recensée':'Démonstration avec 102 communes et 3 variables',454,681,20,ocean,680,'Manrope','center',780)
 }
}
function stagePlis(){
 const plans=new Array(15).fill(null).map((_,j)=>{let a=groupe(base);
   bloc(a,0,0,0,.633,.33,1.37,sea,.074);return a});
 const aTest=groupe(base);bloc(aTest,0,.512,0,1.32,1.23,2.34,brick,.112);
 const couvercle=bloc(aTest,0,1.22,0,1.486,.262,2.47,'#af4224',.058);
 const joint=bloc(aTest,0,.526,1.19,.443,.59,.063,cream,.038);
 const clone=bloc(base,0,1,0,.63,.283,1.34,'#3ea993',.068);
 const desc=[
  ['6 828','communes réservées.|Le test reste fermé.','34 740 − 6 828 = 27 912'],
  ['5 plis','Même proportion|de chaque classe.','StratifiedKFold(5)'],
  ['5 583','communes pour la|validation externe n° 1.','22 329 pour apprendre'],
  ['3 plis','On redécoupe les|22 329 communes.','2 entraînent • 1 valide'],
  ['5 135 → 9 751','Équilibrer la classe 1 du|premier apprentissage|interne seulement.','4 616 copies ajoutées'],
  ['16 × 3','16 réglages de boosting.|3 F1 pour chacun.','Comparer les moyennes'],
  ['Réajuster','Le meilleur réglage sur|les 22 329 lignes, avant|de prédire les 5 583.','Aucun réglage sur ce pli'],
  ['5 passages','Une prédiction externe|par commune.','27 912 scores par modèle'],
  ['0,7978','F1 externe moyen du|boosting équilibré.','Puis réajuster sur 27 912'],
  ['6 828','Vérifier la généralisation|sur quatre régions.','Aucun nouveau fit']
 ];
 return (i,u,t)=>{
  const d=desc[i];etiquette(d[0],d[1],i===9?deep:sea,d[2]);
  vueGauche(12.54,.15*cos(.26*t)+.06,.51+.065*sin(.32*t),.77);
  let groupeExt=i===7?Math.min(4,Math.floor(u*5)):0;
  let groupeInt=i===5?Math.min(2,Math.floor(u*3)):0;
  let interieur=[3,4,5].includes(i), seul=i===2||i===6||i===7;
  aTest.position.set(4.79,i===9?ease(u*1.72)*.66:0,-.52);couvercle.position.y=1.22+(i===9?ease(u*1.9)*.95:0);
  couvercle.rotation.z=i===9?-.38*ease(u*1.98):0;joint.visible=i!==9;
  for(let j=0;j<15;j++){
     let ext=Math.floor(j/3),m=j%3,p=plans[j],x=-4.41+ext*1.68,y=.2+m*.37,z=.03;
     let c=sea;
     if(i===0){x=(-3.74+ext*1.29)*.78;y=.31+m*.37;}
     if(i===1){x=lerp((-3.74+ext*1.29)*.78,x,ease(u*2.65));c=ext%2?ocean:sea}
     if((seul||interieur)&&ext===groupeExt){c=blue;z+=1.24;y+=.38+.086*sin(t*3)}
     if(interieur&&ext!==0){
       const g=Math.floor((j-3)/4), rang=(j-3)%4;
       let k=i===3?ease(u*2.4):1;
       x=lerp(x,-2.31+g*2.41,k);y=lerp(y,.34+rang*.39+(g===groupeInt?.4:0),k);
       z=lerp(z,g===groupeInt?-.47:.59,k);
       c=g===groupeInt?jaune:sea;
     }
     if(i===0||i===1||seul||i>=8||j<3)p.scale.x=1.98;else p.scale.x=2.57;
     if(i===8||i===9){x=(-3.74+ext*1.29);z=i===9?-.5:.1;c=sea}
     p.position.set(x,y,z);peindre(p.children[0],c)
  }
  clone.visible=i===4;
  if(clone.visible){
    let t0=ease(u*1.56);clone.scale.x=2.57;clone.position.copy(plans[10].position);clone.position.y+=t0*.43+.77*sin(PI*t0);clone.position.x+=.66*sin(PI*t0)
  }
  display();
  label3(aTest,"Test",96,deep,21);
  if(seul||interieur)label3(plans[groupeExt*3],"Externe "+(groupeExt+1),87,blue,19);
  if(interieur){
     for(let q=0;q<3;q++)label3(plans[3+q*4],q===groupeInt?"Valider":"Apprendre",93,q===groupeInt?'#946020':sea,18)
  }else if(i===1||i===0||i>=8){txt("Développement · 27 912 communes",385,633,24,sea,770,'Manrope','center')}
  else{txt("Vert = apprentissage",442,665,22,sea,760,'Manrope','center')}
  if(i===5)txt('Tour interne '+(groupeInt+1)+' sur 3',415,235,24,ocean,800,'Manrope','center');
 }
}
function stageModeles(){
  let entrees=groupe(base), foret=groupe(base), logit=groupe(base), couches=groupe(base);
  const a=bornes(entrees,[blue,sea,brick],3,-2.36,2.36);
  const sigmoid=x=>1/(1+Math.exp(-x));
  const bead=boule(logit,0,0,0,.244,.244,.244,brick,24);
  lien(logit,[-4.2,-1.7,0],[4.2,-1.7,0],.033,gray);
  lien(logit,[0,-1.82,0],[0,2.12,0],.033,gray);
  for(let n=0;n<56;n++){
    let x=n/7-4;const pt=k=>[k,3.8*sigmoid(k)-1.7,0];
    lien(logit,pt(x),pt(x+1/7),.067,sea)
  }
  const produit=bloc(entrees,0,-.93,0,5.6,.52,1.08,'#8dc6c3',.18);
  const arbres=[];
  for(let q=0;q<3;q++){
    let h=groupe(foret,(q-1)*3.11,0,0);
    let list=[[0,1.71,0],[-.654,.45,-.144],[.654,.45,.144],[-1.001,-.764,-.21],[-.319,-.764,.15],[.318,-.764,-.21],[1.002,-.764,.204]];
    for(let i=0;i<list.length;i++){
      const radius=i===0?.34:.266;
      if(i<3)boule(h,...list[i],radius,radius,radius,[sea,blue,deep][q],16);
      else bloc(h,...list[i],.42,.42,.42,[sea,blue,deep][q],.071);
      if(i>0)lien(h,list[Math.floor((i-1)/2)],list[i],.052,'#83a0a9');
    }
    arbres.push(figer(h))
  }
  let sorti=bloc(foret,0,-2.33,.16,3.42,.63,1.13,ink,.128);
  const bases=bornes(couches,[blue,sea,brick],3,-2.82,2.82);
  const mixeur=bloc(couches,0,-.48,0,2.916,.782,1.34,'#234765',.143);
  const jetons=[];
  for(let j=0;j<3;j++){
    lien(couches,[(j-1)*2.82,1.53,0],[0,-.48,0],.048,gray);
    jetons.push(boule(couches,0,0,0,.145,.145,.145,jaune,16))
  }
  const sortie=boule(couches,0,-2.015,0,.477,.477,.477,sea,21);
  lien(couches,[0,-.51,0],[0,-2,0],.057,gray);
  const desc=[
    ['Même X','Une ligne contient|12 informations.','Comparer sur les mêmes plis'],
    ['Somme z','Chaque coefficient|pondère une entrée.','z = b + w₁x₁ + w₂x₂ + …'],
    ['Sigmoïde','Une somme quelconque|devient un score de 0 à 1.','σ(z) = 1 / (1 + exp(−z))'],
    ['Degré 2','Ajouter carrés et produits.|Régulariser avec L2.','x₁, x₂ → x₁², x₁x₂, x₂²'],
    ['Forêt','Les arbres utilisent des|échantillons différents.','120 arbres dans le projet'],
    ['0,60','La moyenne des scores|de trois arbres fictifs.','(0,2 + 0,7 + 0,9) / 3'],
    ['Boosting','Chaque nouvel arbre|corrige le score interne.','Étape 1 → étape 2 → …'],
    ['0,12','150 étapes, 7 feuilles|au maximum par arbre.','score += 0.12 × correction'],
    ['Stacking','Une logistique combine|trois scores de base.','3 entrées → 1 score'],
    ['Hors pli','La ligne prédite est|absente de l’entraînement|du modèle de base.','cv = internes']
  ];
  return (i,u,t)=>{
    let d=desc[i];etiquette(d[0],d[1],sea,d[2]);
    vueGauche(i===2?11.2:11.86,.24*sin(t*.4),.178+.077*cos(t*.341),-.02);
    entrees.visible=i<4&&i!==2;logit.visible=i===2;foret.visible=i>=4&&i<=7;couches.visible=i>=8;
    if(entrees.visible){
      a.forEach((v,j)=>{v.scale.set(1.63,2.475,1.08);v.position.y=.99+.125*sin(t*1.8+j);v.rotation.y=.2*sin(t*.77+j)});
      produit.visible=i!==0;produit.scale.x=.01+.995*ease(u*2.7);
    }
    const x=lerp(-4,4,ease(u));
    bead.position.set(x,3.8*sigmoid(x)-1.7,.117);
    arbres.forEach((o,j)=>{
      o.rotation.y=.21*sin(.68*t+j);
      const n=(i===6||i===7)?ease(u*4-j*.85):1;
      o.scale.setScalar(.131+n*.869);
      o.position.y=.12*sin(t+j)+.13
    });
    sorti.visible=i>4;
    bases.forEach((b,j)=>{
      b.scale.set(2.1,1.41,1.04);b.position.y=1.6;
      const v=(u*2.4+.22*j)%1;jetons[j].position.set(lerp((j-1)*2.82,0,v),lerp(1.53,-.48,v),0)
    });
    sortie.scale.setScalar(.49+.04*sin(t*4));
    display();
    if(entrees.visible){
      labels(a,i===0?['Habitants','Emplois','Logements']:i===1?['w₁x₁','w₂x₂','w₃x₃']:['x₁²','x₁x₂','x₂²'],0,22);
      if(i!==0)label3(produit,i===1?'Somme + constante':'Nouvelles colonnes',0,ink,23)
    }
    if(i===2){
       label3(bead,'p = '+sigmoid(x).toFixed(2).replace('.',','),-52,deep,21);
       txt('z = '+x.toFixed(2).replace('.',','),454,654,25,ink,800,'Manrope','center');
    }
    if(foret.visible){
      labels(arbres,i===5?['0,2','0,7','0,9']:i>=6?['Étape 1','Étape 2','Étape 3']:['Arbre 1','Arbre 2','Arbre 3'],102,22);
      if(i>4)label3(sorti,i===5?'Moyenne = 0,60':'Corrections successives',0,ink,22)
    }
    if(couches.visible){labels(bases,['Logistique','Forêt','Boosting'],0,22);label3(mixeur,'Logistique finale',0,ink,22);label3(sortie,'Score',52,sea,21)}
  }
}
function stageScores(){
   const jauge=groupe(base), table=groupe(base);
   bloc(jauge,-2.10,.2,0,4.24,.148,.839,'#89abc7',.055);
   bloc(jauge,2.10,.2,0,4.24,.148,.839,'#6bc6a3',.055);
   bloc(jauge,0,.49,0,.057,1.67,.942,ink,.02);
   const dot=boule(jauge,0,.587,0,.32,.32,.32,brick,19);
   const cases=[];
   for(let j=0;j<4;j++){
     let z=bloc(table,(j%2-.5)*3.1,(.5-Math.floor(j/2))*1.89,0,2.91,1.64,.89,[sea,brick,brick,sea][j],.181);
     cases.push(z)
   }
   const desc=[
     ['Seuil 0,50','À partir de ce score,|on prédit la classe 1.','choix = proba >= .5'],
     ['La Vernelle','Présence annoncée.|Absence dans la BPE.','Score 0,533 ≥ 0,50'],
     ['801 habitants','Absence annoncée.|Présence dans la BPE.','Score 0,220 < 0,50'],
     ['4 cases','Lignes = valeurs réelles.|Colonnes = prédictions.','N = 6 828 communes'],
     ['2 604 VP','Les erreurs se trouvent|hors de la diagonale.','688 FP  +  340 FN'],
     ['79,1 %','Sur les annonces,|combien sont justes ?','2 604 / (2 604 + 688)'],
     ['88,5 %','Sur les présences,|combien sont trouvées ?','2 604 / (2 604 + 340)'],
     ['F1 ≈ 0,835','La moyenne harmonique|de la précision et du rappel.','5 208 / (5 208 + 688 + 340)'],
     ['371 de plus','Présences détectées par|rapport à la population seule.','306 fausses alertes en plus'],
     ['0,839','F1 de la forêt sur le test.|Le boosting reste le choix|fait en validation.','Écart de 0,37 point']
   ];
   return(i,u,t)=>{
     const d=desc[i];etiquette(d[0],d[1],i===1||i===2?deep:sea,d[2]);
     const valeur=i===0?lerp(.08,.895,ease(u)):i===1?lerp(.024,.533,ease(u*1.9)):lerp(.85,.220,ease(u*1.9));
     vueGauche(11.7,i<=2?0:.092*sin(t*.65),i<=2?.31:.21,i<=2?.265:0);
     jauge.visible=i<=2;table.visible=i>=3;table.position.x=.613;
     dot.position.x=8.44*(valeur-.5);
     const actifs=i===5?[1,3]:i===6?[2,3]:i===7?[1,2,3]:[0,1,2,3];
     cases.forEach((o,j)=>{
       let c=[sea,brick,brick,sea][j];
       const important=actifs.includes(j);
       peindre(o,important?c:'#b5c5ce');
       o.position.z=(important&&i>=5?.425:.025)+.13*sin(t*1.4+j);
       o.scale.setScalar(i===3?.86+.14*ease(3*u-j*.275):1)
     });
     display();
     if(i<=2){
       label3(dot,valeur.toFixed(3).replace('.',','),-91,deep,25);
       txt('0',153,477,22);txt('1',757,477,22);txt('0,50',457,497,26,ink,800,'Manrope','center');
       txt(valeur>=.5?'Présence prédite':'Absence prédite',454,602,38,valeur>=.5?sea:ocean,800,'Manrope','center')
     }else{
       for(let j=0;j<4;j++){
         const o=cases[j],v=new T.Vector3();o.getWorldPosition(v);v.project(cam);
         let xx=720*(1+v.x),yy=403*(1-v.y)-8,c=actifs.includes(j)?'#fff':ink;
         txt((i===9?['3 492','392','534','2 410']:['3 196','688','340','2 604'])[j],xx,yy-5,37,c,800,'Manrope','center');
         txt(['Vrai négatif','Faux positif','Faux négatif','Vrai positif'][j],xx,yy+27,20,c,700,'Manrope','center');
       }
       txt('Prédit 0',390,227,23,ink,740,'Manrope','center');txt('Prédit 1',615,227,23,ink,740,'Manrope','center');
       txt('Réel 0',229,331,23,ink,760,'Manrope','right');
       txt('Réel 1',229,469,23,ink,760,'Manrope','right');
       txt(i===5?'Lire la colonne de droite':i===6?'Lire la ligne du bas':i===9?"Forêt aléatoire · test":"Boosting équilibré · test",465,622,26,ink,700,'Manrope','center')
     }
   }
}
