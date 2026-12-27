import {$,esc,ico} from './commun.js';
const key='ml-boulangeries-progression-v1';
const initial=()=>({version:1,line:{},marked:{},lu:{},quiz:{},oral:{},videos:{},notes:{},resume:'01',retour:'A01/1',date:null});
export const etat=initial();
function normalise(source){
 if(!source || source.version!==1)throw Error('Sauvegarde non reconnue');
 const out=initial();
 for(let champ of ['line','marked','lu','quiz','oral','videos','notes']){
    if(typeof source[champ]!=='object'||!source[champ])continue;
    for(let [k,v] of Object.entries(source[champ])){
      if(!/^[A-Za-z0-9/_-]{1,60}$/.test(k))continue;
      if(['__proto__','constructor','prototype'].includes(k))continue;
      if(champ==='notes'&&typeof v==='string')out.notes[k]=v.slice(0,4000);
      else if(champ==='quiz'&&(v===1||v===-1))out.quiz[k]=v;
      else if(v===true)out[champ][k]=true;
    }
 }
 if(/^(0[1-9]|1[0-8])$/.test(source.resume))out.resume=source.resume;
 if(/^(?:[AB]\d\d|X|V|E)\/\d{1,3}$/.test(source.retour))out.retour=source.retour;
 out.date=source.date;
 return out
}
export let persistant=true;
try{let ancien=localStorage.getItem(key);if(ancien)Object.assign(etat,normalise(JSON.parse(ancien)));localStorage.setItem(key,JSON.stringify(etat))}catch{persistant=false}
export function garder(){
 etat.date=Date.now();
 try{localStorage.setItem(key,JSON.stringify(etat));persistant=true}catch{persistant=false}
 document.dispatchEvent(new CustomEvent('progres'))
}
export const marquer=(champ,id,b=true)=>{if(b)etat[champ][id]=true;else delete etat[champ][id];garder()};
export function exporter(){
 const lien=document.createElement('a');lien.download='progression-ml.json';
 const url=URL.createObjectURL(new Blob([JSON.stringify(etat,null,2)],{type:'application/json'}));lien.href=url;lien.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
export async function importer(fichier){
 if(!fichier||fichier.size>1500000)throw Error('Fichier invalide ou trop grand');
 const rep=normalise(JSON.parse(await fichier.text()));
 if(confirm('Remplacer la progression locale par celle de ce fichier ?')){Object.assign(etat,rep);garder();return true}return false
}
export function reinitialiser(){
 if(confirm('Effacer la progression et les notes sur cet appareil ? Tu peux d’abord les exporter.')){Object.assign(etat,initial());garder();return true}return false
}
export function ouvrir(dialog, html, suivi=()=>{}){
 dialog.innerHTML='<div class="dlgClose"><button class="iconBtn" type="button" aria-label="Fermer">'+ico('close')+'</button></div>'+html;
 $('.dlgClose button',dialog).onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog&&e.offsetX<0)dialog.close()};
 dialog.showModal();dialog.scrollTop=0;suivi(dialog);
}
export function ajouterZoom(zone,dlg){
 for(let f of zone.querySelectorAll('figure img')){
   if(f.hasAttribute('data-zoom'))continue;
   f.dataset.zoom='1';f.tabIndex=0;f.setAttribute('role','button');f.setAttribute('aria-label','Agrandir le graphique');
   f.onclick=()=>ouvrir(dlg,'<div class="grandeFigure"><img alt="'+esc(f.alt)+'" src="'+f.src+'"></div>');
   f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f.click()}}
 }
}
