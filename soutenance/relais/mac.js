import QR from 'qrcode'
import {domaine,joindre} from './liaison.js'
const api=window.liaisonOral,b=document.getElementById('tel'),dialog=document.createElement('dialog')
dialog.id='association'
dialog.innerHTML='<h2>Mon téléphone</h2><p id="etatTel"></p><div id="codeTel" hidden><canvas></canvas><p>Scanne ce code depuis le téléphone. Il permet de piloter cette séance. Garde-le sur ton écran privé.</p></div><div class="boutons"><button id="montrerTel">Afficher le code</button><button id="couperTel">Déconnecter</button><button id="fermerTel">Fermer</button></div>'
document.body.append(dialog)
const $=id=>dialog.querySelector('#'+id)
let cle='',socket=null,vu=0,enLigne=false,intervalle,precedent='',dernier=0,lie=false,retente=0
function etat(){
 const nouveau=vu>0&&performance.now()-vu<5500&&enLigne
 if(nouveau&&!lie){masquer();dialog.close()}
 lie=nouveau
 b.textContent=lie?'Téléphone relié':'Synchroniser le téléphone'
 $('etatTel').textContent=lie?'Le texte suit cette fenêtre. Seuls le minutage et les commandes passent par Altorbe.':!cle?'Affiche un code privé pour relier un téléphone, même sur un autre réseau.':enLigne?'En attente du téléphone. Le QR code disparaît à la connexion.':'Connexion à Altorbe en cours. En cas de coupure, utilise le prompteur autonome.'
 $('montrerTel').hidden=lie||!$('codeTel').hidden
 $('couperTel').hidden=!cle
}
function emettre(echo=null){
 if(!socket||!enLigne)return
 const x=api.voir()
 socket.envoyer({...x,ts:Date.now(),k:'etat',echo});dernier=performance.now()
}
function masquer(){
 $('codeTel').hidden=true
 dialog.querySelector('canvas').width=1
}
function deconnecter(){
 socket?.envoyer({k:'fin'});socket?.quitter();socket=null
 cle='';enLigne=false;lie=false;vu=0;clearInterval(intervalle);masquer();etat()
}
function creer(){
 if(cle)return
 cle=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('')
 socket=joindre('mac',cle,o=>{
   vu=performance.now();etat()
   if(o.k==='ping'){emettre(o.ts);return}
   api.commande(o.k);emettre()
 },v=>{enLigne=v;etat();if(v)emettre()})
 intervalle=setInterval(()=>{
   const s=api.voir(),signature=[s.v,s.play,s.max,s.rate,s.hold,s.stage].join('/')
   if(signature!==precedent||performance.now()-dernier>950){emettre();precedent=signature}
   if(lie!==Boolean(vu>0&&performance.now()-vu<5500&&enLigne))etat()
   if(vu&&performance.now()-vu>9000&&performance.now()-retente>15000){retente=performance.now();socket.reouvrir()}
 },150)
}
$('montrerTel').onclick=async()=>{
 creer()
 const link=domaine+'/#s='+cle+'&v='+api.voir().v
 await QR.toCanvas(dialog.querySelector('canvas'),link,{width:320,margin:4,errorCorrectionLevel:'M'})
 if(!lie&&dialog.open){$('codeTel').hidden=false;etat()}
}
$('couperTel').onclick=deconnecter
$('fermerTel').onclick=()=>dialog.close()
dialog.onclose=masquer
b.onclick=()=>{etat();dialog.showModal()}
for(const evt of ['play','playing','pause','seeked','ratechange','waiting'])api.video.addEventListener(evt,()=>emettre())
window.addEventListener('pagehide',deconnecter)
dialog.addEventListener('keydown',e=>e.stopPropagation())
