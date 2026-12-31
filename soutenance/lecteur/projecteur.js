'use strict'
// Le projecteur ne reçoit que la référence du visuel et sa position temporelle.
const $=id=>document.getElementById(id),v=$('film'),cadre=$('vitrine')
const source=window.opener,origine=location.protocol==='file:'?'*':location.origin
const envoi=(acte,donnee)=>{if(source&&!source.closed)source.postMessage({canal:'bpe-scene',acte,donnee},origine)}
let plan={type:'intro',masque:false},ver='',animation=0,debut=performance.now(),code=0,temp
const reserves=['stack','reglage','regions','importance']
const typeValide=t=>['intro','questions','film','reserve'].includes(t)
v.muted=true
function couvrir(){
 const fin=plan.type==='questions'
 const live=Boolean(window.vitrinePrete)
 $('titre').innerHTML=fin?'Merci pour<br>votre attention.<br><b>Vos questions ?</b>':'Une commune<br>a-t-elle une<br><b>boulangerie ?</b>'
 cadre.hidden=!live||plan.masque
 if(!cadre.hidden)window.dispatchEvent(new Event('vitrine-activer'))
 $('image').src=fin?'fin.jpg':'couverture.jpg'
 $('image').hidden=live
}
function arreter(){
 if(v.currentTime>=plan.fin-.04){v.pause();if(v.currentTime>=plan.fin+.015)v.currentTime=plan.fin;return}
 if(!v.paused)animation=requestAnimationFrame(arreter)
}
function recoit(p){
 if(!p||!typeValide(p.type)||!['integral','oral','court','defense','calme','quatorze'].includes(p.version))return
 if(p.type==='reserve'&&!reserves.includes(p.fiche))return
 if(p.type==='film'&&(!Number.isFinite(p.temps)||!Number.isFinite(p.fin)||p.fin<=0||p.fin>1100))return
 plan=p
 const marque=++code
 $('noir').hidden=!p.masque
 if(ver!==p.version){ver=p.version;v.src=ver+'.mp4';v.load()}
 cancelAnimationFrame(animation)
 if(p.type!=='film'){
  v.pause()
  if(p.type==='reserve'){
   cadre.hidden=true;$('image').src=p.fiche+'.jpg';$('image').hidden=false
  }else couvrir()
  return
 }
 cadre.hidden=true
 function placer(){
   if(marque!==code)return
   let temps=Math.min(p.fin,p.temps+((p.joue&&p.envoi>0)?Math.max(0,Date.now()-p.envoi)/1000*p.vitesse:0))
   let diff=Math.abs(v.currentTime-temps)
   if(diff>(p.joue?.28:.038)||p.saut){
     v.currentTime=temps
     if(v.seeking)v.addEventListener('seeked',()=>{if(plan.type==='film')$('image').hidden=true},{once:true})
     else $('image').hidden=true
   }else $('image').hidden=true
   v.playbackRate=p.vitesse
   if(p.joue&&temps<p.fin-.04){
    v.play().then(()=>{if(marque===code)arreter()}).catch(e=>{if(e.name!=='AbortError')envoi('erreur')})
   }else v.pause()
 }
 if(v.readyState>=1)placer()
 else v.addEventListener('loadedmetadata',placer,{once:true})
}
window.addEventListener('message',e=>{
 if(!source||e.source!==source||origine!=='*'&&e.origin!==origine)return
 if(e.data?.canal==='bpe-scene'&&e.data.acte==='etat')recoit(e.data.donnee)
})
window.addEventListener('vitrine-prete',()=>{if(['intro','questions'].includes(plan.type))couvrir()})
const plein=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
}
$('plein').onclick=plein
document.ondblclick=e=>{if(e.target!==$('plein'))plein()}
document.onfullscreenchange=()=>{document.body.classList.add('cache');$('plein').textContent=document.fullscreenElement?'Réduire':'Plein écran'}
function reveil(){
 clearTimeout(temp);document.body.classList.remove('cache')
 temp=setTimeout(()=>document.body.classList.add('cache'),1900)
}
document.addEventListener('pointermove',reveil)
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 const key=e.key.toLowerCase()
 if(key==='f'){plein();e.preventDefault()}
 if(['arrowright','arrowleft',' ','r','b','p','pagedown','pageup'].includes(key)){e.preventDefault();envoi('touche',key)}
})
window.addEventListener('pagehide',()=>envoi('fin'))
v.onerror=()=>envoi('erreur')
envoi('pret');couvrir();reveil()
