import {ico,esc,$,$$,clock,pad,notesFilms} from './commun.js';
import chapitres from '../film/chronologie.json';
import sousTitres from '../.contenu/sousTitres.json';
export const films=chapitres;
const lecons=['01','06','08','11','12','09'];
const rappel=[
 ['Pourquoi masquer le nombre de boulangeries ?', 'La classe est obtenue en testant si ce nombre est positif. Le garder dans les variables donnerait directement la réponse.'],
 ['Une validation a un revenu manquant. Quelle médiane utiliser ?', 'Celle des seules communes de son entraînement. La validation reçoit la transformation déjà apprise.'],
 ['Les groupes de K-means ont-ils vu les étiquettes ?', 'Non. La présence est rapprochée des groupes après le calcul. Un groupe peut comprendre des présences et des absences.'],
 ['Pourquoi dupliquer les communes après la séparation ?', 'Pour qu’une même ligne ne serve pas à la fois à entraîner et à évaluer. Les validations gardent la fréquence de départ des classes.'],
 ['Le stacking fait-il une simple moyenne ?', 'Ici, une régression logistique apprend à combiner trois scores hors pli. Dans la forêt, on moyenne les probabilités des arbres.'],
 ['Quels sont les deux dénominateurs qui changent ?', 'La précision divise par 3 292 présences annoncées. Le rappel divise par 2 944 présences recensées. Le numérateur reste 2 604.']
];
export function carteFilm(id, small=false){
 const i=films.findIndex(c=>c.id===id),f=films[i];
 return '<a class="filmLink '+(small?'compact':'')+'" href="#films/'+id+'"><span class="filmShot"><img src="videos/'+id+'.jpg" alt="" loading="lazy"><b>'+ico('play',17)+'</b></span><span class="filmInfo"><small>Film '+pad(i+1)+' · '+clock(f.duree)+'</small><strong>'+esc(f.nom)+'</strong><span>'+esc(f.resume)+'</span></span></a>'
}
export function player(id,time=0,course=true){
 let n=Math.max(0,films.findIndex(c=>c.id===id)),f=films[n],cues=f.cues;
 return '<div class="wrap cinema"><div class="filmHead"><div><p class="legend">Film '+pad(n+1)+' sur 06 &nbsp; / &nbsp; '+clock(f.duree)+'</p><h1>'+esc(f.nom)+'</h1><p>'+esc(f.resume)+'</p></div>'+(course?'<a class="btn muted" href="#cours/'+lecons[n]+'">'+ico('book')+' Lire la leçon</a>':'')+'</div>'+
 '<div class="projection"><div class="screen"><video preload="metadata" playsinline controls controlslist="nodownload" poster="videos/'+f.id+'.jpg" src="videos/'+f.id+'.mp4" aria-label="'+esc(f.nom)+'"></video>'+
 '<div class="transport"><div><button id="restart" title="Rejouer ce passage">'+ico('reset',16)+' <span>Rejouer</span></button><button id="stepNext" title="Passage suivant">'+ico('next',16)+' <span>Suivant</span></button></div><div><select id="speed" aria-label="Vitesse de lecture">'+[.75,1,1.25,1.5,2].map(x=>'<option value="'+x+'" '+(x===1?'selected':'')+'>'+x.toString().replace('.',',')+'×</option>').join('')+'</select><button id="captions" aria-label="Sous-titres" aria-pressed="false">CC</button><a title="Télécharger la vidéo" aria-label="Télécharger la vidéo" href="videos/'+f.id+'.mp4" download>'+ico('download',16)+'</a></div></div></div>'+
 '<aside class="sequences"><h2>Dans ce film</h2><div class="seqlist">'+cues.map((z,j)=>'<button data-cue="'+j+'"><time>'+clock(z.debut)+'</time><span>'+esc(z.titre)+'</span></button>').join('')+'</div></aside></div>'+
 '<div class="filmExtras"><details class="qfilm"><summary>'+ico('bulb')+rappel[n][0]+'</summary><p>'+esc(rappel[n][1])+'</p></details><details><summary>'+ico('book')+'Transcription française</summary><div class="transcript">'+cues.map((z,j)=>'<button data-cue="'+j+'"><time>'+clock(z.debut)+'</time><span>'+esc(z.texte)+'</span></button>').join('')+'</div></details></div>'+
 '<h2>Les six films du cours</h2><div class="allFilms">'+films.map((v,i)=>'<div '+(i===n?'aria-current="true"':'')+'>'+carteFilm(v.id)+'</div>').join('')+'</div><p class="credits">'+notesFilms+'</p></div>'
}
export function activerFilm(id,time=0,done=()=>{}){
 let n=Math.max(0,films.findIndex(c=>c.id===id)),f=films[n],cues=f.cues;
 const video=$('.screen video'), buttons=$$('.seqlist button');
 const tr=video.addTextTrack('captions','Français','fr');
 tr.mode='hidden';
 if(window.VTTCue){for(let [s,e,t] of sousTitres[f.id])tr.addCue(new VTTCue(s,e,t))}
 function montrer(cc){tr.mode=cc?'showing':'hidden';$('#captions').setAttribute('aria-pressed',String(cc))}
 $('#captions').onclick=()=>montrer(tr.mode!=='showing');
 $('#speed').onchange=e=>video.playbackRate=Number(e.target.value);
 let active=-1;
 function tick(){
    let no=Math.max(0,cues.findLastIndex(c=>c.debut-.25<=video.currentTime));
    if(no!==active){
      buttons.forEach((b,j)=>b.classList.toggle('on',j===no));
      active=no;
      let box=$('.seqlist'),rect=box.getBoundingClientRect(),b=buttons[no].getBoundingClientRect();
      if(b.top<rect.top||b.bottom>rect.bottom)box.scrollTop+=b.top-rect.top-rect.height*.3;
      $('#stepNext').disabled=no===cues.length-1
    }
 }
 function to(j){
    video.currentTime=Math.max(0,cues[j].debut-.12);tick();
    video.play().catch(()=>{});
 }
 video.ontimeupdate=tick;video.onended=()=>done(f.id);
 video.onloadedmetadata=()=>{if(+time>0)video.currentTime=Math.min(f.duree-.6,+time);tick()};
 $('#restart').onclick=()=>to(Math.max(0,active));$('#stepNext').onclick=()=>to(Math.min(cues.length-1,active+1));
 $$('[data-cue]').forEach(b=>b.onclick=()=>{to(+b.dataset.cue);if(b.closest('.transcript'))$('.screen').scrollIntoView({block:'center'})});
 video.onerror=()=>{if(video.isConnected&&!$('.screen .videoError'))video.insertAdjacentHTML('afterend','<p class="videoError">Le dossier videos doit rester à côté du fichier HTML. La transcription reste accessible en dessous.</p>')};
 tick();
}
